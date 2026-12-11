"""Recorta a folha original sem reamostrar os pixels. Requer Pillow."""
import json
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets/images/Murilo-Assets.png"
DESTINATION = SOURCE.parent / "murilo"
# Caixa em pixels (esquerda, topo, direita, base), ajustada por desenho.
# A âncora é medida na folha: queixo para rostos e gola para corpos.
SPRITES = {
    "murilo-rosto-sorriso": ((136, 124, 588, 605), (380, 582)),
    "murilo-rosto-triste": ((736, 122, 1197, 605), (991, 582)),
    "murilo-rosto-serio": ((1335, 124, 1800, 610), (1602, 589)),
    "murilo-rosto-surpreso": ((1948, 125, 2410, 607), (2214, 584)),
    "murilo-rosto-feliz": ((2570, 120, 3033, 606), (2832, 580)),
    "murilo-rosto-preocupado": ((90, 737, 550, 1226), (343, 1198)),
    "murilo-corpo-cumprimento": ((748, 798, 1140, 1240), (904, 814)),
    "murilo-corpo-neutro": ((1399, 803, 1717, 1249), (1553, 820)),
    "murilo-corpo-salto": ((1975, 720, 2395, 1240), (2166, 838)),
    "murilo-corpo-danca": ((2624, 777, 3007, 1210), (2808, 793)),
    "bola-azul": ((99, 1367, 583, 1834), None),
    "notas-musicais": ((715, 1400, 1160, 1655), None),
    "piano-infantil": ((1337, 1431, 1801, 1802), None),
    "microfone-infantil": ((1998, 1274, 2433, 1883), None),
    "ventilador": ((2600, 1298, 2958, 1850), None),
}


def extract():
    DESTINATION.mkdir(parents=True, exist_ok=True)
    metadata = {}
    with Image.open(SOURCE) as sheet:
        if sheet.mode != "RGBA" or sheet.getchannel("A").getextrema() != (0, 255):
            raise ValueError("A folha precisa manter seu canal alfa original.")
        for name, (box, anchor) in SPRITES.items():
            sprite = sheet.crop(box)
            if name == "microfone-infantil":
                # A ponta da estrela atravessa a linha superior do quadro.
                # Mantém a ponta e retira a linha em ambos os lados.
                sprite.paste((0, 0, 0, 0), (0, 0, 152, 20))
                sprite.paste((0, 0, 0, 0), (175, 0, sprite.width, 20))
            bounds = sprite.getchannel("A").getbbox()
            if not bounds:
                raise ValueError(f"Recorte vazio: {name}")
            sprite = sprite.crop(bounds)
            sprite.save(DESTINATION / f"{name}.png", optimize=True)
            if anchor:
                metadata[name] = [
                    sprite.width, sprite.height,
                    anchor[0] - box[0] - bounds[0],
                    anchor[1] - box[1] - bounds[1],
                ]
    lines = [f"  {json.dumps(name)}: {json.dumps(values)}," for name, values in metadata.items()]
    (DESTINATION / "ancoras.js").write_text(
        "// Gerado por scripts/extrair_murilo.py. largura, altura, âncora x, âncora y.\n"
        "export const anchors = {\n" + "\n".join(lines) + "\n};\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    extract()
