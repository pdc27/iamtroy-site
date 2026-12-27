{
const PASTA = document.currentScript.src.replace(/[^/]*$/, '');
const $ = s => document.querySelector(s);
// Analytics do site; fora dele não faz nada
const medir = (evento, dados) => window.troyTrack?.(evento, dados);
const CHAVE = 'ritual-errado';
let est = { flags: {}, cartas: [], cena: 'sala', atraso: 0 };
try { est = { ...est, ...JSON.parse(localStorage.getItem(CHAVE)) }; } catch {}
const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(est)); } catch {} };
const espera = ms => new Promise(r => setTimeout(r, ms));

/* Sons */
let ac;
function som() { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); return ac; }
function miado(tom = 1) {
  const c = som(), t = c.currentTime, f = c.createBiquadFilter();
  f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(700, t); f.frequency.linearRampToValueAtTime(1700, t + 0.18); f.frequency.linearRampToValueAtTime(600, t + 0.5);
  f.connect(c.destination);
  const o = RITMO.osc(c, 'sawtooth', 420 * tom, t, 0.5, 0.35, f);
  o.frequency.linearRampToValueAtTime(640 * tom, t + 0.16); o.frequency.linearRampToValueAtTime(330 * tom, t + 0.5);
}
function ronron(d) {
  const c = som(), t = c.currentTime, f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
  f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0.5; l.type = 'square'; l.frequency.setValueAtTime(9, t); l.frequency.linearRampToValueAtTime(30, t + d); lg.gain.value = 0.5;
  l.connect(lg).connect(g.gain); f.connect(g).connect(c.destination); l.start(t); l.stop(t + d);
  RITMO.osc(c, 'sawtooth', 55, t, d, 0.6, f).frequency.linearRampToValueAtTime(96, t + d);
}
function batida() { const c = som(); RITMO.osc(c, 'triangle', 110, c.currentTime, 0.25, 0.5, c.destination).frequency.exponentialRampToValueAtTime(40, c.currentTime + 0.2); }

/* Falas */
const NOMES = { T: 'Troy', D: 'Drogon', V: 'Valente', S: 'Skye', B: 'Belzebeto', M: 'Seu Milho' };
const GATO = { D: 'drogon', V: 'valente', S: 'skye', B: 'demonio', M: 'milho' };
const TOM = { D: 0.8, V: 1.5, S: 1.15 };
for (const n of ['01', '16', '17', '06', '07', '08', '11']) new Image().src = `${PASTA}troy/${n}.png`;

async function falar(...falas) {
  const caixa = $('#fala'), p = $('#caixa p');
  caixa.hidden = false;
  for (const [q, texto, pose = '01'] of falas) {
    const quem = $('#quem');
    quem.className = q === 'T' ? '' : 'dir';
    quem.innerHTML = q === 'T' ? `<img src="${PASTA}troy/${pose}.png" alt="">` : ARTE.busto[GATO[q]]();
    $('#caixa .nome').textContent = NOMES[q];
    if (TOM[q]) miado(TOM[q]);
    let pular; const toque = () => new Promise(r => pular = r);
    const tecla = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); pular(); } };
    caixa.onclick = () => pular(); addEventListener('keydown', tecla);
    let cortou = false; toque().then(() => cortou = true);
    const img = quem.querySelector('img');
    for (let i = 1; i <= texto.length && !cortou; i++) {
      p.textContent = texto.slice(0, i);
      // a boca só acompanha a fala na pose base
      if (img && pose === '01' && i % 4 === 0) img.src = `${PASTA}troy/${['01', '16', '17', '16'][i / 4 % 4]}.png`;
      await espera(22);
    }
    p.textContent = texto; if (img) img.src = `${PASTA}troy/${pose}.png`;
    await toque();
    removeEventListener('keydown', tecla);
  }
  caixa.hidden = true;
}

/* Painel */
function painel(html) { const p = $('#painel'); p.hidden = false; p.firstElementChild.innerHTML = html; p.querySelector('button')?.focus(); return p; }
const fechar = () => { $('#painel').hidden = true; };
const desenhoCarta = id => { const [nome, texto, arte] = ARTE.CARTAS[id]; return `<div class="carta"><div class="nome">${nome}</div>${arte()}<p>${texto}</p></div>`; };
// Espera a pessoa apertar o botão do painel
const botao = html => new Promise(ok => { const p = painel(html); p.onclick = e => { if (e.target.closest('button')) { p.onclick = null; fechar(); ok(); } }; });
async function ganhar(id, extra = '') {
  if (!est.cartas.includes(id)) { est.cartas.push(id); medir('game_card', { card_name: ARTE.CARTAS[id][0] }); }
  salvar();
  await botao(`<h2>Carta nova!</h2>${extra}${desenhoCarta(id)}<div class="linha"><button>Guardar na pasta</button></div>`);
}

