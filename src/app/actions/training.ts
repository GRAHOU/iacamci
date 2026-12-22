"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { getCurrentUser } from "@/lib/auth";
import { getPrismaClient } from "@/lib/db";
import {
  isTrackId,
  isTrainingStatus,
  parseDateTimeLocal,
  TRAINING_LIMITS as LIMITS,
  TRAINING_TAG,
} from "@/lib/training";

export type TrainingSessionFormFields = {
  title: string;
  track: string;
  description: string;
  location: string;
  startsAt: string;
  endsAt: string;
  capacity: string;
  status: string;
};

export type TrainingSessionFormState = {
  error?: string;
  fields?: TrainingSessionFormFields;
};

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function validate(fields: TrainingSessionFormFields) {
  if (fields.title.length < LIMITS.titleMin || fields.title.length > LIMITS.titleMax) {
    return { error: `Le titre doit contenir entre ${LIMITS.titleMin} et ${LIMITS.titleMax} caractères.` };
  }
  if (!isTrackId(fields.track)) {
    return { error: "Choisissez le parcours de la session." };
  }
  if (
    fields.description.length < LIMITS.descriptionMin ||
    fields.description.length > LIMITS.descriptionMax
  ) {
    return {
      error: `La description doit contenir entre ${LIMITS.descriptionMin} et ${LIMITS.descriptionMax} caractères.`,
    };
  }
  if (fields.location.length < LIMITS.locationMin || fields.location.length > LIMITS.locationMax) {
    return { error: "Indiquez le lieu de la session (ou « En ligne »)." };
  }
  const startsAt = parseDateTimeLocal(fields.startsAt);
  const endsAt = parseDateTimeLocal(fields.endsAt);
  if (!startsAt || !endsAt) {
    return { error: "Indiquez la date et l’heure de début et de fin." };
  }
  if (endsAt <= startsAt) {
    return { error: "La fin de la session doit être après son début." };
  }
  let capacity: number | null = null;
  if (fields.capacity) {
    if (!/^\d{1,4}$/.test(fields.capacity)) {
      return { error: "Le nombre de places doit être un nombre entier." };
    }
    capacity = Number(fields.capacity);
    if (capacity < 1 || capacity > LIMITS.capacityMax) {
      return {
        error: `Le nombre de places doit être compris entre 1 et ${LIMITS.capacityMax}, ou laissé vide.`,
      };
    }
  }
  if (!isTrainingStatus(fields.status)) {
    return { error: "Choisissez le statut de la session." };
  }
  return { startsAt, endsAt, capacity, status: fields.status };
}

class SessionNotFoundError extends Error {}
class CapacityTooLowError extends Error {
  constructor(readonly registered: number) {
    super("Capacity below registrations");
  }
}

export async function saveTrainingSession(
  _previousState: TrainingSessionFormState,
  formData: FormData,
): Promise<TrainingSessionFormState> {
  const admin = await requireAdmin();

  const id = getStringField(formData, "id");
  const fields: TrainingSessionFormFields = {
    title: getStringField(formData, "title").trim().replace(/\s+/g, " "),
    track: getStringField(formData, "track"),
    description: getStringField(formData, "description").trim(),
    location: getStringField(formData, "location").trim().replace(/\s+/g, " "),
    startsAt: getStringField(formData, "startsAt"),
    endsAt: getStringField(formData, "endsAt"),
    capacity: getStringField(formData, "capacity").trim(),
    status: getStringField(formData, "status"),
  };

  const result = validate(fields);
  if ("error" in result) {
    return { error: result.error, fields };
  }

  const data = {
    title: fields.title,
    track: fields.track,
    description: fields.description,
    location: fields.location,
    startsAt: result.startsAt,
    endsAt: result.endsAt,
    capacity: result.capacity,
    status: result.status,
  };
  const summary = {
    title: data.title,
    startsAt: data.startsAt.toISOString(),
    capacity: data.capacity,
    status: data.status,
  };

  let savedId = id;
  try {
    await getPrismaClient().$transaction(async (tx) => {
      if (id) {
        const previous = await tx.trainingSession.findUnique({
          where: { id },
          select: {
            title: true,
            startsAt: true,
            capacity: true,
            status: true,
            _count: { select: { registrations: true } },
          },
        });
        if (!previous) {
          throw new SessionNotFoundError();
        }
        if (data.capacity !== null && data.capacity < previous._count.registrations) {
          throw new CapacityTooLowError(previous._count.registrations);
        }
        await tx.trainingSession.update({ where: { id }, data, select: { id: true } });
        await tx.auditLog.create({
          data: {
            actorId: admin.id,
            action: "training_session.updated",
            targetType: "TrainingSession",
            targetId: id,
            details: {
              before: {
                title: previous.title,
                startsAt: previous.startsAt.toISOString(),
                capacity: previous.capacity,
                status: previous.status,
              },
              after: summary,
            },
          },
        });
      } else {
        const created = await tx.trainingSession.create({ data, select: { id: true } });
        savedId = created.id;
        await tx.auditLog.create({
          data: {
            actorId: admin.id,
            action: "training_session.created",
            targetType: "TrainingSession",
            targetId: created.id,
            details: summary,
          },
        });
      }
    });
  } catch (error) {
    if (error instanceof SessionNotFoundError) {
      return { error: "Cette session n’existe plus. Rechargez la liste des sessions.", fields };
    }
    if (error instanceof CapacityTooLowError) {
      return {
        error: `${error.registered} personnes sont déjà inscrites : le nombre de places ne peut pas être plus petit.`,
        fields,
      };
    }
    const errorType = error instanceof Error ? error.name : "Unknown error";
    console.error(`Training session save failed (${errorType})`);
    return {
      error: "Le service est momentanément indisponible. Réessayez dans quelques instants.",
      fields,
    };
  }

  updateTag(TRAINING_TAG);
  revalidatePath("/admin/formations");
  redirect(`/admin/formations?session=${id ? "modifiee" : "creee"}#session-${savedId}`);
}

