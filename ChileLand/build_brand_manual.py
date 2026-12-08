from pathlib import Path
import shutil
import fitz
from PIL import Image, ImageOps, ImageDraw
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor

ROOT = Path(__file__).resolve().parent
PACK = ROOT / "Trawun-Mapu-Pack"
QA = ROOT / "tmp/manual"
QA.mkdir(parents=True, exist_ok=True)
for name, file in (("Segoe", "segoeui.ttf"), ("SegoeBold", "segoeuib.ttf"), ("Cambria", "cambria.ttc")):
    pdfmetrics.registerFont(TTFont(name, "C:/Windows/Fonts/" + file))

W, H = 960, 640
INK, PAPER, CREAM, RUST, SAND = "#2B2925", "#F0EAE0", "#FFFBF3", "#A36345", "#DBAB78"
target = PACK / "Manual-de-marca.pdf"
c = canvas.Canvas(str(target), pagesize=(W, H))
c.setTitle("Trawun Mapu Corretaje · Manual de marca")
c.setAuthor("Trawun Mapu Corretaje")
page = 0

def rect(x, y, w, h, fill, stroke=None):
    c.setFillColor(HexColor(fill))
    if stroke:
        c.setStrokeColor(HexColor(stroke))
    c.rect(x, H-y-h, w, h, fill=1, stroke=bool(stroke))

def text(x, y, value, size=14, font="Segoe", color=INK):
    c.setFont(font, size)
    c.setFillColor(HexColor(color))
    c.drawString(x, H-y, value)

def lines(x, y, values, size=14, leading=23, color=INK):
    for i, value in enumerate(values):
        text(x, y+i*leading, value, size, color=color)

def logo(x, y, w, layout="horizontal", color="carbon"):
    img = PACK / f"PNG/trawun-mapu-{layout}-{color}.png"
    h = w * {"horizontal": 140/560, "vertical": 310/560, "simbolo": 1}[layout]
    c.drawImage(str(img), x, H-y-h, w, h, mask="auto")

def photo(x, y, w, h, filename="panorama.jpg"):
    image = Image.open(ROOT / "v2" / filename)
    image = ImageOps.fit(image, (int(w*2), int(h*2)))
    path = QA / ("crop-" + filename)
    image.save(path)
    c.drawImage(str(path), x, H-y-h, w, h)

def start(title, subtitle):
    global page
    if page:
        c.showPage()
    page += 1
    rect(0, 0, W, H, CREAM)
    text(42, 37, "TRAWUN MAPU CORRETAJE", 10, "SegoeBold")
    text(42, 103, title, 35, "Cambria")
    text(42, 135, subtitle, 13)
    rect(42, 595, 876, .6, "#C9BDAD")
    text(42, 616, "Manual de marca · Noviembre 2026", 10)
    text(893, 616, str(page).zfill(2), 10)

start("Una identidad ligada al terreno", "Sistema visual y aplicaciones de marca")
rect(42, 175, 876, 305, PAPER)
logo(130, 229, 700)
lines(42, 520, ["Confianza profesional y conexión con el paisaje del sur de Chile.",
                 "Una marca para acompañar a compradores en Chile y en el extranjero."])

start("Concepto y voz", "El plano del terreno como punto de partida")
logo(76, 196, 230, "simbolo")
lines(385, 205, ["El contorno delimita el predio. Las divisiones interiores",
                  "representan los lotes. La curva central y sus líneas",
                  "segmentadas sugieren una servidumbre de tránsito."])
text(385, 314, "Cómo habla la marca", 20, "SegoeBold")
lines(385, 347, ["Profesional, cercana y concreta.",
                  "Describe ubicación, superficie, acceso y servicios.",
                  "Explica qué está confirmado y qué debe revisarse.",
                  "Invita a consultar y coordinar una visita."])
text(42, 522, "Ejemplo de tono", 13, "SegoeBold")
text(42, 551, "Conoce el terreno y sus antecedentes antes de dar el siguiente paso.", 17, "Cambria")

