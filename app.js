{
  const $ = (i) => document.getElementById(i);
  const D = DADOS;
  const f2 = (n) => String(n).padStart(2, '0');
  const reais = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const pct = (x) => (100 * x).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';
  const umEm = (x) => '1 em ' + Math.round(1 / x).toLocaleString('pt-BR');
  const limpa = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const quando = (iso) =>
    new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: 'numeric', timeZone: 'America/Sao_Paulo' }).replace(', ', ' às ') + 'h';
  const guarda = (k, v) => {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem(k));
      localStorage.setItem(k, JSON.stringify(v));
    } catch { /* sem localStorage a página funciona igual, só não lembra */ }
    return null;
  };
  const MIN = 7, MAX = D.participantes.length;
  const local = /^bolao\.tolisa\.com\.br$|\.github\.io$/.test(location.hostname);
  const SITE = local ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://bolao.tolisa.com.br/';

  // os dados vêm do link até o dados.js dizer quais valem: daí em diante link de rascunho não muda nada
  const q = new URLSearchParams(location.search);
  let dados = D.dados || '';
  const fechado = D.registrado || !!D.dados;
  if (!fechado && new RegExp(`^[1-6]{${MIN},${MAX}}$`).test(q.get('dados') || '')) dados = q.get('dados');
  let novos = true; // jogos recém-embaralhados: as bolinhas pulam quando a linha aparece na tela
  let gente = [], jogos = [], sorteadas = null, premiacao = null;
  let oficial = null; // as dezenas da Caixa (ou do dados.js); o que alguém digita fica só em sorteadas e nunca passa por resultado
  let testeDeAntes = false;
  const TESTE = q.has('teste'); // ?teste no link: deixa digitar dezenas de mentira pra ver como fica

  const linkDaqui = () => {
    return fechado ? SITE : `${SITE}?dados=${dados}`;
  };

  // ---------- desenho ----------
  const PONTOS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const dado = (n) =>
    `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="2" y="2" width="44" height="44" rx="9"/>${(PONTOS[n] || [])
      .map((p) => `<circle cx="${12 + 12 * (p % 3)}" cy="${12 + 12 * Math.floor(p / 3)}" r="4.3"/>`).join('')}</svg>`;
  const volante = (marcados, saiu = []) =>
    Array.from({ length: 60 }, (_, i) => i + 1)
      .map((n) => `<span class="${marcados.includes(n) ? 'on' : ''}${saiu.includes(n) ? ' saiu' : ''}">${f2(n)}</span>`).join('');
  const grupos = () => [7, 8, 6].map((z) => jogos.filter((g) => g.length === z)).filter((g) => g.length);
  const nomeGrupo = (g) => `${g.length} jogos de ${g[0].length}`;

  function avisa(t) {
    $('aviso').textContent = t;
    $('aviso').classList.add('vai');
    clearTimeout(avisa.t);
    avisa.t = setTimeout(() => $('aviso').classList.remove('vai'), 2200);
  }
  async function copia(t, ok) {
    try {
      await navigator.clipboard.writeText(t);
      avisa(ok);
    } catch {
      // navegador de dentro do zap às vezes não deixa: seleciona e copia do jeito antigo
      const a = document.createElement('textarea');
      a.value = t;
      a.style.cssText = 'position:fixed;opacity:0';
      document.body.append(a);
      a.select();
      const foi = document.execCommand('copy');
      a.remove();
      avisa(foi ? ok : 'não deu pra copiar, abra no navegador');
    }
  }

  function texto() {
    let n = 0;
    const partes = grupos().map((g) => `*${nomeGrupo(g)}*\n` + g.map((x) => `${++n}) ${x.map(f2).join(' ')}`).join('\n'));
    return `*BOLÃO DA VIRADA* 🎲 concurso ${D.concurso}\n${dados ? `dados: ${[...dados].join(' ')}\n` : ''}\n${partes.join('\n\n')}\n\n${linkDaqui()}`;
  }

  function pintaDados() {
    $('secDados').hidden = fechado;
    $('secSorte').hidden = !D.cartas || dados !== D.dados;
    $('valendo').innerHTML = (D.cartas || []).map((c, i) => `<span><b>${c}</b>${dado(+dados[i])}<span class="so-leitor">vira ${dados[i]}</span></span>`).join('');
    $('mesa').innerHTML = Array.from({ length: Math.max(MIN, dados.length) }, (_, i) =>
      `<i class="${dados[i] ? '' : 'vazio'}">${dado(+dados[i])}</i>`).join('') + `<span class="so-leitor">${dados.length} dados: ${[...dados].join(', ')}</span>`;
    $('apaga').disabled = !dados;
    document.querySelectorAll('#faces button').forEach((b) => (b.disabled = dados.length >= MAX));
  }

  function pintaTudo() {
    const pronto = D.jogos || dados.length >= MIN;
    gente = D.participantes;
    const numeros = gente.flatMap((p) => p.numeros);
    jogos = D.jogos || (pronto ? JOGO.gera(numeros, JOGO.PLANOS[D.plano], dados) : []);
    pintaDados();
    for (const s of ['secJogos', 'secTipos']) $(s).hidden = !pronto;
    $('secAposta').hidden = D.registrado;
    $('semJogo').hidden = pronto;
    $('comJogo').hidden = !pronto;

    const saiu = sorteadas || [];
    $('volante').innerHTML = volante(numeros, saiu);
    $('volante').setAttribute('aria-label', `volante com ${new Set(numeros).size} números do grupo marcados`);
    $('gente').innerHTML = gente.map((p) => `<dt>${limpa(p.nome)}</dt><dd>${p.numeros
      .map((n) => `<span class="${saiu.includes(n) ? 'saiu' : ''}">${f2(n)}</span>`).join(' · ')}</dd>`).join('');
    if (!pronto) return;

    $('resumo').textContent = `${jogos.length} jogos, ${reais(jogos.reduce((s, g) => s + JOGO.preco(g), 0)).replace(',00', '')}`;
    const carimbo = D.registrado ? 'já apostado!' : dados === D.dados ? '' : 'rascunho';
    $('carimbo').hidden = !carimbo;
    $('carimbo').textContent = carimbo;
    $('carimbo').className = 'carimbo ' + (D.registrado ? 'vale' : '');
    let n = 0;
    $('jogos').innerHTML = grupos().map((g) => `<h3>${nomeGrupo(g)}</h3><ol>${g.map((x) => {
      const a = x.filter((v) => saiu.includes(v)).length;
      return `<li class="${a >= 4 ? 'ganhou' : ''}"><i>${++n}</i>${x.map((v) => `<span class="${saiu.includes(v) ? 'saiu' : ''}">${f2(v)}</span>`).join('')}${sorteadas ? `<em>${a}</em>` : ''}</li>`;
    }).join('')}</ol>`).join('');
    $('todos').hidden = jogos.length <= 20;
    pintaCurto();
    if ($('abreTipos').open) comparaPlanos();
    if (novos) mostraBolinhas();
    novos = false;
    const c = JOGO.chances(jogos);
    const total = jogos.reduce((s, g) => s + JOGO.preco(g), 0);
    $('conta').innerHTML = `${reais(D.cota)} de cada, ${reais(total).replace(',00', '')} em jogos.<br>Quadra ou mais: <b>${pct(c.quadra)}</b> (${umEm(c.quadra)})<br>Quina ou mais: ${pct(c.quina)} (${umEm(c.quina)})<br>Sena: ${umEm(c.sena)}`;
    pintaResultado();
  }

  // ---------- a lista comprida e a comparação ----------
  // só os 10 primeiros aparecem (e os premiados, sempre), até tocar em "ver os 61 jogos"
  const pintaCurto = () => {
    const curto = $('jogos').classList.contains('curto');
    $('todos').textContent = curto ? `ver os ${jogos.length} jogos` : 'ver só os 10 primeiros';
    $('todos').setAttribute('aria-expanded', String(!curto));
  };
  $('todos').onclick = () => {
    if (!$('jogos').classList.toggle('curto')) return pintaCurto();
    pintaCurto();
    $('todos').scrollIntoView({ block: 'center' });
  };
  // a conta dos três planos demora um tico: só faz quando alguém abre, e uma vez por rolada
  let comparou = null;
  $('abreTipos').ontoggle = () => $('abreTipos').open && comparaPlanos();
  function comparaPlanos() {
    if (comparou === dados) return;
    comparou = dados;
    const numeros = gente.flatMap((p) => p.numeros);
    const celula = (x, casas) => `<td><b>${(x * 100).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas })}%</b><br>${umEm(x)}</td>`;
    $('tipos').innerHTML = [[7, '8 de 7 +<br>5 de 6'], [6, '61 de 6'], [8, '2 de 8 +<br>5 de 6']].map(([p, nome]) => {
      const g = JOGO.gera(numeros, JOGO.PLANOS[p], dados);
      const c = JOGO.chances(g, D.pagou);
      return `<tr class="${p === D.plano ? 'nosso' : ''}"><td>${nome}<br><small>${reais(g.reduce((s, x) => s + JOGO.preco(x), 0)).replace(',00', '')}</small></td>${celula(c.quadra, 2)}${celula(c.lucro, 2)}${celula(c.sena, 5)}</tr>`;
    }).join('');
  }

  // ---------- animação ----------
  const parado = matchMedia('(prefers-reduced-motion:reduce)').matches;
  // chama uma vez quando o elemento entra na tela
  const quandoVir = (els, faz) => {
    const olho = new IntersectionObserver((vs) => vs.forEach((v) => {
      if (!v.isIntersecting) return;
      olho.unobserve(v.target);
      faz(v.target);
    }), { threshold: 0.4 });
    els.forEach((e) => olho.observe(e));
  };
  function mostraBolinhas() {
    if (parado) return;
    const linhas = document.querySelectorAll('#jogos li');
    linhas.forEach((l) => l.classList.add('espera'));
    quandoVir(linhas, (l) => l.classList.replace('espera', 'pula'));
  }
  // notas e moedas caindo: poucas na foto, muitas quando tem prêmio
  const grana = (n, dura) => Array.from({ length: n }, (_, i) => {
    const r = Math.random;
    return `<b class="${i % 3 ? 'nota' : 'moeda'}" style="left:${Math.round(((i + r()) / n) * 96)}%;--vai:${Math.round(r() * 80 - 40)}px;animation-duration:${(dura * (0.8 + r() * 0.5)).toFixed(1)}s;animation-delay:${(-r() * dura).toFixed(1)}s"><i></i></b>`;
  }).join('');
  if (!parado) {
    $('chuva').innerHTML = grana(9, 9);
    // fora da tela tudo para, pra não gastar bateria
    new IntersectionObserver(([v]) => document.querySelector('header').classList.toggle('dorme', !v.isIntersecting)).observe(document.querySelector('header'));
  }
  function festa() {
    if (parado) return;
    document.querySelector('.festa')?.remove();
    const f = document.createElement('div');
    f.className = 'festa';
    f.setAttribute('aria-hidden', 'true');
    f.innerHTML = grana(36, 3).replace(/animation-delay:-/g, 'animation-delay:');
    document.body.append(f);
    setTimeout(() => f.remove(), 7500);
  }
  // recomeça uma animação que já rodou
  const denovo = (e, c) => {
    e.classList.remove(c);
    void e.offsetWidth;
    e.classList.add(c);
  };
  const ficha = document.querySelector('.diva');
  // a fichinha vem rolando da beirada esquerda da tela até o lugar dela
  function rolaFicha() {
    ficha.classList.remove('escondida');
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; // pode ter mudado com a página aberta
    ficha.getAnimations().forEach((a) => a.cancel());
    const r = ficha.getBoundingClientRect(), longe = r.right + 10;
    const giro = (longe / (Math.PI * r.width)) * 360; // o quanto uma roda desse tamanho gira nessa distância
    const em = (x) => `translateX(${x}px) rotate(${(x / longe) * giro}deg)`;
    ficha.animate([
      { transform: em(-longe), easing: 'cubic-bezier(.25,.6,.4,1)' },
      { transform: em(9), offset: 0.8, easing: 'ease-in-out' },
      { transform: em(-3), offset: 0.92, easing: 'ease-in-out' },
      { transform: em(0) },
    ], { duration: 1100 + longe });
  }
  if (!parado) ficha.classList.add('escondida');
  quandoVir([ficha], rolaFicha);
  ficha.onclick = rolaFicha;
  $('placa').onclick = () => denovo($('placa'), 'cutucada');

  // ---------- resultado ----------
  let festejada = null;
  function pintaResultado() {
    $('secResultado').hidden = !sorteadas || !jogos.length;
    if (!sorteadas || !jogos.length) return;
    const ehOficial = String(sorteadas) === String(oficial);
    $('tituloResultado').textContent = ehOficial ? 'saiu o resultado' : Date.now() < Date.parse(D.sorteio) ? 'só um teste' : 'com os números que você digitou';
    $('bolas').innerHTML = sorteadas.map((n) => `<span>${f2(n)}</span>`).join('');
    const s = { sena: 0, quina: 0, quadra: 0 };
    for (const g of jogos) {
      const p = JOGO.premios(g, sorteadas);
      for (const k in s) s[k] += p[k];
    }
    const nome = (k) => `${s[k]} ${k}${s[k] > 1 ? 's' : ''}`;
    const ganhos = ['sena', 'quina', 'quadra'].filter((k) => s[k]);
    const maior = Math.max(...jogos.map((g) => JOGO.premios(g, sorteadas).acertos));
    $('premio').textContent = ganhos.length ? `deu ${ganhos.map(nome).join(' + ')}!` : `não foi dessa vez: o melhor jogo fez ${maior}`;
    let t = ganhos.length ? `Confira na Caixa antes de comemorar.${ehOficial ? ' O prêmio vale por 90 dias.' : ''}` : 'Continuamos lisas.';
    if (ganhos.length && premiacao && ehOficial) {
      const v = s.sena * premiacao[1] + s.quina * premiacao[2] + s.quadra * premiacao[3];
      if (v) t = `Dá uns ${reais(Math.round(v * 100))}, ou ${reais(Math.round((v * 100) / D.participantes.length))} pra cada. ${t}`;
    }
    $('rateio').textContent = t;
    if (ganhos.length && festejada !== String(sorteadas)) festa();
    festejada = String(sorteadas);
  }
  const seis = (v) => {
    const n = (v || []).map(Number);
    return n.length === 6 && new Set(n).size === 6 && n.every((x) => Number.isInteger(x) && x >= 1 && x <= 60) ? n.sort((a, b) => a - b) : null;
  };
  // duas fontes: a API aberta que espelha a Caixa e a da própria Caixa
  const FONTES = [
    [`https://loteriascaixa-api.herokuapp.com/api/megasena/${D.concurso}`, (j) => [j.concurso, j.dezenas, j.premiacoes]],
    [`https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena/${D.concurso}`, (j) => [j.numero, j.listaDezenas, j.listaRateioPremio]],
  ];
  async function busca() {
    for (const [url, le] of FONTES)
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
        if (!r.ok) continue;
        const [num, dez, pr] = le(await r.json());
        const n = seis(dez);
        if (num !== D.concurso || !n) continue;
        return [n, Object.fromEntries((pr || []).map((p) => [p.faixa, Number(p.valorPremio) || 0]))];
      } catch { /* tenta a próxima */ }
    return null;
  }
  async function confereSozinho() {
    const antes = Date.now() < Date.parse(D.sorteio);
    $('confere').hidden = !TESTE; // sem o ?teste, só dá pra digitar se já sorteou e a busca falhou
    $('confereTexto').textContent = `${quando(D.sorteio).replace(' às', ', às')}. ${antes ? 'Os acertos aparecem aqui sozinhos.' : 'Buscando o resultado…'}`;
    if (antes) return void setTimeout(confereSozinho, Math.min(Date.parse(D.sorteio) - Date.now() + 1000, 3600000));
    // passou da hora: o teste que alguém fez antes some, pra não parecer resultado
    if (testeDeAntes) {
      sorteadas = null;
      testeDeAntes = false;
      pintaTudo();
    }
    const mostra = (n) => {
      oficial = sorteadas = n;
      pintaTudo();
    };
    if (!oficial && seis(D.resultado)) mostra(seis(D.resultado));
    const veio = await busca();
    if (veio) {
      const [n, valores] = veio;
      if (!seis(D.resultado) || String(n) === String(oficial)) premiacao = valores;
      if (!oficial) mostra(n);
      else pintaTudo();
    }
    // as dezenas às vezes saem antes dos valores: continua buscando até a quadra ter preço
    if (!oficial || !premiacao?.[3]) setTimeout(confereSozinho, 60000);
    $('confere').hidden = !TESTE && !!oficial;
    if (!oficial) $('abreConfere').open = true; // já sorteou e a busca não achou: mostra onde digitar
    $('confereTexto').textContent = oficial ? `O resultado foi ${oficial.map(f2).join(' ')}. Confira também no site da Caixa.` : 'O resultado ainda não apareceu. A página tenta de novo a cada minuto, ou digite você:';
  }
  // máscara: de dois em dois, com espaço no meio (o teclado de número do celular nem tem espaço).
  // quem digita ou cola "4 8 15" ganha o zero: 04 08 15. o cursor fica depois do mesmo algarismo
  $('dezenas').oninput = (e) => {
    const c = e.target;
    const junta = (t) => (String(e.inputType).startsWith('delete') ? t : t.replace(/(^|\D)(\d)(?=\D)/g, (_, x, n) => `${x}0${n}`)).replace(/\D/g, '').slice(0, 12);
    const noFim = c.selectionStart === c.value.length;
    const antes = junta(c.value.slice(0, c.selectionStart)).length;
    c.value = junta(c.value).replace(/(..)(?=.)/g, '$1 ');
    if (!noFim) c.setSelectionRange(...Array(2).fill(antes + Math.max(0, Math.ceil(antes / 2) - 1)));
  };
  $('confere').onsubmit = (e) => {
    e.preventDefault();
    const n = seis($('dezenas').value.match(/\d+/g));
    $('confereErro').textContent = !n ? 'São 6 números diferentes, de 1 a 60.' : !jogos.length ? 'Role os dados primeiro: ainda não tem jogo.' : '';
    if (!n || !jogos.length) return;
    sorteadas = n;
    testeDeAntes = Date.now() < Date.parse(D.sorteio);
    pintaTudo();
    $('secResultado').scrollIntoView({ behavior: 'smooth' });
  };

  // ---------- dados ----------
  const muda = (d) => {
    dados = d;
    novos = true;
    pintaTudo();
    if (local) history.replaceState(null, '', d.length >= MIN ? linkDaqui() : location.pathname);
  };
  $('faces').innerHTML = [1, 2, 3, 4, 5, 6].map((n) => `<button aria-label="${n}" data-n="${n}">${dado(n)}</button>`).join('');
  $('faces').onclick = (e) => {
    const b = e.target.closest('button');
    if (b && dados.length < MAX) muda(dados + b.dataset.n);
  };
  $('apaga').onclick = () => muda(dados.slice(0, -1));
  $('rola').onclick = () => {
    let d = '';
    while (d.length < MIN) {
      const b = crypto.getRandomValues(new Uint8Array(1))[0];
      if (b < 252) d += 1 + (b % 6);
    }
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return muda(d);
    // giram mostrando face à toa e param um de cada vez; o que vale já foi sorteado ali em cima
    const botoes = document.querySelectorAll('#secDados button');
    botoes.forEach((b) => (b.disabled = true));
    muda('');
    botoes.forEach((b) => (b.disabled = true));
    const pecas = [...document.querySelectorAll('#mesa i')];
    pecas.forEach((p) => (p.className = 'gira'));
    let volta = 0;
    const t = setInterval(() => {
      volta++;
      pecas.forEach((p, i) => {
        const parou = volta >= 6 + i * 2;
        p.innerHTML = dado(parou ? +d[i] : 1 + Math.floor(Math.random() * 6));
        if (parou) p.className = '';
      });
      if (volta < 6 + (pecas.length - 1) * 2) return;
      clearInterval(t);
      botoes.forEach((b) => (b.disabled = false));
      muda(d);
    }, 80);
  };
  // ---------- levar embora ----------
  $('copia').onclick = () => copia(texto(), 'jogos copiados');
  $('link').onclick = () => copia(linkDaqui(), 'link copiado');
  // no recibo, lista comprida vai com dois jogos por linha
  const emDupla = (g) => (jogos.length > 20 ? g.flatMap((_, i) => (i % 2 ? [] : [g.slice(i, i + 2)])) : g.map((x) => [x]));
  function recibo() {
    let n = 0;
    const total = jogos.reduce((s, g) => s + JOGO.preco(g), 0);
    return `<article class="cupom"><h1>BOLÃO DA VIRADA</h1><p>concurso ${D.concurso} · sorteio ${quando(D.sorteio)}</p><p>${D.registrado ? '*** APOSTADO ***' : dados === D.dados ? '*** VALENDO ***' : '*** RASCUNHO ***'}</p><hr>
<table>${gente.map((p) => `<tr><td>${limpa(p.nome)}</td><td>${p.numeros.map(f2).join(' ')}</td></tr>`).join('')}</table><hr>
${grupos().map((g) => `<h2>${nomeGrupo(g)}</h2><table class="jj${jogos.length > 20 ? ' duas' : ''}">${emDupla(g).map((par) => `<tr>${par.map((x) => (par.length > 1 || jogos.length > 20 ? `<td>${f2(++n)}: ${x.map(f2).join(' ')}</td>` : `<td>${f2(++n)}</td><td>${x.map(f2).join(' ')}</td>`)).join('')}</tr>`).join('')}</table>`).join('')}<hr>
<table><tr><td>${D.participantes.length} × ${reais(D.cota)}</td><td>${reais(D.cota * D.participantes.length)}</td></tr><tr><td>jogos</td><td>${reais(total)}</td></tr><tr class="tot"><td>SOBRA</td><td>${reais(D.cota * D.participantes.length - total)}</td></tr></table><hr>
${dados ? `<p class="dd">${[...dados].map((d) => dado(+d)).join('')}</p>` : ''}<div class="qr">${qrSvg(linkDaqui(), 'link do bolão')}</div>
<p>lista de jogos do grupo, não é recibo da Caixa.<br>pra receber, vale a aposta registrada na Caixa.<br>prêmio dividido igual por ${D.participantes.length}</p><p>boa sorte, lisas!</p></article>`;
  }
  // o mesmo recibo, em blocos pro pdf.js (mudou um, mude o outro)
  function blocosRecibo() {
    let n = 0;
    const total = jogos.reduce((s, g) => s + JOGO.preco(g), 0);
    const junto = D.cota * D.participantes.length;
    return [
      { titulo: 'BOLÃO DA VIRADA' },
      { centro: `concurso ${D.concurso} · sorteio ${quando(D.sorteio)}` },
      { centro: D.registrado ? '*** APOSTADO ***' : dados === D.dados ? '*** VALENDO ***' : '*** RASCUNHO ***' },
      { corte: true },
      ...gente.map((p) => ({ par: [p.nome, p.numeros.map(f2).join(' ')] })),
      { corte: true },
      ...grupos().flatMap((g) => [{ sub: nomeGrupo(g) }, ...emDupla(g).map((par) => (jogos.length > 20 ? { duas: par.map((x) => `${f2(++n)}: ${x.map(f2).join(' ')}`) } : { par: [f2(++n), par[0].map(f2).join(' ')], grande: true }))]),
      { corte: true },
      { par: [`${D.participantes.length} × ${reais(D.cota)}`, reais(junto)] },
      { par: ['jogos', reais(total)] },
      { par: ['SOBRA', reais(junto - total)], grande: true },
      { corte: true },
      ...(dados ? [{ dados }] : []),
      { qr: linkDaqui() },
      { centro: 'lista de jogos do grupo, não é recibo da Caixa.', menor: true },
      { centro: 'pra receber, vale a aposta registrada na Caixa.', menor: true },
      { centro: `prêmio dividido igual por ${D.participantes.length}`, menor: true },
      { centro: 'boa sorte, lisas!' },
    ];
  }
  // no celular abre o compartilhar com o PDF já anexado; no computador (ou se não der) baixa o arquivo
  $('pdf').onclick = async () => {
    const b = $('pdf');
    b.disabled = true;
    try {
      const f = new File([await reciboPdf(blocosRecibo())], `bolao-da-virada-${D.concurso}.pdf`, { type: 'application/pdf' });
      if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) {
        try {
          return await navigator.share({ files: [f] });
        } catch (e) {
          if (e.name === 'AbortError') return; // desistiu, tudo bem
        }
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(f);
      a.download = f.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      avisa('PDF baixado');
    } catch {
      avisa('não deu pra fazer o PDF');
    } finally {
      b.disabled = false;
    }
  };
  document.fonts.load('20px VT323'); // já deixa a letra do recibo pronta: o compartilhar não espera download
  // quem imprime pelo menu do navegador também leva o recibo
  addEventListener('beforeprint', () => {
    if (jogos.length && !$('impresso').innerHTML) $('impresso').innerHTML = recibo();
  });
  // não limpa no afterprint: no iPhone ele dispara antes de o PDF ficar pronto

  // ---------- marcar jogo por jogo ----------
  let passo = 0;
  const chaveMarca = () => 'bolao:marca:' + jogos.join('|');
  function pintaMarca() {
    guarda(chaveMarca(), passo);
    const fim = passo >= jogos.length;
    const g = jogos[passo] || [];
    $('mTitulo').textContent = fim ? 'todos marcados!' : `jogo ${passo + 1} de ${jogos.length}: ${g.length} números`;
    $('mNumeros').textContent = fim ? 'Confira o carrinho com a lista antes de pagar, e tire print das apostas.' : g.map(f2).join('  ');
    $('mVolante').hidden = fim;
    $('mVolante').innerHTML = volante(g);
    $('mVolta').disabled = !passo;
    $('mVai').textContent = fim ? 'começar de novo' : 'marquei, próximo';
  }
  $('marca').onclick = () => {
    passo = Math.min(guarda(chaveMarca()) || 0, jogos.length);
    pintaMarca();
    $('marcador').showModal();
  };
  $('mVai').onclick = () => {
    passo = passo >= jogos.length ? 0 : passo + 1;
    pintaMarca();
  };
  $('mVolta').onclick = () => {
    passo--;
    pintaMarca();
  };
  $('mFecha').onclick = () => $('marcador').close();

  // ---------- o letreiro ----------
  // 16 vãos de lâmpada em cima e embaixo, 4 de cada lado; as vizinhas piscam trocadas e três estão queimadas
  {
    const W = 16, H = 4;
    const roda = [];
    for (let i = 0; i <= W; i++) roda.push([i / W, 0]);
    for (let i = 1; i <= H; i++) roda.push([1, i / H]);
    for (let i = W - 1; i >= 0; i--) roda.push([i / W, 1]);
    for (let i = H - 1; i > 0; i--) roda.push([0, i / H]);
    const onde = (v) => `calc(-7px + (100% + 14px) * ${v})`;
    $('placa').insertAdjacentHTML('beforeend', roda.map(([x, y], i) =>
      `<s class="${[5, 23, 24].includes(i) ? 'queimada' : i % 2 ? 'par' : ''}" style="left:${onde(x)};top:${onde(y)}"></s>`).join(''));
  }

  // ---------- cara ----------
  const veste = (c) => {
    document.body.dataset.cara = c;
    document.querySelectorAll('#caras button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === c)));
  };
  $('caras').hidden = !D.escolhendoCara;
  $('caras').onclick = (e) => {
    if (e.target.dataset.c) {
      veste(e.target.dataset.c);
      scrollTo(0, 0);
    }
  };
  veste(D.escolhendoCara && ['recibo', 'volante', 'virada'].includes(q.get('cara')) ? q.get('cara') : D.cara);

  pintaTudo();
  confereSozinho();
}
