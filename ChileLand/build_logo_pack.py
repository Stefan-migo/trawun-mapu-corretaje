import json
import re
import shutil
from pathlib import Path
from xml.etree import ElementTree as ET

import fitz
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor

ROOT = Path(__file__).resolve().parent
PACK = ROOT / "Trawun-Mapu-Pack"
for folder in ("SVG", "PNG", "PDF", "Redes", "Web", "Editables"):
    (PACK / folder).mkdir(parents=True, exist_ok=True)

source = (ROOT / "logos-trawun-mapu/03-camino.svg").read_text(encoding="utf-8-sig")
tree = ET.fromstring(source)
ns = {"s": "http://www.w3.org/2000/svg"}
groups = tree.findall("s:g", ns)
# Explicit dash geometry preserves segmentation in PDF and raster renderers.
for path in groups[1].findall("s:path", ns):
    values = [float(value) for value in re.findall(r"-?\d+(?:\.\d+)?", path.attrib["d"])]
    start = values[:2]
    distance = 0.0
    parts = []
    previous = start
    drawing = False
    for offset in range(2, len(values), 6):
        x1, y1, x2, y2, x3, y3 = values[offset:offset+6]
        x0, y0 = start
        for step in range(1, 161):
            t = step / 160
            u = 1 - t
            point = (u**3*x0 + 3*u*u*t*x1 + 3*u*t*t*x2 + t**3*x3,
                     u**3*y0 + 3*u*u*t*y1 + 3*u*t*t*y2 + t**3*y3)
            distance += ((point[0]-previous[0])**2 + (point[1]-previous[1])**2)**0.5
            on = distance % 5.5 < 3
            if on:
                parts.append(f'{"L" if drawing else "M"}{point[0]:.3f} {point[1]:.3f}')
            drawing = on
            previous = point
        start = [x3, y3]
    path.set("d", "".join(parts))
groups[1].attrib.pop("stroke-dasharray", None)
symbol = "".join(ET.tostring(g, encoding="unicode") for g in groups[:2])
symbol = symbol.replace("ns0:", "").replace(' xmlns:ns0="http://www.w3.org/2000/svg"', "")
outlines = json.loads((ROOT / "logo-outlines.json").read_text(encoding="utf-8-sig"))
wordmark = '<g fill="#2B2925"><path d="' + outlines["name"] + '" transform="translate(118 0)"/><path d="' + outlines["descriptor"] + '" transform="translate(122 0)"/></g>'

layouts = {
    "horizontal": (560, 140, symbol + wordmark),
    "vertical": (560, 310, '<g transform="translate(190 3) scale(1.6)">' + symbol + '</g><g transform="translate(-42 175)">' + wordmark + "</g>"),
    "simbolo": (120, 120, '<g transform="translate(4 -8)">' + symbol + "</g>"),
}
colors = {"carbon": "#2B2925", "negro": "#000000", "blanco": "#FFFFFF", "terracota": "#A36345"}

def svg_document(width, height, body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" role="img" aria-label="Trawun Mapu Corretaje"><title>Trawun Mapu Corretaje</title>{body}</svg>'

def export(name, width, height, body, directory="SVG", pixels=None):
    svg = svg_document(width, height, body)
    target = PACK / directory / (name + ".svg")
    target.write_text(svg, encoding="utf-8")
    doc = fitz.open(stream=svg.encode(), filetype="svg")
    pdf = fitz.open("pdf", doc.convert_to_pdf())
    if directory == "SVG":
        pdf.save(PACK / "PDF" / (name + ".pdf"))
    scale = (pixels or width * 4) / pdf[0].rect.width
    raster = pdf[0].get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=True)
    png_folder = "PNG" if directory == "SVG" else directory
    raster.save(PACK / png_folder / (name + ".png"))
    pdf.close()
    doc.close()
    return svg

for layout, (width, height, body) in layouts.items():
    for color, value in colors.items():
        export(f"trawun-mapu-{layout}-{color}", width, height, body.replace("#2B2925", value))

# Original text stays editable. Distribution masters above contain outlined text.
(PACK / "Editables/trawun-mapu-horizontal-texto.svg").write_text(source, encoding="utf-8")

for name, background, foreground in (("crema", "#FFFBF3", "#2B2925"), ("carbon", "#2B2925", "#FFFBF3")):
    avatar = f'<rect width="1080" height="1080" fill="{background}"/><g transform="translate(148 80) scale(7)">' + symbol.replace("#2B2925", foreground) + "</g>"
    export("perfil-" + name, 1080, 1080, avatar, "Redes", 1080)

