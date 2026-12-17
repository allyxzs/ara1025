// main.ts — CLI of ARA 1025 Soil Monitor.
//   bin/ara1025 demo [--json] [--lang en|pt|es]
//   bin/ara1025 monitor exemplo/leituras.json [--json] [--lang en|pt|es]
//   bin/ara1025 grafico [file.svg]
//   bin/ara1025 serve [--port 10250]
//   bin/ara1025 --version
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { executarDemo, relatorioDemo } from "./demo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO, VERSAO } from "./servidor.ts";
import { analyzeInput, formatReport, normalizeLang, SoilError } from "./soil.ts";

export { VERSAO };

const HELP = `ARA 1025 · Soil Monitor ${VERSAO}
Soil indicators and alerts, layer by layer — local and private.
(EN: Soil Monitor · PT: Monitor de Solo · ES: Monitor de Suelo)

Tracks moisture, pH, organic matter and temperature in the
0-10 / 10-30 / 30-60 cm layers, scores each layer and the whole
profile, raises threshold alerts (dry, waterlogged, acidic,
alkaline, low organic matter) and shows trends from a series.

Usage:
  ./bin/ara1025 demo                       deterministic offline demo
  ./bin/ara1025 demo --json --lang pt      demo as JSON / in Portuguese
  ./bin/ara1025 monitor exemplo/leituras.json
  ./bin/ara1025 monitor readings.json --json --lang es
  ./bin/ara1025 grafico                    print assets/grafico.svg
  ./bin/ara1025 grafico chart.svg          write the chart to a file
  ./bin/ara1025 serve                      web UI on http://127.0.0.1:${PORTA_PADRAO}/
  ./bin/ara1025 --version                  version
  ./bin/ara1025 help                       this help

Input JSON: {"site": "...", "readings": [{"layer": "0-10",
"date": "2026-12-17", "moisture": 26, "ph": 6.4,
"organicMatter": 3.4, "temperature": 21}, ...]}
Portuguese/Spanish key aliases (umidade/humedad, camada/capa...)
are accepted too.

Honest limit: indicators and thresholds only — this does not
replace laboratory soil analysis or agronomic advice.
`;

function option(args: string[], ...names: string[]): string | undefined {
  for (const name of names) {
    const i = args.indexOf(name);
    if (i >= 0) return args[i + 1];
  }
  return undefined;
}

function positionals(args: string[]): string[] {
  const withValue = new Set(["--lang", "--port", "--porta"]);
  const out: string[] = [];
  for (let i = 0; i < args.length; i++) {
    if (withValue.has(args[i])) i++;
    else if (!args[i].startsWith("--")) out.push(args[i]);
  }
  return out;
}

export function executar(argv: string[]): number {
  const [command, ...args] = argv;
  const lang = normalizeLang(option(args, "--lang"));
  try {
    switch (command) {
      case undefined:
      case "help":
      case "--help":
      case "-h":
        console.log(HELP);
        return 0;
      case "--version":
      case "-v":
      case "version":
        console.log(`ara1025 ${VERSAO}`);
        return 0;
      case "demo":
        console.log(args.includes("--json") ? JSON.stringify(executarDemo(), null, 2) : relatorioDemo(lang));
        return 0;
      case "monitor": {
        const [file] = positionals(args);
        if (!file) throw new SoilError("usage: ara1025 monitor <readings.json> [--json] [--lang en|pt|es]");
        let raw: unknown;
        try {
          raw = JSON.parse(readFileSync(file, "utf8"));
        } catch (e) {
          throw new SoilError(`cannot read JSON from ${file}: ${e instanceof Error ? e.message : e}`);
        }
        const report = analyzeInput(raw);
        console.log(args.includes("--json") ? JSON.stringify(report, null, 2) : formatReport(report, lang));
        return 0;
      }
      case "grafico": {
        const [file] = positionals(args);
        const svg = gerarGrafico();
        if (file) {
          writeFileSync(file, svg);
          console.log(`wrote ${file}`);
        } else {
          process.stdout.write(svg);
        }
        return 0;
      }
      case "serve": {
        const porta = Number(option(args, "--port", "--porta") ?? PORTA_PADRAO);
        if (!Number.isInteger(porta) || porta < 1 || porta > 65535) throw new SoilError("invalid port");
        servir(porta);
        return 0;
      }
      default:
        console.error(`unknown command: ${command}\n\n${HELP}`);
        return 2;
    }
  } catch (e) {
    console.error(`error: ${e instanceof Error ? e.message : e}`);
    return 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const code = executar(process.argv.slice(2));
  if (process.argv[2] !== "serve") process.exit(code);
}