/* Sala */
const F = est.flags;
// Quem terminou o teaser já tem a primeira carta
if (F.carta && !est.cartas.length) est.cartas.push('belzebeto');
const LISTAS = { sala: ['disco', 'poster', 'agulha'], folhas: ['cartaz', 'lampada', 'bau', 'assento'] };
const pistas = q => LISTAS[q].filter(p => F[p]).length;
let drogonX = 470, ocupado = false;

const MAPA = { sala: [
  { id: 'valente', r: [215, 70, 140, 160], nome: 'Valente', x: 330, act: async () => {
    if (F.disco) return falar(['V', 'Tô só olhando esse vaso. Olhando com a pata.'], ['T', 'Valente. Não.', '06']);
    await falar(['T', 'Valente, desce daí. Com calma.'], ['V', 'Calma eu não tenho. Tenho gravidade.']);
    batida(); F.disco = 1; desenhar();
    await falar(['T', 'O QUE CAIU?', '11'], ['D', 'Um disco! Preto! Com um bode na capa! Miau!'], ['T', 'Eu nunca comprei esse disco.', '08']);
  } },
  { id: 'poster', r: [1005, 72, 145, 200], nome: 'Pôster', x: 1020, act: async () => {
    F.poster = 1;
    await falar(['T', 'Tem uma letrinha aqui atrás do pôster...', '08'], ['T', '"Quem tocar o disco ao contrário terá visita."'], ['D', 'VISITA! Eu amo visita! Eu amo você também!'], ['T', 'Drogon, isso é claramente uma maldição.', '06'], ['D', 'Maldição com visita!']);
  } },
  { id: 'skye', r: [1070, 265, 125, 155], nome: 'Skye', x: 1050, act: async () => {
    if (F.agulha) return falar(['S', 'O sofá fecha às dez. Circulando.']);
    F.agulha = 1;
    await falar(['S', 'Vocês estão fazendo barulho no MEU expediente.'], ['T', 'Skye, você tá sentada na agulha da vitrola?', '07'], ['S', 'Estou guardando. Alguém aqui tem que ser responsável.'], ['D', 'Skye, corre comigo? Só três voltinhas? Quarenta?'], ['S', 'Leva a agulha. E leva ele junto.']);
  } },
  { id: 'vitrola', r: [70, 340, 275, 230], nome: 'Vitrola', x: 390, pronto: () => pistas('sala') === 3 && !F.ritual, act: async () => {
    if (F.ritual) return falar(['T', 'Essa vitrola nunca mais.', '06']);
    if (pistas('sala') < 3) return falar(['T', F.disco ? 'Tem disco, mas ainda falta coisa pra esse som sair.' : 'Vitrola sem disco. Que nem eu sem café.', '08'], ['D', 'Vamos procurar juntos! Eu procuro deitado.']);
    await falar(['T', 'Disco, agulha e o jeito errado de tocar. Bora.'], ['T', 'Tá sem luz. Não gira.', '07'], ['D', 'Encosta ela em mim.'], ['T', 'Por quê?'], ['D', 'Eu tô feliz.']);
    const d = $('#drogon .gato'); d.classList.add('ronca'); ronron(2.6); await espera(2600); d.classList.remove('ronca');
    batida(); F.ritual = 1; desenhar(); ver(860);
    await falar(['T', 'O ronron ligou a vitrola. E abriu um portal. Na sala.', '11'], ['B', 'Boa noite. Esse sofá tá ocupado?'], ['D', 'VISITA!'], ['T', 'Era o sofá do Drogon.', '06'], ['B', 'Trezentos anos de show em pé, moça. Eu só levanto se alguém terminar a minha música.'], ['T', 'Drogon. Bateria.'], ['D', 'Eu nasci pra isso! Eu nasci semana passada pra isso!']);
    prepararShow('abertura');
  } },
  { id: 'portal', r: [445, 215, 190, 310], nome: 'Portal', x: 540, se: () => F.ritual, pronto: () => F.carta && !F.final, act: async () => {
    if (!F.carta) return falar(['T', 'Primeiro a música. Depois a gente entra em buraco verde.', '06']);
    if (!F.cartaz && !F.lampada) await falar(['T', 'Tá. Entrar, achar o resto da música, voltar. Rápido.'], ['D', 'Vai ter petisco do outro lado?'], ['T', 'Vai ter perigo.', '06'], ['D', 'Perigo sabor quê?']);
    await ir('praca', 170);
  } },
  { id: 'sofa', r: [760, 280, 300, 300], nome: 'Sofá', x: 800, act: async () => {
    if (F.final) return falar(['B', 'Me deram a cadeira. Linda. Chorei. Mas sentei nela e pensei: que saudade do sofá.'], ['T', 'Você tem uma cidade inteira te esperando.', '07'], ['B', 'Eu faço show às sextas. Dá licença, tá no meu horário de descanso.']);
    if (F.carta) return falar(['B', 'Vocês só tocaram a abertura. O resto da partitura ficou em Brasamarga, atrás desse portal aí.'], ['D', 'Quer que eu traga alguma coisa? Um rato? Um amor?'], ['B', '...Esse gato é sempre assim?'], ['T', 'Sempre.']);
    if (F.ritual) { await falar(['B', 'E a minha música? Tô confortável, posso esperar mais uns séculos.']); return prepararShow('abertura'); }
    await falar(['T', 'O sofá do Drogon. Tem mais pelo que espuma.'], ['D', 'É o meu lugar no mundo. Junto com o seu colo. E a pia.']);
  } },
],

praca: [
  { id: 'casa', r: [5, 290, 150, 260], nome: 'Voltar pra sala', x: 120, act: () => ir('sala', 540) },
  { id: 'valente', r: [160, 110, 160, 240], nome: 'Valente', x: 300, act: async () => {
    if (F.lampada) return falar(['V', 'Já derrubei o que tinha pra derrubar aqui. Cidade pequena.']);
    await falar(['T', 'Valente? Como você chegou antes da gente?', '07'], ['V', 'Pulei. Olha, um lampião de trezentos anos.'], ['T', 'Valente, isso é patrimônio histórico.', '06'], ['V', 'Era.']);
    batida(); F.lampada = 1; desenhar();
    await falar(['T', 'Tinha um papel enrolado dentro. É um pedaço da partitura!', '11'], ['V', 'De nada. Tinha um fusível também. Eu ia comer.'], ['T', 'Me dá o fusível.', '06']);
    await ganhar('valente');
  } },
  { id: 'cartaz', r: [345, 305, 170, 200], nome: 'Cartaz', x: 430, act: async () => {
    if (F.cartaz) return falar(['T', '"Hoje: Belzebeto. Em pé, como sempre." Coitado.', '08']);
    await falar(['T', '"Hoje, no Circo de Brasamarga: Belzebeto, o astro que nunca senta!"', '08'], ['D', 'Nunca senta? Nem em caixa de papelão?'], ['T', 'Trezentos anos de show, sem banquinho.', '07'], ['D', 'Isso é a coisa mais triste que eu já ouvi. Depois do banho.']);
    F.cartaz = 1; desenhar();
    await falar(['T', 'Opa. Atrás do cartaz tem um pedaço da música.'], ['T', 'A cidade acendia com o som dele. Quando ele parou, ficou tudo no escuro.', '08']);
  } },
  { id: 'barraca', r: [536, 262, 202, 320], nome: 'Barraca de pipoca', x: 640, pronto: () => F.luz && !F.pipoca, act: async () => {
    if (!F.luz) return falar(['T', 'Pipoca de trezentos anos. A máquina tá sem energia.', '08'], ['D', 'Eu comeria.'], ['T', 'Você comeu um elástico ontem.', '06']);
    if (F.pipoca) return falar(['M', 'O segredo é a manteiga. E estar morto. A gente perde a pressa.']);
    await falar(['M', 'Luz! Finalmente! Seu Milho, pipoqueiro, falecido, muito prazer.'], ['D', 'UM FANTASMA! Posso te amar?'], ['M', 'Eu tava aqui na noite em que o Belzebeto foi embora. Ele só pediu uma cadeira. E a gente riu.'], ['T', 'Vocês riram do cara?', '07'], ['M', 'Rimos. E a cidade apagou. Se encontrar ele, diz que a gente sente muito. Leva uma pipoca.']);
    F.pipoca = 1;
    await falar(['D', 'Eu carrego a pipoca!'], ['T', 'Não.', '06']);
  } },
  { id: 'gerador', r: [752, 462, 116, 122], nome: 'Gerador', x: 800, pronto: () => F.lampada && !F.luz, act: async () => {
    if (F.luz) return falar(['T', 'Funcionando a ronron. Energia limpa. Meio peluda.']);
    if (!F.lampada) return falar(['T', 'Um gerador sem fusível. Precisa achar um por aqui.', '08'], ['D', 'Eu não sei o que é fusível, mas eu apoio.']);
    await falar(['T', 'Fusível no lugar. Agora falta um motor.', '08'], ['D', 'Oi.'], ['T', 'Você tá feliz?'], ['D', 'Eu tô do seu lado, né.']);
    const d = $('#drogon .gato'); d.classList.add('ronca'); ronron(2.6); await espera(2600); d.classList.remove('ronca');
    F.luz = 1; desenhar();
    await falar(['T', 'A CIDADE ACENDEU!', '11'], ['D', 'Eu fiz isso com amor! E com catarro!'], ['T', 'Stay Metal, gordão.', '15']);
    await ganhar('drogon');
  } },
  { id: 'tenda', r: [890, 205, 290, 385], nome: 'Circo', x: 1010, pronto: () => F.luz && !F.final, act: async () => {
    if (!F.luz) return falar(['T', 'Breu total lá dentro. Sem luz eu não entro.', '06'], ['D', 'Eu enxergo no escuro! Tem uma coisa enorme! Ah, é o meu rabo.']);
    await ir('picadeiro', 150);
  } },
],

picadeiro: [
  { id: 'sair', r: [5, 285, 130, 305], nome: 'Voltar pra praça', x: 120, act: () => ir('praca', 1010) },
  { id: 'skye', r: [185, 262, 215, 325], nome: 'Skye e o baú', x: 440, se: () => !F.bau, pronto: () => F.pipoca, act: async () => {
    if (!F.pipoca) return falar(['S', 'Este baú está sob nova administração.'], ['T', 'Skye, sai de cima. A gente precisa abrir.', '06'], ['S', 'Eu aceito pagamento em lanche. Quente. Com manteiga.'], ['D', 'Posso correr atrás dela? É o meu jeito de negociar.']);
    await falar(['T', 'Uma pipoca com manteiga, chefe.'], ['S', 'Hum. Aceitável. O baú é de vocês. A pipoca é minha. O circo também.']);
    F.bau = 1; batida(); desenhar();
    await falar(['T', 'Tem uma carta aqui: "Eu não queria parar. Eu só queria sentar um pouquinho."', '08'], ['D', 'Eu também sou assim. O dia inteiro.'], ['T', 'E mais um pedaço da partitura.']);
    await ganhar('skye');
  } },
  { id: 'skye2', r: [365, 435, 130, 160], nome: 'Skye', x: 320, se: () => F.bau, visto: 1, act: () => falar(['S', 'Faltou sal. Vou escrever uma reclamação.']) },
  { id: 'cadeira', r: [515, 440, 95, 170], nome: 'Cadeira', x: 680, se: () => !F.final, act: async () => {
    if (F.assento) return falar(['D', 'Cabe metade de mim. É uma boa cadeira.']);
    await falar(['T', 'Uma cadeira novinha, no meio do picadeiro. Ninguém nunca usou.', '08'], ['D', 'Tem um bilhete embaixo! Eu sei porque eu ia fazer xixi ali.'], ['T', '"Desculpa. Senta aí. Assinado, Brasamarga."', '07']);
    F.assento = 1; desenhar();
    await falar(['T', 'Eles fizeram a cadeira. Ele só não voltou pra ver.'], ['T', 'E o bilhete foi escrito no verso da partitura.', '11']);
    await ganhar('cadeira');
  } },
  { id: 'palco', r: [715, 300, 470, 312], nome: 'Palco', x: 860, pronto: () => pistas('folhas') === 4 && !F.final, act: async () => {
    if (F.final) return falar(['B', 'Sentado. Trezentos anos depois. Olha a minha lombar, que beleza.']);
    const n = pistas('folhas');
    if (n < 4) return falar(['T', `A partitura tá incompleta. ${n === 3 ? 'Falta um pedaço' : `Faltam ${4 - n} pedaços`}.`, '08'], ['D', 'Eu posso inventar! Miau miau miau, fim.']);
    if (!F.chegou) {
      await falar(['T', 'Quatro pedaços. A música inteira.'], ['B', 'Cadê a minha pipoca... Pera. A cidade tá acesa?'], ['T', 'Belzebeto. Eles fizeram uma cadeira pra você.'], ['B', '...Entrou um cisco no meu olho. Nos dois. Toquem logo.'], ['D', 'DROGON NA BATERIA!']);
      F.chegou = 1;
    }
    prepararShow('completa');
  } },
] };
const locais = () => MAPA[est.cena].filter(h => !h.se || h.se());
function ver(x) {
  const c = $('#cena'), w = c.scrollWidth;
  c.scrollTo({ left: x / 1200 * w - c.clientWidth / 2, behavior: 'smooth' });
}
function desenhar() {
  $('#cena').innerHTML = `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice">${ARTE.cenas[est.cena](est)}
    ${locais().map(h => { const [x, y, w, a] = h.r; return `<g class="hs" data-id="${h.id}" role="button" tabindex="0" aria-label="${h.nome}"><rect x="${x}" y="${y}" width="${w}" height="${a}" rx="16"/>${(h.visto || (est.cena === 'sala' && F.ritual)) && !h.pronto?.() ? '' : `<circle class="ponto" cx="${x + w / 2}" cy="${y + 8}" r="8"/>`}<text x="${x + w / 2}" y="${y - 12}">${h.nome}</text></g>`; }).join('')}
    <g id="drogon" style="transform:translate(${drogonX}px,672px)">${ARTE.gato('drogon')}</g></svg>`;
  const q = est.cena === 'sala' && !F.carta ? 'sala' : 'folhas';
  $('#pistas').innerHTML = (q === 'sala' ? 'Pistas ' : 'Partitura ') + LISTAS[q].map(p => `<i class="${F[p] ? 'ok' : ''}"></i>`).join('') + `<span style="position:absolute;clip-path:inset(50%)">${pistas(q)} de ${LISTAS[q].length}</span>`;
  $('#item').textContent = F.pipoca && !F.bau ? 'Pipoca' : F.lampada && !F.luz ? 'Fusível' : '';
}
async function ir(cena, x) {
  $('#escuro').classList.add('on'); await espera(320);
  est.cena = cena; drogonX = x; salvar(); desenhar(); ver(x);
  $('#escuro').classList.remove('on');
}
async function andar(x) {
  const g = $('#drogon'), dist = Math.abs(x - drogonX), ms = Math.min(1100, dist * 2.4);
  ver(x);
  if (dist < 5) return;
  g.style.transition = `transform ${ms}ms linear`; g.firstElementChild.classList.add('anda');
  drogonX = x; g.style.transform = `translate(${x}px,672px)`;
  await espera(ms); g.firstElementChild.classList.remove('anda');
}
async function clicar(el) {
  if (ocupado) return;
  ocupado = true;
  const h = locais().find(h => h.id === el.dataset.id);
  try { await andar(h.x); h.visto = 1; await h.act(); salvar(); desenhar(); } finally { ocupado = false; }
}
$('#cena').addEventListener('click', async e => {
  const h = e.target.closest('.hs');
  if (h) return clicar(h);
  if (e.target.closest('#drogon') && !ocupado) { ocupado = true; ronron(1.2); await falar(['D', 'Miau! Miau miau! Isso quer dizer oi. E também te amo. E também ração.']); ocupado = false; }
});
$('#cena').addEventListener('keydown', e => { const h = e.target.closest?.('.hs'); if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); clicar(h); } });

