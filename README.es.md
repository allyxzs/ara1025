# ARA 1025 · Monitor de Suelo

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![ARA 1025 demo](assets/demo.gif)

<img src="assets/logo.svg" alt="ARA 1025 logo" width="96" align="left">

**Indicadores y alertas del suelo, capa por capa — local y privado.**

TypeScript · Node 22+ · zero dependencies · local only on `127.0.0.1:10250`

<br clear="left">

## Qué hace

ARA 1025 sigue la salud de un perfil de suelo en tres capas — **0–10, 10–30 y 30–60 cm** — a partir de lecturas de **humedad (%)**, **pH**, **materia orgánica (%)** y **temperatura (°C)**.

- **Nota de salud** por capa y del perfil completo (0–100), ponderada por capa (la superficie pesa más), a partir de subnotas transparentes: humedad ideal ≈28%, pH ideal ≈6,5, materia orgánica ≥4%, temperatura ≈20°C.
- **Alertas por umbral**: suelo seco (<18%) / muy seco (<12%), anegado (>45%), ácido (pH <5,5), alcalino (pH >7,5), materia orgánica baja (<2%), caliente (>32°C) y frío (<8°C) — las críticas primero.
- **Tendencias** a partir de una serie de lecturas por capa: mejorando / estable / empeorando, con deltas de nota y humedad.
- **Trilingüe**: interfaz completa en inglés / portugués / español, con selector EN/PT/ES visible, preferencia guardada e inglés por defecto; la CLI acepta `--lang en|pt|es`.

## Demo (salida real)

Determinista, sin conexión, lecturas ficticias fijas (fecha de referencia 2026-12-17):

```text
ARA 1025 · Monitor de Suelo — North field — demo plot (fictional)
Fecha de referencia: 2026-12-17 · Salud general del suelo: 62.8/100 (regular)

Capa 0-10 cm — nota 57.8/100 · humedad 14% · pH 5.2 · materia orgánica 2.2% · temperatura 27°C
  tendencia: empeorando (-15.6 nota, -8% humedad, 3 lecturas)
Capa 10-30 cm — nota 76.2/100 · humedad 24% · pH 6 · materia orgánica 1.8% · temperatura 22°C
  tendencia: empeorando (-4.2 nota, -2% humedad, 3 lecturas)
Capa 30-60 cm — nota 55.2/100 · humedad 48% · pH 6.8 · materia orgánica 1% · temperatura 18°C
  tendencia: empeorando (-22 nota, +17% humedad, 3 lecturas)

Promedios (última lectura por capa): humedad 28.7% · pH 6 · materia orgánica 1.7% · temperatura 22.3°C

Alertas (5):
  [crítica] Capa 30-60 cm — suelo anegado: 48 (umbral 45)
  [crítica] Capa 30-60 cm — materia orgánica baja: 1 (umbral 2)
  [aviso] Capa 0-10 cm — suelo seco: 14 (umbral 18)
  [aviso] Capa 0-10 cm — suelo ácido: 5.2 (umbral 5.5)
  [aviso] Capa 10-30 cm — materia orgánica baja: 1.8 (umbral 2)

Límite honesto: solo indicadores y umbrales — no sustituye el análisis de suelo en laboratorio ni el asesoramiento agronómico.
```

## Captura de la interfaz

![ARA 1025 Monitor de Suelo](assets/print.png)

## Gráfico

El `assets/grafico.svg` lo genera el propio código (`./bin/ara1025 grafico`), determinista byte a byte:

![ARA 1025 chart](assets/grafico.svg)

## Cómo ejecutarlo

Requiere Node.js 22+ (type stripping nativo de TypeScript). Cero dependencias, nada que instalar.

```bash
./bin/ara1025 demo                              # demo determinista
./bin/ara1025 demo --lang es                    # demo en español (o pt)
./bin/ara1025 monitor exemplo/leituras.json     # analiza tus lecturas
./bin/ara1025 monitor lecturas.json --json --lang pt
./bin/ara1025 grafico > grafico.svg             # gráfico SVG determinista
./bin/ara1025 serve                             # interfaz web en http://127.0.0.1:10250/
./bin/ara1025 --version
make test                                       # suite de pruebas
make check                                      # pruebas + diff del gráfico + demo + ejemplo
```

JSON de entrada: `{"site": "...", "readings": [{"layer": "0-10", "date": "2026-12-17", "moisture": 26, "ph": 6.4, "organicMatter": 3.4, "temperature": 21}]}` — también se aceptan alias en portugués/español (`umidade`/`humedad`, `camada`/`capa`, …). Mira `exemplo/leituras.json`.

## API

API JSON local, solo en `127.0.0.1:10250`:

| Ruta | Descripción |
|---|---|
| `GET /` | Interfaz web trilingüe (EN/PT/ES) |
| `GET /api/health` | `{"ok":true,"agente":"ara1025","porta":10250}` |
| `GET /api/demo` | Informe de la demo determinista en JSON |
| `POST /api/monitor` | Cuerpo: JSON de lecturas → notas, alertas y tendencias |

## Pruebas

`node --test tests/*.test.ts` (o `make test`) cubre el núcleo de notas/alertas/tendencias, la demo y el gráfico deterministas, la CLI en tres idiomas, la API HTTP, la página trilingüe (mismo conjunto de claves i18n en EN/PT/ES, selector, preferencia guardada) y los tres README enlazándose. El CI ejecuta pruebas + demo + ejemplo + diff del gráfico en ubuntu-24.04.

## Privacidad

Local y privado por diseño: el servidor escucha solo en `127.0.0.1:10250`, sin CDN, sin telemetría, sin peticiones externas y sin dependencias — solo la biblioteca estándar de Node.js. Tus lecturas nunca salen de esta máquina.

## Límites honestos

Solo indicadores y umbrales. **No sustituye el análisis de suelo en laboratorio ni el asesoramiento agronómico.** Las notas usan ideales fijos y documentados que pueden no servir para todo cultivo o tipo de suelo; las lecturas valen lo que vale la sonda o el kit que las produjo, y los datos de la demo son ficticios.

## Licencia

MIT © 2026 allyxzs — mira [LICENSE](LICENSE). Parte de la familia ARA de agentes locales y privados.
