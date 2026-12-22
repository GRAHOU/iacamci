import "server-only";

import { getPrismaClient } from "@/lib/db";

/**
 * Fichier CSV lisible par Excel en français : point-virgule comme séparateur,
 * encodage UTF-8 avec BOM, fins de ligne Windows.
 */
function escapeCell(value: string | number | null | undefined) {
  if (value === null || value === undefined) {
    return "";
  }
  let text = String(value);
  // Une cellule qui commence par = + - @ serait exécutée comme une formule par le tableur.
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }
  return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(header: string[], rows: (string | number | null | undefined)[][]) {
  const lines = [header, ...rows].map((row) => row.map(escapeCell).join(";"));
  return `﻿${lines.join("\r\n")}\r\n`;
}

const csvDateFormatter = new Intl.DateTimeFormat("fr-FR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "Africa/Abidjan",
});

export function csvDate(date: Date | null | undefined) {
  return date ? csvDateFormatter.format(date) : "";
}

/** Réponse de téléchargement, jamais mise en cache. */
export function csvResponse(filename: string, body: string) {
  const today = new Date().toISOString().slice(0, 10);
  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}-${today}.csv"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** Garde une trace de chaque export de données personnelles. */
export async function logExport(actorId: string, kind: string, rows: number, filters: Record<string, string>) {
  await getPrismaClient().auditLog.create({
    data: {
      actorId,
      action: `export.${kind}`,
      targetType: "Export",
      details: { rows, ...filters },
    },
  });
}

/** Au-delà, l’export est tronqué pour ne pas surcharger le serveur. */
export const EXPORT_MAX_ROWS = 5000;
