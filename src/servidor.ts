// servidor.ts — local HTTP only on 127.0.0.1:10250. Stdlib only.
import { createServer } from "node:http";
import type { IncomingMessage, Server, ServerResponse } from "node:http";
import { executarDemo } from "./demo.ts";
import { paginaHtml } from "./pagina.ts";
import { analyzeInput, SoilError } from "./soil.ts";

export const PORTA_PADRAO = 10250;
export const VERSAO = "1.0.0";
const LIMITE = 1024 * 1024;

function json(res: ServerResponse, status: number, dados: unknown): void {
  const corpo = JSON.stringify(dados);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(corpo),
    "cache-control": "no-store",
  });
  res.end(corpo);
}

async function lerJson(req: IncomingMessage): Promise<unknown> {
  const pedacos: Buffer[] = [];
  let total = 0;
  for await (const p of req) {
    const b = p as Buffer;
    total += b.length;
    if (total > LIMITE) throw new SoilError("request body too large");
    pedacos.push(b);
  }
  try {
    return JSON.parse(Buffer.concat(pedacos).toString("utf8"));
  } catch {
    throw new SoilError("body is not valid JSON");
  }
}

export function criarServidor(): Server {
  const demo = executarDemo();
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const caminho = url.pathname;
    try {
      if (caminho === "/") {
        if (req.method !== "GET") return json(res, 405, { ok: false, error: "method not allowed" });
        const html = paginaHtml(demo);
        res.writeHead(200, {
          "content-type": "text/html; charset=utf-8",
          "content-length": Buffer.byteLength(html),
          "cache-control": "no-store",
        });
        return res.end(html);
      }
      if (caminho === "/api/health") {
        if (req.method !== "GET") return json(res, 405, { ok: false, error: "method not allowed" });
        return json(res, 200, { ok: true, agente: "ara1025", porta: PORTA_PADRAO });
      }
      if (caminho === "/api/demo") {
        if (req.method !== "GET") return json(res, 405, { ok: false, error: "method not allowed" });
        return json(res, 200, demo);
      }
      if (caminho === "/api/monitor") {
        if (req.method !== "POST") return json(res, 405, { ok: false, error: "method not allowed" });
        return json(res, 200, analyzeInput(await lerJson(req)));
      }
      return json(res, 404, { ok: false, error: "not found" });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      return json(res, e instanceof SoilError ? 400 : 500, { ok: false, error: msg });
    }
  });
}

export function servir(porta: number = PORTA_PADRAO): Server {
  const server = criarServidor();
  server.listen(porta, "127.0.0.1", () => {
    console.log(`ARA 1025 Soil Monitor at http://127.0.0.1:${porta}/ (local only)`);
  });
  return server;
}
