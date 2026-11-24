// Gera www/ a partir de src/simulado.html (a mesma página do artefato Simulado ADS).
// - Troca as fontes do Google por arquivos locais (o app funciona sem internet).
// - Inclui o Capacitor e o plugin App para o botão Voltar ("toque de novo para sair").
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const nm = (p) => join(root, "node_modules", p);
const www = join(root, "www");

rmSync(www, { recursive: true, force: true });
mkdirSync(join(www, "fonts"), { recursive: true });
mkdirSync(join(www, "js"), { recursive: true });

const fonts = [
  ["Bricolage Grotesque", "bricolage-grotesque", [600, 700]],
  ["IBM Plex Sans", "ibm-plex-sans", [400, 500, 600]],
  ["IBM Plex Mono", "ibm-plex-mono", [400, 500, 600]],
];
let faces = "";
for (const [family, pkg, weights] of fonts) {
  for (const w of weights) {
    for (const sub of ["latin", "latin-ext"]) {
      const file = `${pkg}-${sub}-${w}-normal.woff2`;
      copyFileSync(nm(`@fontsource/${pkg}/files/${file}`), join(www, "fonts", file));
      const range = sub === "latin"
        ? "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD"
        : "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF";
      faces += `@font-face{font-family:"${family}";font-style:normal;font-weight:${w};font-display:swap;src:url(fonts/${file}) format("woff2");unicode-range:${range}}\n`;
    }
  }
}

copyFileSync(nm("@capacitor/core/dist/capacitor.js"), join(www, "js", "capacitor.js"));
copyFileSync(nm("@capacitor/app/dist/plugin.js"), join(www, "js", "capacitor-app.js"));

let html = readFileSync(join(root, "src", "simulado.html"), "utf8");
const before = html.length;
html = html.replace(/<link rel="preconnect"[^>]*>\s*/g, "").replace(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>\s*/g, "");
if (html.length === before || /fonts\.g(oogleapis|static)/.test(html)) throw new Error("Não achei/removi os links de fonte do Google");

const nativeCss = `<style>
${faces}
html, body { overscroll-behavior: none; -webkit-tap-highlight-color: transparent; }
.app-toast {
  position: fixed; left: 50%; bottom: calc(24px + env(safe-area-inset-bottom, 0px)); z-index: 50;
  transform: translate(-50%, 12px); opacity: 0; pointer-events: none;
  padding: 10px 16px; border-radius: 999px; background: var(--ink); color: var(--bg);
  font-family: var(--font-body); font-size: 14px; font-weight: 500; white-space: nowrap;
  transition: opacity .18s, transform .18s;
}
.app-toast.on { opacity: 1; transform: translate(-50%, 0); }
@media (prefers-reduced-motion: reduce) { .app-toast { transition: none; } }
</style>`;

const nativeJs = `<div class="app-toast" id="app-toast" role="status" aria-live="polite"></div>
<script src="js/capacitor.js"></script>
<script src="js/capacitor-app.js"></script>
<script>
(function () {
  var cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform || !cap.isNativePlatform() || !window.capacitorApp) return;
  var App = window.capacitorApp.App, toast = document.getElementById("app-toast"), last = 0, timer;
  function show(msg) {
    toast.textContent = msg; toast.classList.add("on");
    clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove("on"); }, 2000);
  }
  App.addListener("backButton", function () {
    // 1) a seção "Matérias já concluídas" aberta funciona como camada: Voltar fecha.
    var box = document.getElementById("done-box");
    var selDone = document.querySelector("#tabs-done .tab[aria-selected='true']");
    if (box && box.open && !selDone) { box.open = false; return; }
    // 2) na tela principal: toque de novo para sair.
    var now = Date.now();
    if (now - last < 2000) { App.exitApp(); return; }
    last = now; show("Toque de novo para sair");
  });
})();
</script>`;

html = html.replace("</head>", nativeCss + "\n</head>");
html = html.replace(/<\/body>\s*<\/html>\s*$/, nativeJs + "\n</body></html>\n");
if (!html.includes('id="app-toast"')) throw new Error("Não consegui inserir o script nativo");

writeFileSync(join(www, "index.html"), html);
console.log("www/ gerado:", (html.length / 1024).toFixed(0) + " KB de HTML");
