// node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const J = require('../jogo.js');
const D = require('../dados.js');
const N = D.participantes.flatMap((p) => p.numeros);

test('os mesmos dados dão os mesmos jogos, e dados diferentes dão outros', () => {
  const a = J.gera(N, J.PLANOS[7], '416253');
  assert.deepEqual(a, J.gera(N, J.PLANOS[7], '416253'));
  assert.notDeepEqual(a, J.gera(N, J.PLANOS[7], '416254'));
});
test('todo número do grupo entra em pelo menos um jogo, sem jogo repetido, e o plano custa R$ 366', () => {
  for (const d of ['111111', '666666', '123456', '35126412345'])
    for (const p of [6, 7, 8]) {
      const g = J.gera(N, J.PLANOS[p], d);
      assert.deepEqual(new Set(g.flat()), new Set(N));
      assert.deepEqual(g.map((x) => x.length), J.PLANOS[p]);
      assert.equal(new Set(g.map(String)).size, g.length);
      for (const x of g) assert.equal(new Set(x).size, x.length);
      assert.equal(g.reduce((s, x) => s + J.preco(x), 0), 36600);
    }
});
test('as chances batem com as do gerar_jogos.py nos jogos do handoff', () => {
  const j7 = [[3,4,7,8,17,31,52],[3,8,12,15,47,52,53],[3,8,14,18,31,37,47],[3,9,12,14,17,21,52],[4,8,14,15,21,24,47],[7,8,17,18,21,24,53],[7,12,14,24,31,47,53],[9,18,21,31,47,52,53]];
  const j6 = [[3,4,9,15,31,37],[4,7,9,12,24,37],[4,12,17,18,21,31],[7,9,15,18,37,53],[14,15,17,24,37,52]];
  assert.equal(Math.round(1 / J.chances(j7).sena), 893998);
  assert.equal(Math.round(1 / J.chances(j7).quadra), 132);
  assert.equal(Math.round(1 / J.chances([...j7, ...j6]).sena), 820719);
  assert.equal(Math.round(1 / J.chances([...j7, ...j6]).quadra), 105);
});
test('os jogos que valem: 8 de 7 e 5 de 6, com as chances conferidas por fora', () => {
  const g = J.gera(N, J.PLANOS[D.plano], D.dados);
  assert.deepEqual(g[0], [3, 4, 7, 9, 31, 33, 53]);
  assert.deepEqual(g[12], [14, 15, 18, 21, 26, 52]);
  const c = J.chances(g, D.pagou);
  assert.deepEqual([c.quadra, c.quina, c.lucro, c.sena].map((x) => Math.round(1 / x)), [103, 4730, 129, 820719]);
  assert.equal(Math.round(1 / J.chances(J.gera(N, J.PLANOS[6], D.dados), D.pagou).lucro), 338);
});
test('os dados que valem saem das cartas', () => {
  assert.equal(D.cartas.map((c) => c % 6 || 6).join(''), D.dados);
});
test('os jogos apostados são os que as cartas deram', () => {
  assert.deepEqual(D.jogos.slice(0, 13), J.gera(N, J.PLANOS[D.plano], D.dados));
});
test('o jogo que entrou depois não repete combinação e tem no máximo 2 números em comum com os outros', () => {
  const [g, ...resto] = [...D.jogos].reverse();
  assert.ok(D.jogos.length === 14 && g.length === 6 && g.every((n) => N.includes(n)));
  for (const x of resto) assert.ok(x.filter((n) => g.includes(n)).length <= 2);
  const c = J.chances(D.jogos, D.pagou);
  assert.deepEqual([c.quadra, c.lucro, c.sena].map((x) => Math.round(1 / x)), [98, 129, 807482]);
});
test('o jogo de 7 paga como na tabela da Caixa', () => {
  const g = [1, 2, 3, 4, 5, 6, 7];
  const p = (s) => { const { sena, quina, quadra } = J.premios(g, s); return [sena, quina, quadra]; };
  assert.deepEqual(p([1, 2, 3, 40, 41, 42]), [0, 0, 0]);
  assert.deepEqual(p([1, 2, 3, 4, 41, 42]), [0, 0, 3]);
  assert.deepEqual(p([1, 2, 3, 4, 5, 42]), [0, 2, 5]);
  assert.deepEqual(p([1, 2, 3, 4, 5, 6]), [1, 6, 0]);
  assert.deepEqual(J.premios(g.slice(0, 6), [1, 2, 3, 4, 5, 6]), { acertos: 6, sena: 1, quina: 0, quadra: 0 });
});
test('o grupo tem 11 pessoas, com dois números de 1 a 60 cada', () => {
  assert.equal(D.participantes.length, 11);
  for (const p of D.participantes) assert.ok(p.numeros.length === 2 && p.numeros.every((n) => n >= 1 && n <= 60));
});
