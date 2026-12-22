import "server-only";

import type { MembershipStatus, Prisma } from "@/generated/prisma/client";
import { getPrismaClient } from "@/lib/db";

export const MEMBER_FILTERS = [
  "ACTIVE",
  "PENDING_PAYMENT",
  "EXPIRED",
  "SUSPENDED",
] as const satisfies readonly MembershipStatus[];

export type MemberFilter = (typeof MEMBER_FILTERS)[number];

export const MEMBER_SEARCH_MAX = 100;

export function parseMemberFilter(value: unknown) {
  return (MEMBER_FILTERS as readonly unknown[]).includes(value)
    ? (value as MemberFilter)
    : undefined;
}

export function parseMemberSearch(value: unknown) {
  return typeof value === "string" ? value.trim().slice(0, MEMBER_SEARCH_MAX) : "";
}

/**
 * Une adhésion « active » dont la date de fin est passée est comptée comme
 * expirée, même si personne n’a encore changé son statut en base.
 */
export function membershipStatusWhere(
  status: MemberFilter,
  now = new Date(),
): Prisma.MembershipWhereInput {
  switch (status) {
    case "ACTIVE":
      return { status: "ACTIVE", OR: [{ endsAt: null }, { endsAt: { gt: now } }] };
    case "EXPIRED":
      return { OR: [{ status: "EXPIRED" }, { status: "ACTIVE", endsAt: { lte: now } }] };
    default:
      return { status };
  }
}

export function effectiveMembershipStatus(
  membership: { status: MembershipStatus; endsAt: Date | null },
  now = new Date(),
): MembershipStatus {
  return membership.status === "ACTIVE" && membership.endsAt && membership.endsAt <= now
    ? "EXPIRED"
    : membership.status;
}

export async function getMemberCounts() {
  const prisma = getPrismaClient();
  const now = new Date();
  const counts = await Promise.all(
    MEMBER_FILTERS.map((status) =>
      prisma.membership.count({ where: membershipStatusWhere(status, now) }),
    ),
  );
  return Object.fromEntries(
    MEMBER_FILTERS.map((status, index) => [status, counts[index]]),
  ) as Record<MemberFilter, number>;
}

export async function getMembersForAdmin({
  status,
  search,
  limit = 100,
}: {
  status: MemberFilter | undefined;
  search: string;
  limit?: number;
}) {
  const conditions: Prisma.MembershipWhereInput[] = [];
  if (status) {
    conditions.push(membershipStatusWhere(status));
  }
  if (search) {
    conditions.push({
      user: {
        OR: [
          { name: { contains: search, mode: "insensitive" } },
          { email: { contains: search, mode: "insensitive" } },
          { phone: { contains: search } },
        ],
      },
    });
  }

  return getPrismaClient().membership.findMany({
    where: { AND: conditions },
    orderBy: { createdAt: "desc" },
    take: limit,
    select: {
      id: true,
      status: true,
      feeXof: true,
      startsAt: true,
      endsAt: true,
      createdAt: true,
      applicationId: true,
      user: { select: { name: true, email: true, phone: true } },
      category: { select: { name: true } },
    },
  });
}