banner = '<rect width="1200" height="630" fill="#F0EAE0"/><g transform="translate(80 185) scale(1.85)">' + layouts["horizontal"][2] + "</g>"
export("portada-social", 1200, 630, banner, "Redes", 1200)
social = Image.open(PACK / "Redes/portada-social.png").convert("RGB")
social.save(PACK / "Redes/portada-social.jpg", quality=94)

for size in (32, 48, 180, 192, 512):
    # Simplified small icon retains the main connected layout, avoiding fine dashes at tiny sizes.
    icon_symbol = symbol if size >= 180 else ET.tostring(groups[0], encoding="unicode").replace("ns0:", "").replace(' xmlns:ns0="http://www.w3.org/2000/svg"', "")
    icon = '<rect width="120" height="120" rx="16" fill="#FFFBF3"/><g transform="translate(4 -8)">' + icon_symbol + "</g>"
    export("icono-" + str(size), 120, 120, icon, "Web", size)
Image.open(PACK / "Web/icono-48.png").save(PACK / "Web/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
shutil.copyfile(PACK / "Web/icono-32.svg", PACK / "Web/favicon.svg")

guide = PACK / "Guia-de-uso.pdf"
c = canvas.Canvas(str(guide), pagesize=(595, 842))
c.setTitle("Trawun Mapu Corretaje · Guía de logo")
c.setFillColor(HexColor("#FFFBF3"))
c.rect(0, 0, 595, 842, fill=1, stroke=0)
logo_pdf = fitz.open(PACK / "PDF/trawun-mapu-horizontal-carbon.pdf")
logo_pdf[0].get_pixmap(matrix=fitz.Matrix(2, 2), alpha=True).save(PACK / "logo-guia.png")
c.drawImage(str(PACK / "logo-guia.png"), 35, 685, width=525, height=131.25, mask="auto")
c.setFillColor(HexColor("#2B2925"))
c.setFont("Helvetica-Bold", 20)
c.drawString(42, 660, "Guía de uso")
sections = [
    ("Versiones", ["Horizontal para web, documentos y avisos.", "Vertical para composiciones centradas.", "Símbolo para perfiles, iconos y espacios reducidos."]),
    ("Color", ["Carbón #2B2925 · Crema #FFFBF3 · Terracota #A36345.", "Paleta de apoyo: Arena #DBAB78 y fondo #F0EAE0.", "Blanco sobre fondos oscuros y negro para reproducción monocroma."]),
    ("Legibilidad", ["Área libre mínima: un cuarto del ancho del símbolo alrededor del logo.", "Horizontal: referencia mínima de 240 px o 60 mm de ancho.", "Símbolo completo: desde 64 px; favicon simplificado para 16–48 px.", "Verificar los trazos segmentados al tamaño final en cada impresión."]),
    ("Archivos", ["SVG y PDF con letras convertidas a contornos.", "PNG transparentes a 4 veces el tamaño del original.", "Perfiles de 1080 px y portada social de 1200 × 630 px.", "Carpeta Editables con el texto original en Segoe UI."]),
    ("Aplicación", ["Conservar proporciones, grosor y orientación.", "Elegir un fondo de contraste uniforme.", "PDF exportados en RGB. La imprenta debe preparar la conversión CMYK.", "El símbolo representa un plano con acceso y servidumbre de tránsito."]),
]
y = 624
for title, lines in sections:
    c.setFont("Helvetica-Bold", 12)
    c.drawString(42, y, title)
    y -= 20
    c.setFont("Helvetica", 10)
    for line in lines:
        c.drawString(42, y, line)
        y -= 16
    y -= 19
c.save()
(PACK / "logo-guia.png").unlink()

preview = Image.new("RGB", (1400, 840), "#F0EAE0")
def paste_logo(filename, box):
    image = Image.open(PACK / filename).convert("RGBA")
    image.thumbnail((box[2], box[3]), Image.Resampling.LANCZOS)
    preview.paste(image, (box[0] + (box[2]-image.width)//2, box[1]+(box[3]-image.height)//2), image)
paste_logo("PNG/trawun-mapu-horizontal-carbon.png", (70, 15, 1260, 300))
paste_logo("PNG/trawun-mapu-vertical-carbon.png", (25, 330, 650, 470))
paste_logo("Redes/perfil-carbon.png", (830, 380, 330, 330))
preview.save(PACK / "Vista-general.jpg", quality=95)

for file in (PACK / "PNG").glob("*.png"):
    with Image.open(file) as image:
        assert image.mode == "RGBA", file.name
        assert image.getextrema()[3][0] == 0, file.name
for file in (PACK / "SVG").glob("*.svg"):
    assert "<text" not in file.read_text(encoding="utf-8"), file.name
shutil.make_archive(str(ROOT / "Trawun-Mapu-Pack"), "zip", PACK)
print(f"Pack listo: {len(list(PACK.rglob('*')))} archivos y carpetas.")
