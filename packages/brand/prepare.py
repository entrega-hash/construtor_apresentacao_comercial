from __future__ import annotations

import argparse
from collections import Counter
from html import escape
import json
from pathlib import Path, PurePosixPath
import re
from zipfile import ZipFile

COLOR = re.compile(r"#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])")
FONT_TYPES = {".ttf", ".otf", ".woff", ".woff2"}
IMAGE_TYPES = {".svg", ".png", ".webp", ".jpg", ".jpeg"}
ROLES = ("bg", "bgAlt", "accent", "accentAlt", "text", "textMuted", "price", "danger", "success")


def hex_color(value: str) -> str:
    if not COLOR.fullmatch(value):
        raise ValueError(f"Cor inválida: {value}")
    digits = value[1:].upper()
    return "#" + (digits if len(digits) == 6 else "".join(c * 2 for c in digits))


def pdf_text(data: bytes) -> str:
    import pymupdf

    with pymupdf.open(stream=data, filetype="pdf") as document:
        return "\n".join(page.get_text() for page in document)


def input_text(path: Path, data: bytes) -> str:
    if path.suffix.lower() == ".pdf":
        return pdf_text(data)
    return data.decode("utf-8-sig", errors="replace")


def inferred_colors(text: str) -> list[str]:
    return [color for color, _ in Counter(hex_color(match.group()) for match in COLOR.finditer(text)).most_common(12)]