type RegistrationOutcome = "confirmee" | "complet" | "fermee" | "deja";

class RegistrationRefused extends Error {
  constructor(readonly outcome: RegistrationOutcome) {
    super(outcome);
  }
}

/** Inscrit le membre connecté à une session publiée qui n’a pas commencé. */
export async function registerForSession(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }
  const sessionId = getStringField(formData, "sessionId");
  if (!sessionId) {
    redirect("/espace/formations");
  }

  let outcome: RegistrationOutcome = "confirmee";
  try {
    await getPrismaClient().$transaction(async (tx) => {
      // Verrouille la session pour que deux inscriptions simultanées ne dépassent
      // pas le nombre de places.
      await tx.$queryRaw`SELECT id FROM "TrainingSession" WHERE id = ${sessionId} FOR UPDATE`;
      const session = await tx.trainingSession.findUnique({
        where: { id: sessionId },
        select: {
          status: true,
          startsAt: true,
          capacity: true,
          _count: { select: { registrations: true } },
          registrations: { where: { userId: user.id }, select: { id: true } },
        },
      });
      if (!session || session.status !== "PUBLISHED" || session.startsAt <= new Date()) {
        throw new RegistrationRefused("fermee");
      }
      if (session.registrations.length > 0) {
        throw new RegistrationRefused("deja");
      }
      if (session.capacity !== null && session._count.registrations >= session.capacity) {
        throw new RegistrationRefused("complet");
      }
      const registration = await tx.trainingRegistration.create({
        data: { sessionId, userId: user.id },
        select: { id: true },
      });
      await tx.auditLog.create({
        data: {
          actorId: user.id,
          action: "training_registration.created",
          targetType: "TrainingSession",
          targetId: sessionId,
          details: { registrationId: registration.id },
        },
      });
    });
  } catch (error) {
    if (error instanceof RegistrationRefused) {
      outcome = error.outcome;
    } else {
      const errorType = error instanceof Error ? error.name : "Unknown error";
      console.error(`Training registration failed (${errorType})`);
      redirect("/espace/formations?inscription=erreur");
    }
  }

  updateTag(TRAINING_TAG);
  revalidatePath("/espace/formations");
  redirect(`/espace/formations?inscription=${outcome}`);
}

/** Annule l’inscription du membre connecté, tant que la session n’a pas commencé. */
export async function cancelRegistration(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/connexion");
  }
  const sessionId = getStringField(formData, "sessionId");
  if (!sessionId) {
    redirect("/espace/formations");
  }

  let canceled = false;
  await getPrismaClient().$transaction(async (tx) => {
    const deleted = await tx.trainingRegistration.deleteMany({
      where: { sessionId, userId: user.id, session: { startsAt: { gt: new Date() } } },
    });
    if (deleted.count !== 1) {
      return;
    }
    canceled = true;
    await tx.auditLog.create({
      data: {
        actorId: user.id,
        action: "training_registration.canceled",
        targetType: "TrainingSession",
        targetId: sessionId,
      },
    });
  });

  updateTag(TRAINING_TAG);
  revalidatePath("/espace/formations");
  redirect(`/espace/formations?inscription=${canceled ? "annulee" : "fermee"}`);
}
