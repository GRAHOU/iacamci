import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { getPrismaClient } from "@/lib/db";
import type { TrainingSessionStatus } from "@/generated/prisma/client";

/** Étiquette de cache des sessions affichées sur les pages publiques. */
export const TRAINING_TAG = "training-sessions";

/** Les parcours de la page /formations, dans le même ordre. */
export const TRAINING_TRACKS = [
  { id: "intelligence-artificielle", title: "Intelligence artificielle", accent: "blue" },
  { id: "automatisation", title: "Automatisation & outils", accent: "orange" },
  { id: "developpement-numerique", title: "Développement numérique", accent: "green" },
  { id: "technologies-emergentes", title: "Création & technologies émergentes", accent: "violet" },
] as const;

export type TrainingTrack = (typeof TRAINING_TRACKS)[number];

export function getTrack(id: string): TrainingTrack {
  return TRAINING_TRACKS.find((track) => track.id === id) ?? TRAINING_TRACKS[0];
}

export function isTrackId(value: string) {
  return TRAINING_TRACKS.some((track) => track.id === value);
}

export const TRAINING_LIMITS = {
  titleMin: 3,
  titleMax: 120,
  descriptionMin: 20,
  descriptionMax: 2000,
  locationMin: 2,
  locationMax: 120,
  capacityMax: 1000,
} as const;

export const TRAINING_STATUSES = [
  "DRAFT",
  "PUBLISHED",
  "CANCELED",
] as const satisfies readonly TrainingSessionStatus[];

export const trainingStatusLabels: Record<TrainingSessionStatus, string> = {
  DRAFT: "Brouillon",
  PUBLISHED: "Publiée",
  CANCELED: "Annulée",
};

export const trainingStatusDetails: Record<TrainingSessionStatus, string> = {
  DRAFT: "Invisible sur le site, les inscriptions sont fermées.",
  PUBLISHED: "Affichée sur la page Formations, les membres peuvent s’inscrire.",
  CANCELED: "Retirée du site. Les inscrits la voient « Annulée » dans leur espace.",
};

/** Choix proposés par le formulaire de session de l’administration. */
export function trainingFormOptions() {
  return {
    tracks: TRAINING_TRACKS.map((track) => ({ value: track.id, label: track.title })),
    statuses: TRAINING_STATUSES.map((status) => ({
      value: status,
      label: trainingStatusLabels[status],
      hint: trainingStatusDetails[status],
    })),
  };
}

export function isTrainingStatus(value: string): value is TrainingSessionStatus {
  return (TRAINING_STATUSES as readonly string[]).includes(value);
}

// Yamoussoukro et Abidjan sont à l’heure UTC toute l’année : les dates saisies
// dans l’administration sont donc enregistrées telles quelles en UTC.
const dayFormatter = new Intl.DateTimeFormat("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
const shortDayFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});
const dayMonthYearFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatTime(date: Date) {
  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  return minutes === 0 ? `${hours} h` : `${hours} h ${String(minutes).padStart(2, "0")}`;
}

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** « Samedi 10 janvier 2027, 9 h – 13 h » ou « Du 10 janvier au 12 janvier 2027 ». */
export function formatSessionDates(startsAt: Date, endsAt: Date) {
  const sameDay = startsAt.toISOString().slice(0, 10) === endsAt.toISOString().slice(0, 10);
  if (sameDay) {
    return `${capitalize(dayFormatter.format(startsAt))}, ${formatTime(startsAt)} – ${formatTime(endsAt)}`;
  }
  const sameYear = startsAt.getUTCFullYear() === endsAt.getUTCFullYear();
  const start = sameYear ? shortDayFormatter.format(startsAt) : dayMonthYearFormatter.format(startsAt);
  return `Du ${start} au ${dayMonthYearFormatter.format(endsAt)}`;
}

/** Valeur d’un champ `datetime-local` (heure d’Abidjan = UTC). */
export function toDateTimeLocal(date: Date) {
  return date.toISOString().slice(0, 16);
}

