// node communication/source/couverture.mjs : couverture Facebook 1640×720.
import { writeFileSync } from "node:fs";
import { ouvrirChrome } from "./chrome.mjs";

const c = await ouvrirChrome();
await c.aller(new URL("couverture.html", import.meta.url).href, 1640, 720);
const png = await c.cdp("Page.captureScreenshot", { format: "png" });
writeFileSync(new URL("../logo/couverture-facebook.png", import.meta.url), Buffer.from(png.data, "base64"));
c.fermer();
