#!/usr/bin/env python3
"""Generate assets/print.png and assets/demo.gif with PIL.

Draws the real dark soil-profile UI (terracotta accent, strata hero,
big overall score, alert list) with the deterministic demo numbers.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
W, H = 1280, 800

BG = (23, 16, 11)
CARD = (43, 30, 20)
BORDER = (92, 66, 46)
TEXT = (245, 233, 221)
MUTED = (201, 169, 140)
ACCENT = (224, 120, 80)
ACCENT_LT = (255, 179, 138)
GREEN = (127, 174, 76)
RED = (224, 82, 82)
STRATA = [(107, 64, 35), (76, 44, 21), (51, 32, 15)]

LAYERS = [
    ("0-10 cm", 57.8, 14, "moisture 14% · pH 5.2 · OM 2.2% · 27°C", "trend declining (-15.6)"),
    ("10-30 cm", 76.2, 24, "moisture 24% · pH 6 · OM 1.8% · 22°C", "trend declining (-4.2)"),
    ("30-60 cm", 55.2, 48, "moisture 48% · pH 6.8 · OM 1% · 18°C", "trend declining (-22)"),
]
ALERTS = [
    ("CRITICAL", "Waterlogged soil — 30-60 cm · 48 (threshold 45)", RED),
    ("CRITICAL", "Low organic matter — 30-60 cm · 1 (threshold 2)", RED),
    ("WARNING", "Dry soil — 0-10 cm · 14 (threshold 18)", ACCENT),
    ("WARNING", "Acidic soil — 0-10 cm · 5.2 (threshold 5.5)", ACCENT),
    ("WARNING", "Low organic matter — 10-30 cm · 1.8 (threshold 2)", ACCENT),
]


def font(size, bold=False):
    names = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if bold
        else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    ]
    for name in names:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def card(d, box):
    d.rounded_rectangle(box, radius=24, fill=CARD, outline=BORDER, width=2)


def draw_frame(progress=1.0, scan=None):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img, "RGBA")
    # warm glow top-right
    for r in range(420, 0, -30):
        d.ellipse([W - r, -r // 2, W + r // 2, r], fill=(224, 120, 80, 6))
    d.text((48, 36), "ARA 1025", font=font(44, True), fill=ACCENT)
    d.text((48 + d.textlength("ARA 1025 ", font=font(44, True)), 36),
           "· Soil Monitor", font=font(44, True), fill=TEXT)
    d.text((48, 94), "Soil indicators and alerts, layer by layer — local and private.",
           font=font(20), fill=MUTED)
    # language pills
    x = W - 300
    d.rounded_rectangle([x, 40, x + 252, 88], radius=24, fill=(255, 255, 255, 18), outline=BORDER)
    for i, label in enumerate(["EN", "PT", "ES"]):
        px = x + 8 + i * 82
        if i == 0:
            d.rounded_rectangle([px, 47, px + 74, 81], radius=17, fill=ACCENT)
            d.text((px + 22, 53), label, font=font(18, True), fill=(29, 16, 8))
        else:
            d.text((px + 22, 53), label, font=font(18, True), fill=MUTED)

    # left card: overall score
    card(d, [48, 150, 420, 560])
    d.text((76, 176), "OVERALL SOIL HEALTH", font=font(16, True), fill=ACCENT_LT)
    shown = 62.8 * progress
    d.text((76, 210), f"{shown:.1f}", font=font(96, True), fill=ACCENT_LT)
    d.text((76 + d.textlength(f"{shown:.1f}", font=font(96, True)) + 6, 268),
           "/100", font=font(28), fill=MUTED)
    d.rounded_rectangle([76, 336, 176, 372], radius=18, fill=(224, 120, 80, 46), outline=ACCENT)
    d.text((98, 343), "fair", font=font(18, True), fill=ACCENT_LT)
    d.text((76, 396), "Site: North field — demo plot", font=font(18), fill=MUTED)
    d.text((76, 426), "Reference date: 2026-12-17", font=font(18), fill=MUTED)
    d.text((76, 476), "Averages: moisture 28.7% · pH 6", font=font(18), fill=MUTED)
    d.text((76, 506), "organic matter 1.7% · 22.3°C", font=font(18), fill=MUTED)

    # middle card: soil profile strata (hero)
    card(d, [444, 150, 884, 560])
    d.text((472, 176), "SOIL PROFILE", font=font(16, True), fill=ACCENT_LT)
    d.rounded_rectangle([472, 208, 856, 220], radius=6, fill=GREEN)
    y = 228
    for i, (depth, score, moisture, vals, trend) in enumerate(LAYERS):
        d.rounded_rectangle([472, y, 856, y + 98], radius=16, fill=STRATA[i], outline=BORDER)
        d.text((492, y + 12), depth, font=font(22, True), fill=TEXT)
        label = f"score {score}/100"
        d.rounded_rectangle([856 - d.textlength(label, font=font(16, True)) - 44, y + 10,
                             840, y + 42], radius=16, fill=(224, 120, 80, 60), outline=ACCENT)
        d.text((840 - d.textlength(label, font=font(16, True)) - 12, y + 16),
               label, font=font(16, True), fill=ACCENT_LT)
        d.text((492, y + 44), vals, font=font(16), fill=(236, 216, 194))
        d.rounded_rectangle([492, y + 72, 836, y + 86], radius=7, fill=(0, 0, 0, 90))
        bw = int(344 * min(100, moisture) / 100 * progress)
        if bw > 8:
            d.rounded_rectangle([492, y + 72, 492 + bw, y + 86], radius=7, fill=ACCENT)
        y += 108
    if scan is not None:
        sy = 228 + int(scan * 316)
        d.line([464, sy, 864, sy], fill=(255, 179, 138, 200), width=3)

    # right card: alerts
    card(d, [908, 150, 1232, 560])
    d.text((936, 176), "ALERTS (5)", font=font(16, True), fill=ACCENT_LT)
    y = 214
    for sev, text, color in ALERTS:
        d.rounded_rectangle([936, y, 1204, y + 58], radius=14,
                            fill=(color[0], color[1], color[2], 30), outline=color)
        d.rounded_rectangle([948, y + 8, 948 + d.textlength(sev, font=font(12, True)) + 18, y + 30],
                            radius=11, fill=color)
        d.text((957, y + 12), sev, font=font(12, True), fill=(20, 10, 6))
        # wrap alert text to card width
        words, lines, cur = text.split(), [], ""
        for w in words:
            if d.textlength(cur + " " + w, font=font(15)) > 240 and cur:
                lines.append(cur); cur = w
            else:
                cur = (cur + " " + w).strip()
        lines.append(cur)
        for j, line in enumerate(lines[:1]):
            d.text((948, y + 34 + j * 18), line, font=font(15), fill=TEXT)
        y += 68

    d.text((48, 596), "Honest limit: indicators and thresholds only — does not replace laboratory soil analysis.",
           font=font(18), fill=MUTED)
    d.text((48, 628), "Runs only on 127.0.0.1:10250 · zero dependencies · no telemetry · EN / PT / ES",
           font=font(18), fill=(154, 124, 96))
    return img


def main():
    ASSETS.mkdir(exist_ok=True)
    draw_frame(1.0).save(ASSETS / "print.png")
    frames = []
    steps = 24
    for i in range(steps):
        p = (i + 1) / steps
        eased = 1 - (1 - p) ** 2
        frames.append(draw_frame(eased, scan=p).resize((768, 480), Image.LANCZOS).quantize(colors=128))
    frames += [frames[-1]] * 6
    frames[0].save(ASSETS / "demo.gif", save_all=True, append_images=frames[1:],
                   duration=90, loop=0, optimize=True)
    print("wrote assets/print.png and assets/demo.gif")


if __name__ == "__main__":
    main()
