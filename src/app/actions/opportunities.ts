"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { getPrismaClient } from "@/lib/db";
import { notifyNewOpportunityRequest } from "@/lib/email";
import {
  isOpportunityInterest,
  isOpportunityStatus,
  OPPORTUNITY_DAILY_LIMIT,
  OPPORTUNITY_LIMITS as LIMITS,
  opportunityInterestLabels,
} from "@/lib/opportunities";

export type OpportunityFormFields = {
  organization: string;
  contactName: string;
  email: string;
  phone: string;
  interest: string;
  message: string;
};

export type OpportunityFormState = {
  error?: string;
  success?: boolean;
  fields?: OpportunityFormFields;
};

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function validEmail(email: string) {
  return email.length <= LIMITS.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validate(fields: OpportunityFormFields, privacyAccepted: boolean) {
  if (fields.organization.length < 2 || fields.organization.length > LIMITS.organization) {
    return "Indiquez le nom de votre organisation.";
  }
  if (fields.contactName.length < 2 || fields.contactName.length > LIMITS.contactName) {
    return "Indiquez votre nom complet.";
  }
  if (!validEmail(fields.email)) {
    return "Indiquez une adresse e-mail valide.";
  }
  if (fields.phone.length > LIMITS.phone || (fields.phone && !/^[+\d\s().-]{6,}$/.test(fields.phone))) {
    return "Le numéro de téléphone n’est pas valide.";
  }
  if (!isOpportunityInterest(fields.interest)) {
    return "Choisissez le type d’opportunité qui vous intéresse.";
  }
  if (fields.message.length < LIMITS.messageMin || fields.message.length > LIMITS.messageMax) {
    return `Votre message doit contenir entre ${LIMITS.messageMin} et ${LIMITS.messageMax} caractères.`;
  }
  if (!privacyAccepted) {
    return "Vous devez accepter la politique de confidentialité pour envoyer votre demande.";
  }
  return null;
}

export async function submitOpportunityRequest(
  _previousState: OpportunityFormState,
  formData: FormData,
): Promise<OpportunityFormState> {
  const fields: OpportunityFormFields = {
    organization: getStringField(formData, "organization").trim(),
    contactName: getStringField(formData, "contactName").trim(),
    email: getStringField(formData, "email").trim().toLowerCase(),
    phone: getStringField(formData, "phone").trim(),
    interest: getStringField(formData, "interest"),
    message: getStringField(formData, "message").trim(),
  };

  // Champ invisible pour les humains : s’il est rempli, c’est un robot.
  // On répond comme si tout s’était bien passé, sans rien enregistrer.
  if (getStringField(formData, "website")) {
    return { success: true };
  }

  const error = validate(fields, formData.get("privacy") === "on");
  if (error || !isOpportunityInterest(fields.interest)) {
    return { error: error ?? "Demande invalide.", fields };
  }

  if (!process.env.DATABASE_URL) {
    return {
      error: "L’envoi n’est pas encore configuré sur le site. Réessayez plus tard.",
      fields,
    };
  }

  try {
    const prisma = getPrismaClient();
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recent = await prisma.opportunityRequest.count({
      where: { email: fields.email, createdAt: { gte: since } },
    });
    if (recent >= OPPORTUNITY_DAILY_LIMIT) {
      return {
        error:
          "Nous avons déjà bien reçu plusieurs demandes depuis cette adresse aujourd’hui. Notre équipe vous recontactera.",
        fields,
      };
    }

    await prisma.opportunityRequest.create({
      data: {
        organization: fields.organization,
        contactName: fields.contactName,
        email: fields.email,
        phone: fields.phone || null,
        interest: fields.interest,
        message: fields.message,
        privacyAcceptedAt: new Date(),
      },
      select: { id: true },
    });
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "Unknown error";
    console.error(`Opportunity request failed (${errorType})`);
    return {
      error: "Le service est momentanément indisponible. Réessayez dans quelques instants.",
      fields,
    };
  }

  const interest = fields.interest;
  // Alerte e-mail à l’équipe, envoyée après la réponse pour ne pas ralentir le visiteur.
  after(() =>
    notifyNewOpportunityRequest({
      organization: fields.organization,
      contactName: fields.contactName,
      email: fields.email,
      phone: fields.phone || null,
      interestLabel: opportunityInterestLabels[interest],
      message: fields.message,
    }),
  );

  return { success: true };
}

export async function updateOpportunityStatus(formData: FormData) {
  const admin = await requireAdmin();
  const id = getStringField(formData, "id");
  const status = getStringField(formData, "status");
  if (!id || !isOpportunityStatus(status)) {
    return;
  }

  const prisma = getPrismaClient();
  await prisma.$transaction(async (tx) => {
    const current = await tx.opportunityRequest.findUnique({
      where: { id },
      select: { status: true },
    });
    if (!current || current.status === status) {
      return;
    }

    await tx.opportunityRequest.update({
      where: { id },
      data: {
        status,
        handledAt: status === "NEW" ? null : new Date(),
        handledById: status === "NEW" ? null : admin.id,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: `opportunity_request.${status.toLowerCase()}`,
        targetType: "OpportunityRequest",
        targetId: id,
        details: { from: current.status, to: status },
      },
    });
  });

  revalidatePath("/admin/opportunites");
}
