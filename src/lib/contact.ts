import "server-only";

import { getPrismaClient } from "@/lib/db";
import type { ContactMessageStatus } from "@/generated/prisma/client";

export const CONTACT_LIMITS = {
  name: 100,
  email: 254,
  messageMin: 20,
  messageMax: 2000,
} as const;

/** Au-delà, une même adresse ne peut plus écrire pendant 24 h. */
export const CONTACT_DAILY_LIMIT = 3;

export const CONTACT_SUBJECTS = [
  { value: "formations", label: "Les formations" },
  { value: "adhesion", label: "L’adhésion" },
  { value: "evenements", label: "Les événements" },
  { value: "presse", label: "Presse et médias" },
  { value: "autre", label: "Autre question" },
] as const;

export function contactSubjectLabel(value: string) {
  return CONTACT_SUBJECTS.find((subject) => subject.value === value)?.label ?? "Autre question";
}

export function isContactSubject(value: string) {
  return CONTACT_SUBJECTS.some((subject) => subject.value === value);
}

export const CONTACT_STATUSES = [
  "NEW",
  "ANSWERED",
  "ARCHIVED",
] as const satisfies readonly ContactMessageStatus[];

export const contactStatusLabels: Record<ContactMessageStatus, string> = {
  NEW: "Nouveau",
  ANSWERED: "Répondu",
  ARCHIVED: "Archivé",
};

export function isContactStatus(value: string): value is ContactMessageStatus {
  return (CONTACT_STATUSES as readonly string[]).includes(value);
}

export function parseContactStatusFilter(value: string | string[] | undefined) {
  return typeof value === "string" && isContactStatus(value) ? value : undefined;
}

export async function getContactCounts() {
  const groups = await getPrismaClient().contactMessage.groupBy({
    by: ["status"],
    _count: { _all: true },
  });
  const counts: Partial<Record<ContactMessageStatus, number>> = {};
  for (const group of groups) {
    counts[group.status] = group._count._all;
  }
  return counts;
}

export function getContactMessages(status?: ContactMessageStatus) {
  return getPrismaClient().contactMessage.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      name: true,
      email: true,
      subject: true,
      message: true,
      status: true,
      createdAt: true,
      handledAt: true,
      handledBy: { select: { name: true } },
    },
  });
}
