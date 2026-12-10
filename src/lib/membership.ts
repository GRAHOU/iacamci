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
