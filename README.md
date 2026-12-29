# bolão da virada

A página do bolão da Mega da Virada 2026 (concurso 3100), em https://bolao.tolisa.com.br. HTML, CSS e JS puros, sem build.

- `dados.js`: tudo que muda (números, dados, jogos apostados, resultado).
- `jogo.js`: a conta (sorteio pelos dados, chances exatas, prêmios). `app.js`: a tela.
- testes: `node --test testes/*.test.js`

## o caminho

1. Role os dados na página e mande o link. Ele já leva os dados: todo mundo vê os mesmos jogos.
2. Decidiu? Ponha os dados em `dados: '4162535'` no `dados.js`. O carimbo vira "valendo", os dadinhos somem e link de rascunho para de mudar os jogos.
3. Quem vai apostar toca em "na hora de apostar": ali ficam as instruções e os jogos um por um, pra marcar no app da Caixa.
4. **Depois de apostar**, cole os jogos apostados em `jogos` e ponha `registrado: true`. O site não sorteia mais nada.
5. No dia 01/01, às 11h, ele busca o resultado sozinho. Se a busca falhar, preencha `resultado`. Pra ver antes como fica, abra com `?teste` e digite as dezenas em "conferir o sorteio".

Mudou um arquivo? Suba o número do `?v=` dele no `index.html`.

As fontes são OFL 1.1: VT323 (o recibo), Zilla Slab (o site) e Limelight (o letreiro, só com as letras do título; mudou o título, baixe ela de novo no Google Fonts).
