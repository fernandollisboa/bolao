// tudo que muda no bolão mora aqui. números, cota e, depois da aposta, os jogos dos recibos
const DADOS = {
  concurso: 3100,
  sorteio: '2027-01-01T11:00:00-03:00',
  cota: 3360, // centavos por pessoa
  plano: 7, // 8 jogos de 7 + 5 de 6; 6 é 61 jogos de 6
  pagou: { quadra: 21676, quina: 1193142 }, // a última Virada (concurso 2955), em centavos: a conta do lucro usa
  cara: 'virada', // recibo, volante ou virada
  escolhendoCara: false, // true põe de volta o "cara:" do pé da página
  participantes: [
    { nome: 'Nandoe', numeros: [21, 9] },
    { nome: 'Brudende', numeros: [14, 3] },
    { nome: 'Viana', numeros: [31, 52] },
    { nome: 'Bebel', numeros: [18, 26] },
    { nome: 'Bruna Q', numeros: [37, 24] },
    { nome: 'Ana', numeros: [53, 15] },
    { nome: 'Thais', numeros: [4, 47] },
    { nome: 'Vanessa', numeros: [12, 7] },
    { nome: 'Vic', numeros: [17, 8] },
    { nome: 'GiFiel', numeros: [3, 19] },
    { nome: 'Aglae', numeros: [10, 33] },
  ],
  // os dadinhos que valem, em texto: '4162535'. null = ainda não rolaram
  // as cartas que saíram, na ordem. dado = resto da divisão por 6 (resto 0 vale 6)
  cartas: [21, 16, 56, 47, 6, 61, 23],
  dados: '3425615',
  // depois de apostar: cole aqui os jogos (o site não sorteia mais nada) e ponha registrado: true
  jogos: null,
  registrado: false,
  // as seis dezenas, se a busca automática falhar: [1, 2, 3, 4, 5, 6]
  resultado: null,
};
if (typeof module !== 'undefined') module.exports = DADOS;
