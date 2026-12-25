// node communication/source/videos.mjs [--apercu] [--son] [noms] : MP4 1080×1920 (Reels, TikTok, statuts WhatsApp).
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ouvrirChrome } from "./chrome.mjs";

const ici = fileURLToPath(new URL("./", import.meta.url));
const sortie = fileURLToPath(new URL("../videos/", import.meta.url));
const VIDEOS = {
  "1-teaser": "video.html", "2-pour-qui": "video.html", "3-rejoindre": "video.html",
  "4-erreur": "scenes3d.html", "5-prompt": "scenes3d.html", "6-urgence": "scenes3d.html",
  "7-comptes": "scenes3d.html", "8-a-quoi-ca-sert": "scenes3d.html",
};
const apercu = process.argv.includes("--apercu");
const sonSeul = process.argv.includes("--son"); // garde les images de la vidéo existante
const demandes = process.argv.slice(2).filter((a) => a in VIDEOS);
const IPS = 30;
// Phrases de voix/<nom>.mp3 : début, fin (en secondes) et moment dans la vidéo.
// Sans moment, il faut une phrase par scène, dans l'ordre.
const PHRASES = {
  "1-teaser": [[0, 2.5], [2.65, 3.95], [4.06, 5.45], [5.54, 6.92], [7.2, 9], [9.24, 12.66]],
  "2-pour-qui": [[0, 1.42], [1.64, 3.93], [4.11, 6.36], [6.62, 8.75], [8.99, 10.87], [11.06, 14.02]],
  "3-rejoindre": [[0, 2.38], [2.62, 4.12], [4.34, 6.9], [7.15, 10.62], [10.83, 13.32]],
  "4-erreur": [[0, 1.8, 0.15], [2.07, 5.8, 2.65], [6.08, 7.81, 8.15], [8.08, 9.28, 11.1], [9.56, 10.69, 12.45], [10.9, 11.6, 13.8], [11.8, 12.45, 14.55], [12.66, 12.93, 15.23]],
  "5-prompt": [[0, 1.27, 0.15], [1.53, 3.34, 3.6], [3.59, 4.56, 6.65], [4.78, 5.28, 9.9], [5.46, 6.8, 10.45], [7.07, 8.2, 12.1], [8.45, 10.12, 14.15], [10.38, 13, 17.15]],
  "6-urgence": [[0, 1.34, 0.15], [1.52, 3.04, 1.75], [3.17, 3.88, 4.1], [4.16, 5.24, 5.65], [5.41, 6.18, 7.2], [6.44, 6.99, 11.05], [7.12, 7.7, 11.6], [7.87, 8.35, 12.25], [8.57, 11.39, 14.15]],
  "7-comptes": [[0, 1.4], [1.68, 3.95], [4.12, 6.2], [6.36, 8.47], [8.6, 10.15]],
  "8-a-quoi-ca-sert": [[0, 1.97], [2.2, 4.2], [4.39, 7.04], [7.2, 8.71], [8.85, 11.27], [11.46, 14.2]],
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
  if (p && !p.every((x) => x[2] >= 0) && p.length !== debuts.length) throw new Error(`${nom} : ${p.length} phrases pour ${debuts.length} scènes`);
  const son = !p ? "[1:a]loudnorm=I=-15:TP=-1.5,aresample=44100,alimiter=limit=0.75:level=0[a]" : [
    `[2:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit=${p.length}${p.map((_, i) => `[s${i}]`).join("")}`,
    ...p.map(([d, f, quand], i) => `[s${i}]atrim=${d}:${f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st=${(f - d - 0.05).toFixed(2)}:d=0.05,adelay=${Math.round((quand ?? debuts[i] + 0.15) * 1000)}:all=1[p${i}]`),
    `${p.map((_, i) => `[p${i}]`).join("")}amix=inputs=${p.length}:normalize=0,apad=whole_dur=${duree},asplit[voix][cle]`,
    "[1:a]volume=0.5[mus];[mus][cle]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350[fond]",
    "[fond][voix]amix=inputs=2:normalize=0,loudnorm=I=-15:TP=-1.5,aresample=44100,alimiter=limit=0.75:level=0[a]",
  ].join(";");
  const mp4 = `${sortie}${nom}.mp4`, neuf = `${sortie}${nom}.tmp.mp4`;
  const entree = sonSeul ? ["-i", mp4] : ["-f", "image2pipe", "-c:v", "mjpeg", "-framerate", String(IPS), "-i", "-"];
  const images = sonSeul ? ["-map", "0:v", "-c:v", "copy"] : ["-map", "[v]", "-c:v", "libx264", "-crf", "19", "-preset", "slow",
    "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709"];
  const ff = spawn("ffmpeg", ["-v", "error", "-y", ...entree, "-i", wav, ...(p ? ["-i", voix] : []),
    "-filter_complex", son + (sonSeul ? "" : ";[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]"),
    ...images, "-map", "[a]", "-ar", "44100", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", "-t", String(duree), neuf],
  { stdio: ["pipe", "inherit", "inherit"] });
  const fini = once(ff, "close");
  for (let i = 0; !sonSeul && i < Math.round(duree * IPS); i++) {
    if (!ff.stdin.write(await image(i / IPS))) await once(ff.stdin, "drain");
  }
  ff.stdin.end();
  const [code] = await fini;
  if (code) throw new Error(`ffmpeg : ${code}`);
  renameSync(neuf, mp4);
  rmSync(wav);
  console.log(nom, duree, "s");
}
c.fermer();
