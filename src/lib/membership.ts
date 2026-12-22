import "server-only";

import { getPrismaClient } from "@/lib/db";

type PrismaLike = Pick<
  ReturnType<typeof getPrismaClient>,
  "membershipApplication"
>;

export const MOTIVATION_MIN = 50;
export const MOTIVATION_MAX = 2000;
export const ORGANIZATION_MAX = 120;

export const applicationStatusLabels = {
  DRAFT: "Brouillon",
  SUBMITTED: "Envoyée",
  UNDER_REVIEW: "En cours d’examen",
  ACCEPTED: "Acceptée",
  REJECTED: "Non retenue",
  ON_HOLD: "En attente",
} as const;

export const applicationStatusDetails = {
  DRAFT: "Votre demande n’a pas encore été envoyée.",
  SUBMITTED: "Votre demande a bien été reçue. L’équipe IA CAMP CI va l’examiner.",
  UNDER_REVIEW: "L’équipe IA CAMP CI examine actuellement votre demande.",
  ACCEPTED: "Votre demande a été acceptée.",
  REJECTED: "Votre demande n’a pas été retenue. Vous pouvez en déposer une nouvelle.",
  ON_HOLD: "Votre demande est mise en attente. L’équipe reviendra vers vous.",
} as const;

export const membershipStatusLabels = {
  PENDING_PAYMENT: "En attente de paiement",
  ACTIVE: "Active",
  EXPIRED: "Expirée",
  SUSPENDED: "Suspendue",
} as const;

const OPEN_APPLICATION_STATUSES = [
  "DRAFT",
  "SUBMITTED",
  "UNDER_REVIEW",
  "ON_HOLD",
] as const;

/**
 * Returns the application that prevents a new one: an application still being
 * processed, or an accepted one whose membership has not expired.
 */
export async function findBlockingApplication(
  userId: string,
  prisma: PrismaLike = getPrismaClient(),
) {
  return prisma.membershipApplication.findFirst({
    where: {
      userId,
      OR: [
        { status: { in: [...OPEN_APPLICATION_STATUSES] } },
        {
          status: "ACCEPTED",
          OR: [
            { membership: { is: null } },
            { membership: { is: { status: { not: "EXPIRED" } } } },
          ],
        },
      ],
    },
    orderBy: { submittedAt: "desc" },
    select: { id: true, status: true },
  });
}

export async function getActiveMembershipCategories() {
  return getPrismaClient().membershipCategory.findMany({
    where: { isActive: true },
    orderBy: [{ feeXof: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      description: true,
      feeXof: true,
      durationMonths: true,
    },
  });
}

export async function getUserApplications(userId: string) {
  return getPrismaClient().membershipApplication.findMany({
    where: { userId },
    orderBy: { submittedAt: "desc" },
    take: 5,
    select: {
      id: true,
      status: true,
      submittedAt: true,
      reviewNote: true,
      category: { select: { name: true } },
      membership: {
        select: { status: true, feeXof: true, startsAt: true, endsAt: true },
      },
    },
  });
}

const xofFormatter = new Intl.NumberFormat("fr-FR", {
  style: "currency",
  currency: "XOF",
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Africa/Abidjan",
});

export function formatXof(amount: number) {
  return amount === 0 ? "Gratuit" : xofFormatter.format(amount);
}

export function formatDate(date: Date) {
  return dateFormatter.format(date);
}

export const REVIEW_NOTE_MAX = 1000;

export const REVIEW_DECISIONS = [
  "UNDER_REVIEW",
  "ON_HOLD",
  "ACCEPTED",
  "REJECTED",
] as const;

export type ReviewDecision = (typeof REVIEW_DECISIONS)[number];
export type ApplicationStatus = keyof typeof applicationStatusLabels;

const REVIEWABLE_FROM: Record<ReviewDecision, readonly ApplicationStatus[]> = {
  UNDER_REVIEW: ["SUBMITTED", "ON_HOLD"],
  ON_HOLD: ["SUBMITTED", "UNDER_REVIEW"],
  ACCEPTED: ["SUBMITTED", "UNDER_REVIEW", "ON_HOLD"],
  REJECTED: ["SUBMITTED", "UNDER_REVIEW", "ON_HOLD"],
};

/** Statuses an application must have for the given decision to apply. */
export function reviewableStatusesFor(decision: ReviewDecision) {
  return REVIEWABLE_FROM[decision];
}

export function availableDecisions(status: ApplicationStatus) {
  return REVIEW_DECISIONS.filter((decision) =>
    REVIEWABLE_FROM[decision].includes(status),
  );
}

export const ADMIN_STATUS_FILTERS = [
  "SUBMITTED",
  "UNDER_REVIEW",
  "ON_HOLD",
  "ACCEPTED",
  "REJECTED",
] as const satisfies readonly ApplicationStatus[];

export function parseStatusFilter(value: unknown) {
  return (ADMIN_STATUS_FILTERS as readonly unknown[]).includes(value)
    ? (value as (typeof ADMIN_STATUS_FILTERS)[number])
    : undefined;
}

export async function getApplicationCounts() {
  const groups = await getPrismaClient().membershipApplication.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  return Object.fromEntries(
    groups.map((group) => [group.status, group._count._all]),
  ) as Partial<Record<ApplicationStatus, number>>;
}

export async function getApplicationsForAdmin(
  status: (typeof ADMIN_STATUS_FILTERS)[number] | undefined,
) {
  return getPrismaClient().membershipApplication.findMany({
    where: status ? { status } : { status: { not: "DRAFT" } },
    orderBy: { submittedAt: status === "SUBMITTED" ? "asc" : "desc" },
    take: 100,
    select: {
      id: true,
      status: true,
      submittedAt: true,
      user: { select: { name: true, email: true } },
      category: { select: { name: true } },
    },
  });
}

export async function getApplicationForAdmin(id: string) {
  return getPrismaClient().membershipApplication.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      status: true,
      organization: true,
      motivation: true,
      submittedAt: true,
      reviewedAt: true,
      reviewNote: true,
      privacyAcceptedAt: true,
      reviewedBy: { select: { name: true } },
      user: {
        select: {
          name: true,
          email: true,
          emailVerified: true,
          phone: true,
          category: true,
          createdAt: true,
        },
      },
      category: { select: { name: true, feeXof: true, durationMonths: true } },
      membership: {
        select: { status: true, feeXof: true, startsAt: true, endsAt: true },
      },
    },
  });
}

/**
 * Adhésion active du membre, pour sa carte : statut actif et date de fin non
 * dépassée (une adhésion arrivée à échéance n’est pas encore marquée expirée).
 */
export async function getActiveMembershipCard(userId: string) {
  const now = new Date();
  return getPrismaClient().membership.findFirst({
    where: {
      userId,
      status: "ACTIVE",
      OR: [{ endsAt: null }, { endsAt: { gt: now } }],
    },
    orderBy: { startsAt: "desc" },
    select: {
      id: true,
      startsAt: true,
      endsAt: true,
      createdAt: true,
      category: { select: { name: true } },
      user: { select: { name: true } },
    },
  });
}

/** Numéro affiché sur la carte, stable pour une adhésion : IAC-2026-4F7K2Q. */
export function membershipNumber(membership: { id: string; startsAt: Date | null; createdAt: Date }) {
  const year = (membership.startsAt ?? membership.createdAt).getUTCFullYear();
  return `IAC-${year}-${membership.id.slice(-6).toUpperCase()}`;
}
