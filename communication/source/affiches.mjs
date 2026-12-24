// node communication/source/affiches.mjs : PNG 1080×1350 (réseaux) et PDF A3 (impression, import Canva).
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ouvrirChrome } from "./chrome.mjs";

const noms = ["1-bientot", "2-etudiants", "3-professionnels", "4-entrepreneurs", "5-parcours", "6-communaute"];
const sortie = fileURLToPath(new URL("../affiches/", import.meta.url));
const page = new URL("affiche.html", import.meta.url).href;
const c = await ouvrirChrome();
for (const nom of noms) {
  await c.aller(`${page}?id=${nom}&h=1350`, 1080, 1350);
  const png = await c.cdp("Page.captureScreenshot", { format: "png" });
  writeFileSync(`${sortie}${nom}.png`, Buffer.from(png.data, "base64"));
  await c.aller(`${page}?id=${nom}&h=1531`, 1080, 1531);
  const pdf = await c.cdp("Page.printToPDF", {
    printBackground: true, paperWidth: 11.693, paperHeight: 16.535, scale: 1.0393,
    marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0, pageRanges: "1",
  });
  writeFileSync(`${sortie}${nom}-A3.pdf`, Buffer.from(pdf.data, "base64"));
  console.log(nom);
}
c.fermer();
