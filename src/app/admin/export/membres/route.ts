import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { csvDate, csvResponse, EXPORT_MAX_ROWS, logExport, toCsv } from "@/lib/csv";
import {
  effectiveMembershipStatus,
  getMembersForAdmin,
  parseMemberFilter,
  parseMemberSearch,
} from "@/lib/members";
import { membershipStatusLabels } from "@/lib/membership";

/** Liste des membres en CSV, avec les mêmes filtres que la page /admin/membres. */
export async function GET(request: NextRequest) {
  const admin = await requireAdmin();
  const params = request.nextUrl.searchParams;
  const status = parseMemberFilter(params.get("statut") ?? undefined);
  const search = parseMemberSearch(params.get("q") ?? undefined);

  const members = await getMembersForAdmin({ status, search, limit: EXPORT_MAX_ROWS });
  const now = new Date();
  const body = toCsv(
    ["Nom", "E-mail", "Téléphone", "Catégorie", "Statut", "Cotisation (XOF)", "Début", "Fin", "Acceptée le"],
    members.map((member) => [
      member.user.name,
      member.user.email,
      member.user.phone,
      member.category.name,
      membershipStatusLabels[effectiveMembershipStatus(member, now)],
      member.feeXof,
      csvDate(member.startsAt),
      csvDate(member.endsAt),
      csvDate(member.createdAt),
    ]),
  );

  await logExport(admin.id, "members", members.length, {
    ...(status ? { statut: status } : {}),
    ...(search ? { recherche: search } : {}),
  });
  return csvResponse("membres-iacamci", body);
}
