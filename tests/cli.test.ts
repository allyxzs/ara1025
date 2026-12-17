import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const bin = join(root, "bin/ara1025");
const run = (...args: string[]) => execFileSync(bin, args, { encoding: "utf8", cwd: root });

test("--version and help", () => {
  assert.match(run("--version"), /^ara1025 1\.0\.0/);
  assert.match(run("help"), /Soil Monitor/);
  assert.match(run("help"), /monitor exemplo\/leituras\.json/);
});

test("demo in three languages and as JSON", () => {
  assert.match(run("demo"), /Overall soil health/);
  assert.match(run("demo", "--lang", "pt"), /Saúde geral do solo/);
  assert.match(run("demo", "--lang", "es"), /Salud general del suelo/);
  const j = JSON.parse(run("demo", "--json"));
  assert.equal(j.layers.length, 3);
});

test("monitor command on the example file", () => {
  const out = run("monitor", "exemplo/leituras.json");
  assert.match(out, /Layer 0-10 cm/);
  assert.match(out, /Alerts \(\d+\)/);
  const j = JSON.parse(run("monitor", "exemplo/leituras.json", "--json"));
  assert.equal(j.referenceDate, "2026-12-17");
});

test("grafico to stdout and to file match byte for byte", () => {
  const stdout = run("grafico");
  assert.match(stdout, /^<svg /);
  const file = join(mkdtempSync(join(tmpdir(), "ara1025-")), "g.svg");
  run("grafico", file);
  assert.equal(readFileSync(file, "utf8"), stdout);
  assert.equal(readFileSync(join(root, "assets/grafico.svg"), "utf8"), stdout);
});
