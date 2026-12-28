#!/usr/bin/env python3
"""Regenerate binary image assets from assets/logo.jpg.b64.

The GitHub repository stores only text files, so the logo is kept as
base64 text and every binary image (launcher icons, splash screens,
store graphics, the in-app logo) is generated from it here. The
GitHub Actions workflow runs this before building; run it manually
after cloning if you build locally:

    pip install pillow
    python3 scripts/prepare-assets.py
"""

import base64
import os

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BG = (14, 58, 102)  # #0E3A66, matches the adaptive icon background


def load_logo():
    with open(os.path.join(ROOT, "assets", "logo.jpg.b64"), "rb") as f:
        raw = base64.b64decode(f.read())
    path = os.path.join(ROOT, "www", "assets", "logo.jpg")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(raw)
    from io import BytesIO

    return Image.open(BytesIO(raw)).convert("RGBA")


def save(img, *parts):
    path = os.path.join(ROOT, *parts)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)
    print("wrote", os.path.relpath(path, ROOT), img.size)


def square(logo, size):
    return logo.resize((size, size), Image.LANCZOS)


def round_icon(logo, size):
    img = square(logo, size)
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, size, size), fill=255)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def foreground(logo, size):
    # Adaptive-icon foreground: logo centered in the safe zone (~66%).
    inner = int(size * 0.66)
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(square(logo, inner), ((size - inner) // 2, (size - inner) // 2))
    return out


def splash(logo, width, height):
    out = Image.new("RGBA", (width, height), BG + (255,))
    side = int(min(width, height) * 0.45)
    out.paste(
        square(logo, side),
        ((width - side) // 2, (height - side) // 2),
        square(logo, side),
    )
    return out.convert("RGB")


def main():
    logo = load_logo()
    res = os.path.join("android", "app", "src", "main", "res")

    densities = {
        "mdpi": (48, 108),
        "hdpi": (72, 162),
        "xhdpi": (96, 216),
        "xxhdpi": (144, 324),
        "xxxhdpi": (192, 432),
    }
    for name, (icon, fg) in densities.items():
        folder = os.path.join(res, f"mipmap-{name}")
        save(square(logo, icon), folder, "ic_launcher.png")
        save(round_icon(logo, icon), folder, "ic_launcher_round.png")
        save(foreground(logo, fg), folder, "ic_launcher_foreground.png")

    splashes = {
        "drawable": (480, 320),
        "drawable-land-mdpi": (480, 320),
        "drawable-land-hdpi": (800, 480),
        "drawable-land-xhdpi": (1280, 720),
        "drawable-land-xxhdpi": (1600, 960),
        "drawable-land-xxxhdpi": (1920, 1280),
        "drawable-port-mdpi": (320, 480),
        "drawable-port-hdpi": (480, 800),
        "drawable-port-xhdpi": (720, 1280),
        "drawable-port-xxhdpi": (960, 1600),
        "drawable-port-xxxhdpi": (1280, 1920),
    }
    for folder, (w, h) in splashes.items():
        save(splash(logo, w, h), res, folder, "splash.png")

    save(square(logo, 512), "store-assets", "icon-512.png")
    save(splash(logo, 1024, 500), "store-assets", "feature-graphic-1024x500.png")
    print("done")


if __name__ == "__main__":
    main()
