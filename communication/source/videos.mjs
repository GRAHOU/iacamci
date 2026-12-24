// node communication/source/videos.mjs [--apercu] [noms] : MP4 1080×1920 (Reels, TikTok, statuts WhatsApp).
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ouvrirChrome } from "./chrome.mjs";

const ici = fileURLToPath(new URL("./", import.meta.url));
const sortie = fileURLToPath(new URL("../videos/", import.meta.url));
const VIDEOS = {
  "1-teaser": "video.html", "2-pour-qui": "video.html", "3-rejoindre": "video.html",
  "4-erreur": "scenes3d.html", "5-prompt": "scenes3d.html", "6-urgence": "scenes3d.html",
};
const apercu = process.argv.includes("--apercu");
const demandes = process.argv.slice(2).filter((a) => a in VIDEOS);
const IPS = 30;
// Phrases de voix/<nom>.mp3 (début, fin en secondes) : une par scène, dans l'ordre.
const PHRASES = {
  "1-teaser": [[0, 2.5], [2.65, 3.95], [4.06, 5.45], [5.54, 6.92], [7.2, 9], [9.24, 12.66]],
  "2-pour-qui": [[0, 1.42], [1.64, 3.93], [4.11, 6.36], [6.62, 8.75], [8.99, 10.87], [11.06, 14.02]],
  "3-rejoindre": [[0, 2.38], [2.62, 4.12], [4.34, 6.9], [7.15, 10.62], [10.83, 13.32]],
};
const c = await ouvrirChrome();
const image = async (t) => {
  await c.evaluer(`aller(${t})`);
  const r = await c.cdp("Page.captureScreenshot", { format: "jpeg", quality: 95 });
  return Buffer.from(r.data, "base64");
};
for (const nom of demandes.length ? demandes : Object.keys(VIDEOS)) {
  await c.aller(`${new URL(VIDEOS[nom], import.meta.url).href}?id=${nom}`, 1080, 1920);
  await c.evaluer("window.pret"); // scènes 3D : police et décors chargés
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
  execFileSync("python", [`${ici}musique.py`, wav, String(duree), await c.evaluer("JSON.stringify(window.bruitages??{sons:[],calme:[]})")]);
  // Chaque phrase part 0,15 s après sa scène ; la musique baisse pendant que la voix parle.
  const debuts = await c.evaluer("S.map(s=>s.t0)");
  const voix = `${ici}voix/${nom}.mp3`;
  const p = existsSync(voix) ? PHRASES[nom] : null;
  if (p && p.length !== debuts.length) throw new Error(`${nom} : ${p.length} phrases pour ${debuts.length} scènes`);
  const son = !p ? "[1:a]loudnorm=I=-15:TP=-1.5[a]" : [
    `[2:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=${p.length}${p.map((_, i) => `[s${i}]`).join("")}`,
    ...p.map(([d, f], i) => `[s${i}]atrim=${d}:${f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${(f - d - 0.05).toFixed(2)}:d=0.05,adelay=${Math.round((debuts[i] + 0.15) * 1000)}:all=1[p${i}]`),
    `${p.map((_, i) => `[p${i}]`).join("")}amix=inputs=${p.length}:normalize=0,apad=whole_dur=${duree},asplit[voix][cle]`,
    "[1:a]volume=0.5[mus];[mus][cle]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350[fond]",
    "[fond][voix]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-1.5[a]",
  ].join(";");
  const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(IPS), "-i", "-",
    "-i", wav, ...(p ? ["-i", voix] : []), "-filter_complex", `${son};[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]`,
    "-map", "[v]", "-map", "[a]", "-ar", "44100",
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
