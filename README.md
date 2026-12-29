# bolão da virada

A página do bolão da Mega da Virada 2026 (concurso 3100), em https://bolao.tolisa.com.br. HTML, CSS e JS puros, sem build.

- `dados.js`: tudo que muda (números, dados, jogos apostados, resultado).
- `jogo.js`: a conta (sorteio pelos dados, chances exatas, prêmios). `app.js`: a tela.
- testes: `node --test testes/*.test.js`

## o caminho

1. Role os dados na página e mande o link. Ele já leva os dados: todo mundo vê os mesmos jogos.
2. Decidiu? Ponha os dados em `dados: '416253'` no `dados.js`. O carimbo vira "valendo", os dadinhos somem e link de rascunho para de mudar os jogos.
3. Quem vai na lotérica abre https://bolao.tolisa.com.br/?apostar: ali ficam as instruções, os jogos um por um e a folha pra imprimir.
4. **Depois de apostar**, cole os jogos dos recibos em `jogos` e ponha `registrado: true`. O site não sorteia mais nada.
5. No dia 01/01, às 11h, ele busca o resultado sozinho. Se a busca falhar, preencha `resultado`.

Mudou um arquivo? Suba o número do `?v=` dele no `index.html`.

A fonte VT323 é OFL 1.1 (`fonts/VT323-OFL.txt`).
