#!/usr/bin/env python3
"""DR · ferramenta do deck da Difusão Recorrente.

O deck é um arquivo-fonte `.dr.html`: um comentário de cabeçalho e uma sequência de
<section class="dr" ...> compostas só com as classes dr-* e os tokens do design system.

  <!-- dr:deck titulo="DR · Julho 2026" rodape="DR Beyond 2026" -->
  <section class="dr" data-secao="receita" data-fundo="grade"> ... <aside class="dr-notas">…</aside></section>

Comandos
  dr.py verificar  DECK.dr.html            regras do design system (fontes, cores, classes, imagens, estrutura)
  dr.py gerar      DECK.dr.html -o SAIDA   HTML único, autocontido (fontes, imagens WebP, motor); roda `verificar` antes
  dr.py pendencias DECK.dr.html            lista PENDENTE:, PARA O DESIGN: e imagens pedidas
  dr.py componentes                        regenera COMPONENTES.md a partir dos comentários @componente do CSS
  dr.py construir  FONTE.html -o SAIDA     (legado) substitui marcadores /*DR:...*/ e {{SVG:}} {{IMG:}} numa página livre

A verificação visual (texto cabendo no container, nada embaixo do rodapé) roda no navegador:
tecla V no deck gerado, ou DR.verificar() no console.
"""
import argparse, base64, hashlib, html, io, os, re, sys
from html.parser import HTMLParser

SLIDES = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
MARCA = os.path.abspath(os.path.join(SLIDES, '..', '..', '..'))  # beyond/beyond (raiz da marca)
FONTES = os.path.join(SLIDES, 'assets', 'fontes')  # a skill é autocontida: fontes e logos moram em assets/
CSS = os.path.join(SLIDES, 'design-system.css')
PESOS = {'regular': 400, 'italic': 400, 'medium': 500, 'semibold': 600, 'bold': 700, 'extrabold': 800, 'black': 900}
FAMILIAS = {'rethinksans': 'Rethink Sans', 'sofiasansextracondensed': 'Sofia Sans Extra Condensed'}

SECOES = {'marca', 'cerimonia', 'institucional', 'receita', 'pessoas', 'premio'}
FUNDOS = {'branco', 'grade', 'nevoa', 'lilas', 'lilas-grade', 'hachura', 'cor', 'clara', 'escuro'}
MODIFICADORES = {'g', 'frase', 'm', 'p', 'centro', 'meio', 'coluna', 'base', 'esticar', 'cor', 'viva', 'cheia',
                 'sem-sombra', 'escura', 'inversa', 'numerada', 'contida', 'sem-borda', 'recorte', 'q', 'gira', 'sec'}
PROPS_LIVRES = {'grid-column', 'grid-row', 'align-self', 'justify-self', 'order', 'flex', 'width', 'max-width',
                'height', 'min-height', 'text-align', 'gap', 'margin-top', 'align-items', 'justify-content'}
PROIBIDO_VALOR = re.compile(r'#|rgb|hsl|url\(|font|!important|expression', re.I)
TAGS_PROIBIDAS = {'script', 'style', 'link', 'iframe', 'object', 'embed', 'font', 'meta', 'base'}


def tokens():
    return set(re.findall(r'--([a-z0-9-]+)\s*:', open(CSS, encoding='utf-8').read()))


def classes_css():
    return set(re.findall(r'\.(dr-[a-z0-9-]+)', open(CSS, encoding='utf-8').read()))


# ---------------------------------------------------------------- leitura do deck
def ler(caminho):
    fonte = open(caminho, encoding='utf-8').read()
    m = re.search(r'<!--\s*dr:deck(.*?)-->', fonte, re.S)
    meta = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1))) if m else {}
    return fonte, meta


