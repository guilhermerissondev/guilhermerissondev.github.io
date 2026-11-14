# guilhermerissondev.github.io

Portfólio pessoal, https://guilhermerissondev.github.io

Página estática (`index.html`), sem build e sem dependências externas: nada é
carregado de CDN. Servida pelo GitHub Pages a partir da branch `main`, raiz do
repositório.

- `fonts/`: Inter, Instrument Serif e JetBrains Mono em woff2, só com os
  caracteres de PT, EN e ES (licença SIL OFL 1.1, ver `fonts/LICENSE.md`).
- `img/guilherme-risson-*.{avif,webp}`: retrato com fundo transparente em 560 e
  1120 px. `guilherme-risson.jpg` é o fallback e a imagem do JSON-LD.
- `og/portfolio.png`: imagem de compartilhamento (1200×630).
- `favicon.svg` e `apple-touch-icon.png`: monograma GR.
- `assets/portfolio-intro.{css,js}`: abertura com o carrossel 3D dos projetos.
  Roda na primeira visita da sessão e a cada recarregamento (F5); links de seção,
  voltar/avançar e `prefers-reduced-motion` vão direto para a página. `?intro=1`
  força a abertura para conferir.

Tema claro e escuro: os tokens de cor ficam no `:root` do `index.html`; o botão
do cabeçalho grava a escolha em `localStorage`. Todo texto visível tem chave
`data-i18n` com versões em PT (no HTML), EN e ES (no objeto `I18N`).

Para editar: mexa em `index.html` e faça push. O Pages republica em ~1 minuto.

Para conferir localmente, basta abrir o arquivo no navegador.

## Demos

As demos em `demo/` são artefatos gerados, não código para editar à mão:

- `demo/guia-do-mercado/`: `app.js` é o bundle (esbuild) dos módulos do bot
  (`bot/src/texto.ts`, `sugestao.ts`, `montagem.ts`, `formato.ts`) com o grammY
  trocado por um shim de teclado. `precos.json` é o retrato das faixas de preço
  de 12 cidades, exportado do banco de desenvolvimento.
- `demo/teacher-allocation/`: build do frontend React com `--base ./` e um
  `demo.js` que intercepta `fetch` e responde com as respostas gravadas de uma
  rodada real sobre a base sintética do repositório
  (`exemplos/BASE_DEMONSTRACAO_ANONIMIZADA_M52.xlsx`).

As telas dos cards ficam em `img/`.
