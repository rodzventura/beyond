# Beyond

Tudo o que o Claude Code carrega e os projetos das marcas da Beyond Co., uma pasta por marca.

```
beyond/
  aurora/     Aurora, open innovation e venture building
  beyond/     Beyond, a marca da empresa (Difusão Recorrente e o que vier: LP, relatórios…)
```

## O molde de cada marca

```
<marca>/
  README.md
  claude-code/        o que o Claude Code carrega: skills, agents e commands
    skills/
    agents/
    commands/
  <projeto>/          um projeto por pasta: estudo, LP, deck, modelo…
```

- **`claude-code/`** é a única parte que vira symlink em `~/.claude`. Cada skill é uma pasta
  filha direta de `claude-code/skills/` (o Claude Code só reconhece skills assim) e as skills de
  uma marca continuam irmãs entre si.
- Os **projetos** ficam ao lado de `claude-code/`, com o próprio README: `aurora/ascii-studio`,
  `aurora/modelos`, `beyond/dr`.
- Material de marca que as skills usam (tokens, fontes, logos) fica na raiz da marca, fora de `claude-code/`
  quando for compartilhado por mais de um projeto (`beyond/beyond-brand`) ou dentro da skill quando
  for só dela (`aurora-brand/aurora-tokens.json`).
- Para uma marca nova, copie o molde: `beyond/<marca>/claude-code/…` e os projetos ao lado.

## Marcas

| Marca | Skills | Projetos |
|---|---|---|
| [`aurora`](aurora/README.md) | `aurora-brand`, `aurora-verbal`, `aurora-web`, `aurora-open-questions`, agent `aurora-revisor`, `/aurora-peca`, `/aurora-apresentacao` | `ascii-studio`, `modelos/deck-atria`, `canonico` |
| [`beyond`](beyond/README.md) | `dr-marca`, `dr-slides`, `dr-montagem`, `dr-entrega`, `/dr-parte`, `/dr-montar` | `dr` (agentes, exemplos e exploração), `beyond-brand` (tokens) |

## Instalação

Um symlink por skill, comando e agent, apontando para dentro de `claude-code/`. Os comandos exatos estão no README de cada marca.

Convenções comuns: commits em português, assunto no imperativo ou como descrição, prefixo opcional de área e, quando os tokens mudam, sufixo `(tokens X.Y.Z)`.