/* Show */
const COR = ['#e4462f', '#f0b93a', '#4fb3d9', '#b7ef2f'], TECLAS = ['d', 'f', 'j', 'k'];
const gravadas = {};
let grav, sh = null, musica, nivel = 'leve';
const cv = $('#pista'), cx = cv.getContext('2d');

function prepararShow(m) {
  musica = m;
  $('#show').hidden = false; $('#topo').hidden = true;
  $('#fundoshow').innerHTML = `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">${ARTE.cenas.picadeiro({ flags: { bau: 1, final: 0 } })}</svg>`;
  $('#drogonshow').innerHTML = ARTE.baterista();
  $('#placar').textContent = 'Troy + Drogon';
  const p = painel(`<h2>${m === 'abertura' ? 'Toca a abertura!' : 'O show inteiro!'}</h2><p>Aperte quando a nota chegar na linha. No celular, toque nas quatro faixas.</p>
    <div class="teclas">${TECLAS.map((t, i) => `<div><b style="background:${COR[i]}">${t.toUpperCase()}</b><small>${i < 3 ? 'guitarra' : 'pata do Drogon'}</small></div>`).join('')}</div>
    <div class="linha"><button data-n="leve">Tocar no leve</button><button data-n="metal">Tocar no metal</button></div>
    <div class="linha" style="flex-wrap:nowrap"><small>Som atrasado (Bluetooth)?</small><button class="sec" data-a="-20" aria-label="Diminuir atraso">−</button><b id="atraso" style="white-space:nowrap">${est.atraso} ms</b><button class="sec" data-a="20" aria-label="Aumentar atraso">+</button></div>`);
  p.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a) { est.atraso = Math.max(0, Math.min(400, est.atraso + +b.dataset.a)); $('#atraso').textContent = est.atraso + ' ms'; return salvar(); }
    p.onclick = null; nivel = b.dataset.n; b.textContent = 'Afinando...';
    som(); grav = gravadas[musica] ??= await RITMO.gravar(musica); fechar(); tocar();
  };
}
function tocar() {
  const c = som(), t0 = c.currentTime + 0.15, g = c.createGain(), volume = c.createGain();
  volume.gain.value = 0.5; g.connect(volume); volume.connect(c.destination);
  for (const [b, d] of [[grav.guitarra, g], [grav.fundo, volume]]) { const s = c.createBufferSource(); s.buffer = b; s.connect(d); s.start(t0); }
  sh = { t0, g, notas: RITMO.notas(musica, nivel), combo: 0, melhor: 0, ok: 0, texto: '', tt: -9, luz: [-9, -9, -9, -9] };
  requestAnimationFrame(quadro);
}
const agora = () => ac.currentTime - sh.t0 - (ac.outputLatency || 0) - est.atraso / 1000;
function apertar(l) {
  if (!sh || sh.pausa) return;
  const t = agora(), r = RITMO.julgar(sh.notas, l, t);
  sh.luz[l] = t;
  if (l === 3) { const p = $(sh.lado = sh.lado === '.p1' ? '.p2' : '.p1'); p.classList.add('bate'); setTimeout(() => p.classList.remove('bate'), 90); }
  if (!r) return;
  sh.ok++; sh.combo++; sh.melhor = Math.max(sh.melhor, sh.combo); sh.texto = r === 'perfeito' ? 'Perfeito!' : 'Boa!'; sh.tt = t;
  sh.g.gain.setTargetAtTime(1, ac.currentTime, 0.005);
}
function medidas() {
  const W = cv.clientWidth, H = cv.clientHeight, alto = W < 700 || W < H, w = alto ? W : Math.min(W * 0.4, 520);
  return { W, H, x0: (W - w) / 2, w, topo: alto ? H * 0.36 : 0, linha: H - (alto ? 120 : 92) };
}
function quadro() {
  if (!sh) return;
  const { W, H, x0, w, topo, linha } = medidas(), dpr = Math.min(devicePixelRatio, 2), t = agora(), lw = w / 4;
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
  cx.fillStyle = '#17070fd9'; cx.fillRect(x0, topo, w, H - topo);
  for (let i = 0; i < 4; i++) {
    const a = Math.max(0, 1 - (t - sh.luz[i]) * 6), x = x0 + i * lw;
    if (a) { cx.globalAlpha = a * 0.4; cx.fillStyle = COR[i]; cx.fillRect(x, topo, lw, H - topo); cx.globalAlpha = 1; }
    cx.strokeStyle = '#f6f0e133'; cx.lineWidth = 2; cx.strokeRect(x, topo, lw, H - topo);
    cx.beginPath(); cx.ellipse(x + lw / 2, linha, lw * 0.38, 22, 0, 0, 7); cx.fillStyle = COR[i] + '55'; cx.fill(); cx.strokeStyle = COR[i]; cx.lineWidth = 5; cx.stroke();
    cx.fillStyle = '#f6f0e1'; cx.font = '700 20px "Barlow Semi Condensed",sans-serif'; cx.textAlign = 'center'; cx.fillText(TECLAS[i].toUpperCase(), x + lw / 2, linha + 52);
  }
  const vel = (linha - topo) / 1.7;
  for (const n of sh.notas) {
    if (n.st === 0 && t - n.t > RITMO.JANELA) { n.st = 2; sh.combo = 0; sh.texto = 'Errou'; sh.tt = t; if (n.l < 3) sh.g.gain.setTargetAtTime(0.08, ac.currentTime, 0.01); }
    const y = linha - (n.t - t) * vel;
    if (n.st === 1 || y < topo || y > H + 20) continue;
    const x = x0 + n.l * lw + lw / 2, r = lw * 0.34;
    cx.globalAlpha = n.st === 2 ? 0.3 : 1; cx.fillStyle = COR[n.l]; cx.strokeStyle = '#1b1216'; cx.lineWidth = 4;
    cx.beginPath();
    if (n.l < 3) { cx.ellipse(x, y, r, 17, 0, 0, 7); cx.fill(); cx.stroke(); cx.beginPath(); cx.ellipse(x, y - 3, r * 0.45, 6, 0, 0, 7); cx.fillStyle = '#f6f0e1'; cx.fill(); }
    else { cx.ellipse(x, y + 5, 19, 14, 0, 0, 7); for (const [a, b] of [[-22, -8], [-8, -17], [8, -17], [22, -8]]) { cx.moveTo(x + a + 7, y + b); cx.arc(x + a, y + b, 7, 0, 7); } cx.stroke(); cx.fill(); }
    cx.globalAlpha = 1;
  }
  if (t - sh.tt < 0.5) { cx.font = '40px "New Rocker",serif'; cx.textAlign = 'center'; cx.lineWidth = 8; cx.strokeStyle = '#1b1216'; cx.fillStyle = sh.texto === 'Errou' ? '#e4462f' : '#b7ef2f'; cx.strokeText(sh.texto, W / 2, linha - 70); cx.fillText(sh.texto, W / 2, linha - 70); }
  $('#placar').textContent = t < 1.6 ? 'Prepara...' : `Combo ${sh.combo}`;
  if (t > grav.fim) return acabou();
  requestAnimationFrame(quadro);
}
function pausar() {
  if (!sh || sh.pausa) return;
  sh.pausa = true; ac.suspend();
  painel('<h2>Pausa</h2><p>O Drogon foi beber água.</p><div class="linha"><button>Continuar</button></div>').onclick = async e => {
    if (!e.target.closest('button')) return;
    $('#painel').onclick = null; fechar(); await ac.resume(); sh.pausa = false;
  };
}
$('#pausa').onclick = pausar;
document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
addEventListener('keydown', e => { if (!sh || e.repeat) return; if (e.key === 'Escape') return pausar(); const l = TECLAS.indexOf(e.key.toLowerCase()); if (l >= 0) apertar(l); });
cv.addEventListener('pointerdown', e => { const { x0, w } = medidas(), l = Math.floor((e.clientX - x0) / (w / 4)); if (l >= 0 && l < 4) apertar(l); });

