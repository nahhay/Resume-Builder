
from pathlib import Path
import fitz

results = Path("test-results")
documents = {}

for name, pages in [("duas", 2), ("uma", 1), ("movel", 2)]:
    document = fitz.open(results / f"{name}.pdf")
    assert len(document) == pages, name
    documents[name] = []
    for page in document:
        assert abs(page.rect.width - 595.28) < 1
        assert abs(page.rect.height - 841.89) < 1
        assert len(page.get_text()) > 100
        assert page.get_links()
        assert any("Poppins" in font[3] for font in page.get_fonts())
        for x0, y0, x1, y1, *_ in page.get_text("words"):
            assert x0 >= 58 and x1 <= 537, (name, x0, x1)
            assert y0 > 36 and y1 < 800, (name, y0, y1)
        documents[name].append(page.get_pixmap().samples)
    print(name, "OK", pages, "página(s) A4, texto, margens, fontes e links")
    document.close()

assert documents["duas"] == documents["movel"]
print("Impressões idênticas no desktop e na tela móvel simulada.")
