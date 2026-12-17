# ARA 1025 · Monitor de Solo

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![ARA 1025 demo](assets/demo.gif)

<img src="assets/logo.svg" alt="ARA 1025 logo" width="96" align="left">

**Indicadores e alertas do solo, camada por camada — local e privado.**

TypeScript · Node 22+ · zero dependencies · local only on `127.0.0.1:10250`

<br clear="left">

## O que faz

O ARA 1025 acompanha a saúde de um perfil de solo em três camadas — **0–10, 10–30 e 30–60 cm** — a partir de leituras de **umidade (%)**, **pH**, **matéria orgânica (%)** e **temperatura (°C)**.

- **Nota de saúde** por camada e do perfil inteiro (0–100), ponderada por camada (a superfície pesa mais), a partir de subnotas transparentes: umidade ideal ≈28%, pH ideal ≈6,5, matéria orgânica ≥4%, temperatura ≈20°C.
- **Alertas por limiar**: solo seco (<18%) / muito seco (<12%), encharcado (>45%), ácido (pH <5,5), alcalino (pH >7,5), matéria orgânica baixa (<2%), quente (>32°C) e frio (<8°C) — críticos primeiro.
- **Tendências** a partir de uma série de leituras por camada: melhorando / estável / piorando, com deltas de nota e umidade.
- **Trilíngue**: interface completa em inglês / português / espanhol, com seletor EN/PT/ES visível, preferência salva e inglês como padrão; a CLI aceita `--lang en|pt|es`.

## Demo (saída real)

Determinística, offline, leituras fictícias fixas (data de referência 2026-12-17):

```text
ARA 1025 · Monitor de Solo — North field — demo plot (fictional)
Data de referência: 2026-12-17 · Saúde geral do solo: 62.8/100 (regular)

Camada 0-10 cm — nota 57.8/100 · umidade 14% · pH 5.2 · matéria orgânica 2.2% · temperatura 27°C
  tendência: piorando (-15.6 nota, -8% umidade, 3 leituras)
Camada 10-30 cm — nota 76.2/100 · umidade 24% · pH 6 · matéria orgânica 1.8% · temperatura 22°C
  tendência: piorando (-4.2 nota, -2% umidade, 3 leituras)
Camada 30-60 cm — nota 55.2/100 · umidade 48% · pH 6.8 · matéria orgânica 1% · temperatura 18°C
  tendência: piorando (-22 nota, +17% umidade, 3 leituras)

Médias (última leitura por camada): umidade 28.7% · pH 6 · matéria orgânica 1.7% · temperatura 22.3°C

Alertas (5):
  [crítica] Camada 30-60 cm — solo encharcado: 48 (limiar 45)
  [crítica] Camada 30-60 cm — matéria orgânica baixa: 1 (limiar 2)
  [aviso] Camada 0-10 cm — solo seco: 14 (limiar 18)
  [aviso] Camada 0-10 cm — solo ácido: 5.2 (limiar 5.5)
  [aviso] Camada 10-30 cm — matéria orgânica baixa: 1.8 (limiar 2)

Limite honesto: só indicadores e limiares — não substitui análise laboratorial de solo nem orientação agronômica.
```

## Print da interface

![ARA 1025 Monitor de Solo](assets/print.png)

## Gráfico

O `assets/grafico.svg` é gerado pelo próprio código (`./bin/ara1025 grafico`), determinístico byte a byte:

![ARA 1025 chart](assets/grafico.svg)

## Como rodar

Requer Node.js 22+ (type stripping nativo de TypeScript). Zero dependências, nada para instalar.

```bash
./bin/ara1025 demo                              # demo determinística
./bin/ara1025 demo --lang pt                    # demo em português (ou es)
./bin/ara1025 monitor exemplo/leituras.json     # analise suas leituras
./bin/ara1025 monitor leituras.json --json --lang es
./bin/ara1025 grafico > grafico.svg             # gráfico SVG determinístico
./bin/ara1025 serve                             # interface web em http://127.0.0.1:10250/
./bin/ara1025 --version
make test                                       # suíte de testes
make check                                      # testes + diff do gráfico + demo + exemplo
```

JSON de entrada: `{"site": "...", "readings": [{"layer": "0-10", "date": "2026-12-17", "moisture": 26, "ph": 6.4, "organicMatter": 3.4, "temperature": 21}]}` — aliases em português/espanhol (`umidade`/`humedad`, `camada`/`capa`, …) também são aceitos. Veja `exemplo/leituras.json`.

## API

API JSON local, só em `127.0.0.1:10250`:

| Rota | Descrição |
|---|---|
| `GET /` | Interface web trilíngue (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1025","porta":10250}` |
| `GET /api/demo` | Relatório da demo determinística em JSON |
| `POST /api/monitor` | Corpo: JSON de leituras → notas, alertas e tendências |

## Testes

`node --test tests/*.test.ts` (ou `make test`) cobre o núcleo de notas/alertas/tendências, a demo e o gráfico determinísticos, a CLI nos três idiomas, a API HTTP, a página trilíngue (mesmo conjunto de chaves i18n em EN/PT/ES, seletor, preferência salva) e os três READMEs se linkando. O CI roda testes + demo + exemplo + diff do gráfico em ubuntu-24.04.

## Privacidade

Local e privado por desenho: o servidor escuta só em `127.0.0.1:10250`, sem CDN, sem telemetria, sem requisição externa e sem dependências — só a biblioteca padrão do Node.js. Suas leituras nunca saem desta máquina.

## Limites honestos

Só indicadores e limiares. **Não substitui análise laboratorial de solo nem orientação agronômica.** As notas usam ideais fixos e documentados que podem não servir para toda cultura ou tipo de solo; as leituras valem o que vale a sonda ou o kit que as produziu, e os dados da demo são fictícios.

## Licença

MIT © 2026 allyxzs — veja [LICENSE](LICENSE). Parte da família ARA de agentes locais e privados.
