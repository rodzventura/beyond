# Aurora — skills de marca

Aurora é a marca do programa de open innovation e venture building da Beyond Co.
Estas skills traduzem o sistema de marca em regras consultáveis pelo Claude Code.

## Estrutura

```
aurora/
  canonico/        brand book em PDF — a fonte que vence as skills
  claude-code/     tudo o que o Claude Code carrega
    skills/        aurora-brand, aurora-verbal, aurora-web, aurora-open-questions
    agents/        aurora-revisor
    commands/      /aurora-peca, /aurora-apresentacao
  ascii-studio/    aurora. ASCII Studio, o gerador oficial de textura
  modelos/         modelos de referência (deck-atria)
```

As skills de `claude-code/skills/` continuam irmãs entre si, então os links
relativos entre elas (`../aurora-brand/SKILL.md`) não mudaram.

## Skills

| Skill | O que é |
|---|---|
| [`aurora-brand`](claude-code/skills/aurora-brand/SKILL.md) | Sistema visual — grid, tipografia, cor, logotipo, cards de status, estrutura de case. Regras verificáveis, operacionais. |
| [`aurora-verbal`](claude-code/skills/aurora-verbal/SKILL.md) | Identidade verbal — tom, léxico, formatos de copy e o teste de qualidade de texto. |
| [`aurora-web`](claude-code/skills/aurora-web/SKILL.md) | Web e interface — estrutura de página, telas de tarefa (formulário, login, lista), movimento, textura na web, acessibilidade, entrega — e um **kit de componentes** React + Tailwind em `claude-code/skills/aurora-web/kit/`. |
| [`aurora-open-questions`](claude-code/skills/aurora-open-questions/SKILL.md) | Pendências de julgamento e divergências com o canônico. Referência, não skill operacional. |

## Comandos

| Comando | O que faz |
|---|---|
| [`/aurora-peca`](claude-code/commands/aurora-peca.md) | Cria ou revisa uma peça visual, **em Opus 5**, carregando `aurora-brand` e `aurora-verbal` e fechando com um checklist de conformidade. |
| [`/aurora-apresentacao`](claude-code/commands/aurora-apresentacao.md) | Monta uma apresentação 16:9 — roteiro antes do desenho, aberturas de capítulo, notas do apresentador — em três saídas do mesmo layout: PDF (Britti), PPTX editável (Geist) e HTML com micro animações. Usa o modelo em [`modelos/deck-atria/`](modelos/deck-atria/). |

## Subagent

| Agent | O que faz |
|---|---|
| [`aurora-revisor`](claude-code/agents/aurora-revisor.md) | Audita uma peça já gerada (PNG) ou capturas de uma página web contra os pontos mais sensíveis do sistema — peso de fonte, fundo, estouro de título, wordmark, uso da mono e, na web, contraste de apoio e hierarquia de tela — e fecha com veredito. Só lê, não corrige. |

Agents aceitam `name`, `description`, `model`, `tools`, `color` e `effort` — **não aceitam
`skills:`**. Como o `aurora-revisor` roda com `tools: Read`, ele também não pode chamar a
ferramenta Skill; o corpo do agent lista os caminhos dos arquivos de regra para ele ler
direto. Se o repositório mudar de lugar, esses caminhos precisam ser atualizados.

O modelo é fixado no frontmatter do comando (`model: opus`) porque **skills não aceitam
`model`** — o frontmatter de `SKILL.md` só reconhece `name`, `description`, `version`,
`allowed-tools`, `user-invocable`, `disable-model-invocation` e `argument-hint`. Um
`model:` dentro de uma skill seria ignorado em silêncio. Slash commands e subagents aceitam.

## ASCII Studio

[`ascii-studio/`](ascii-studio/) é o gerador oficial de textura, um HTML autocontido
publicado em https://aurora-ascii-studio.vercel.app. O kit da `aurora-web` copia dele
o núcleo de cálculo (`npm run textura:sync`). Como publicar e as regras para novos
geradores estão no [README do Studio](ascii-studio/README.md).

## Hierarquia das fontes

**O documento canônico vence as skills.**
[`canonico/aurora-identidade-visual.pdf`](canonico/aurora-identidade-visual.pdf) (Beyond,
30/ago, 46 páginas) é o brand book completo — estratégia, identidade verbal e visual. As
skills são a destilação operável dele; quando divergirem, o PDF manda.

Há exatamente **uma exceção**, datada e justificada: a hachura diagonal, removida do
sistema depois que o PDF foi fechado. Toda divergência viva está registrada na tabela final
de [`aurora-open-questions`](claude-code/skills/aurora-open-questions/SKILL.md) — nenhuma fica implícita.

`claude-code/skills/aurora-verbal/identidade-verbal.md` é o detalhamento verbal completo (392 linhas), do qual
a `aurora-verbal` é a síntese acionável.

## Instalação

As skills precisam estar em `~/.claude/skills/` para o Claude Code encontrá-las.
Este repositório é a fonte da verdade; `~/.claude/skills/` aponta pra cá via symlink:

```bash
git clone git@github.com:rodzventura/beyond-brand-skills.git ~/beyond-brand-skills
A=~/beyond-brand-skills/beyond/aurora/claude-code
mkdir -p ~/.claude/skills ~/.claude/agents ~/.claude/commands
for s in aurora-brand aurora-verbal aurora-open-questions aurora-web; do
  ln -sfn $A/skills/$s ~/.claude/skills/$s
done
ln -sfn $A/agents/aurora-revisor.md ~/.claude/agents/aurora-revisor.md
ln -sfn $A/commands/aurora-peca.md ~/.claude/commands/aurora-peca.md
ln -sfn $A/commands/aurora-apresentacao.md ~/.claude/commands/aurora-apresentacao.md
```

O symlink tem que apontar para a pasta da skill em si: `~/.claude/skills/` só reconhece
skills como filhas diretas, então a pasta `aurora/` do repositório não pode ser linkada
inteira — é um link por skill.

**Quem instalou antes de 08/out** tem links apontando para `aurora/aurora-brand` etc.,
que não existem mais: rode o bloco acima de novo (o `-sfn` substitui o link antigo).

Editar os arquivos aqui já reflete nas skills ativas — não é preciso copiar nada.

## Tokens

`claude-code/skills/aurora-brand/aurora-tokens.json` guarda os valores brutos (hex, medidas, limites).
Campos com valor `null` **ainda não foram definidos** — não preencher por inferência.
Campos com `_origem` ou `_nota` marcam regras que não vêm do canônico, ou que o
contradizem de propósito.

Hoje estão pendentes:

- escala tipográfica de **social e impresso** (web e slide já fechadas)
- `cor.fundo.gatilho_de_escolha` — o par claro/escuro já está fixado; falta o critério
  de quando usar cada um
- `fotografia.tratamento` / `fotografia.criterio_de_uso`