class Leitor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.erros, self.avisos, self.imgs, self.secoes = [], [], [], []
        self.slide = 0
        self.pilha = []

    def onde(self):
        return 'slide %d (linha %d)' % (self.slide, self.getpos()[0])

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'section':
            self.slide += 1
            cls = (a.get('class') or '').split()
            if 'dr' not in cls:
                self.erros.append('%s: <section> precisa de class="dr"' % self.onde())
            sec = a.get('data-secao')
            if sec not in SECOES:
                self.erros.append('%s: data-secao="%s" inválido (use %s)' % (self.onde(), sec, ', '.join(sorted(SECOES))))
            if a.get('data-fundo') and a['data-fundo'] not in FUNDOS:
                self.erros.append('%s: data-fundo="%s" inválido (use %s)' % (self.onde(), a['data-fundo'], ', '.join(sorted(FUNDOS))))
            self.secoes.append({'slide': self.slide, 'secao': sec, 'notas': False})
        if tag in TAGS_PROIBIDAS:
            self.erros.append('%s: <%s> não é permitido no conteúdo' % (self.onde(), tag))
        for k, v in attrs:
            if k.startswith('on'):
                self.erros.append('%s: atributo %s não é permitido' % (self.onde(), k))
            if k == 'class':
                for c in (v or '').split():
                    if c == 'dr' and tag == 'section':
                        continue
                    if c.startswith('dr-'):
                        if c not in self.validas:
                            self.erros.append('%s: classe "%s" não existe no design system' % (self.onde(), c))
                    elif c not in MODIFICADORES:
                        self.erros.append('%s: classe "%s" fora do design system (use dr-* ou modificadores documentados)' % (self.onde(), c))
                    if c == 'dr-notas' and self.secoes:
                        self.secoes[-1]['notas'] = True
            if k == 'style' and v:
                for decl in [d.strip() for d in v.split(';') if d.strip()]:
                    if ':' not in decl:
                        continue
                    p, val = [x.strip() for x in decl.split(':', 1)]
                    if PROIBIDO_VALOR.search(val):
                        self.erros.append('%s: style "%s" — cor/fonte só por token (var(--...))' % (self.onde(), decl))
                    elif p.startswith('--'):
                        for t in re.findall(r'var\(--([a-z0-9-]+)\)', val):
                            if t not in self.toks:
                                self.erros.append('%s: token --%s não existe' % (self.onde(), t))
                        if not re.fullmatch(r'(var\(--[a-z0-9-]+\)|-?[\d.]+(px|%|em)?|\s)+', val):
                            self.erros.append('%s: valor "%s" em %s — use token ou número' % (self.onde(), val, p))
                    elif p not in PROPS_LIVRES:
                        self.erros.append('%s: propriedade "%s" não é permitida em style (só layout: %s)' % (self.onde(), p, ', '.join(sorted(PROPS_LIVRES))))
            if k == 'data-cores':
                for t in (v or '').split(','):
                    if t.strip() not in self.toks:
                        self.erros.append('%s: data-cores usa "%s", que não é token' % (self.onde(), t))
        if tag == 'img':
            src = a.get('src', '')
            if not src:
                self.erros.append('%s: <img> sem src (para imagem que falta, use <div data-pedido="...">)' % self.onde())
            elif re.match(r'https?:', src):
                self.erros.append('%s: imagem externa (%s) — salve o arquivo junto do deck' % (self.onde(), src))
            else:
                self.imgs.append((self.slide, src))
            if 'alt' not in a:
                self.avisos.append('%s: <img> sem alt' % self.onde())


def verificar(caminho, silencioso=False):
    fonte, meta = ler(caminho)
    base = os.path.dirname(os.path.abspath(caminho))
    L = Leitor()
    L.toks, L.validas = tokens(), classes_css()
    L.feed(fonte)
    for slide, src in L.imgs:
        if not src.startswith('data:') and not os.path.exists(os.path.join(base, src)):
            L.erros.append('slide %d: imagem não encontrada: %s' % (slide, src))
    for s in L.secoes:
        if not s['notas']:
            L.avisos.append('slide %d: sem notas do apresentador (<aside class="dr-notas">)' % s['slide'])
    if re.search(r'lorem ipsum', fonte, re.I):
        L.erros.append('o deck contém "lorem ipsum" — troque por conteúdo real ou PENDENTE:')
    if not silencioso:
        for e in L.erros:
            print('ERRO  ', e)
        for w in L.avisos:
            print('aviso ', w)
        print('%d slide(s) · %d erro(s) · %d aviso(s)' % (len(L.secoes), len(L.erros), len(L.avisos)))
    return L


