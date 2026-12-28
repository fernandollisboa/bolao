// tudo que muda no bolão mora aqui. números, cota e, depois da aposta, os jogos dos recibos
const DADOS = {
  concurso: 3100,
  fecha: '2026-12-31T22:00:00-03:00',
  sorteio: '2027-01-01T11:00:00-03:00',
  cota: 3360, // centavos por pessoa
  cara: 'recibo', // recibo, volante ou virada
  escolhendoCara: true, // false tira o "cara:" do pé da página
  participantes: [
    { nome: 'Nandoe', numeros: [21, 9] },
    { nome: 'Brudende', numeros: [14, 3] },
    { nome: 'Viana', numeros: [31, 52] },
    { nome: 'Bebel', numeros: [18] }, // falta um: ou ela diz, ou os dados escolhem
    { nome: 'Bruna Q', numeros: [37, 24] },
    { nome: 'Ana', numeros: [53, 15] },
    { nome: 'Thais', numeros: [4, 47] },
    { nome: 'Vanessa', numeros: [12, 7] },
    { nome: 'Vic', numeros: [17, 8] },
    { nome: 'GiFiel', numeros: [3, 19] },
    { nome: 'Aglae', numeros: [10, 33] },
  ],
  // os dadinhos que valem, em texto: '416253'. null = ainda não rolaram
  dados: null,
  // depois de apostar: cole aqui os jogos (o site não sorteia mais nada) e ponha registrado: true
  jogos: null,
  registrado: false,
  // as seis dezenas, se a busca automática falhar: [1, 2, 3, 4, 5, 6]
  resultado: null,
};
if (typeof module !== 'undefined') module.exports = DADOS;