def prepare(name, manuals, logo, fonts, output, roles, inferred):
    output.mkdir(parents=True, exist_ok=True)
    assets = output / "assets"
    assets.mkdir(exist_ok=True)
    sources = []
    colors = {}
    font_files = []
    logos = []
    pending = []

    def add_palette(data, filename, source_ref, observed=False):
        text = input_text(Path(filename), data)
        found = inferred_colors(text) if observed else list(dict.fromkeys(hex_color(m.group()) for m in COLOR.finditer(text)))
        for color in found:
            evidence = colors.setdefault(color, {"hex": color, "sourceRefs": []})
            if source_ref not in evidence["sourceRefs"]:
                evidence["sourceRefs"].append(source_ref)

    def add_asset(data, filename, destination, list_items, source_ref):
        suffix = Path(filename).suffix.lower()
        name_id = f"{destination}-{len(list_items) + 1}{suffix}"
        (assets / name_id).write_bytes(data)
        list_items.append({"assetId": f"assets/{name_id}", "original": filename, "sourceRef": source_ref})

    for source in manuals:
        sources.append(source.name)
        if source.suffix.lower() == ".zip":
            with ZipFile(source) as archive:
                for entry in archive.infolist():
                    if entry.is_dir():
                        continue
                    member = PurePosixPath(entry.filename)
                    path_parts = " ".join(member.parts).casefold()
                    suffix = member.suffix.lower()
                    ref = f"{source.name} / {entry.filename}"
                    if suffix in FONT_TYPES:
                        add_asset(archive.read(entry), member.name, "fonte", font_files, ref)
                    elif logo is None and suffix in IMAGE_TYPES and "logo" in path_parts:
                        add_asset(archive.read(entry), member.name, "logo", logos, ref)
                    elif suffix in {".pdf", ".md", ".txt"} and any(v in path_parts for v in ("paleta", "brandbook", "identidade visual")):
                        add_palette(archive.read(entry), member.name, ref)
        else:
            add_palette(source.read_bytes(), source.name, source.name, inferred)

    if logo:
        add_asset(logo.read_bytes(), logo.name, "logo", logos, logo.name)
        sources.append(logo.name)
    for font in fonts:
        add_asset(font.read_bytes(), font.name, "fonte", font_files, font.name)
        sources.append(font.name)

    if not colors:
        pending.append("Nenhum HEX encontrado. Conferir se a paleta está em imagem ou foi fornecida em outro arquivo.")
    if not logos:
        pending.append("Adicionar arquivo de logo autorizado.")
    if len(logos) > 1 and logo is None:
        pending.append("Confirmar qual das versões de logo é a principal.")
    if not font_files:
        pending.append("Adicionar os arquivos de fontes ou confirmar as substituições.")
    missing_roles = [role for role in ROLES if role not in roles]
    if missing_roles:
        pending.append("Definir os papéis de cor em aberto: " + ", ".join(missing_roles) + ".")
    if inferred:
        pending.append("IDENTIDADE INFERIDA — APROVAR")
    pending.append("Revisar tipografia, uso de logo, elementos gráficos e amostras no checkpoint.")

    official = [] if inferred else list(colors.values())
    observed = list(colors.values()) if inferred else []
    kit = {
        "businessName": name,
        "status": "draft",
        "inferred": inferred,
        "sourceRefs": list(dict.fromkeys(sources)),
        "logos": {"primary": logos[0]["assetId"] if logo or len(logos) == 1 else None, "candidates": logos},
        "palette": {"official": official, "observed": observed, "roles": roles},
        "typography": {"candidates": font_files},
        "pending": pending,
    }
    (output / "brand-kit.json").write_text(json.dumps(kit, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (output / "brand-board.html").write_text(board(kit), encoding="utf-8")
    return kit


def board(kit):
    title = escape(kit["businessName"])
    palette = kit["palette"]
    colors = palette["official"] + palette["observed"]
    swatches = "".join(
        f'<li><span style="background:{entry["hex"]}"></span><strong>{entry["hex"]}</strong></li>'
        for entry in colors
    )
    logos = "".join(
        f'<figure><img src="{escape(asset["assetId"])}" alt="{escape(asset["original"])}">'
        f'<figcaption>{escape(asset["original"])}</figcaption></figure>'
        for asset in kit["logos"]["candidates"]
    )
    fonts = "".join(f'<li>{escape(asset["original"])}</li>' for asset in kit["typography"]["candidates"])
    roles = "".join(f'<li>{escape(role)} · {value}</li>' for role, value in palette["roles"].items())
    pending = "".join(f'<li>{escape(item)}</li>' for item in kit["pending"])
    return f"""<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>{title}</title>
<style>
body{{font:18px/1.5 system-ui,sans-serif;margin:56px;color:#232323;background:#fff}}
main{{max-width:1100px;margin:auto}}h1{{font-size:44px;margin-bottom:6px}}
h2{{margin-top:36px}}ul{{padding-left:22px}}li{{margin-bottom:8px}}
.assets,.palette{{display:flex;flex-wrap:wrap;gap:18px;padding:0;list-style:none}}
.palette span{{display:block;width:100px;height:64px;border:1px solid #ddd}}
figure{{margin:0;width:220px;overflow-wrap:anywhere}}img{{width:100%;height:100px;object-fit:contain;background:#ddd}}
</style>
<main><h1>{title}</h1><p>Brand Board preliminar</p>
<h2>Paleta identificada</h2><ul class="palette">{swatches}</ul><ul>{roles}</ul>
<h2>Logos disponíveis</h2><div class="assets">{logos}</div>
<h2>Fontes disponíveis</h2><ul>{fonts}</ul><h2>Pontos para aprovação</h2><ul>{pending}</ul>
</main></html>
"""


def main():
    parser = argparse.ArgumentParser(description="Prepara um Brand Kit local e uma prancha preliminar.")
    parser.add_argument("--empresa", required=True)
    parser.add_argument("--manual", type=Path, action="append", default=[])
    parser.add_argument("--logo", type=Path)
    parser.add_argument("--fonte", type=Path, action="append", default=[])
    parser.add_argument("--papel", action="append", default=[], metavar="PAPEL=#HEX")
    parser.add_argument("--inferir", action="store_true")
    parser.add_argument("--saida", type=Path, required=True)
    args = parser.parse_args()

    roles = {}
    for entry in args.papel:
        role, separator, color = entry.partition("=")
        if not separator or role not in ROLES:
            parser.error(f"Papel inválido: {entry}. Use: {', '.join(ROLES)}.")
        roles[role] = hex_color(color)
    sources = [*args.manual, *args.fonte, *([args.logo] if args.logo else [])]
    for source in sources:
        if not source.is_file():
            parser.error(f"Arquivo ausente: {source}")
    if args.logo and args.logo.suffix.lower() not in IMAGE_TYPES:
        parser.error("Use SVG, PNG, WEBP ou JPEG para o logo.")
    if any(font.suffix.lower() not in FONT_TYPES for font in args.fonte):
        parser.error("Use TTF, OTF, WOFF ou WOFF2 para as fontes.")
    if not sources:
        parser.error("Informe ao menos um arquivo de origem.")
    kit = prepare(args.empresa, args.manual, args.logo, args.fonte, args.saida, roles, args.inferir)
    print(f"Brand Kit preliminar: {args.saida / 'brand-kit.json'} · {len(kit['pending'])} pontos de revisão")


if __name__ == "__main__":
    main()
