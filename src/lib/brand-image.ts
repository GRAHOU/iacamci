import "server-only";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

/** Le symbole du logo, en data URI, pour les images générées (aperçu de partage, icônes). */
export async function getBrandSymbolDataUri() {
  const file = await readFile(join(process.cwd(), "public/ia-camp-ci-symbol.png"));
  return `data:image/png;base64,${file.toString("base64")}`;
}

export const BRAND_GRADIENT =
  "linear-gradient(90deg, #2f7bff 0%, #f7891f 32%, #ffc61a 50%, #2fd36a 68%, #a35cff 100%)";
