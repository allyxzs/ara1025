// soil.ts — core of ARA 1025 Soil Monitor.
// Pure, testable logic: readings per soil layer, health scores,
// threshold alerts and trends from a series of readings.
// Honest limit: this does NOT replace laboratory soil analysis.

export type Lang = "en" | "pt" | "es";
export const LANGS: Lang[] = ["en", "pt", "es"];
export function normalizeLang(v: unknown): Lang {
  return v === "pt" || v === "es" ? v : "en";
}

export const LAYERS = ["0-10", "10-30", "30-60"] as const;
export type LayerId = (typeof LAYERS)[number];

export interface Reading {
  layer: LayerId;
  date: string; // YYYY-MM-DD
  moisture: number; // %
  ph: number; // 0..14
  organicMatter: number; // %
  temperature: number; // °C
}

export interface Alert {
  code: "dry" | "very-dry" | "waterlogged" | "acidic" | "alkaline" | "low-organic-matter" | "hot" | "cold";
  severity: "critical" | "warning";
  layer: LayerId;
  value: number;
  threshold: number;
}

export interface LayerReport {
  layer: LayerId;
  latest: Reading;
  score: number; // 0..100
  subscores: { moisture: number; ph: number; organicMatter: number; temperature: number };
  alerts: Alert[];
  trend: {
    readings: number;
    scoreDelta: number;
    moistureDelta: number;
    phDelta: number;
    direction: "improving" | "stable" | "declining";
  };
}

export interface SoilReport {
  site: string;
  referenceDate: string;
  layers: LayerReport[];
  overallScore: number;
  grade: "excellent" | "good" | "fair" | "poor" | "critical";
  alerts: Alert[];
  averages: { moisture: number; ph: number; organicMatter: number; temperature: number };
}

export class SoilError extends Error {}

const round1 = (n: number) => Math.round(n * 10) / 10;
const clamp = (n: number, lo = 0, hi = 100) => Math.min(hi, Math.max(lo, n));

function num(v: unknown, field: string): number {
  if (typeof v !== "number" || !Number.isFinite(v)) {
    throw new SoilError(`field "${field}" must be a finite number`);
  }
  return v;
}

/** Accept canonical English keys and pt/es aliases. */
export function normalizeReading(raw: unknown, index = 0): Reading {
  if (typeof raw !== "object" || raw === null) throw new SoilError(`reading ${index} must be an object`);
  const r = raw as Record<string, unknown>;
  const layerRaw = String(r.layer ?? r.camada ?? r.capa ?? "").replace(/\s|cm/g, "");
  if (!(LAYERS as readonly string[]).includes(layerRaw)) {
    throw new SoilError(`reading ${index}: layer must be one of ${LAYERS.join(", ")} (cm)`);
  }
  const date = String(r.date ?? r.data ?? r.fecha ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) {
    throw new SoilError(`reading ${index}: date must be YYYY-MM-DD`);
  }
  const reading: Reading = {
    layer: layerRaw as LayerId,
    date,
    moisture: num(r.moisture ?? r.umidade ?? r.humedad, "moisture"),
    ph: num(r.ph ?? r.pH, "ph"),
    organicMatter: num(r.organicMatter ?? r.materiaOrganica ?? r.materiaOrgánica, "organicMatter"),
    temperature: num(r.temperature ?? r.temperatura, "temperature"),
  };
  if (reading.moisture < 0 || reading.moisture > 100) throw new SoilError(`reading ${index}: moisture must be 0..100 %`);
  if (reading.ph < 0 || reading.ph > 14) throw new SoilError(`reading ${index}: ph must be 0..14`);
  if (reading.organicMatter < 0 || reading.organicMatter > 100) throw new SoilError(`reading ${index}: organicMatter must be 0..100 %`);
  if (reading.temperature < -30 || reading.temperature > 70) throw new SoilError(`reading ${index}: temperature must be -30..70 °C`);
  return reading;
}

export function parseInput(raw: unknown): { site: string; readings: Reading[] } {
  if (Array.isArray(raw)) return { site: "—", readings: raw.map((r, i) => normalizeReading(r, i)) };
  if (typeof raw !== "object" || raw === null) throw new SoilError("input must be a JSON object or array");
  const o = raw as Record<string, unknown>;
  const list = o.readings ?? o.leituras ?? o.lecturas;
  if (!Array.isArray(list) || list.length === 0) throw new SoilError("input needs a non-empty \"readings\" array");
  return {
    site: typeof (o.site ?? o.local ?? o.sitio) === "string" ? String(o.site ?? o.local ?? o.sitio) : "—",
    readings: list.map((r, i) => normalizeReading(r, i)),
  };
}

