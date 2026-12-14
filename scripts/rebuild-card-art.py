"""Rebuild card art from the exact sprites used in battle (requires Pillow)."""
from pathlib import Path
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
src = ROOT / "assets" / "enemies"
dest = ROOT / "assets" / "cards" / "sprites"
dest.mkdir(parents=True, exist_ok=True)

for path in sorted(src.glob("*.webp")):
    with Image.open(path) as image:
        sprite = image.convert("RGBA")
    # Lanczos retains the silhouette without inventing details. Sharpen only
    # opaque pixels so translucent edges keep the existing color and shape.
    sprite = sprite.resize((sprite.width * 3, sprite.height * 3), Image.Resampling.LANCZOS)
    alpha = sprite.getchannel("A")
    color = sprite.convert("RGB")
    sharpened = color.filter(ImageFilter.UnsharpMask(radius=1.7, percent=66, threshold=3))
    opaque = alpha.point(lambda a: 255 if a >= 248 else 0)
    sprite = Image.composite(sharpened, color, opaque)
    sprite.putalpha(alpha)
    sprite.save(dest / path.name, "WEBP", lossless=True, method=6)
