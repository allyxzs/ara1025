import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { executarDemo, relatorioDemo, DEMO_DATE } from "../src/demo.ts";
import { gerarGrafico } from "../src/grafico.ts";
import { analyzeInput } from "../src/soil.ts";

test("demo is deterministic with fixed date and 3 layers", () => {
  const a = executarDemo();
  assert.deepEqual(a, executarDemo());
  assert.equal(a.referenceDate, DEMO_DATE);
  assert.deepEqual(a.layers.map((l) => l.layer), ["0-10", "10-30", "30-60"]);
  assert.ok(a.alerts.length >= 3);
  assert.match(relatorioDemo("en"), /ARA 1025/);
  assert.match(relatorioDemo("pt"), /Camada 0-10 cm/);
  assert.match(relatorioDemo("es"), /Capa 0-10 cm/);
});

test("example file matches the demo report", () => {
  const raw = JSON.parse(readFileSync(new URL("../exemplo/leituras.json", import.meta.url), "utf8"));
  assert.deepEqual(analyzeInput(raw), executarDemo());
});

test("grafico is deterministic SVG with layers and score", () => {
  const svg = gerarGrafico();
  assert.equal(svg, gerarGrafico());
  assert.match(svg, /^<svg /);
  for (const layer of ["0-10", "10-30", "30-60"]) assert.ok(svg.includes(layer));
  assert.ok(svg.includes(String(executarDemo().overallScore)));
  assert.ok(!svg.includes("href=") && !svg.includes("cdn"));
});
