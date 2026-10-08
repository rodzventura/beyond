# Beyond (a marca)

Marca Beyond (beyond co.) e o agente de apresentação da **Difusão Recorrente (DR)**, o evento trimestral da empresa.

```
beyond/beyond/
  beyond-brand/        tokens da marca (beyond-tokens.json)
  claude-code/         tudo o que o Claude Code carrega
    skills/
      dr-slides/       autocontida: design system (design-system.css), motor.js, template.html, scripts/dr.py, COMPONENTES.md,
                       assets/ (fontes woff2 OFL, logos provisórios, selo DR26, ícones pixel)
      dr-marca/        roteiro, escrita, números, checklist + referencia-visual.md
    commands/          /dr-apresentacao (opus)
  dr/                  projeto: a DR
    exemplos/          dr-07-2026/deck.dr.html — DR de julho refeito (deck de teste); img/ fica fora do git
    exploracao/        as 3 direções visuais de 08/out/2026 (histórico)
```

Próximos projetos entram ao lado de `dr/` (por exemplo `lp/`), com o mesmo molde das outras marcas
(ver [`../README.md`](../README.md)).

## Como funciona

O deck é um arquivo `.dr.html` com uma `<section class="dr">` por slide. Não há catálogo fechado: o agente compõe cada slide livremente, **só com as classes `dr-*` e os tokens do design system**. O `dr.py verificar` reprova o que sai da identidade (fonte, cor solta, classe estranha, imagem externa, lorem ipsum), e a verificação visual do deck (tecla V) reprova texto que não cabe no container. O `dr.py gerar` produz um HTML único e autocontido: fontes e imagens embutidas, animação, notas, tela sempre ativa e PDF por Cmd+P.

Origem: motor e princípios do agente In The Loop (Volund), adaptados — ver `VOLUND/IN THE LOOP/agente-itl/GUIA-NOVO-EVENTO.md`.

## Instalação (symlinks, um por skill)

```bash
R=~/beyond-brand-skills/beyond/beyond/claude-code
ln -s $R/skills/dr-slides ~/.claude/skills/dr-slides
ln -s $R/skills/dr-marca ~/.claude/skills/dr-marca
ln -s $R/commands/dr-apresentacao.md ~/.claude/commands/dr-apresentacao.md
```

Requisitos: Python 3 com Pillow (imagens → WebP). Para regenerar fontes: `fonttools` + `brotli`.

## Comandos

```bash
DR=~/beyond-brand-skills/beyond/beyond/claude-code/skills/dr-slides/scripts/dr.py
python3 $DR verificar deck.dr.html
python3 $DR gerar deck.dr.html -o deck.html
python3 $DR pendencias deck.dr.html
python3 $DR componentes            # regenera COMPONENTES.md depois de mexer no CSS
```

## Pendências da marca
- Logos oficiais (beyond co., "be.", selo DR26) e dos produtos em SVG.
- Fotos originais do time (as do exemplo foram recortadas dos cards de julho, em baixa resolução).
