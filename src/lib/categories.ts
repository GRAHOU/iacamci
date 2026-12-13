import "server-only";

import { getPrismaClient } from "@/lib/db";

export const CATEGORY_LIMITS = {
  nameMin: 2,
  nameMax: 60,
  slugMax: 60,
  descriptionMax: 500,
  feeMax: 10_000_000,
  durationMin: 1,
  durationMax: 60,
} as const;

/** « Étudiant & jeune » → « etudiant-jeune » : identifiant lisible pour les URL. */
export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, CATEGORY_LIMITS.slugMax)
    .replace(/-+$/g, "");
}

export function isValidSlug(value: string) {
  return value.length > 0 && value.length <= CATEGORY_LIMITS.slugMax && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export async function getCategoriesForAdmin() {
  return getPrismaClient().membershipCategory.findMany({
    orderBy: [{ isActive: "desc" }, { feeXof: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      feeXof: true,
      durationMonths: true,
      isActive: true,
      _count: { select: { applications: true, memberships: true } },
    },
  });
}

export async function getCategoryForAdmin(id: string) {
  return getPrismaClient().membershipCategory.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      feeXof: true,
      durationMonths: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      _count: { select: { applications: true, memberships: true } },
    },
  });
}
