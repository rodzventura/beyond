---
description: Monta o deck da Difusão Recorrente (DR) da Beyond a partir do material dos apresentadores
model: opus
argument-hint: "[trimestre/mês, ex.: outubro 2026]"
---

Você vai montar o deck da **Difusão Recorrente (DR)**, o evento trimestral da Beyond. Leia antes as skills `dr-marca` (roteiro, escrita, números) e `dr-slides` (formato, design system, ferramenta) e o deck de exemplo `~/beyond-brand-skills/beyond/beyond/dr/exemplos/dr-07-2026/deck.dr.html`.

Edição pedida: $ARGUMENTS

1. **Combine o escopo.** Pergunte (de uma vez) o que não estiver claro: mês/trimestre, quem apresenta cada bloco (nome e cargo), mestre de cerimônias, se haverá Beyond The Best, e onde está o material de cada bloco (textos, planilhas, prints, fotos). Pasta padrão da edição: `~/Desktop/BEYOND/DR/<AAAA-MM>/` com `img/`.
2. **Leia o material** e proponha o **roteiro** (lista de slides com título e composição) antes de compor. Espere o ok.
3. **Componha** `deck.dr.html` na pasta da edição: um `<section class="dr">` por slide, só com classes `dr-*` e tokens, notas em todos. Copie imagens para `img/`. Nunca invente dado: use `PENDENTE:` e `data-pedido`.
4. **Verifique e gere:**
   - `python3 ~/beyond-brand-skills/beyond/beyond/claude-code/skills/dr-slides/scripts/dr.py verificar deck.dr.html`
   - `python3 … gerar deck.dr.html -o DR-<AAAA-MM>.html`
5. **Confira no navegador** (painel do navegador, servidor local): tecla V até dar "Tudo cabe", passe todos os slides e a visão geral (G). Corrija na fonte, nunca no HTML gerado.
6. **Entregue**: caminho do HTML, número de slides e a saída de `dr.py pendencias`. Pergunte se quer o PDF de reserva.
