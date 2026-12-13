"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { CATEGORY_LIMITS as LIMITS, isValidSlug, slugify } from "@/lib/categories";
import { getPrismaClient } from "@/lib/db";

export type CategoryFormFields = {
  name: string;
  slug: string;
  description: string;
  feeXof: string;
  durationMonths: string;
  isActive: boolean;
};

export type CategoryFormState = {
  error?: string;
  fields?: CategoryFormFields;
};

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

/** Accepte « 15 000 » ou « 15000 » ; refuse les décimales et les nombres négatifs. */
function parseWholeNumber(value: string) {
  const compact = value.replace(/[\s  ]/g, "");
  return /^\d{1,9}$/.test(compact) ? Number(compact) : null;
}

function validate(fields: CategoryFormFields) {
  if (fields.name.length < LIMITS.nameMin || fields.name.length > LIMITS.nameMax) {
    return { error: `Le nom doit contenir entre ${LIMITS.nameMin} et ${LIMITS.nameMax} caractères.` };
  }
  if (!isValidSlug(fields.slug)) {
    return {
      error:
        "L’identifiant ne peut contenir que des lettres minuscules sans accent, des chiffres et des tirets.",
    };
  }
  if (fields.description.length > LIMITS.descriptionMax) {
    return { error: `La description ne doit pas dépasser ${LIMITS.descriptionMax} caractères.` };
  }
  const feeXof = parseWholeNumber(fields.feeXof);
  if (feeXof === null || feeXof > LIMITS.feeMax) {
    return { error: "Indiquez une cotisation en francs CFA, sans décimales (0 pour une adhésion gratuite)." };
  }
  const durationMonths = parseWholeNumber(fields.durationMonths);
  if (
    durationMonths === null ||
    durationMonths < LIMITS.durationMin ||
    durationMonths > LIMITS.durationMax
  ) {
    return {
      error: `La durée doit être comprise entre ${LIMITS.durationMin} et ${LIMITS.durationMax} mois.`,
    };
  }
  return { feeXof, durationMonths };
}

function isUniqueConstraintError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "P2002";
}

class CategoryNotFoundError extends Error {}

export async function saveCategory(
  _previousState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const admin = await requireAdmin();

  const id = getStringField(formData, "id");
  const name = getStringField(formData, "name").trim().replace(/\s+/g, " ");
  const rawSlug = getStringField(formData, "slug").trim().toLowerCase();
  const fields: CategoryFormFields = {
    name,
    slug: rawSlug || slugify(name),
    description: getStringField(formData, "description").trim(),
    feeXof: getStringField(formData, "feeXof").trim(),
    durationMonths: getStringField(formData, "durationMonths").trim(),
    isActive: formData.get("isActive") === "on",
  };

  const result = validate(fields);
  if ("error" in result) {
    return { error: result.error, fields };
  }

  const data = {
    name: fields.name,
    slug: fields.slug,
    description: fields.description || null,
    feeXof: result.feeXof,
    durationMonths: result.durationMonths,
    isActive: fields.isActive,
  };

  try {
    await getPrismaClient().$transaction(async (tx) => {
      if (id) {
        const previous = await tx.membershipCategory.findUnique({
          where: { id },
          select: { name: true, slug: true, feeXof: true, durationMonths: true, isActive: true },
        });
        if (!previous) {
          throw new CategoryNotFoundError();
        }
        await tx.membershipCategory.update({ where: { id }, data, select: { id: true } });
        await tx.auditLog.create({
          data: {
            actorId: admin.id,
            action: "membership_category.updated",
            targetType: "MembershipCategory",
            targetId: id,
            details: {
              before: previous,
              after: {
                name: data.name,
                slug: data.slug,
                feeXof: data.feeXof,
                durationMonths: data.durationMonths,
                isActive: data.isActive,
              },
            },
          },
        });
      } else {
        const created = await tx.membershipCategory.create({ data, select: { id: true } });
        await tx.auditLog.create({
          data: {
            actorId: admin.id,
            action: "membership_category.created",
            targetType: "MembershipCategory",
            targetId: created.id,
            details: { name: data.name, feeXof: data.feeXof, durationMonths: data.durationMonths },
          },
        });
      }
    });
  } catch (error) {
    if (error instanceof CategoryNotFoundError) {
      return { error: "Cette catégorie n’existe plus. Rechargez la liste des catégories.", fields };
    }
    if (isUniqueConstraintError(error)) {
      return { error: "Une autre catégorie porte déjà ce nom ou cet identifiant.", fields };
    }
    const errorType = error instanceof Error ? error.name : "Unknown error";
    console.error(`Membership category save failed (${errorType})`);
    return {
      error: "Le service est momentanément indisponible. Réessayez dans quelques instants.",
      fields,
    };
  }

  revalidatePath("/admin/categories");
  redirect(`/admin/categories?categorie=${id ? "modifiee" : "creee"}`);
}

/** Ouvre ou ferme une catégorie aux nouvelles demandes, sans toucher aux adhésions existantes. */
export async function setCategoryActive(formData: FormData) {
  const admin = await requireAdmin();
  const id = getStringField(formData, "id");
  const active = getStringField(formData, "active");
  if (!id || (active !== "true" && active !== "false")) {
    return;
  }
  const isActive = active === "true";

  await getPrismaClient().$transaction(async (tx) => {
    const updated = await tx.membershipCategory.updateMany({
      where: { id, isActive: !isActive },
      data: { isActive },
    });
    if (updated.count !== 1) {
      return;
    }
    await tx.auditLog.create({
      data: {
        actorId: admin.id,
        action: `membership_category.${isActive ? "activated" : "deactivated"}`,
        targetType: "MembershipCategory",
        targetId: id,
      },
    });
  });

  revalidatePath("/admin/categories");
  redirect("/admin/categories");
}
