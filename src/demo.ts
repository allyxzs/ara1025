// demo.ts — deterministic offline demo, fixed fictional readings.
import { analyze, formatReport } from "./soil.ts";
import type { Lang, Reading, SoilReport } from "./soil.ts";

export const DEMO_SITE = "North field — demo plot (fictional)";
export const DEMO_DATE = "2026-12-17";

export const DEMO_READINGS: Reading[] = [
  { layer: "0-10", date: "2026-11-27", moisture: 22, ph: 5.6, organicMatter: 2.4, temperature: 23 },
  { layer: "0-10", date: "2026-12-07", moisture: 18, ph: 5.4, organicMatter: 2.3, temperature: 25 },
  { layer: "0-10", date: DEMO_DATE, moisture: 14, ph: 5.2, organicMatter: 2.2, temperature: 27 },
  { layer: "10-30", date: "2026-11-27", moisture: 26, ph: 6.1, organicMatter: 1.9, temperature: 21 },
  { layer: "10-30", date: "2026-12-07", moisture: 25, ph: 6.0, organicMatter: 1.9, temperature: 22 },
  { layer: "10-30", date: DEMO_DATE, moisture: 24, ph: 6.0, organicMatter: 1.8, temperature: 22 },
  { layer: "30-60", date: "2026-11-27", moisture: 31, ph: 6.6, organicMatter: 1.1, temperature: 19 },
  { layer: "30-60", date: "2026-12-07", moisture: 33, ph: 6.7, organicMatter: 1.1, temperature: 19 },
  { layer: "30-60", date: DEMO_DATE, moisture: 48, ph: 6.8, organicMatter: 1.0, temperature: 18 },
];

export function executarDemo(): SoilReport {
  return analyze(DEMO_SITE, DEMO_READINGS);
}

export function relatorioDemo(lang: Lang = "en"): string {
  return formatReport(executarDemo(), lang);
}
