"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { requireAdmin } from "@/lib/admin";
import {
  CONTACT_DAILY_LIMIT,
  CONTACT_LIMITS as LIMITS,
  contactSubjectLabel,
  isContactStatus,
  isContactSubject,
} from "@/lib/contact";
import { getPrismaClient } from "@/lib/db";
import { notifyNewContactMessage } from "@/lib/email";

export type ContactFormFields = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export type ContactFormState = {
  error?: string;
  success?: boolean;
  fields?: ContactFormFields;
};

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function validate(fields: ContactFormFields, privacyAccepted: boolean) {
  if (fields.name.length < 2 || fields.name.length > LIMITS.name) {
    return "Indiquez votre nom.";
  }
  if (fields.email.length > LIMITS.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) {
    return "Indiquez une adresse e-mail valide, pour que nous puissions vous répondre.";
  }
  if (!isContactSubject(fields.subject)) {
    return "Choisissez le sujet de votre message.";
  }
  if (fields.message.length < LIMITS.messageMin || fields.message.length > LIMITS.messageMax) {
    return `Votre message doit contenir entre ${LIMITS.messageMin} et ${LIMITS.messageMax} caractères.`;
  }
  if (!privacyAccepted) {
    return "Vous devez accepter la politique de confidentialité pour envoyer votre message.";
  }
  return null;
}

export async function submitContactMessage(
  _previousState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const fields: ContactFormFields = {
    name: getStringField(formData, "name").trim().replace(/\s+/g, " "),
    email: getStringField(formData, "email").trim().toLowerCase(),
    subject: getStringField(formData, "subject"),
    message: getStringField(formData, "message").trim(),
  };

  // Champ invisible pour les humains : s’il est rempli, c’est un robot.
  if (getStringField(formData, "website")) {
    return { success: true };
  }

  const error = validate(fields, formData.get("privacy") === "on");
  if (error) {
    return { error, fields };
  }

  if (!process.env.DATABASE_URL) {
    return {
      error: "L’envoi n’est pas encore configuré sur le site. Écrivez-nous directement par e-mail.",
      fields,
    };
  }

  try {
    const prisma = getPrismaClient();
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recent = await prisma.contactMessage.count({
      where: { email: fields.email, createdAt: { gte: since } },
    });
    if (recent >= CONTACT_DAILY_LIMIT) {
      return {
        error:
          "Nous avons déjà bien reçu plusieurs messages depuis cette adresse aujourd’hui. Notre équipe vous répondra.",
        fields,
      };
    }

    await prisma.contactMessage.create({
      data: {
        name: fields.name,
        email: fields.email,
        subject: fields.subject,
        message: fields.message,
        privacyAcceptedAt: new Date(),
      },
      select: { id: true },
    });
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "Unknown error";
    console.error(`Contact message failed (${errorType})`);
    return {
      error: "Le service est momentanément indisponible. Réessayez dans quelques instants.",
      fields,
    };
  }

  // Alerte e-mail à l’équipe, envoyée après la réponse pour ne pas ralentir le visiteur.
  after(() =>
    notifyNewContactMessage({
      name: fields.name,
      email: fields.email,
      subjectLabel: contactSubjectLabel(fields.subject),
      message: fields.message,
    }),
  );

  return { success: true };
}

export async function updateContactStatus(formData: FormData) {
  const admin = await requireAdmin();
  const id = getStringField(formData, "id");
  const status = getStringField(formData, "status");
  if (!id || !isContactStatus(status)) {
    return;
  }

  await getPrismaClient().$transaction(async (tx) => {
    const current = await tx.contactMessage.findUnique({
      where: { id },
      select: { status: true },
    });
    if (!current || current.status === status) {
      return;
    }

    await tx.contactMessage.update({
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
        action: `contact_message.${status.toLowerCase()}`,
        targetType: "ContactMessage",
        targetId: id,
        details: { from: current.status, to: status },
      },
    });
  });

  revalidatePath("/admin/messages");
}