export function parseDateTimeLocal(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return null;
  }
  const date = new Date(`${value}:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function placesLeft(capacity: number | null, registered: number) {
  return capacity === null ? null : Math.max(capacity - registered, 0);
}

export function describePlaces(capacity: number | null, registered: number) {
  const left = placesLeft(capacity, registered);
  if (left === null) {
    return "Places illimitées";
  }
  if (left === 0) {
    return "Complet";
  }
  return `${left} place${left > 1 ? "s" : ""} restante${left > 1 ? "s" : ""}`;
}

export type PublicTrainingSession = {
  id: string;
  title: string;
  track: string;
  description: string;
  location: string;
  startsAt: Date;
  endsAt: Date;
  capacity: number | null;
  registered: number;
};

/**
 * Sessions publiées et pas encore terminées, pour les pages publiques.
 * Mises en cache une heure au plus ; chaque modification les rafraîchit.
 * Si la base est indisponible, la liste est vide et les pages restent en ligne.
 */
export async function getUpcomingSessions(): Promise<PublicTrainingSession[]> {
  "use cache";
  cacheTag(TRAINING_TAG);
  cacheLife("hours");

  try {
    const sessions = await getPrismaClient().trainingSession.findMany({
      where: { status: "PUBLISHED", endsAt: { gte: new Date() } },
      orderBy: { startsAt: "asc" },
      take: 12,
      select: {
        id: true,
        title: true,
        track: true,
        description: true,
        location: true,
        startsAt: true,
        endsAt: true,
        capacity: true,
        _count: { select: { registrations: true } },
      },
    });
    return sessions.map(({ _count, ...session }) => ({
      ...session,
      registered: _count.registrations,
    }));
  } catch (error) {
    const errorType = error instanceof Error ? error.name : "Unknown error";
    console.error(`Upcoming training sessions unavailable (${errorType})`);
    return [];
  }
}

const memberSessionSelect = {
  id: true,
  title: true,
  track: true,
  description: true,
  location: true,
  startsAt: true,
  endsAt: true,
  capacity: true,
  status: true,
  _count: { select: { registrations: true } },
} as const;

/** Sessions ouvertes aux inscriptions et inscriptions du membre, pour son espace. */
export async function getMemberTraining(userId: string) {
  const prisma = getPrismaClient();
  const now = new Date();
  const [open, registrations] = await Promise.all([
    prisma.trainingSession.findMany({
      where: {
        status: "PUBLISHED",
        startsAt: { gt: now },
        registrations: { none: { userId } },
      },
      orderBy: { startsAt: "asc" },
      take: 20,
      select: memberSessionSelect,
    }),
    prisma.trainingRegistration.findMany({
      where: { userId, session: { status: { not: "DRAFT" } } },
      orderBy: { session: { startsAt: "desc" } },
      take: 20,
      select: { id: true, createdAt: true, session: { select: memberSessionSelect } },
    }),
  ]);
  // Les sessions à venir d’abord (la plus proche en premier), puis les sessions passées.
  const upcoming = registrations
    .filter(({ session }) => session.endsAt >= now)
    .sort((a, b) => a.session.startsAt.getTime() - b.session.startsAt.getTime());
  const past = registrations.filter(({ session }) => session.endsAt < now);
  return { open, registrations: [...upcoming, ...past], now };
}

export async function getTrainingSessionsForAdmin() {
  return getPrismaClient().trainingSession.findMany({
    orderBy: { startsAt: "desc" },
    take: 100,
    select: {
      id: true,
      title: true,
      track: true,
      location: true,
      startsAt: true,
      endsAt: true,
      capacity: true,
      status: true,
      _count: { select: { registrations: true } },
    },
  });
}

export async function getTrainingSessionForAdmin(id: string) {
  return getPrismaClient().trainingSession.findUnique({
    where: { id },
    select: {
      id: true,
      title: true,
      track: true,
      description: true,
      location: true,
      startsAt: true,
      endsAt: true,
      capacity: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      registrations: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          createdAt: true,
          user: { select: { name: true, email: true, phone: true } },
        },
      },
    },
  });
}
