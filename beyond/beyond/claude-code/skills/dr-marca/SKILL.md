---
name: "dr-marca"
description: "Use esta skill para planejar, escrever ou revisar o conteúdo da Difusão Recorrente (DR), o evento trimestral de resultados da Beyond: roteiro do evento, tom de escrita, hierarquia de números, uso de cor por seção e checklist antes de entregar."
---

# DR · marca e roteiro

A DR é o encontro trimestral da Beyond: resultados do trimestre, panorama dos produtos, benefícios e iniciativas de qualidade de vida. Fonte da verdade visual: Figma `[Beyond | DR 2026] Guide` (`tgkSKkqoyGphOVFNLuCfLK`) e `beyond-brand/beyond-tokens.json`. Detalhes visuais em `referencia-visual.md`; montagem em `dr-slides`.

## Roteiro

1. **Abertura** (`marca`): capa, mestre de cerimônias (`cerimonia`), frase de transição, agenda, polos.
2. **Institucional** (`institucional`, CEO): quem apresenta, novidades estratégicas, produtos, A.U.R.O.R.A., produto em destaque, políticas.
3. **Receita** (`receita`, CRO): quem apresenta, resultados obtidos (gráfico + total), resultados devidos (gráfico + total), maiores ofensores, momento leve.
4. **Pessoas e Cultura** (`pessoas`): quem apresenta, time, entregas, eventos, programas (Talks, clube do livro, branding, Extreme Group), ND Club, Wellness/Be Well Club, Gym Rats, chamada para ação, foco dos próximos meses.
5. **Beyond The Best** (`premio`): abertura, números (premiados/nomeações) e, por categoria, abertura + vencedor. Cada categoria usa uma família de cor (Orquestrador = roxo, Jovem talento = laranja, Beyonder = rosa, The Alchemist = verde).
6. **Encerramento** e foto do grupo.

Quem apresenta muda: **nada de nome fixo no template**. Sempre pergunte ou leia do material.

## Escrita

- Português direto, frases curtas, sem jargão de consultoria. Títulos dizem o assunto em até ~6 palavras.
- Corpo: no máximo 2 parágrafos curtos por slide; cards com 1 frase (até ~60 caracteres).
- Corrija o texto do apresentador sem mudar o sentido (ex.: "O que vamos fazer em diante" → "O que vamos fazer daqui em diante").
- **Nunca invente dado, nome, cargo ou número.** Faltou: pergunte. Não dá para saber agora: `PENDENTE: …` nas notas (e listado na entrega).
- Nada de lorem ipsum, nem como provisório.

## Números

- Sempre há **um** número em destaque por slide; dinheiro em geral é ele.
- Formato brasileiro: `R$ 5,6 mi`, `R$ 1.665.122,89`, `29,6%`. Em destaque, arredonde (`R$ 5,6 mi`) e deixe o valor exato na legenda ou nas notas.
- Números lado a lado têm o mesmo tamanho (`dr-metrica`).
- Gráfico de barras: `--v` = valor ÷ maior valor × 100. Confira se as porcentagens somam ~100%.
- Totais: confira a soma com as parcelas antes de pôr no slide.

## Cor

- Roxo e lilás são a marca; cada bloco usa a família da sua seção (`data-secao`), que pinta pílula, destaque, rodapé e sombras.
- Em gráficos, uma cor por produto, de preferência a mesma em todos os slides do deck.
- Cor só por token (`var(--gr300)` etc.). Contorno 1,8px preto.

## Checklist antes de entregar

1. `dr.py verificar` sem erros e sem avisos de notas faltando.
2. `dr.py gerar` e, no navegador, tecla **V**: "Tudo cabe".
3. Passar slide a slide em tela cheia (F) e na visão geral (G).
4. Números conferidos contra a fonte (planilha/print do apresentador).
5. `dr.py pendencias` revisado com o Rodolfo; nada de `PENDENTE:` esquecido no slide final.
6. PDF de reserva: Cmd+P no navegador, 1 slide por página.
