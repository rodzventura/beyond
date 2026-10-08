#!/usr/bin/env python3
"""Deriva a versao do artifact a partir do index.html canonico.

O claude.ai monta seu proprio esqueleto (doctype/head/body/reset), entao o
artifact recebe o mesmo arquivo sem esse envelope. Uma fonte, dois destinos,
sem divergir.
"""
import pathlib, re, sys

raiz = pathlib.Path(__file__).parent
src = (raiz / "index.html").read_text(encoding="utf-8")

i = src.index("<title>")
j = src.rindex("</body>")
corpo = src[i:j].rstrip() + "\n"
# o reset do wrapper nao vai junto: o esqueleto do claude.ai ja entrega o dele
corpo = re.sub(r'<style>\s*\n\s*:root\{\s*\n\s*color-scheme[\s\S]*?</style>\s*\n', '', corpo, count=1)

destino = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else raiz / "artifact.html"
destino.write_text(corpo, encoding="utf-8")
print(f"{destino}  {len(corpo.encode())/1024:.1f} KB")
