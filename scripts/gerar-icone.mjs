// Gera assets/ (ícone e splash) desenhando em HTML. Depois: npm run icons
import { execSync } from "node:child_process";
import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const { chromium } = require(execSync("npm root -g").toString().trim() + "/playwright");
const data = (f) => "data:font/woff2;base64," + readFileSync(join(root, "www/fonts", f)).toString("base64");
const font = data("bricolage-grotesque-latin-700-normal.woff2");
const mono = data("ibm-plex-mono-latin-600-normal.woff2");
const BLUE = "#2445A8";
const mark = (s, color) => `
<div style="display:grid;place-items:center;gap:${s*0.03}px">
  <div style="font:700 ${s*0.34}px/0.9 B;color:${color};letter-spacing:-0.02em">ADS</div>
  <div style="display:flex;gap:${s*0.035}px;margin-top:${s*0.02}px">
    ${[1,1,0,1,1].map(ok=>`<span style="width:${s*0.075}px;height:${s*0.075}px;border-radius:50%;background:${ok?'#5DCB90':'#F28579'}"></span>`).join("")}
  </div>
</div>`;
const page = (w, h, bg, inner) => `<html><head><style>
@font-face{font-family:B;src:url(${font})}@font-face{font-family:M;src:url(${mono})}
html,body{margin:0;width:${w}px;height:${h}px;background:${bg}}
body{display:grid;place-items:center}</style></head><body>${inner}</body></html>`;
const b = await chromium.launch();
async function shot(name, w, h, html, transparent = false) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(root, "assets", name), omitBackground: transparent });
  await p.close();
}
await shot("icon-only.png", 1024, 1024, page(1024, 1024, BLUE, mark(1024, "#fff")));
// primeiro plano do ícone adaptativo: desenho dentro da área segura (66%)
await shot("icon-foreground.png", 1024, 1024, page(1024, 1024, "transparent", mark(1024 * 0.74, "#fff")), true);
await shot("icon-background.png", 1024, 1024, page(1024, 1024, BLUE, ""));
const badge = (bg) => `<div style="width:520px;height:520px;border-radius:120px;background:${BLUE};display:grid;place-items:center">${mark(520, "#fff")}</div>`;
await shot("splash.png", 2732, 2732, page(2732, 2732, "#EDF1F2", badge()));
await shot("splash-dark.png", 2732, 2732, page(2732, 2732, "#0E1419", badge()));
await b.close();
console.log("assets/ gerado");
