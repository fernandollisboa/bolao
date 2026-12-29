// node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const J = require('../jogo.js');
const D = require('../dados.js');
const nums = (d, e) => J.completa(D.participantes, d, e).flatMap((p) => p.numeros);

test('os mesmos dados dão os mesmos jogos, e dados diferentes dão outros', () => {
  const a = J.gera(nums('416253'), J.PLANOS[7], '416253');
  assert.deepEqual(a, J.gera(nums('416253'), J.PLANOS[7], '416253'));
  assert.notDeepEqual(a, J.gera(nums('416254'), J.PLANOS[7], '416254'));
});
test('todo número do grupo entra em pelo menos um jogo, sem jogo repetido, e o plano custa R$ 366', () => {
  for (const d of ['111111', '666666', '123456', '35126412345'])
    for (const p of [6, 7, 8]) {
      const n = nums(d);
      const g = J.gera(n, J.PLANOS[p], d);
      assert.deepEqual(new Set(g.flat()), new Set(n));
      assert.deepEqual(g.map((x) => x.length), J.PLANOS[p]);
      assert.equal(new Set(g.map(String)).size, g.length);
      for (const x of g) assert.equal(new Set(x).size, x.length);
      assert.equal(g.reduce((s, x) => s + J.preco(x), 0), 36600);
    }
});
test('quem deu um número só completa com o que disse ou com o dos dados, fora dos já usados', () => {
  const grupo = D.participantes.map((p) => (p.nome === 'Bebel' ? { ...p, numeros: [18] } : p));
  const b = (d, e) => J.completa(grupo, d, e).find((p) => p.nome === 'Bebel');
  assert.deepEqual(b('416253', 44).numeros, [18, 44]);
  assert.deepEqual(b('').numeros, [18]);
  const n = b('416253').numeros[1];
  assert.ok(n >= 32 && n <= 60 && ![31, 52, 37, 53, 47, 33].includes(n));
});
test('as chances batem com as do gerar_jogos.py nos jogos do handoff', () => {
  const j7 = [[3,4,7,8,17,31,52],[3,8,12,15,47,52,53],[3,8,14,18,31,37,47],[3,9,12,14,17,21,52],[4,8,14,15,21,24,47],[7,8,17,18,21,24,53],[7,12,14,24,31,47,53],[9,18,21,31,47,52,53]];
  const j6 = [[3,4,9,15,31,37],[4,7,9,12,24,37],[4,12,17,18,21,31],[7,9,15,18,37,53],[14,15,17,24,37,52]];
  assert.equal(Math.round(1 / J.chances(j7).sena), 893998);
  assert.equal(Math.round(1 / J.chances(j7).quadra), 132);
  assert.equal(Math.round(1 / J.chances([...j7, ...j6]).sena), 820719);
  assert.equal(Math.round(1 / J.chances([...j7, ...j6]).quadra), 105);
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