# ---------------------------------------------------------------- geração
def fontes():
    css = []
    for f in sorted(os.listdir(FONTES)):
        if not f.endswith('.woff2'):
            continue
        fam, peso = f[:-6].split('-')
        b64 = base64.b64encode(open(os.path.join(FONTES, f), 'rb').read()).decode()
        css.append("@font-face{font-family:'%s';src:url(data:font/woff2;base64,%s) format('woff2');font-weight:%d;font-style:%s;font-display:block}"
                   % (FAMILIAS[fam], b64, PESOS[peso], 'italic' if peso == 'italic' else 'normal'))
    return '\n'.join(css)


def webp(caminho, maximo=1920):
    try:
        from PIL import Image, ImageOps
    except ImportError:
        sys.exit('Falta a biblioteca Pillow (converte as imagens para WebP). Instale com: pip install pillow')
    im = ImageOps.exif_transpose(Image.open(caminho))
    if im.mode not in ('RGB', 'RGBA'):
        im = im.convert('RGBA')
    im.thumbnail((maximo, maximo))
    buf = io.BytesIO()
    im.save(buf, 'WEBP', quality=82, method=5)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()


def svg(rel):
    base = SLIDES if os.path.exists(os.path.join(SLIDES, rel)) else MARCA  # rel é relativo à skill (ou, nas páginas de exploração, à raiz da marca)
    return re.sub(r'<!--.*?-->', '', open(os.path.join(base, rel), encoding='utf-8').read())


def gerar(caminho, saida):
    L = verificar(caminho)
    if L.erros:
        sys.exit('não gerado: corrija os erros acima.')
    fonte, meta = ler(caminho)
    base = os.path.dirname(os.path.abspath(caminho))
    imagens = {}

    def troca(m):
        src = m.group(2)
        if src.startswith('data:'):
            return m.group(0)
        p = os.path.join(base, src)
        k = hashlib.sha1(open(p, 'rb').read()).hexdigest()[:12]
        if k not in imagens:
            imagens[k] = webp(p)
        return '<img%sdata-src="%s"' % (m.group(1), k)

    slides = re.sub(r'<!--\s*dr:deck.*?-->', '', fonte, flags=re.S)
    slides = re.sub(r'<img\b([^>]*?)src="([^"]+)"', troca, slides)
    icones = open(os.path.join(SLIDES, 'assets', 'icones', '_icones.json')).read()
    import json
    t = open(os.path.join(SLIDES, 'template.html'), encoding='utf-8').read()
    rep = {
        '/*DR:TITULO*/': html.escape(meta.get('titulo', 'Difusão Recorrente')),
        '/*DR:RODAPE*/': html.escape(meta.get('rodape', 'DR Beyond 2026')),
        '/*DR:FONTES*/': fontes(),
        '/*DR:CSS*/': open(CSS, encoding='utf-8').read(),
        '/*DR:SLIDES*/': slides,
        '/*DR:SELO*/': svg('assets/selo-dr26.svg'),
        '/*DR:LOGO*/': svg('assets/logos/beyond-co.svg'),
        '/*DR:ABA*/': svg('assets/logos/beyond-be-aba.svg'),
        '/*DR:IMAGENS*/': json.dumps(imagens),
        '/*DR:MOTOR*/': 'window.DR_ICONES=' + icones + ';\n' + open(os.path.join(SLIDES, 'motor.js'), encoding='utf-8').read(),
    }
    for k, v in rep.items():
        t = t.replace(k, v)
    open(saida, 'w', encoding='utf-8').write(t)
    print('ok %s · %d slide(s) · %d imagem(ns) · %.1f MB' % (saida, len(L.secoes), len(imagens), os.path.getsize(saida) / 1048576))


