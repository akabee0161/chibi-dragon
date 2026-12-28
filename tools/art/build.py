"""絵を全部描いて、public/art/*.png と src/view/art.json に書き出す"""

import json
from pathlib import Path

from PIL import Image

from draw_cloud import CLOUD
from draw_dragon import ST, dragon
from draw_forest import FOREST
from draw_friends import FRIENDS
from draw_snow import SNOW
from draw_star import STAR
from draw_storm import STORM
from pixel import img

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public/art"


def sheets():
    """名前 → コマの一覧"""
    for st in ST:
        yield f"dragon-back-{st}", [img(dragon(st, f, "back")) for f in range(4)]
        yield f"dragon-front-{st}", [img(dragon(st, f, "front")) for f in range(4)]
        yield f"dragon-dizzy-{st}", [img(dragon(st, 1, "dizzy"))]
    for name, draw in {**FOREST, **FRIENDS, **CLOUD, **STORM, **SNOW, **STAR}.items():
        yield name, draw()


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    table = {}
    for name, frames in sheets():
        w, h = frames[0].size
        sheet = Image.new("RGBA", (w * len(frames), h))
        for i, frame in enumerate(frames):
            sheet.paste(frame, (i * w, 0))
        sheet.save(OUT / f"{name}.png")
        table[name] = {"file": f"{name}.png", "w": w, "h": h, "frames": len(frames)}
    text = json.dumps(table, ensure_ascii=False, indent=2)
    (ROOT / "src/view/art.json").write_text(text + "\n")


if __name__ == "__main__":
    main()
