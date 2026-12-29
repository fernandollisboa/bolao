// a conta do bolão, sem tela: sorteio pelos dadinhos, chances e prêmios.
// só usa inteiro, então os mesmos dados dão os mesmos jogos em qualquer aparelho
const JOGO = (() => {
  // o tamanho de cada jogo. 6, 7 e 8 gastam os mesmos R$ 366; os "so" não têm jogo de 6 pra completar e ficam em R$ 336
  const PLANOS = { 6: Array(61).fill(6), 7: [...Array(8).fill(7), ...Array(5).fill(6)], 8: [8, 8, ...Array(5).fill(6)], so7: Array(8).fill(7), so8: [8, 8] };

  const comb = (n, k) => {
    if (k < 0 || k > n) return 0;
    let r = 1;
    for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
    return r;
  };
  const TOTAL = comb(60, 6); // 50.063.860

  function* combinacoes(v, k, i = 0, p = []) {
    if (p.length === k) return void (yield p);
    for (; i <= v.length - (k - p.length); i++) yield* combinacoes(v, k, i + 1, [...p, v[i]]);
  }

  // texto → gerador de números de 0 a n-1 (xmur3 + sfc32)
  function sorteador(texto) {
    let h = 1779033703 ^ texto.length;
    for (let i = 0; i < texto.length; i++) {
      h = Math.imul(h ^ texto.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    const parte = () => {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
    let [a, b, c, d] = [parte(), parte(), parte(), parte()];
    const u32 = () => {
      const t = (((a + b) | 0) + d) | 0;
      d = (d + 1) | 0;
      a = b ^ (b >>> 9);
      b = (c + (c << 3)) | 0;
      c = (c << 21) | (c >>> 11);
      c = (c + t) | 0;
      return t >>> 0;
    };
    for (let i = 0; i < 16; i++) u32();
    return (n) => Math.floor((u32() / 4294967296) * n);
  }

  // espalha os números pelos jogos e vai trocando de par em par pra repetir o mínimo de quadras
  function gera(numeros, tamanhos, dados, voltas = 60000) {
    const N = [...new Set(numeros)].sort((a, b) => a - b);
    const rnd = sorteador(`bolao|${dados}|${N.join(',')}|${tamanhos.join('')}`);
    const L = N.length;
    const vezes = Array(L).fill(0);
    const jogos = tamanhos.map((z) => {
      const ordem = [...N.keys()];
      for (let i = L - 1; i > 0; i--) {
        const j = rnd(i + 1);
        [ordem[i], ordem[j]] = [ordem[j], ordem[i]];
      }
      const g = ordem.sort((a, b) => vezes[a] - vezes[b]).slice(0, z);
      g.forEach((n) => vezes[n]++);
      return g;
    });
    const cob = new Uint16Array(L ** 4);
    const chave = (a, b, c, d) => {
      let t;
      if (a > b) ((t = a), (a = b), (b = t));
      if (c > d) ((t = c), (c = d), (d = t));
      if (a > c) ((t = a), (a = c), (c = t));
      if (b > d) ((t = b), (b = d), (d = t));
      if (b > c) ((t = b), (b = c), (c = t));
      return ((a * L + b) * L + c) * L + d;
    };
    // soma s em cada quadra que tem o número x e três do resto; devolve quanto as repetições mudaram
    const mexe = (x, resto, s) => {
      let d = 0;
      for (let i = 0; i < resto.length; i++)
        for (let j = i + 1; j < resto.length; j++)
          for (let k = j + 1; k < resto.length; k++) {
            const q = chave(x, resto[i], resto[j], resto[k]);
            d += 2 * s * cob[q] + 1;
            cob[q] += s;
          }
      return d;
    };
    for (const g of jogos) for (const q of combinacoes(g, 4)) cob[chave(...q)]++;
    let custo = 0;
    let menor = 0;
    let melhor = jogos.map((g) => [...g]);
    for (let v = 0; v < voltas; v++) {
      const folga = Math.floor((8 * (voltas - v)) / voltas); // no começo aceita piorar um pouco
      const i = rnd(jogos.length);
      const j = rnd(jogos.length);
      const x = jogos[i][rnd(jogos[i].length)];
      const y = jogos[j][rnd(jogos[j].length)];
      if (i === j || jogos[i].includes(y) || jogos[j].includes(x)) continue;
      const ri = jogos[i].filter((n) => n !== x);
      const rj = jogos[j].filter((n) => n !== y);
      const d = mexe(x, ri, -1) + mexe(y, rj, -1) + mexe(y, ri, 1) + mexe(x, rj, 1);
      if (d <= rnd(folga + 1)) {
        jogos[i] = [...ri, y];
        jogos[j] = [...rj, x];
        custo += d;
        if (custo < menor) {
          menor = custo;
          melhor = jogos.map((g) => [...g]);
        }
      } else {
        mexe(x, rj, -1);
        mexe(y, ri, -1);
        mexe(y, rj, 1);
        mexe(x, ri, 1);
      }
    }
    return melhor
      .map((g) => g.map((n) => N[n]).sort((a, b) => a - b))
      .sort((a, b) => b.length - a.length || a.reduce((r, n, i) => r || n - b[i], 0));
  }

  // chance exata: conta todos os sorteios possíveis que acertam 4 ou mais (e 5 ou mais) em algum jogo
  // com o que a quadra e a quina pagaram, diz também a chance de o prêmio passar do que os jogos custam
  function chances(jogos, pagou = { quadra: 0, quina: 0 }) {
    const custo = jogos.reduce((s, g) => s + preco(g), 0);
    const N = [...new Set(jogos.flat())].sort((a, b) => a - b);
    const bit = (v) => v.reduce((m, n) => m | (1 << N.indexOf(n)), 0);
    const bits = jogos.map(bit);
    const conta = (m) => {
      let c = 0;
      for (; m; m &= m - 1) c++;
      return c;
    };
    let quadra = 0;
    let quina = 0;
    let lucro = 0;
    for (const k of [4, 5, 6]) {
      let bons = 0;
      let otimos = 0;
      let pagos = 0;
      const anda = (i, falta, m) => {
        if (!falta) {
          let maior = 0;
          let valor = 0;
          bits.forEach((b, i) => {
            const h = conta(b & m);
            if (h > maior) maior = h;
            if (h < 4) return;
            const f = jogos[i].length - h;
            valor += comb(h, 4) * comb(f, 2) * pagou.quadra + comb(h, 5) * f * pagou.quina;
          });
          if (maior === 6 || valor > custo) pagos++;
          if (maior >= 4) bons++;
          if (maior >= 5) otimos++;
          return;
        }
        for (; i <= N.length - falta; i++) anda(i + 1, falta - 1, m | (1 << i));
      };
      anda(0, k, 0);
      quadra += bons * comb(60 - N.length, 6 - k);
      quina += otimos * comb(60 - N.length, 6 - k);
      lucro += pagos * comb(60 - N.length, 6 - k);
    }
    const senas = new Set();
    for (const g of jogos) for (const s of combinacoes(g, 6)) senas.add(s.join());
    return { quadra: quadra / TOTAL, quina: quina / TOTAL, lucro: lucro / TOTAL, sena: senas.size / TOTAL };
  }

  const preco = (g) => 600 * comb(g.length, 6); // centavos
  // um jogo de 7 ou mais vale por vários de 6: quantas senas, quinas e quadras ele paga
  function premios(g, sorteadas) {
    const h = g.filter((n) => sorteadas.includes(n)).length;
    const f = g.length - h;
    return { acertos: h, sena: comb(h, 6), quina: comb(h, 5) * f, quadra: comb(h, 4) * comb(f, 2) };
  }
  return { PLANOS, TOTAL, comb, gera, chances, preco, premios };
})();
if (typeof module !== 'undefined') module.exports = JOGO;
