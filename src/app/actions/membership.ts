"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/db";
import { notifyNewMembershipApplication } from "@/lib/email";
import {
  findBlockingApplication,
  MOTIVATION_MAX,
  MOTIVATION_MIN,
  ORGANIZATION_MAX,
} from "@/lib/membership";

export type MembershipFormState = {
  error?: string;
  fields?: {
    categoryId: string;
    organization: string;
    motivation: string;
  };
};

class BlockedApplicationError extends Error {}
class UnavailableCategoryError extends Error {}

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function isPrismaError(error: unknown, code: string) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === code
  );
}

export async function submitMembershipApplication(
  _previousState: MembershipFormState,
  formData: FormData,
): Promise<MembershipFormState> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }

  const categoryId = getStringField(formData, "categoryId").trim();
  const organization = getStringField(formData, "organization").trim();
  const motivation = getStringField(formData, "motivation").trim();
  const privacyAccepted = formData.get("privacy") === "on";
  const fields = { categoryId, organization, motivation };

  if (!categoryId) {
    return { error: "Choisissez une catégorie d’adhésion.", fields };
  }

  if (organization.length > ORGANIZATION_MAX) {
    return {
      error: `Le nom de l’établissement ou de l’organisation ne doit pas dépasser ${ORGANIZATION_MAX} caractères.`,
      fields,
    };
  }

  if (motivation.length < MOTIVATION_MIN || motivation.length > MOTIVATION_MAX) {
    return {
      error: `Votre motivation doit contenir entre ${MOTIVATION_MIN} et ${MOTIVATION_MAX} caractères.`,
      fields,
    };
  }

  if (!privacyAccepted) {
    return {
      error: "Vous devez accepter l’utilisation de vos informations pour envoyer la demande.",
      fields,
    };
  }

  let created: { applicationId: string; categoryName: string };
  try {
    created = await getPrismaClient().$transaction(
      async (tx) => {
        const category = await tx.membershipCategory.findFirst({
          where: { id: categoryId, isActive: true },
          select: { id: true, name: true },
        });
        if (!category) {
          throw new UnavailableCategoryError();
        }

        if (await findBlockingApplication(user.id, tx)) {
          throw new BlockedApplicationError();
        }

        const application = await tx.membershipApplication.create({
          data: {
            userId: user.id,
            categoryId: category.id,
            organization: organization || null,
            motivation,
            privacyAcceptedAt: new Date(),
            status: "SUBMITTED",
          },
          select: { id: true },
        });

        await tx.auditLog.create({
          data: {
            actorId: user.id,
            action: "membership_application.submitted",
            targetType: "MembershipApplication",
            targetId: application.id,
            details: { categoryId: category.id },
          },
        });

        return { applicationId: application.id, categoryName: category.name };
      },
      { isolationLevel: "Serializable" },
    );
  } catch (error) {
    if (error instanceof UnavailableCategoryError) {
      return {
        error: "Cette catégorie n’est plus disponible. Choisissez-en une autre.",
        fields,
      };
    }

    if (error instanceof BlockedApplicationError || isPrismaError(error, "P2034")) {
      return {
        error: "Vous avez déjà une demande d’adhésion en cours ou acceptée.",
        fields,
      };
    }

    const errorType = error instanceof Error ? error.name : "Unknown error";
    console.error(`Membership application failed (${errorType})`);
    return {
      error:
        "Le service est momentanément indisponible. Réessayez dans quelques instants.",
      fields,
    };
  }

  // Alerte e-mail à l’équipe, envoyée après la réponse pour ne pas ralentir le visiteur.
  after(() =>
    notifyNewMembershipApplication({
      applicationId: created.applicationId,
      applicantName: user.name,
      applicantEmail: user.email,
      categoryName: created.categoryName,
      organization: organization || null,
    }),
  );

  redirect("/espace?demande=envoyee");
}
