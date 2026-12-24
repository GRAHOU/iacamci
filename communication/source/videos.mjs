// node communication/source/videos.mjs [--apercu] : MP4 1080×1920 (Reels, TikTok, statuts WhatsApp).
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ouvrirChrome } from "./chrome.mjs";

const ici = fileURLToPath(new URL("./", import.meta.url));
const sortie = fileURLToPath(new URL("../videos/", import.meta.url));
const page = new URL("video.html", import.meta.url).href;
const apercu = process.argv.includes("--apercu");
const IPS = 30;
const c = await ouvrirChrome();
const image = async (t) => {
  await c.evaluer(`aller(${t})`);
  const r = await c.cdp("Page.captureScreenshot", { format: "jpeg", quality: 95 });
  return Buffer.from(r.data, "base64");
};
for (const nom of ["1-teaser", "2-pour-qui", "3-rejoindre"]) {
  await c.aller(`${page}?id=${nom}`, 1080, 1920);
  const duree = await c.evaluer("duree");
  if (apercu) {
    let t = 0;
    const scenes = await c.evaluer("S.map(s=>s.d)");
    for (const [i, d] of scenes.entries()) {
      writeFileSync(`${ici}apercu-${nom}-${i}.jpg`, await image(t + d - 0.1));
      t += d;
    }
    writeFileSync(`${ici}apercu-${nom}-t.jpg`, await image(scenes[0] + 0.12));
    continue;
  }
  const wav = `${ici}${nom}.wav`;
  execFileSync("python", [`${ici}musique.py`, wav, String(duree)]);
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(IPS), "-i", "-",
    "-i", wav, "-af", "loudnorm=I=-15:TP=-1.5", "-ar", "44100", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
    "-c:v", "libx264", "-crf", "19", "-preset", "slow", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-t", String(duree), `${sortie}${nom}.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < Math.round(duree * IPS); i++) {
    if (!ff.stdin.write(await image(i / IPS))) await once(ff.stdin, "drain");
  }
  ff.stdin.end();
  const [code] = await once(ff, "close");
  if (code) throw new Error(`ffmpeg : ${code}`);
  rmSync(wav);
  console.log(nom, duree, "s");
}
c.fermer();
