#!/usr/bin/env python3
"""Genera las hojas de brazaletes personalizados (PDF para imprimir + PNG por hoja).

Fuente de datos: design/brazaletes-primera-hoja/lista-invitados.csv
Arte aprobado:  design/brazaletes-primera-hoja/01-primeros-13.html (symbol #bracelet)

Uso: python3 scripts/brazaletes_pdf.py
"""
from __future__ import annotations

import html
import pathlib
import re
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DESIGN = ROOT / "design" / "brazaletes-primera-hoja"
CSV_PATH = DESIGN / "lista-invitados.csv"
TEMPLATE = DESIGN / "01-primeros-13.html"
OUT_DIR = DESIGN / "generado"
EXPORTS = ROOT / "exports"

STRIPS_PER_SHEET = 13
# Medidas del diseno aprobado: tira de 20 mm y separacion de corte de 0,6 mm.
STRIP_MM = 20.0
GAP_MM = 0.6
PAGE_MM = (215.9, 279.4)
MARGIN_MM = 5.0
MM_PER_INCH = 25.4
PNG_DPI = 300

CHROMIUM = next(
    (p for p in (shutil.which("chromium"), shutil.which("google-chrome"),
                 shutil.which("chromium-browser")) if p),
    None,
)


def read_list(csv_path: pathlib.Path) -> list[tuple[int, str, str]]:
    """Devuelve [(grupo, cancion, invitado)] en el orden del archivo."""
    rows: list[tuple[int, str, str]] = []
    for raw in csv_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or line.startswith("grupo,"):
            continue
        parts = [p.strip() for p in line.split(",")]
        if len(parts) < 3:
            raise SystemExit(f"Linea invalida en {csv_path.name}: {raw!r}")
        grupo, cancion, invitado = parts[0], parts[1], parts[2]
        if not invitado:
            raise SystemExit(f"Invitado vacio en {csv_path.name}: {raw!r}")
        rows.append((int(grupo), cancion, invitado))
    if not rows:
        raise SystemExit(f"Sin invitados en {csv_path.name}")
    return rows


def extract_artwork() -> str:
    """Extrae el bloque <svg class='artwork-defs'> con #bracelet y sus defs."""
    text = TEMPLATE.read_text(encoding="utf-8")
    match = re.search(
        r'<svg class="artwork-defs".*?</svg>', text, re.S)
    if not match:
        raise SystemExit("No se encontro el bloque de arte en la plantilla")
    artwork = match.group(0)
    if 'id="bracelet"' not in artwork:
        raise SystemExit("El bloque de arte no incluye el symbol #bracelet")
    return artwork


def strip_svg(invitado: str, cancion: str) -> str:
    guest = html.escape(invitado, quote=True)
    song = html.escape(cancion, quote=True)
    return (
        '<li class="strip"><svg class="strip-art" xmlns="http://www.w3.org/2000/svg" '
        'viewBox="0 0 2059 200" role="img" '
        f'aria-label="Brazalete de {guest}, cancion {song}"><use href="#bracelet"/>'
        '<g class="filled-values" fill="#2e1065" font-family="serif" font-size="32" '
        'font-weight="600" text-anchor="middle">'
        f'<text data-field="guest" x="1354.5" y="73">{guest}</text>'
        f'<text data-field="song" x="1354.5" y="164">{song}</text>'
        "</g></svg></li>"
    )


def build_sheet(rows: list[tuple[int, str, str]], page_index: int, total_pages: int,
                *, px_mode: bool) -> str:
    parts: list[str] = [f'<section class="sheet" data-page="{page_index}">',
                        '<ul class="strips">']
    for i, (_grupo, cancion, invitado) in enumerate(rows):
        parts.append(strip_svg(invitado, cancion))
        if i != len(rows) - 1:
            parts.append('<li class="cut-gap" aria-hidden="true"></li>')
    parts.append('</ul>')
    # el sobrante de 2,2 mm se conserva igual que en el diseno aprobado
    parts.append('<div class="remaining" aria-hidden="true"></div>')
    parts.append('</section>')
    return "".join(parts)