/** Sub-scores 0..100. Ideals: moisture ~28%, pH ~6.5, OM >=4%, temp ~20°C. */
export function subscores(r: Reading) {
  return {
    moisture: round1(clamp(100 - Math.abs(r.moisture - 28) * 3.2)),
    ph: round1(clamp(100 - Math.abs(r.ph - 6.5) * 32)),
    organicMatter: round1(clamp((r.organicMatter / 4) * 100)),
    temperature: round1(clamp(100 - Math.abs(r.temperature - 20) * 4)),
  };
}

export function scoreReading(r: Reading): number {
  const s = subscores(r);
  return round1(s.moisture * 0.35 + s.ph * 0.3 + s.organicMatter * 0.25 + s.temperature * 0.1);
}

export function alertsFor(r: Reading): Alert[] {
  const out: Alert[] = [];
  const add = (code: Alert["code"], severity: Alert["severity"], value: number, threshold: number) =>
    out.push({ code, severity, layer: r.layer, value, threshold });
  if (r.moisture < 12) add("very-dry", "critical", r.moisture, 12);
  else if (r.moisture < 18) add("dry", "warning", r.moisture, 18);
  if (r.moisture > 45) add("waterlogged", "critical", r.moisture, 45);
  if (r.ph < 5.5) add("acidic", r.ph < 5 ? "critical" : "warning", r.ph, 5.5);
  if (r.ph > 7.5) add("alkaline", r.ph > 8 ? "critical" : "warning", r.ph, 7.5);
  if (r.organicMatter < 2) add("low-organic-matter", r.organicMatter < 1.2 ? "critical" : "warning", r.organicMatter, 2);
  if (r.temperature > 32) add("hot", "warning", r.temperature, 32);
  if (r.temperature < 8) add("cold", "warning", r.temperature, 8);
  return out;
}

export function gradeFor(score: number): SoilReport["grade"] {
  if (score >= 85) return "excellent";
  if (score >= 70) return "good";
  if (score >= 55) return "fair";
  if (score >= 40) return "poor";
  return "critical";
}

const LAYER_WEIGHT: Record<LayerId, number> = { "0-10": 0.5, "10-30": 0.3, "30-60": 0.2 };

export function analyze(site: string, readings: Reading[]): SoilReport {
  if (readings.length === 0) throw new SoilError("no readings");
  const layers: LayerReport[] = [];
  for (const layer of LAYERS) {
    const series = readings.filter((r) => r.layer === layer).sort((a, b) => a.date.localeCompare(b.date));
    if (series.length === 0) continue;
    const latest = series[series.length - 1];
    const first = series[0];
    const scoreDelta = round1(scoreReading(latest) - scoreReading(first));
    layers.push({
      layer,
      latest,
      score: scoreReading(latest),
      subscores: subscores(latest),
      alerts: alertsFor(latest),
      trend: {
        readings: series.length,
        scoreDelta,
        moistureDelta: round1(latest.moisture - first.moisture),
        phDelta: round1(latest.ph - first.ph),
        direction: scoreDelta > 2 ? "improving" : scoreDelta < -2 ? "declining" : "stable",
      },
    });
  }
  if (layers.length === 0) throw new SoilError("no readings in known layers");
  const weightSum = layers.reduce((s, l) => s + LAYER_WEIGHT[l.layer], 0);
  const overallScore = round1(layers.reduce((s, l) => s + l.score * LAYER_WEIGHT[l.layer], 0) / weightSum);
  const avg = (f: (r: Reading) => number) => round1(layers.reduce((s, l) => s + f(l.latest), 0) / layers.length);
  const sev = (a: Alert) => (a.severity === "critical" ? 0 : 1);
  return {
    site,
    referenceDate: layers.map((l) => l.latest.date).sort().at(-1) ?? "",
    layers,
    overallScore,
    grade: gradeFor(overallScore),
    alerts: layers.flatMap((l) => l.alerts).sort((a, b) => sev(a) - sev(b) || a.layer.localeCompare(b.layer)),
    averages: {
      moisture: avg((r) => r.moisture),
      ph: avg((r) => r.ph),
      organicMatter: avg((r) => r.organicMatter),
      temperature: avg((r) => r.temperature),
    },
  };
}

export function analyzeInput(raw: unknown): SoilReport {
  const { site, readings } = parseInput(raw);
  return analyze(site, readings);
}

