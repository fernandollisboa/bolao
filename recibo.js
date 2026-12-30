// O recibo em PNG, feito no próprio aparelho: desenha num canvas, com a letra do tô lisa.
// Script comum: reciboPng fica global pro app.js. Precisa do qr.js antes.
/* global qrMatriz */

// blocos: { titulo }, { centro, menor }, { sub }, { par: [esquerda, direita], grande }, { duas: [jogo, jogo] }, { corte: true }, { dados: '4162535' }, { qr: link }
// eslint-disable-next-line no-unused-vars
async function reciboPng(blocos) {
  const L = 333, M = 24, E = 4; // largura e margem em px de tela (333 px = 88 mm), e quantos pontos cada px ganha
  await document.fonts.load('20px VT323', 'ãç0');
  const c = document.createElement('canvas');
  const x = c.getContext('2d');

  // roda duas vezes: a primeira só mede a altura
  const desenha = (vale) => {
    let y = M;
    const letra = (px) => (x.font = `${px}px VT323, monospace`);
    const poe = (t, px, onde) => {
      letra(px);
      x.textAlign = onde;
      if (vale) x.fillText(t, onde === 'left' ? M : onde === 'right' ? L - M : L / 2, y + px * 0.8);
    };
    for (const b of blocos) {
      if (b.titulo) {
        poe(b.titulo, 38, 'center');
        y += 40;
      } else if (b.centro) {
        poe(b.centro, b.menor ? 15 : 17, 'center');
        y += b.menor ? 16 : 20;
      } else if (b.sub) {
        y += 6;
        poe(b.sub.toUpperCase(), 19, 'left');
        y += 21;
      } else if (b.par) {
        const px = b.grande ? 22 : 18;
        poe(b.par[0], px, 'left');
        poe(b.par[1], px, 'right');
        y += px + 2;
      } else if (b.duas) {
        b.duas.forEach((t, i) => poe(t, 16, i ? 'right' : 'left'));
        y += 20;
      } else if (b.corte) {
        y += 7;
        if (vale) for (let i = M; i < L - M; i += 7) x.fillRect(i, y, 4, 1);
        y += 9;
      } else if (b.dados) {
        const T = 24, V = 6;
        let e = (L - b.dados.length * T - (b.dados.length - 1) * V) / 2;
        for (const d of b.dados) {
          if (vale) {
            x.lineWidth = 1.5;
            x.strokeRect(e, y + 2, T, T);
            const n = +d;
            const p = [...(n % 2 ? [[2, 2]] : []), ...(n > 1 ? [[1, 1], [3, 3]] : []), ...(n > 3 ? [[3, 1], [1, 3]] : []), ...(n === 6 ? [[1, 2], [3, 2]] : [])];
            for (const [h, k] of p) {
              x.beginPath();
              x.arc(e + (h * T) / 4, y + 2 + (k * T) / 4, 2.3, 0, 7);
              x.fill();
            }
          }
          e += T + V;
        }
        y += T + 14;
      } else if (b.qr) {
        const m = qrMatriz(b.qr);
        if (!m) continue;
        const p = 4, lado = m.length * p, e = Math.round((L - lado) / 2);
        if (vale) m.forEach((l, i) => l.forEach((v, j) => v && x.fillRect(e + j * p, y + i * p, p, p)));
        y += lado + 12;
      }
    }
    return y + M;
  };

  const A = Math.ceil(desenha(false));
  c.width = L * E;
  c.height = A * E;
  x.scale(E, E);
  x.fillStyle = '#fff';
  x.fillRect(0, 0, L, A);
  x.fillStyle = x.strokeStyle = '#000';
  desenha(true);
  const png = await new Promise((ok) => c.toBlob(ok, 'image/png'));
  if (!png) throw new Error('png');
  return png;
}