start("Versiones del logo", "Elegir la composición según el espacio disponible")
rect(42, 175, 876, 165, PAPER)
logo(180, 184, 600)
text(58, 325, "Horizontal · Web, documentos, avisos y firma", 12)
logo(58, 362, 370, "vertical")
logo(663, 365, 140, "simbolo")
text(58, 578, "Vertical · Piezas centradas", 12)
text(574, 550, "Símbolo · Perfiles e iconos", 12)

start("Paleta y tipografía", "Tonos tierra y una jerarquía fácil de leer")
palette = [("Carbón", INK), ("Crema", CREAM), ("Terracota", RUST), ("Arena", SAND), ("Fondo", PAPER)]
for i, (name, value) in enumerate(palette):
    x = 42 + 177*i
    rect(x, 180, 163, 103, value, "#C9BDAD")
    text(x, 310, name, 15, "SegoeBold")
    text(x, 333, value, 12)
text(42, 398, "Segoe UI", 30, "SegoeBold")
lines(42, 430, ["Navegación, datos, botones y textos.",
                "Regular para lectura. Bold para énfasis."], 13)
text(522, 398, "Cambria", 32, "Cambria")
lines(522, 430, ["Titulares y mensajes editoriales.",
                 "Usar frases breves con espacio alrededor."], 13)
text(42, 526, "Usar carbón para el texto sobre crema. Reservar arena para fondos y detalles.", 14)
text(42, 552, "La versión del logo en blanco se aplica sobre fondos oscuros uniformes.", 14)

start("Espacio, escala y contraste", "Proporciones constantes en todas las aplicaciones")
rect(72, 186, 560, 180, PAPER)
logo(102, 206, 500)
c.setStrokeColor(HexColor(RUST))
c.setDash(4, 4)
c.rect(92, H-351, 520, 146, fill=0, stroke=1)
c.setDash()
text(659, 227, "Área de protección", 18, "SegoeBold")
lines(659, 258, ["Dejar al menos ¼ del ancho", "del símbolo alrededor del logo."], 13)
rect(42, 405, 270, 102, INK)
logo(55, 420, 243, color="blanco")
rect(335, 405, 270, 102, CREAM, "#C9BDAD")
logo(348, 420, 243)
lines(639, 420, ["Referencia mínima horizontal", "240 px en pantalla / 60 mm impreso.", "Símbolo completo desde 64 px.", "Favicon simplificado a 16–48 px."], 12, 21)
text(42, 551, "Conservar la proporción. Evitar deformaciones, rotaciones, sombras y fondos con poco contraste.", 13)

start("Tarjetas y stickers", "Mockups de composición · Contacto oficial y teléfono pendiente")
# Subtle shadows provide physical context without distracting from the mark.
rect(65, 209, 365, 204, "#D6CABB")
rect(57, 201, 365, 204, CREAM, "#D6CABB")
logo(77, 217, 325)
text(85, 339, "Corretaje de propiedades", 12, "SegoeBold")
text(85, 364, "trawunmapu.corretaje@gmail.com", 12)
text(85, 385, "+56 9 XXXX XXXX · Por confirmar", 10)
rect(495, 195, 375, 212, "#D6CABB")
rect(487, 187, 375, 212, INK)
logo(528, 216, 294, color="blanco")
text(521, 355, "Terrenos en el sur de Chile", 16, "Cambria", CREAM)
text(57, 450, "Tarjeta de referencia · 90 × 50 mm", 12)
c.setFillColor(HexColor(SAND))
c.circle(673, H-499, 65, fill=1, stroke=0)
logo(630, 453, 86, "simbolo")
text(57, 503, "Stickers con símbolo para carpetas y sobres.", 15)
text(57, 531, "Usar la versión completa en piezas de mayor tamaño.", 13)