// --- Trilingual labels for CLI / alerts -----------------------------------
export const LABELS: Record<Lang, Record<string, string>> = {
  en: {
    title: "Soil Monitor", site: "Site", reference: "Reference date", overall: "Overall soil health",
    layer: "Layer", moisture: "moisture", ph: "pH", organicMatter: "organic matter", temperature: "temperature",
    score: "score", alerts: "Alerts", noAlerts: "No alerts — all layers within thresholds.",
    trend: "trend", readings: "readings", improving: "improving", stable: "stable", declining: "declining",
    excellent: "excellent", good: "good", fair: "fair", poor: "poor", critical: "critical",
    dry: "dry soil", "very-dry": "very dry soil", waterlogged: "waterlogged soil", acidic: "acidic soil",
    alkaline: "alkaline soil", "low-organic-matter": "low organic matter", hot: "hot soil", cold: "cold soil",
    warning: "warning", threshold: "threshold", averages: "Averages (latest per layer)",
    disclaimer: "Honest limit: indicators and thresholds only — this does not replace laboratory soil analysis or agronomic advice.",
  },
  pt: {
    title: "Monitor de Solo", site: "Local", reference: "Data de referência", overall: "Saúde geral do solo",
    layer: "Camada", moisture: "umidade", ph: "pH", organicMatter: "matéria orgânica", temperature: "temperatura",
    score: "nota", alerts: "Alertas", noAlerts: "Sem alertas — todas as camadas dentro dos limiares.",
    trend: "tendência", readings: "leituras", improving: "melhorando", stable: "estável", declining: "piorando",
    excellent: "excelente", good: "boa", fair: "regular", poor: "fraca", critical: "crítica",
    dry: "solo seco", "very-dry": "solo muito seco", waterlogged: "solo encharcado", acidic: "solo ácido",
    alkaline: "solo alcalino", "low-organic-matter": "matéria orgânica baixa", hot: "solo quente", cold: "solo frio",
    warning: "aviso", threshold: "limiar", averages: "Médias (última leitura por camada)",
    disclaimer: "Limite honesto: só indicadores e limiares — não substitui análise laboratorial de solo nem orientação agronômica.",
  },
  es: {
    title: "Monitor de Suelo", site: "Sitio", reference: "Fecha de referencia", overall: "Salud general del suelo",
    layer: "Capa", moisture: "humedad", ph: "pH", organicMatter: "materia orgánica", temperature: "temperatura",
    score: "nota", alerts: "Alertas", noAlerts: "Sin alertas — todas las capas dentro de los umbrales.",
    trend: "tendencia", readings: "lecturas", improving: "mejorando", stable: "estable", declining: "empeorando",
    excellent: "excelente", good: "buena", fair: "regular", poor: "débil", critical: "crítica",
    dry: "suelo seco", "very-dry": "suelo muy seco", waterlogged: "suelo anegado", acidic: "suelo ácido",
    alkaline: "suelo alcalino", "low-organic-matter": "materia orgánica baja", hot: "suelo caliente", cold: "suelo frío",
    warning: "aviso", threshold: "umbral", averages: "Promedios (última lectura por capa)",
    disclaimer: "Límite honesto: solo indicadores y umbrales — no sustituye el análisis de suelo en laboratorio ni el asesoramiento agronómico.",
  },
};

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const signed = (n: number) => (n > 0 ? `+${fmt(n)}` : fmt(n));

export function formatReport(report: SoilReport, lang: Lang = "en"): string {
  const t = LABELS[lang];
  const lines: string[] = [];
  lines.push(`ARA 1025 · ${t.title} — ${report.site}`);
  lines.push(`${t.reference}: ${report.referenceDate} · ${t.overall}: ${fmt(report.overallScore)}/100 (${t[report.grade]})`);
  lines.push("");
  for (const l of report.layers) {
    const r = l.latest;
    lines.push(
      `${t.layer} ${l.layer} cm — ${t.score} ${fmt(l.score)}/100 · ${t.moisture} ${fmt(r.moisture)}% · ` +
        `${t.ph} ${fmt(r.ph)} · ${t.organicMatter} ${fmt(r.organicMatter)}% · ${t.temperature} ${fmt(r.temperature)}°C`,
    );
    lines.push(
      `  ${t.trend}: ${t[l.trend.direction]} (${signed(l.trend.scoreDelta)} ${t.score}, ` +
        `${signed(l.trend.moistureDelta)}% ${t.moisture}, ${l.trend.readings} ${t.readings})`,
    );
  }
  lines.push("");
  lines.push(
    `${t.averages}: ${t.moisture} ${fmt(report.averages.moisture)}% · ${t.ph} ${fmt(report.averages.ph)} · ` +
      `${t.organicMatter} ${fmt(report.averages.organicMatter)}% · ${t.temperature} ${fmt(report.averages.temperature)}°C`,
  );
  lines.push("");
  lines.push(`${t.alerts} (${report.alerts.length}):`);
  if (report.alerts.length === 0) lines.push(`  ${t.noAlerts}`);
  for (const a of report.alerts) {
    lines.push(`  [${a.severity === "critical" ? t.critical : t.warning}] ${t.layer} ${a.layer} cm — ${t[a.code]}: ${fmt(a.value)} (${t.threshold} ${fmt(a.threshold)})`);
  }
  lines.push("");
  lines.push(t.disclaimer);
  return lines.join("\n");
}