async function acabou() {
  const r = sh, pct = Math.round(r.ok / r.notas.length * 100); sh = null;
  medir('game_song', { song: musica, difficulty: nivel, accuracy: pct, passed: pct >= 55 });
  if (pct < 55) {
    painel(`<h2>Buuuu!</h2><p>Vocês acertaram ${pct}%. Precisa de 55%.</p><p><b>Belzebeto:</b> Já ouvi porta tocar melhor. Sem ofensa à porta.</p><div class="linha"><button>Tentar de novo</button></div>`).onclick = e => { if (e.target.closest('button')) prepararShow(musica); };
    return;
  }
  const placar = `<p>${pct}% de acerto, maior combo ${r.melhor}</p>`;
  ocupado = true;
  F[musica === 'abertura' ? 'carta' : 'final'] = 1; salvar(); desenhar(); ver(drogonX);
  $('#show').hidden = true; $('#topo').hidden = false;
  if (musica === 'abertura') {
    await falar(['B', 'Trezentos anos... e quem toca a minha música é um gato gordo.'], ['D', 'Obrigado!!!'], ['T', 'Stay Metal!', '15'], ['B', 'Toma, moça. É minha. É de coração. Eu tenho três.']);
    await ganhar('belzebeto', placar);
    await falar(['T', 'Pronto. Tocamos. Pode levantar.', '06'], ['B', 'Isso foi só a abertura. O resto ficou em Brasamarga, a cidade que apagou.'], ['T', 'E onde fica isso?', '07'], ['B', 'No buraco verde do lado do meu sofá.'], ['D', 'MEU sofá. Mas pode ficar. Eu te amo.']);
    desenhar(); ver(540);
  } else {
    await falar(['B', 'Vocês tocaram até o fim. E eu ouvi sentado.'], ['M', 'BRAVO! Desculpa pela risada! E pelos trezentos anos!'], ['S', 'O show foi adequado.'], ['V', 'Posso derrubar o amplificador agora?'], ['T', 'Stay Metal, Brasamarga!', '15']);
    await ganhar('brasamarga', placar);
    await falar(['T', 'Então é isso. Você tem cadeira, palco e cidade. O sofá tá livre.'], ['B', 'Claro. Com certeza. Vão indo na frente.']);
    await ir('sala', 700); await espera(500);
    await falar(['T', 'BELZEBETO.', '06'], ['B', 'A cadeira é linda. Mas o sofá tem cheiro de gato.'], ['D', 'Ele voltou! A gente tem um demônio! Posso dar nome?'], ['T', 'Ele já tem nome, Drogon.', '07'], ['D', 'Miau.']);
    medir('game_finish', { chapter: 1 });
    final();
  }
  ocupado = false;
}
$('#btpasta').onclick = async () => {
  if (ocupado) return;
  const ids = Object.keys(ARTE.CARTAS), p = painel(`<h2>Minha pasta</h2><p>${est.cartas.length} de ${ids.length} cartas. Toque numa carta pra ler.</p><div class="bolsos">${ids.map(id => est.cartas.includes(id) ? `<button class="cheio" data-id="${id}">${ARTE.CARTAS[id][2]()}<span>${ARTE.CARTAS[id][0]}</span></button>` : '<div>?</div>').join('')}</div><div class="linha"><button data-fecha>Fechar</button></div>`);
  p.onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    p.onclick = null; fechar();
    if (b.dataset.id) { await botao(`${desenhoCarta(b.dataset.id)}<div class="linha"><button>Voltar pra pasta</button></div>`); $('#btpasta').click(); }
  };
};
function zerar() { est.flags = {}; est.cartas = []; est.cena = 'sala'; salvar(); location.reload(); }
function final() {
  $('#topo').hidden = true; $('#fim').hidden = false;
  $('#fim').innerHTML = `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ARTE.cenas.praca({ flags: { luz: 1, lampada: 1 } })}<g transform="translate(1060 690)">${ARTE.gato('drogon')}</g></svg>
    <div><h2>Fim do capítulo 1</h2><p>Brasamarga acendeu. O sofá continua ocupado. ${est.cartas.length} de 6 cartas na pasta.</p>
    <p>Mais Magic, metal e gatos: <a href="https://www.youtube.com/@iamtroy_27" target="_blank" rel="noopener">canal da Troy</a> e <a href="https://iamtroy.com.br" target="_blank" rel="noopener">iamtroy.com.br</a></p>
    <div class="linha"><button id="passear">Continuar passeando</button><button id="denovo" class="sec">Jogar de novo</button></div></div>`;
  $('#passear').onclick = () => { $('#fim').hidden = true; $('#topo').hidden = false; desenhar(); ver(drogonX); };
  $('#denovo').onclick = zerar;
}