start("Cartel de venta y ficha", "Aplicaciones vinculadas a la presentación de propiedades")
rect(60, 205, 425, 328, "#D6CABB")
rect(52, 197, 425, 328, INK)
logo(78, 216, 362, color="blanco")
text(84, 376, "SE VENDE", 47, "SegoeBold", CREAM)
text(84, 412, "Terrenos en el sur de Chile", 20, "Cambria", CREAM)
text(84, 466, "trawunmapu.corretaje@gmail.com", 15, color=CREAM)
text(84, 494, "+56 9 XXXX XXXX · Por confirmar", 11, color=CREAM)
rect(553, 173, 333, 393, PAPER, "#C9BDAD")
logo(572, 185, 208)
photo(574, 250, 290, 130, "villarrica.jpg")
text(574, 408, "Parcela en Villarrica", 24, "Cambria")
text(574, 437, "5.000 m² · La Araucanía", 13)
text(574, 466, "Acceso y servicios por confirmar.", 12)
text(574, 517, "Solicita información a la corredora.", 12, "SegoeBold")
text(574, 543, "Propiedad e imagen de muestra", 10)

start("La marca en la web", "Mockup de la portada aprobada con el nuevo logo")
rect(46, 177, 876, 358, "#D6CABB")
rect(40, 171, 876, 358, PAPER)
rect(40, 171, 876, 54, CREAM)
logo(58, 177, 155)
text(620, 203, "Terrenos     Cómo comprar     Contacto     ES / EN", 11)
photo(40, 225, 876, 245)
rect(62, 263, 390, 128, INK)
text(80, 295, "Terrenos en el sur", 32, "Cambria", CREAM)
text(80, 333, "de Chile", 32, "Cambria", CREAM)
text(80, 369, "Asesoría local, desde la búsqueda hasta la compra.", 12, color=CREAM)
rect(65, 422, 827, 68, CREAM)
for x, label, value in [(80, "Región", "Todas las regiones"), (283, "Superficie", "Cualquier superficie"), (486, "Presupuesto", "Cualquier presupuesto")]:
    text(x, 443, label, 10, "SegoeBold")
    text(x, 469, value, 12)
rect(699, 434, 177, 43, INK)
text(714, 461, "Buscar terrenos", 13, "SegoeBold", CREAM)
text(65, 516, "Terrenos en venta", 23, "Cambria")
text(42, 569, "Paisaje referencial generado con IA. La composición ilustra el uso de marca en el sitio.", 12)

start("Entrega y reproducción", "Archivos disponibles y preparación de piezas finales")
text(42, 200, "SVG y PDF", 22, "SegoeBold")
lines(42, 234, ["Maestros con letras convertidas a contornos.",
                "Elegir el vector para ampliar o preparar piezas impresas."])
text(42, 309, "PNG, redes e iconos", 22, "SegoeBold")
lines(42, 343, ["PNG transparentes en alta resolución y perfiles de 1080 × 1080 px.",
                "Portada social de 1200 × 630 px. Favicons e iconos para dispositivos."])
text(42, 417, "Antes de imprimir", 22, "SegoeBold")
lines(42, 451, ["Definir tamaño, papel, acabado y sangrado con la imprenta.",
                "Los PDF se entregan en RGB. Convertir a CMYK con el perfil de impresión.",
                "Revisar los trazos segmentados en una prueba al tamaño final."])
text(42, 553, "Los mockups del manual son referencias visuales para producir las piezas.", 13)
c.save()
shutil.copyfile(target, PACK / "Guia-de-uso.pdf")
doc = fitz.open(target)
for i, p in enumerate(doc):
    p.get_pixmap(matrix=fitz.Matrix(1.2, 1.2)).save(QA / f"pagina-{i+1:02}.png")
thumbs = []
for path in sorted(QA.glob("pagina-*.png")):
    img = Image.open(path).convert("RGB")
    img.thumbnail((576, 384))
    thumbs.append(img)
sheet = Image.new("RGB", (1728, 1152), "#D6CABB")
for i, img in enumerate(thumbs):
    sheet.paste(img, ((i % 3)*576, (i // 3)*384))
sheet.save(QA / "revision.jpg", quality=95)
assert len(doc) == 9
assert all(len(p.get_text().strip()) > 100 for p in doc)
shutil.make_archive(str(ROOT / "Trawun-Mapu-Pack"), "zip", PACK)
print(f"Manual y pack actualizados: {len(doc)} páginas.")
