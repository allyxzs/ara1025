// pagina.ts — trilingual (EN default / PT / ES) dark soil-profile UI.
// Terracotta accent, glass cards, strata hero. No CDN, no external assets.
import type { SoilReport } from "./soil.ts";

export const I18N: Record<"en" | "pt" | "es", Record<string, string>> = {
  en: {
    title: "Soil Monitor", subtitle: "Soil indicators and alerts, layer by layer — local and private.",
    overall: "Overall soil health", profile: "Soil profile", alerts: "Alerts",
    noAlerts: "No alerts — all layers within thresholds.", moisture: "Moisture", ph: "pH",
    organicMatter: "Organic matter", temperature: "Temperature", score: "Score", layer: "Layer",
    trend: "Trend", readings: "readings", improving: "improving", stable: "stable", declining: "declining",
    excellent: "excellent", good: "good", fair: "fair", poor: "poor", critical: "critical", warning: "warning",
    dry: "Dry soil", "very-dry": "Very dry soil", waterlogged: "Waterlogged soil", acidic: "Acidic soil",
    alkaline: "Alkaline soil", "low-organic-matter": "Low organic matter", hot: "Hot soil", cold: "Cold soil",
    averages: "Averages (latest per layer)", site: "Site", reference: "Reference date", threshold: "threshold",
    analyzeTitle: "Analyze your readings", analyzeHelp: "Paste JSON with a readings array (layer, date, moisture, ph, organicMatter, temperature). It is analyzed only on this machine.",
    analyzeBtn: "Analyze readings", demoBtn: "Load demo", error: "Could not analyze: ",
    disclaimer: "Honest limit: indicators and thresholds only — this does not replace laboratory soil analysis or agronomic advice.",
    footerLocal: "Runs only on 127.0.0.1:10250 · zero dependencies · no telemetry · nothing leaves this machine.",
  },
  pt: {
    title: "Monitor de Solo", subtitle: "Indicadores e alertas do solo, camada por camada — local e privado.",
    overall: "Saúde geral do solo", profile: "Perfil do solo", alerts: "Alertas",
    noAlerts: "Sem alertas — todas as camadas dentro dos limiares.", moisture: "Umidade", ph: "pH",
    organicMatter: "Matéria orgânica", temperature: "Temperatura", score: "Nota", layer: "Camada",
    trend: "Tendência", readings: "leituras", improving: "melhorando", stable: "estável", declining: "piorando",
    excellent: "excelente", good: "boa", fair: "regular", poor: "fraca", critical: "crítica", warning: "aviso",
    dry: "Solo seco", "very-dry": "Solo muito seco", waterlogged: "Solo encharcado", acidic: "Solo ácido",
    alkaline: "Solo alcalino", "low-organic-matter": "Matéria orgânica baixa", hot: "Solo quente", cold: "Solo frio",
    averages: "Médias (última leitura por camada)", site: "Local", reference: "Data de referência", threshold: "limiar",
    analyzeTitle: "Analise suas leituras", analyzeHelp: "Cole um JSON com um array readings (layer, date, moisture, ph, organicMatter, temperature). A análise acontece só nesta máquina.",
    analyzeBtn: "Analisar leituras", demoBtn: "Carregar demo", error: "Não foi possível analisar: ",
    disclaimer: "Limite honesto: só indicadores e limiares — não substitui análise laboratorial de solo nem orientação agronômica.",
    footerLocal: "Roda só em 127.0.0.1:10250 · zero dependências · sem telemetria · nada sai desta máquina.",
  },
  es: {
    title: "Monitor de Suelo", subtitle: "Indicadores y alertas del suelo, capa por capa — local y privado.",
    overall: "Salud general del suelo", profile: "Perfil del suelo", alerts: "Alertas",
    noAlerts: "Sin alertas — todas las capas dentro de los umbrales.", moisture: "Humedad", ph: "pH",
    organicMatter: "Materia orgánica", temperature: "Temperatura", score: "Nota", layer: "Capa",
    trend: "Tendencia", readings: "lecturas", improving: "mejorando", stable: "estable", declining: "empeorando",
    excellent: "excelente", good: "buena", fair: "regular", poor: "débil", critical: "crítica", warning: "aviso",
    dry: "Suelo seco", "very-dry": "Suelo muy seco", waterlogged: "Suelo anegado", acidic: "Suelo ácido",
    alkaline: "Suelo alcalino", "low-organic-matter": "Materia orgánica baja", hot: "Suelo caliente", cold: "Suelo frío",
    averages: "Promedios (última lectura por capa)", site: "Sitio", reference: "Fecha de referencia", threshold: "umbral",
    analyzeTitle: "Analiza tus lecturas", analyzeHelp: "Pega un JSON con un array readings (layer, date, moisture, ph, organicMatter, temperature). El análisis ocurre solo en esta máquina.",
    analyzeBtn: "Analizar lecturas", demoBtn: "Cargar demo", error: "No se pudo analizar: ",
    disclaimer: "Límite honesto: solo indicadores y umbrales — no sustituye el análisis de suelo en laboratorio ni el asesoramiento agronómico.",
    footerLocal: "Funciona solo en 127.0.0.1:10250 · cero dependencias · sin telemetría · nada sale de esta máquina.",
  },
};

