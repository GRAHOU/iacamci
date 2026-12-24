import { ouvrirChrome } from "./chrome.mjs"; import {writeFileSync} from "node:fs";
const c=await ouvrirChrome();const ids=process.argv.slice(2);
for(const n of ids){await c.aller(new URL("scenes3d.html",import.meta.url).href+"?id="+n,1080,1920);
await c.evaluer("window.pret");const S=await c.evaluer("S");let i=0;
for(const s of S){for(const f of (process.env.F??".35,.93").split(",").map(Number)){const t=s.t0+s.d*f,a=Date.now();const b=await c.evaluer(`boites(${t})`);const ms=Date.now()-a;
const r=await c.cdp("Page.captureScreenshot",{format:"jpeg",quality:92});writeFileSync(`tmp-${n}-${String(i++).padStart(2,0)}.jpg`,Buffer.from(r.data,"base64"));
console.log(n,t.toFixed(2),ms+"ms",b.filter(x=>x[1]<30||x[2]>1050||x[3]<130||x[4]>1700).map(x=>x.join(" ")).join(" | "));}}}
c.fermer();
