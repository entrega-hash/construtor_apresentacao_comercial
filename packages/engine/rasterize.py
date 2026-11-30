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


def add_script_pages(pdf, checks):
    width = 495
    fonts = {name: pymupdf.Font(fontname=name) for name in ("helv", "hebo")}
    ink = (0.13, 0.17, 0.23)
    accent = (0.19, 0.36, 0.53)
    page = None
    y = 0
    bookmarks = []

    def new_page():
        nonlocal page, y
        page = pdf.new_page(width=595, height=842)
        page.draw_line((50, 66), (545, 66), color=accent, width=1)
        page.insert_text((50, 52), "ROTEIRO DO CLOSER", fontsize=10, fontname="hebo", color=accent)
        page.insert_text((50, 803), checks["title"].replace("—", "·"), fontsize=9, color=ink)
        page.insert_text((525, 803), str(len(pdf)), fontsize=9, color=ink)
        if checks.get("preview"):
            page.insert_text((410, 52), "REVISÃO INTERNA", fontsize=9, color=accent)
        y = 94

    def lines_for(text, font, size):
        lines = []
        for paragraph in text.replace("—", "·").replace("“", chr(34)).replace("”", chr(34)).splitlines():
            line = ""
            for word in paragraph.split():
                candidate = f"{line} {word}".strip()
                if line and fonts[font].text_length(candidate, fontsize=size) > width:
                    lines.append(line)
                    line = word
                else:
                    line = candidate
            lines.append(line)
        return lines

    def write(lines, font, size, leading, color=ink):
        nonlocal y
        for line in lines:
            if y + leading > 772:
                new_page()
            if line:
                page.insert_text((50, y), line, fontname=font, fontsize=size, color=color)
            y += leading

    for part_index, part in enumerate(checks["script"]):
        new_page()
        bookmarks.append([1, part["title"], len(pdf)])
        write(lines_for(part["title"], "hebo", 22), "hebo", 22, 30, accent)
        if part_index == 0:
            write(lines_for(checks["context"], "helv", 11), "helv", 11, 15)
        y += 11
        for step in part["steps"]:
            title = step["title"]
            if step.get("slides"):
                start, end = step["slides"]
                title += f" · Slide {start}" if start == end else f" · Slides {start} a {end}"
            headings = lines_for(title, "hebo", 13)
            speech = lines_for(step["fala"], "helv", 12)
            action = lines_for(step["conducao"], "helv", 10.5)
            needed = len(headings) * 17 + len(speech) * 15 + len(action) * 14 + 39
            if y + needed > 772:
                new_page()
                write(lines_for(part["title"] + " · continuação", "hebo", 13), "hebo", 13, 24, accent)
            write(headings, "hebo", 13, 17)
            write(["FALA"], "hebo", 8, 12, accent)
            write(speech, "helv", 12, 15)
            y += 4
            write(["CONDUÇÃO"], "hebo", 8, 12, accent)
            write(action, "helv", 10.5, 14)
            y += 11
    return bookmarks


def export_closer(output, notes, preview=False, checks=None, slides_file=None):
    with pymupdf.open() as pdf, pymupdf.open(slides_file or output / "apresentacao-leve.pdf") as slides:
        if len(slides) != len(notes):
            raise ValueError("O roteiro deve corresponder ao número de páginas do PDF leve.")
        bookmarks = []
        if checks and checks.get("script"):
            bookmarks = add_script_pages(pdf, checks)
            bookmarks.append([1, "Mapa de slides", len(pdf) + 1])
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
        if bookmarks:
            pdf.set_toc(bookmarks)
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
        export_closer(output, checks["notes"], checks.get("preview", False), checks)
        quality = {
            "slides": expected_count,
            "testes": ["proporção 16:9", "caixas de texto na página", "copy conferida no PDF antes de rasterizar", "resolução 4K e 1080p"],
            "segundosRasterizacaoEPacote": round(time.perf_counter() - started, 2),
        }
        (output / "qa.json").write_text(json.dumps(quality, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")


if __name__ == "__main__" and sys.argv[1] == "--closer-only":
    slides_file, output, input_file = map(Path, sys.argv[2:5])
    checks = json.loads(input_file.read_text(encoding="utf-8"))
    export_closer(output, checks["notes"], checks.get("preview", False), checks, slides_file)
elif __name__ == "__main__":
    checks = json.loads(Path(sys.argv[4]).read_text(encoding="utf-8")) if len(sys.argv) > 4 else None
    rasterize(Path(sys.argv[1]), Path(sys.argv[2]), int(sys.argv[3]), checks)
