# Changelog

## 1.0.0 — 2026-12-17

- Release of ARA 1025 Soil Monitor (PT: Monitor de Solo, ES: Monitor
  de Suelo): local, private soil indicators and alerts by layer
  (0–10 / 10–30 / 30–60 cm), in TypeScript (Node 22+, stdlib only,
  zero dependencies).
- Real core: readings per layer (moisture %, pH, organic matter %,
  temperature °C), health score per layer and overall, threshold
  alerts (dry/very dry, waterlogged, acidic, alkaline, low organic
  matter, hot, cold) and trends from a series of readings.
- Trilingual from day one: full EN/PT/ES web interface with a visible
  selector, saved preference and English by default; README.md in
  English with README.pt-BR.md and README.es.md; CLI `--lang en|pt|es`.
- Dark soil-profile UI with terracotta accent: strata hero with
  moisture/pH/organic matter, big overall score and alert list.
  Server only on `127.0.0.1:10250`, JSON API (`/api/health`,
  `/api/demo`, `POST /api/monitor`).
- Honest limit stated everywhere: indicators and thresholds only —
  does not replace laboratory soil analysis or agronomic advice.
