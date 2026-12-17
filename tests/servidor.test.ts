import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import type { Server } from "node:http";
import { criarServidor, PORTA_PADRAO } from "../src/servidor.ts";
import { I18N } from "../src/pagina.ts";

let server: Server;
let base = "";

before(async () => {
  server = criarServidor();
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  base = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}`;
});
after(() => server.close());

test("health endpoint exact shape and port", async () => {
  assert.equal(PORTA_PADRAO, 10250);
  const res = await fetch(`${base}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true, agente: "ara1025", porta: 10250 });
});

test("demo endpoint returns 3 layers and alerts", async () => {
  const j = await (await fetch(`${base}/api/demo`)).json();
  assert.equal(j.layers.length, 3);
  assert.ok(j.alerts.length >= 3);
  assert.ok(j.overallScore > 0);
});

test("POST /api/monitor analyzes readings; bad input is 400", async () => {
  const ok = await fetch(`${base}/api/monitor`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ site: "t", readings: [{ layer: "0-10", date: "2026-12-17", moisture: 10, ph: 5, organicMatter: 1, temperature: 30 }] }),
  });
  assert.equal(ok.status, 200);
  const j = await ok.json();
  assert.ok(j.alerts.some((a: { code: string }) => a.code === "very-dry"));
  const bad = await fetch(`${base}/api/monitor`, {
    method: "POST", headers: { "content-type": "application/json" }, body: "{nope",
  });
  assert.equal(bad.status, 400);
  assert.equal((await fetch(`${base}/api/monitor`)).status, 405);
  assert.equal((await fetch(`${base}/nope`)).status, 404);
});

test("page is trilingual: selector, dictionaries, localStorage, EN default", async () => {
  const html = await (await fetch(`${base}/`)).text();
  assert.match(html, /<html lang="en">/);
  for (const lang of ["en", "pt", "es"]) assert.ok(html.includes(`data-lang="${lang}"`), lang);
  assert.ok(html.includes("localStorage"));
  assert.ok(html.includes("ara1025-lang"));
  assert.ok(html.includes("Soil Monitor"));
  assert.ok(html.includes("Monitor de Solo"));
  assert.ok(html.includes("Monitor de Suelo"));
  assert.ok(!html.includes("https://") && !html.includes("http://cdn"));
  // same key set in all three dictionaries
  const keys = Object.keys(I18N.en).sort();
  assert.deepEqual(Object.keys(I18N.pt).sort(), keys);
  assert.deepEqual(Object.keys(I18N.es).sort(), keys);
  assert.ok(keys.length >= 30);
});

test("three READMEs exist and link to each other", () => {
  const root = new URL("../", import.meta.url);
  const en = readFileSync(new URL("README.md", root), "utf8");
  const pt = readFileSync(new URL("README.pt-BR.md", root), "utf8");
  const es = readFileSync(new URL("README.es.md", root), "utf8");
  for (const doc of [en, pt, es]) {
    assert.ok(doc.includes("README.pt-BR.md"));
    assert.ok(doc.includes("README.es.md"));
    assert.ok(doc.includes("assets/demo.gif"));
    assert.ok(doc.includes("assets/print.png"));
    assert.ok(doc.includes("assets/grafico.svg"));
    assert.ok(doc.includes("127.0.0.1:10250"));
  }
  assert.ok(en.includes("Soil Monitor"));
  assert.ok(pt.includes("Monitor de Solo"));
  assert.ok(es.includes("Monitor de Suelo"));
  for (const asset of ["assets/logo.svg", "assets/print.png", "assets/demo.gif", "assets/grafico.svg"]) {
    assert.ok(existsSync(new URL(asset, root)), asset);
  }
});