/* Início */
$('.raios').innerHTML = [...Array(14)].map((_, i) => { const p = a => `${50 + 120 * Math.cos(a)},${70 + 120 * Math.sin(a)}`, a = i / 14 * Math.PI * 2; return `<polygon points="50,70 ${p(a)} ${p(a + Math.PI / 14)}" fill="#f0b93a"/>`; }).join('');
$('#capa').insertAdjacentHTML('beforeend', `<svg viewBox="-130 -215 270 220">${ARTE.gato('drogon')}</svg>`);
const comecou = pistas('sala') > 0;
if (comecou) { $('#jogar').textContent = 'Continuar'; $('#zerar').hidden = false; }
$('#zerar').onclick = zerar;
$('#jogar').onclick = async () => {
  som(); $('#titulo').hidden = true; medir(comecou ? 'game_continue' : 'game_start');
  $('#topo').hidden = false; desenhar(); ver(drogonX);
  if (comecou) return;
  ocupado = true;
  await falar(['T', 'Acabou a luz, acabou a internet e acabou o café.', '06'], ['D', 'Mas não acabou EU!'], ['T', 'Verdade. Bora achar alguma coisa pra ouvir.'], ['D', 'Miau! Clica nas coisas que brilham! Eu vou atrás!']);
  ocupado = false;
};
}
