// Pilote Chrome sans fenêtre (protocole DevTools) pour photographier les pages.
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const CHROME = process.env.CHROME ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";

export async function ouvrirChrome() {
  const profil = mkdtempSync(path.join(tmpdir(), "iacamci-"));
  const chrome = spawn(CHROME, [
    "--headless=new", "--remote-debugging-port=0", "--allow-file-access-from-files",
    "--hide-scrollbars", "--no-first-run", `--user-data-dir=${profil}`, "about:blank",
  ]);
  const port = await new Promise((ok) => {
    let texte = "";
    chrome.stderr.on("data", (d) => {
      texte += d;
      const m = texte.match(/ws:\/\/[^:]+:(\d+)\//);
      if (m) ok(m[1]);
    });
  });
  const cible = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((c) => c.type === "page");
  const ws = new WebSocket(cible.webSocketDebuggerUrl);
  await new Promise((ok) => (ws.onopen = ok));
  let id = 0;
  const attente = new Map();
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (!m.id) return;
    const { ok, ko } = attente.get(m.id);
    attente.delete(m.id);
    if (m.error) ko(new Error(m.error.message));
    else ok(m.result);
  };
  const cdp = (method, params = {}) =>
    new Promise((ok, ko) => {
      attente.set(++id, { ok, ko });
      ws.send(JSON.stringify({ id, method, params }));
    });
  const evaluer = async (expression) => {
    const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails));
    return r.result.value;
  };
  const aller = async (url, width, height) => {
    await cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    await cdp("Page.navigate", { url });
    await new Promise((ok) => setTimeout(ok, 700));
    const casse = await evaluer(`(async()=>{
      if(document.readyState!=="complete") await new Promise(r=>addEventListener("load",r));
      await Promise.all(["900 40px Montserrat","800 40px Montserrat","600 40px Poppins","700 40px Poppins"].map(f=>document.fonts.load(f)));
      const im=[...document.images]; await Promise.all(im.map(i=>i.decode().catch(()=>{})));
      return im.filter(i=>!i.naturalWidth).map(i=>i.src).concat(document.fonts.check("900 40px Montserrat")?[]:["police"]);})()`);
    if (casse.length) throw new Error("Non chargé : " + casse.join(", "));
  };
  return { cdp, evaluer, aller, fermer: () => { ws.close(); chrome.kill(); } };
}
