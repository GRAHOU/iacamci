import "server-only";

import { getPrismaClient } from "@/lib/db";
import type {
  OpportunityInterest,
  OpportunityRequestStatus,
} from "@/generated/prisma/client";

export const OPPORTUNITY_LIMITS = {
  organization: 120,
  contactName: 100,
  email: 254,
  phone: 30,
  messageMin: 20,
  messageMax: 2000,
} as const;

/** Au-delà, une même adresse ne peut plus envoyer de demande pendant 24 h. */
export const OPPORTUNITY_DAILY_LIMIT = 3;

export const OPPORTUNITY_INTERESTS = [
  "RECRUITMENT",
  "INTERNSHIP",
  "PARTNERSHIP",
  "SPONSORSHIP",
  "PROJECT",
  "OTHER",
] as const satisfies readonly OpportunityInterest[];

export const opportunityInterestLabels: Record<OpportunityInterest, string> = {
  RECRUITMENT: "Recruter des talents",
  INTERNSHIP: "Proposer des stages",
  PARTNERSHIP: "Devenir partenaire",
  SPONSORSHIP: "Soutenir ou parrainer",
  PROJECT: "Confier un projet",
  OTHER: "Autre",
};

export const OPPORTUNITY_STATUSES = [
  "NEW",
  "CONTACTED",
  "CLOSED",
] as const satisfies readonly OpportunityRequestStatus[];

export const opportunityStatusLabels: Record<OpportunityRequestStatus, string> = {
  NEW: "Nouvelle",
  CONTACTED: "Contactée",
  CLOSED: "Clôturée",
};

export function isOpportunityInterest(value: string): value is OpportunityInterest {
  return (OPPORTUNITY_INTERESTS as readonly string[]).includes(value);
}

export function isOpportunityStatus(value: string): value is OpportunityRequestStatus {
  return (OPPORTUNITY_STATUSES as readonly string[]).includes(value);
}

export function parseOpportunityStatusFilter(value: string | string[] | undefined) {
  return typeof value === "string" && isOpportunityStatus(value) ? value : undefined;
}

export async function getOpportunityCounts() {
  const groups = await getPrismaClient().opportunityRequest.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const counts: Partial<Record<OpportunityRequestStatus, number>> = {};
  for (const group of groups) {
    counts[group.status] = group._count._all;
  }
  return counts;
}

export function getOpportunityRequests(status?: OpportunityRequestStatus) {
  return getPrismaClient().opportunityRequest.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      organization: true,
      contactName: true,
      email: true,
      phone: true,
      interest: true,
      message: true,
      status: true,
      createdAt: true,
      handledAt: true,
      handledBy: { select: { name: true } },
    },
  });
}