const EXAMPLE = {
  site: "My plot",
  readings: [
    { layer: "0-10", date: "2026-12-17", moisture: 26, ph: 6.4, organicMatter: 3.4, temperature: 21 },
    { layer: "10-30", date: "2026-12-17", moisture: 29, ph: 6.6, organicMatter: 2.1, temperature: 19 },
    { layer: "30-60", date: "2026-12-17", moisture: 34, ph: 6.9, organicMatter: 1.2, temperature: 17 },
  ],
};

export function paginaHtml(demo: SoilReport): string {
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 1025 · Soil Monitor</title>
<style>
*{box-sizing:border-box} body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;color:#f5e9dd;
background:radial-gradient(900px 500px at 85% -10%,#e0785033,transparent 60%),radial-gradient(700px 500px at -10% 110%,#7fae4c26,transparent 55%),linear-gradient(160deg,#1d130c,#120c08 60%,#0d0906);min-height:100vh}
.wrap{max-width:1180px;margin:0 auto;padding:26px 18px 40px}
header{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;justify-content:space-between}
h1{margin:0;font-size:clamp(28px,5vw,44px);letter-spacing:-.02em} h1 .num{color:#e07850}
.sub{color:#c9a98c;margin:6px 0 0;max-width:560px;line-height:1.45}
.langs{display:flex;gap:6px;flex-wrap:wrap;background:#ffffff10;border:1px solid #ffffff1f;border-radius:999px;padding:5px;backdrop-filter:blur(10px)}
.langs button{border:0;cursor:pointer;border-radius:999px;padding:8px 16px;font-weight:700;background:transparent;color:#c9a98c}
.langs button.on{background:#e07850;color:#1d1008;box-shadow:0 0 18px #e0785066}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:18px;margin-top:22px}
.card{background:linear-gradient(165deg,#ffffff14,#ffffff08);border:1px solid #ffffff1f;border-radius:22px;padding:20px;backdrop-filter:blur(12px);box-shadow:0 18px 40px #00000055}
.card h2{margin:0 0 14px;font-size:15px;text-transform:uppercase;letter-spacing:.12em;color:#e8b48f}
.big{font-size:72px;font-weight:800;line-height:1;color:#ffb38a;text-shadow:0 0 28px #e0785055}
.big small{font-size:22px;color:#c9a98c}
.pill{display:inline-block;border-radius:999px;padding:4px 12px;background:#e0785026;border:1px solid #e0785066;color:#ffb38a;font-weight:700;font-size:13px}
.meta{color:#c9a98c;line-height:1.6;margin-top:12px;overflow-wrap:anywhere}
.grass{height:10px;border-radius:6px;background:linear-gradient(90deg,#5d8a35,#8fc254,#5d8a35);margin-bottom:6px}
.stratum{border-radius:16px;padding:14px 16px;margin-bottom:8px;border:1px solid #ffffff1a;position:relative;overflow:hidden}
.s0{background:linear-gradient(120deg,#6b4023,#4e2c16)} .s1{background:linear-gradient(120deg,#4c2c15,#38200f)} .s2{background:linear-gradient(120deg,#33200f,#211307)}
.stratum .depth{font-weight:800;font-size:18px} .stratum .vals{color:#ecd8c2;font-size:14px;line-height:1.55;margin-top:4px;overflow-wrap:anywhere}
.bar{height:10px;border-radius:6px;background:#00000055;margin-top:10px;overflow:hidden}
.bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#b4502e,#e07850,#ffb38a)}
.chip{float:right}
.alert{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 14px;border-radius:14px;margin-bottom:10px;background:#ffffff0d;border:1px solid #ffffff1a}
.alert.critical{border-color:#e0525266;background:#e0525218} .alert.warning{border-color:#e0a85055;background:#e0a85014}
.alert b{overflow-wrap:anywhere} .sev{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;border-radius:999px;padding:3px 9px;background:#e07850;color:#1d1008}
.alert.critical .sev{background:#e05252;color:#fff}
textarea{width:100%;min-height:150px;border-radius:14px;border:1px solid #ffffff26;background:#0d0906cc;color:#f5e9dd;padding:12px;font-family:ui-monospace,monospace;font-size:13px}
.btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
.btn{border:0;cursor:pointer;border-radius:999px;padding:11px 20px;font-weight:800;background:#e07850;color:#1d1008}
.btn.ghost{background:#ffffff14;color:#f5e9dd;border:1px solid #ffffff2a}
.err{color:#ff9a9a;min-height:20px;margin-top:8px;overflow-wrap:anywhere}
footer{color:#9a7c60;font-size:13px;line-height:1.6;margin-top:22px}
</style>
</head>
<body>
<div class="wrap">
<header>
  <div><h1><span class="num">ARA 1025</span> · <span id="t-title"></span></h1><p class="sub" id="t-subtitle"></p></div>
  <nav class="langs" aria-label="Language">
    <button data-lang="en">EN</button><button data-lang="pt">PT</button><button data-lang="es">ES</button>
  </nav>
</header>
<div class="grid">
  <section class="card">
    <h2 id="t-overall"></h2>
    <div class="big"><span id="overall"></span><small>/100</small></div>
    <p><span class="pill" id="grade"></span></p>
    <p class="meta" id="meta"></p>
    <p class="meta" id="averages"></p>
  </section>
  <section class="card">
    <h2 id="t-profile"></h2>
    <div class="grass"></div>
    <div id="profile"></div>
  </section>
  <section class="card">
    <h2 id="t-alerts"></h2>
    <div id="alerts"></div>
  </section>
  <section class="card">
    <h2 id="t-analyzeTitle"></h2>
    <p class="meta" id="t-analyzeHelp" style="margin-top:0"></p>
    <textarea id="input" spellcheck="false"></textarea>
    <div class="btns">
      <button class="btn" id="analyze"></button>
      <button class="btn ghost" id="demo"></button>
    </div>
    <p class="err" id="err"></p>
  </section>
</div>
<footer><p id="t-disclaimer"></p><p id="t-footerLocal"></p></footer>
</div>
<script>
var I18N = __I18N__;
var report = __DEMO__;
var lang = localStorage.getItem("ara1025-lang") || "en";
if (!I18N[lang]) lang = "en";
function t(k){ return I18N[lang][k] || k; }
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;"); }
function f(n){ return Number.isInteger(n) ? String(n) : n.toFixed(1); }
function signed(n){ return (n>0?"+":"") + f(n); }
function render(){
  document.documentElement.lang = lang === "pt" ? "pt-BR" : lang;
  document.title = "ARA 1025 · " + t("title");
  ["title","subtitle","overall","profile","alerts","analyzeTitle","analyzeHelp","disclaimer","footerLocal"].forEach(function(k){
    document.getElementById("t-"+k).textContent = t(k);
  });
  document.getElementById("analyze").textContent = t("analyzeBtn");
  document.getElementById("demo").textContent = t("demoBtn");
  document.querySelectorAll(".langs button").forEach(function(b){
    b.classList.toggle("on", b.dataset.lang === lang);
  });
  document.getElementById("overall").textContent = f(report.overallScore);
  document.getElementById("grade").textContent = t(report.grade);
  document.getElementById("meta").textContent = t("site") + ": " + report.site + " · " + t("reference") + ": " + report.referenceDate;
  var a = report.averages;
  document.getElementById("averages").textContent = t("averages") + ": " + t("moisture") + " " + f(a.moisture) + "% · " +
    t("ph") + " " + f(a.ph) + " · " + t("organicMatter") + " " + f(a.organicMatter) + "% · " + t("temperature") + " " + f(a.temperature) + "°C";
  document.getElementById("profile").innerHTML = report.layers.map(function(l,i){
    var r = l.latest;
    return '<div class="stratum s'+i+'"><span class="pill chip">'+t("score")+" "+f(l.score)+'/100</span>' +
      '<div class="depth">'+esc(l.layer)+' cm</div><div class="vals">' +
      t("moisture")+" "+f(r.moisture)+"% · "+t("ph")+" "+f(r.ph)+" · "+t("organicMatter")+" "+f(r.organicMatter)+"% · "+t("temperature")+" "+f(r.temperature)+"°C<br>" +
      t("trend")+": "+t(l.trend.direction)+" ("+signed(l.trend.scoreDelta)+", "+l.trend.readings+" "+t("readings")+')</div>' +
      '<div class="bar"><i style="width:'+Math.min(100,r.moisture)+'%"></i></div></div>';
  }).join("");
  document.getElementById("alerts").innerHTML = report.alerts.length ? report.alerts.map(function(al){
    return '<div class="alert '+al.severity+'"><span class="sev">'+t(al.severity)+'</span><b>'+t(al.code)+'</b><span>' +
      t("layer")+" "+esc(al.layer)+" cm · "+f(al.value)+" ("+t("threshold")+" "+f(al.threshold)+")</span></div>";
  }).join("") : '<p class="meta">'+t("noAlerts")+"</p>";
}
document.querySelectorAll(".langs button").forEach(function(b){
  b.addEventListener("click", function(){
    lang = b.dataset.lang;
    localStorage.setItem("ara1025-lang", lang);
    render();
  });
});
document.getElementById("input").value = JSON.stringify(__EXAMPLE__, null, 2);
document.getElementById("analyze").addEventListener("click", function(){
  var err = document.getElementById("err"); err.textContent = "";
  var body;
  try { body = JSON.parse(document.getElementById("input").value); }
  catch(e){ err.textContent = t("error") + e.message; return; }
  fetch("/api/monitor", {method:"POST", headers:{"content-type":"application/json"}, body: JSON.stringify(body)})
    .then(function(r){ return r.json().then(function(j){ if(!r.ok) throw new Error(j.error || r.status); return j; }); })
    .then(function(j){ report = j; render(); })
    .catch(function(e){ err.textContent = t("error") + e.message; });
});
document.getElementById("demo").addEventListener("click", function(){
  fetch("/api/demo").then(function(r){ return r.json(); }).then(function(j){ report = j; render(); });
});
render();
</script>
</body>
</html>
`;
  return html
    .replace("__I18N__", JSON.stringify(I18N))
    .replace("__DEMO__", JSON.stringify(demo))
    .replace("__EXAMPLE__", JSON.stringify(EXAMPLE));
}
