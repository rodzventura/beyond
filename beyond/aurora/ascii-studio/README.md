# aurora. ASCII Studio

Gerador modular de texturas ASCII da marca Aurora. Substitui a hachura diagonal
removida do sistema — ver `textura.em_desenvolvimento` em `aurora-tokens.json`.

**No ar:** https://aurora-ascii-studio.vercel.app — público, sem login.

## O que é

Um arquivo HTML. Sem build, sem servidor, sem dependência de conta. Abra
`index.html` no navegador e funciona.

Puxa da rede, sempre de CDN público:

- JetBrains Mono (glifos) e Geist (interface e máscara da aba Tipo), do Google Fonts
- `mp4-muxer` e `gifenc`, do jsDelivr, só quando você exporta vídeo

Sem isso ele ainda roda: as fontes caem para as do sistema e os
botões de MP4/GIF se desabilitam sozinhos. A aba Tipo usa só a Geist (não a
Britti) para a mesma receita sair igual em qualquer máquina.

## Abas

- **Campo:** ruído fractal, campo de fluxo e dissolução. Texturas neutras.
- **Jornada:** uma textura por fase da Aurora, cada uma com uma forma grande e
  legível, espaço vazio e uma marca só (referências: shaders de dithering da Paper,
  DitherFX, halftone).
  - Discovery · **Sonar**: anéis (círculo, quadrado ou losango) saindo de um ponto,
    em ponto-cruz com dither Bayer. O núcleo é o único pico.
  - Build · **Fusão**: partes que se afastam e voltam a se juntar, em halftone de
    ponto. O laranja cai em pontos onde duas partes se sobrepõem.
  - Scale · **Vórtice**: espiral que gira e se abre, com o centro vazio para título.

  Cada gerador da Jornada abre com o seu visual (escala, dither, tom e tamanho do
  caractere), e voltar para outra aba restaura o padrão.
- **Imagem** e **Tipo:** imagem para ASCII e palavra ou wordmark como máscara.

Geradores novos seguem a regra do kernel: função pura de `(u, v, t, ar)`, sem
estado entre quadros, usando só o que está entre os marcadores `KERNEL` e
`RAMPAS & PALETA`. É esse trecho que o kit da `aurora-web` copia com
`npm run textura:sync`.

## Tom por tamanho (halftone de glifo)

Em **Caractere › Tom por**, "Tamanho" troca a escala de caracteres por um glifo só
(o último da escala) cujo tamanho acompanha o tom, em 9 degraus. "Tamanho máximo"
deixa o glifo passar da célula. Funciona no canvas, no SVG e no snippet.

Escalas de um glifo (Ponto-cruz, Ponto, Sustenido) com dither viram 1 bit. Nesse
caso o laranja do modo Sinal é decidido pelo valor do campo antes do dither, senão
toda marca ficaria laranja.

## Respiro

Máscara que abre espaço para título e texto sem cortar a textura reto: vazio no
centro, some nas bordas, só à esquerda, à direita ou na base. A irregularidade
desfaz a borda em grão. Entra na receita e em todos os exports, inclusive o
snippet.

## Publicar alterações

`index.html` é a fonte da verdade. Edite e:

    cd ~/beyond-brand-skills/beyond/aurora/ascii-studio
    env -u VERCEL_TOKEN vercel --prod --yes --scope aurora-beyond

Duas armadilhas que já custaram tempo:

- **`env -u VERCEL_TOKEN` não é opcional.** Existe um `VERCEL_TOKEN` inválido
  em `~/.claude/settings.json`, e ele tem precedência sobre o login da CLI.
  Sem tirá-lo da frente, o deploy falha com "token is not valid".
- **`--scope aurora-beyond` também não.** A conta é do modelo *northstar*,
  onde todo projeto vive num time. O slug `aurora` já estava tomado
  globalmente, daí o `-beyond`.

Só `aurora-ascii-studio.vercel.app` é público. As URLs com hash e a
`...-aurora-beyond.vercel.app` ficam atrás do SSO da Vercel — é a proteção
padrão, e é o comportamento desejado. Mande para o time sempre o link limpo.

### Versão no claude.ai

O mesmo arquivo roda como Artifact, onde ganha biblioteca compartilhada de
verdade (capability `db`) em vez do `localStorage`. Para atualizar lá, derive
a versão sem o envelope de documento:

    python3 sync-artifact.py

Ela existe para não haver dois arquivos mantidos à mão. O Artifact é interno
da organização e **não pode** ser compartilhado publicamente — por isso a
versão da Vercel.

## Biblioteca de texturas

Fora do claude.ai não existe banco compartilhado, então cada textura salva fica
no `localStorage` do navegador de quem salvou — não é sincronizada e some se a
pessoa limpar os dados do site.

Para circular receitas no time, use **Exportar receitas** e **Importar**: o JSON
carrega a receita inteira (seed e parâmetros), e a textura é reproduzida idêntica
em qualquer máquina. Um `aurora-texturas.json` versionado no repositório da marca
funciona como biblioteca oficial.

Se um dia o time quiser biblioteca compartilhada de verdade, o ponto de troca é
pequeno: `loadPresets`, `savePreset` e `apagarPreset` são as três funções que
falam com o armazenamento.

## Exports

| Formato | Observação |
|---|---|
| PNG | 1×/2×/4×, com opção de fundo transparente |
| SVG | escala Blocos vira 3 nós vetoriais; escalas de texto exigem JetBrains Mono instalada |
| MP4 | WebCodecs, quadro a quadro. Cai para MediaRecorder onde não houver |
| GIF | até 720px, 16 cores |
| Snippet | HTML+JS autocontido, ~9 KB, para fundo de site |

## Regras da marca embutidas

Fundo restrito a `#101011` ou `#EDEDED` · paleta fechada nos seis tokens ·
medidor ao vivo do laranja com teto de 10% da área, que bloqueia o export
canônico · JetBrains Mono nos glifos. O **modo livre** destrava tudo, marca a
receita como não-canônica e carimba os arquivos com `-livre`.
