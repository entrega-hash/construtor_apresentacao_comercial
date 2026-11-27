from hashlib import sha256
from html.parser import HTMLParser
import io
import json
from pathlib import Path
import sys
from zipfile import ZipFile
from xml.etree import ElementTree


class HTMLText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.hidden = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.hidden += 1

    def handle_endtag(self, tag):
        if tag in ("script", "style") and self.hidden:
            self.hidden -= 1

    def handle_data(self, data):
        if not self.hidden and data.strip():
            self.parts.append(data.strip())


def read_source(path):
    data = path.read_bytes()
    suffix = path.suffix.lower()
    if suffix == ".pdf":
        import pymupdf

        with pymupdf.open(stream=data, filetype="pdf") as doc:
            text = "\n".join(page.get_text() for page in doc)
    elif suffix == ".docx":
        with ZipFile(io.BytesIO(data)) as doc:
            xml = ElementTree.fromstring(doc.read("word/document.xml"))
        ns = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
        text = "\n".join("".join(node.text or "" for node in p.iter(ns + "t")) for p in xml.iter(ns + "p"))
    elif suffix in (".html", ".htm"):
        parser = HTMLText()
        parser.feed(data.decode("utf-8-sig"))
        text = "\n".join(parser.parts)
    elif suffix in (".txt", ".md", ".csv", ".tsv", ".json", ".vtt", ".srt"):
        text = data.decode("utf-8-sig")
    else:
        raise ValueError(f"Formato de insumo não suportado: {suffix}.")
    return {"path": str(path), "sha256": sha256(data).hexdigest(), "text": text}


if __name__ == "__main__":
    try:
        print(json.dumps([read_source(Path(path)) for path in sys.argv[1:]], ensure_ascii=False))
    except (ValueError, OSError, KeyError) as error:
        sys.exit(str(error))