def pendencias(caminho):
    fonte, _ = ler(caminho)
    partes = re.split(r'(?=<section\b)', fonte)
    n = 0
    total = 0
    for p in partes:
        if not p.startswith('<section'):
            continue
        n += 1
        texto = re.sub(r'<[^>]+>', ' ', p)
        for m in re.finditer(r'(PENDENTE|PARA O DESIGN):\s*([^\n<]+)', texto):
            print('slide %2d · %s: %s' % (n, m.group(1), m.group(2).strip()))
            total += 1
        for m in re.finditer(r'data-pedido="([^"]+)"', p):
            print('slide %2d · IMAGEM: %s' % (n, html.unescape(m.group(1))))
            total += 1
    print('%d pendência(s)' % total)


def componentes():
    css = open(CSS, encoding='utf-8').read()
    linhas = ['# Componentes do design system DR', '',
              'Gerado por `dr.py componentes` a partir de `design-system.css`. Não editar à mão.', '',
              '## Slide', '', '`<section class="dr" data-secao="…" data-fundo="…">` · seções: ' + ', '.join(sorted(SECOES)) +
              ' · fundos: ' + ', '.join(sorted(FUNDOS)) + '.', '',
              'Modificadores aceitos (sem prefixo): ' + ', '.join('`%s`' % m for m in sorted(MODIFICADORES)) + '.', '',
              'Em `style` só entram tokens (`--cor:var(--gr300)`, `--v:92.4`, `--fundo:var(--or300)`, `--n:300px`) e propriedades de layout: ' +
              ', '.join(sorted(PROPS_LIVRES)) + '.', '', '## Componentes', '']
    for m in re.finditer(r'/\*\s*@componente\s+(.*?)\*/', css, re.S):
        linhas.append('- ' + ' '.join(m.group(1).split()))
    toks = sorted(t for t in tokens() if re.match(r'(p|pk|or|gr|n)\d+$|gym-', t))
    linhas += ['', '## Tokens de cor', '', ', '.join('`%s`' % t for t in toks), '']
    open(os.path.join(SLIDES, 'COMPONENTES.md'), 'w', encoding='utf-8').write('\n'.join(linhas))
    print('ok COMPONENTES.md')


def construir(fonte, saida):
    """Legado: páginas livres (exploração) com marcadores."""
    h = open(fonte, encoding='utf-8').read()
    icones = open(os.path.join(SLIDES, 'assets', 'icones', '_icones.json')).read()
    h = h.replace('/*DR:FONTES*/', fontes()).replace('/*DR:CSS*/', open(CSS, encoding='utf-8').read())
    h = h.replace('/*DR:MOTOR*/', 'window.DR_ICONES=' + icones + ';\n' + open(os.path.join(SLIDES, 'motor.js'), encoding='utf-8').read())
    h = h.replace('/*DR:ICONES*/{}', icones)
    h = re.sub(r'\{\{SVG:([^}]+)\}\}', lambda m: svg(m.group(1)), h)
    cache = {}
    h = re.sub(r'\{\{IMG:([^}]+)\}\}', lambda m: cache.setdefault(m.group(1), webp(m.group(1) if os.path.isabs(m.group(1)) else os.path.join(MARCA, m.group(1)))), h)
    open(saida, 'w', encoding='utf-8').write(h)
    print('ok %s · %.0f KB' % (saida, os.path.getsize(saida) / 1024))


def main():
    ap = argparse.ArgumentParser(description='DR · ferramenta do deck da Difusão Recorrente')
    sub = ap.add_subparsers(dest='cmd', required=True)
    v = sub.add_parser('verificar'); v.add_argument('deck')
    g = sub.add_parser('gerar'); g.add_argument('deck'); g.add_argument('-o', '--saida', required=True)
    p = sub.add_parser('pendencias'); p.add_argument('deck')
    sub.add_parser('componentes')
    c = sub.add_parser('construir'); c.add_argument('fonte'); c.add_argument('-o', '--saida', required=True)
    a = ap.parse_args()
    if a.cmd == 'verificar':
        sys.exit(1 if verificar(a.deck).erros else 0)
    elif a.cmd == 'gerar':
        gerar(a.deck, a.saida)
    elif a.cmd == 'pendencias':
        pendencias(a.deck)
    elif a.cmd == 'componentes':
        componentes()
    elif a.cmd == 'construir':
        construir(a.fonte, a.saida)


if __name__ == '__main__':
    main()
