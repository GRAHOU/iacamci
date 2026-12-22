import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { csvDate, csvResponse, EXPORT_MAX_ROWS, logExport, toCsv } from "@/lib/csv";
import { getPrismaClient } from "@/lib/db";
import { applicationStatusLabels, parseStatusFilter } from "@/lib/membership";

/** Demandes d’adhésion en CSV, avec le même filtre de statut que /admin/adhesions. */
export async function GET(request: NextRequest) {
  const admin = await requireAdmin();
  const status = parseStatusFilter(request.nextUrl.searchParams.get("statut"));

  const applications = await getPrismaClient().membershipApplication.findMany({
    where: status ? { status } : { status: { not: "DRAFT" } },
    orderBy: { submittedAt: "desc" },
    take: EXPORT_MAX_ROWS,
    select: {
      status: true,
      organization: true,
      submittedAt: true,
      reviewedAt: true,
      user: { select: { name: true, email: true, phone: true } },
      category: { select: { name: true } },
      reviewedBy: { select: { name: true } },
    },
  });

  const body = toCsv(
    ["Nom", "E-mail", "Téléphone", "Catégorie", "Organisation", "Statut", "Envoyée le", "Examinée le", "Examinée par"],
    applications.map((application) => [
      application.user.name,
      application.user.email,
      application.user.phone,
      application.category.name,
      application.organization,
      applicationStatusLabels[application.status],
      csvDate(application.submittedAt),
      csvDate(application.reviewedAt),
      application.reviewedBy?.name,
    ]),
  );

  await logExport(admin.id, "applications", applications.length, status ? { statut: status } : {});
  return csvResponse("adhesions-iacamci", body);
}
