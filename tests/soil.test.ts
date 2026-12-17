import { test } from "node:test";
import assert from "node:assert/strict";
import {
  alertsFor, analyze, analyzeInput, formatReport, gradeFor, LABELS,
  normalizeReading, scoreReading, SoilError, subscores,
} from "../src/soil.ts";
import type { Reading } from "../src/soil.ts";

const ideal: Reading = { layer: "0-10", date: "2026-12-17", moisture: 28, ph: 6.5, organicMatter: 4, temperature: 20 };

test("ideal reading scores 100 and raises no alerts", () => {
  assert.equal(scoreReading(ideal), 100);
  assert.deepEqual(alertsFor(ideal), []);
  assert.deepEqual(subscores(ideal), { moisture: 100, ph: 100, organicMatter: 100, temperature: 100 });
});

test("threshold alerts: dry, waterlogged, acidic, alkaline, low OM, hot, cold", () => {
  const codes = (r: Partial<Reading>) => alertsFor({ ...ideal, ...r }).map((a) => a.code);
  assert.deepEqual(codes({ moisture: 15 }), ["dry"]);
  assert.deepEqual(codes({ moisture: 10 }), ["very-dry"]);
  assert.deepEqual(codes({ moisture: 50 }), ["waterlogged"]);
  assert.deepEqual(codes({ ph: 5.2 }), ["acidic"]);
  assert.deepEqual(codes({ ph: 7.9 }), ["alkaline"]);
  assert.deepEqual(codes({ organicMatter: 1.5 }), ["low-organic-matter"]);
  assert.deepEqual(codes({ temperature: 35 }), ["hot"]);
  assert.deepEqual(codes({ temperature: 5 }), ["cold"]);
  assert.equal(alertsFor({ ...ideal, moisture: 10 })[0].severity, "critical");
});

test("score drops as readings move away from ideals", () => {
  assert.ok(scoreReading({ ...ideal, moisture: 10 }) < scoreReading(ideal));
  assert.ok(scoreReading({ ...ideal, ph: 4.5 }) < 85);
  assert.equal(gradeFor(90), "excellent");
  assert.equal(gradeFor(75), "good");
  assert.equal(gradeFor(60), "fair");
  assert.equal(gradeFor(45), "poor");
  assert.equal(gradeFor(20), "critical");
});

test("analyze: latest per layer, weighted overall, trend direction", () => {
  const report = analyze("plot", [
    { layer: "0-10", date: "2026-12-01", moisture: 14, ph: 5.2, organicMatter: 2, temperature: 27 },
    { layer: "0-10", date: "2026-12-17", moisture: 28, ph: 6.5, organicMatter: 4, temperature: 20 },
    { layer: "30-60", date: "2026-12-17", moisture: 48, ph: 6.8, organicMatter: 1, temperature: 18 },
  ]);
  assert.equal(report.layers.length, 2);
  assert.equal(report.layers[0].latest.date, "2026-12-17");
  assert.equal(report.layers[0].trend.direction, "improving");
  assert.equal(report.layers[0].trend.readings, 2);
  assert.ok(report.overallScore > 0 && report.overallScore <= 100);
  assert.equal(report.referenceDate, "2026-12-17");
  assert.ok(report.alerts.some((a) => a.code === "waterlogged" && a.layer === "30-60"));
  // critical alerts sort first
  assert.equal(report.alerts[0].severity, "critical");
});

test("aliases pt/es and validation errors", () => {
  const r = normalizeReading({ camada: "10-30 cm", data: "2026-12-17", umidade: 25, ph: 6.2, materiaOrganica: 2.5, temperatura: 21 });
  assert.equal(r.layer, "10-30");
  assert.equal(r.moisture, 25);
  assert.throws(() => normalizeReading({ layer: "5-15", date: "2026-12-17", moisture: 1, ph: 6, organicMatter: 1, temperature: 20 }), SoilError);
  assert.throws(() => normalizeReading({ ...ideal, ph: 20 }), SoilError);
  assert.throws(() => analyzeInput({ readings: [] }), SoilError);
  assert.throws(() => analyzeInput(42), SoilError);
});

test("formatReport is trilingual with disclaimer", () => {
  const report = analyzeInput({ site: "x", readings: [ideal] });
  assert.match(formatReport(report, "en"), /Soil Monitor/);
  assert.match(formatReport(report, "pt"), /Monitor de Solo/);
  assert.match(formatReport(report, "es"), /Monitor de Suelo/);
  for (const lang of ["en", "pt", "es"] as const) {
    assert.match(formatReport(report, lang), /laborat/);
  }
  const keys = Object.keys(LABELS.en).sort();
  assert.deepEqual(Object.keys(LABELS.pt).sort(), keys);
  assert.deepEqual(Object.keys(LABELS.es).sort(), keys);
});
