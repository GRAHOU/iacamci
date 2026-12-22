import type { NextRequest } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { csvDate, csvResponse, logExport, toCsv } from "@/lib/csv";
import { getTrainingSessionForAdmin } from "@/lib/training";
import { slugify } from "@/lib/categories";

/** Inscrits d’une session de formation en CSV. */
export async function GET(request: NextRequest) {
  const admin = await requireAdmin();
  const id = request.nextUrl.searchParams.get("session");
  const session = id ? await getTrainingSessionForAdmin(id) : null;
  if (!session) {
    return new Response("Session introuvable.", { status: 404 });
  }

  const body = toCsv(
    ["Nom", "E-mail", "Téléphone", "Inscrit le"],
    session.registrations.map((registration) => [
      registration.user.name,
      registration.user.email,
      registration.user.phone,
      csvDate(registration.createdAt),
    ]),
  );

  await logExport(admin.id, "registrations", session.registrations.length, { session: session.id });
  return csvResponse(`inscrits-${slugify(session.title) || "session"}`, body);
}
