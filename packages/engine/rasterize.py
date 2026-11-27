import json
import sys
import time
import unicodedata
from pathlib import Path

import pymupdf


def comparable(value):
    return " ".join(unicodedata.normalize("NFC", value).split()).casefold()


def check_copy(page, copy, index):
    rendered = comparable(page.get_text())
    for key, field in copy.items():
        values = field if isinstance(field, list) else [field]
        for value in values:
            if comparable(value) not in rendered:
                raise ValueError(f"Slide {index}: campo de texto ausente no PDF ({key}).")


def export_closer(output, notes, preview=False):
    with pymupdf.open() as pdf, pymupdf.open(output / "apresentacao-leve.pdf") as slides:
        for note in notes:
            page = pdf.new_page(width=595, height=842)
            slide = note["slide"]
            title = "Roteiro do closer · Revisão interna" if preview else "Roteiro do closer"
            page.insert_text((45, 58), title, fontsize=12)
            page.insert_text((45, 96), f"Slide {slide} / {note['block']}", fontsize=22, fontname="hebo")
            page.show_pdf_page(pymupdf.Rect(45, 120, 550, 405), slides, slide - 1)
            text = [
                "Objetivo", note["objetivo"], "",
                "Ponto de apoio", note["pontoDeApoio"], "",
                f"Tempo estimado: {note['segundos']} s",
            ]
            if note["pacto"]:
                text.extend(["", "Pacto", note["pacto"]])
            space = page.insert_textbox(pymupdf.Rect(45, 438, 550, 797), "\n".join(text), fontsize=13)
            if space < 0:
                raise ValueError(f"Roteiro do closer fora da área na página {slide}.")
        pdf.save(output / "roteiro-do-closer.pdf", garbage=4, deflate=True)


def rasterize(source_file: Path, output: Path, expected_count: int, checks=None):
    started = time.perf_counter()
    output.mkdir()
    slides = output / "slides"
    slides.mkdir()
    with pymupdf.open(source_file) as source, pymupdf.open() as high, pymupdf.open() as light:
        if len(source) != expected_count:
            raise ValueError(f"Esperadas {expected_count} páginas, renderizadas {len(source)}.")
        for index, page in enumerate(source, 1):
            if abs(page.rect.width / page.rect.height - 16 / 9) > 0.001:
                raise ValueError(f"Página {index} fora da proporção 16:9.")
            if not page.get_text().strip():
                raise ValueError(f"Página {index} sem texto disponível para conferência.")
            for x0, y0, x1, y1, _, _, kind in page.get_text("blocks"):
                if kind == 0 and not (0 <= x0 < x1 <= page.rect.width and 0 <= y0 < y1 <= page.rect.height):
                    raise ValueError(f"Página {index} com texto fora da área renderizada.")
            if checks:
                check_copy(page, checks["copy"][index - 1], index)
                if checks.get("preview"):
                    mark = "REVISÃO INTERNA"
                    width = pymupdf.get_text_length(mark, fontname="hebo", fontsize=9)
                    x = page.rect.width - width - 24
                    y = page.rect.height - 20
                    page.draw_rect(pymupdf.Rect(x - 8, y - 12, x + width + 8, y + 5), color=None, fill=(0.16, 0.16, 0.16), overlay=True)
                    page.insert_text((x, y), mark, fontsize=9, fontname="hebo", color=(1, 1, 1), overlay=True)
            png = page.get_pixmap(matrix=pymupdf.Matrix(3840 / page.rect.width, 2160 / page.rect.height), alpha=False)
            if (png.width, png.height) != (3840, 2160):
                raise ValueError(f"Resolução inesperada na página {index}.")
            filename = slides / f"{index:03}.png"
            png.save(filename)
            high.new_page(width=1920, height=1080).insert_image(pymupdf.Rect(0, 0, 1920, 1080), filename=str(filename))
            preview = page.get_pixmap(matrix=pymupdf.Matrix(1920 / page.rect.width, 1080 / page.rect.height), alpha=False)
            light.new_page(width=1920, height=1080).insert_image(
                pymupdf.Rect(0, 0, 1920, 1080), stream=preview.tobytes("jpeg", jpg_quality=80)
            )
        high.set_metadata({"title": source.metadata.get("title") or ""})
        light.set_metadata({"title": source.metadata.get("title") or ""})
        high.save(output / "apresentacao.pdf", garbage=4, deflate=True)
        light.save(output / "apresentacao-leve.pdf", garbage=4, deflate=True)
    if checks:
        export_closer(output, checks["notes"], checks.get("preview", False))
        quality = {
            "slides": expected_count,
            "testes": ["proporção 16:9", "caixas de texto na página", "copy conferida no PDF antes de rasterizar", "resolução 4K e 1080p"],
            "segundosRasterizacaoEPacote": round(time.perf_counter() - started, 2),
        }
        (output / "qa.json").write_text(json.dumps(quality, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__":
    checks = json.loads(Path(sys.argv[4]).read_text(encoding="utf-8")) if len(sys.argv) > 4 else None
    rasterize(Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3]), checks)