def css(px_mode: bool) -> str:
    if px_mode:
        def px(mm: float) -> str:
            return f"{mm / MM_PER_INCH * PNG_DPI:.2f}px"
        sheet_w, sheet_h = px(PAGE_MM[0]), px(PAGE_MM[1])
        strip_h, gap_h, margin = px(STRIP_MM), px(GAP_MM), px(MARGIN_MM)
        page_rule = "@page{size:%s %s;margin:0}" % (sheet_w, sheet_h)
    else:
        sheet_w, sheet_h = f"{PAGE_MM[0]}mm", f"{PAGE_MM[1]}mm"
        strip_h, gap_h, margin = f"{STRIP_MM}mm", f"{GAP_MM}mm", f"{MARGIN_MM}mm"
        page_rule = "@page{size:letter portrait;margin:0}"
    return f"""
*{{box-sizing:border-box}}
html,body{{margin:0;padding:0;background:#ffffff}}
{page_rule}
.sheet{{width:{sheet_w};height:{sheet_h};padding:{margin};background:#ffffff;
  color:#120726;display:block;break-after:page;page-break-after:always;overflow:hidden}}
.sheet:last-of-type{{break-after:auto;page-break-after:auto}}
.strips{{list-style:none;margin:0;padding:0;width:100%}}
.strip{{position:relative;height:{strip_h};width:100%;break-inside:avoid;background:#ffffff}}
.strip:first-child::before{{content:"";position:absolute;inset:0 0 auto;
  border-top:.11mm dotted #0f172a;z-index:1}}
.cut-gap{{position:relative;height:{gap_h};width:100%;break-inside:avoid;background:#ffffff}}
.cut-gap::before{{content:"";position:absolute;top:50%;left:0;right:0;
  border-top:.1mm dashed #94a3b8;transform:translateY(-50%)}}
.strip-art{{display:block;width:100%;height:100%}}
.remaining{{height:2.2mm}}
.artwork-defs{{position:absolute;overflow:hidden;pointer-events:none}}
@media print{{
  html,body{{background:#ffffff}}
  .sheet{{margin:0;box-shadow:none;print-color-adjust:exact;-webkit-print-color-adjust:exact}}
}}
"""


def html_doc(artwork: str, body: str, px_mode: bool) -> str:
    return ("<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\">"
            "<title>Brazaletes personalizados</title><style>"
            + css(px_mode) + "</style></head><body>"
            + artwork + body + "</body></html>")


def run(cmd: list[str]) -> None:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise SystemExit("Fallo el comando:\n" + " ".join(cmd)
                         + "\n" + proc.stdout[-2000:] + proc.stderr[-2000:])


def main() -> int:
    rows = read_list(CSV_PATH)
    artwork = extract_artwork()
    pages = [rows[i:i + STRIPS_PER_SHEET]
             for i in range(0, len(rows), STRIPS_PER_SHEET)]
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    EXPORTS.mkdir(parents=True, exist_ok=True)

    # --- PDF: un documento con todas las hojas ---
    pdf_body = "".join(build_sheet(page, idx + 1, len(pages), px_mode=False)
                       for idx, page in enumerate(pages))
    pdf_html = OUT_DIR / "brazaletes-impresion.html"
    pdf_html.write_text(html_doc(artwork, pdf_body, px_mode=False), encoding="utf-8")

    if CHROMIUM is None:
        raise SystemExit("No se encontro chromium para renderizar")

    pdf_out = EXPORTS / "brazaletes-93-invitados.pdf"
    run([CHROMIUM, "--headless", "--disable-gpu", "--no-sandbox",
         "--no-pdf-header-footer", "--virtual-time-budget=4000",
         f"--print-to-pdf={pdf_out}", pdf_html.resolve().as_uri()])

    # Chrome repite el arte vectorial en cada tira (~32 MB). Ghostscript lo
    # reescribe sin perder vectores ni fuentes y deja un archivo manejable.
    pdf_light = EXPORTS / "brazaletes-93-invitados-ligero.pdf"
    ghostscript = shutil.which("gs")
    if ghostscript:
        run([ghostscript, "-q", "-dNOPAUSE", "-dBATCH", "-sDEVICE=pdfwrite",
             "-dPDFSETTINGS=/prepress", "-dCompatibilityLevel=1.5",
             "-dDetectDuplicateImages=true", "-dCompressFonts=true",
             f"-sOutputFile={pdf_light}", str(pdf_out)])
    else:
        pdf_light = None

    # --- PNG: una imagen por hoja ---
    pngs: list[pathlib.Path] = []
    for idx, page in enumerate(pages, start=1):
        body = build_sheet(page, idx, len(pages), px_mode=True)
        page_html = OUT_DIR / f"hoja-{idx:02d}.html"
        page_html.write_text(html_doc(artwork, body, px_mode=True), encoding="utf-8")
        png_out = EXPORTS / f"brazaletes-93-invitados-hoja-{idx:02d}.png"
        run([CHROMIUM, "--headless", "--disable-gpu", "--no-sandbox",
             f"--window-size={int(round(PAGE_MM[0] / MM_PER_INCH * PNG_DPI))},"
             f"{int(round(PAGE_MM[1] / MM_PER_INCH * PNG_DPI))}",
             "--hide-scrollbars", "--default-background-color=ffffff",
             "--virtual-time-budget=4000",
             f"--screenshot={png_out}", page_html.resolve().as_uri()])
        pngs.append(png_out)

    print(f"invitados={len(rows)} hojas={len(pages)}")
    print(f"pdf={pdf_out}")
    if pdf_light is not None:
        print(f"pdf_ligero={pdf_light}")
    for png in pngs:
        print(f"png={png}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
