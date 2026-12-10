"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { getPrismaClient } from "@/lib/db";
import {
  REVIEW_DECISIONS,
  REVIEW_NOTE_MAX,
  reviewableStatusesFor,
  type ReviewDecision,
} from "@/lib/membership";

export type ReviewFormState = {
  error?: string;
  note?: string;
};

class ReviewConflictError extends Error {}

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function isReviewDecision(value: string): value is ReviewDecision {
  return (REVIEW_DECISIONS as readonly string[]).includes(value);
}

function addMonths(date: Date, months: number) {
  const result = new Date(date);
  result.setUTCMonth(result.getUTCMonth() + months);
  return result;
}

export async function reviewApplication(
  _previousState: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const admin = await requireAdmin();

  const applicationId = getStringField(formData, "applicationId");
  const decision = getStringField(formData, "decision");
  const note = getStringField(formData, "note").trim();

  if (!applicationId || !isReviewDecision(decision)) {
    return { error: "Décision invalide.", note };
  }

  if (note.length > REVIEW_NOTE_MAX) {
    return {
      error: `Le message ne doit pas dépasser ${REVIEW_NOTE_MAX} caractères.`,
      note,
    };
  }

  if (decision === "REJECTED" && note.length === 0) {
    return {
      error: "Expliquez au candidat pourquoi sa demande n’est pas retenue.",
      note,
    };
  }

  try {
    await getPrismaClient().$transaction(
      async (tx) => {
        const application = await tx.membershipApplication.findUnique({
          where: { id: applicationId },
          select: {
            id: true,
            userId: true,
            status: true,
            category: { select: { id: true, feeXof: true, durationMonths: true } },
          },
        });

        if (
          !application ||
          application.userId === admin.id ||
          !reviewableStatusesFor(decision).includes(application.status)
        ) {
          throw new ReviewConflictError();
        }

        const now = new Date();
        const updated = await tx.membershipApplication.updateMany({
          where: { id: application.id, status: application.status },
          data: {
            status: decision,
            reviewedAt: now,
            reviewedById: admin.id,
            reviewNote: note || null,
          },
        });
        if (updated.count !== 1) {
          throw new ReviewConflictError();
        }

        let membershipId: string | undefined;
        if (decision === "ACCEPTED") {
          const { feeXof, durationMonths } = application.category;
          const isFree = feeXof === 0;
          const membership = await tx.membership.create({
            data: {
              userId: application.userId,
              categoryId: application.category.id,
              applicationId: application.id,
              feeXof,
              status: isFree ? "ACTIVE" : "PENDING_PAYMENT",
              startsAt: isFree ? now : null,
              endsAt: isFree ? addMonths(now, durationMonths) : null,
            },
            select: { id: true },
          });
          membershipId = membership.id;
        }

        await tx.auditLog.create({
          data: {
            actorId: admin.id,
            action: `membership_application.${decision.toLowerCase()}`,
            targetType: "MembershipApplication",
            targetId: application.id,
            details: {
              from: application.status,
              to: decision,
              ...(membershipId ? { membershipId } : {}),
            },
          },
        });
      },
      { isolationLevel: "Serializable" },
    );
  } catch (error) {
    if (
      error instanceof ReviewConflictError ||
      (typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error.code === "P2034" || error.code === "P2002"))
    ) {
      return {
        error:
          "Cette décision n’est plus possible : la demande a peut-être déjà été traitée. Rechargez la page.",
        note,
      };
    }

    const errorType = error instanceof Error ? error.name : "Unknown error";
    console.error(`Membership review failed (${errorType})`);
    return {
      error: "Le service est momentanément indisponible. Réessayez dans quelques instants.",
      note,
    };
  }

  redirect(`/admin/demandes/${encodeURIComponent(applicationId)}?decision=enregistree`);
}
