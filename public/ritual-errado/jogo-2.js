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
const NOMES = { T: 'Troy', D: 'Drogon', V: 'Valente', S: 'Skye', B: 'Belzebeto', M: 'Seu Milho', I: 'Insônia', E: 'Tíbio', O: 'Olga', C: 'Encapuzado' };
const GATO = { D: 'drogon', V: 'valente', S: 'skye', B: 'demonio', M: 'milho', I: 'insonia', E: 'tibio', O: 'olga', C: 'encapuzado' };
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
const LISTAS = { sala: ['disco', 'poster', 'agulha'], folhas: ['cartaz', 'lampada', 'bau', 'assento'], duelo: ['inscricao', 'baralho', 'contador'], revanche: ['contrato', 'cabo', 'dedoOk'], final: ['adeus', 'carneiros'] };
const CAP2 = ['taverna', 'camarim', 'porao'], DUELOS = ['duelo', 'revanche', 'despedida'];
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
],

/* Capítulo 2 */
taverna: [
  { id: 'olga', r: [100, 250, 215, 160], nome: 'Olga', x: 210, act: async () => {
    if (F.inscricao) return falar(['O', 'Inscrição tá feita. Se morrer, o copo é meu.']);
    await falar(['T', 'Oi. A gente quer duelar por um demônio.'], ['O', 'Nome da dupla?'], ['D', 'TROY E DROGON E AMOR E SACHÊ!'], ['O', 'Só cabe "Ritual Errado".'], ['T', 'Serve. Quanto é?'], ['O', 'Uma verdade. Aqui a inscrição se paga com verdade.'], ['T', 'Eu já deixei de sair de casa porque tinha gato no meu colo.', '07'], ['O', '...Isso vale duas inscrições.']);
    F.inscricao = 1; desenhar();
  } },
  { id: 'valente', r: [392, 92, 196, 165], nome: 'Valente', x: 470, act: async () => {
    if (F.baralho) return falar(['V', 'Embaralhado. De nada.']);
    await falar(['T', 'Valente, essa caixa aí do seu lado é um baralho?', '08'], ['V', 'É. Tá organizado por cor, custo e ordem alfabética.'], ['T', 'Nossa. Quem organizou?'], ['V', 'Ninguém mais.']);
    batida(); F.baralho = 1; desenhar();
    await falar(['T', 'VALENTE!', '11'], ['D', 'Chuva de carta! Eu peguei uma com a boca!'], ['T', 'Bom, agora a gente tem baralho. Um deles babado.', '06']);
  } },
  { id: 'mesa3', r: [385, 365, 200, 225], nome: 'Mesa 3', x: 650, pronto: () => F.soube && !F.dedo, act: async () => {
    if (F.dedo) return falar(['O', 'Agora quem tá pensando é a gosma. Volta em 2180.']);
    if (F.soube) {
      await falar(['T', 'Com licença. Esse marcador de página aí é um dedo?', '08'], ['O', 'Tá apostado, querida. Só sai da mesa quando o encapuzado jogar.'], ['T', 'E quando ele joga?', '07'], ['O', 'Então.'], ['D', 'Deixa comigo. Eu vou ajudar ele a pensar. Sentando em cima.']);
      const d = $('#drogon .gato'); d.classList.add('ronca'); ronron(2); await espera(2000); d.classList.remove('ronca');
      await falar(['C', '...'], ['C', 'Passo.'], ['T', 'CENTO E CINQUENTA ANOS PRA PASSAR A VEZ?', '11'], ['C', 'Era uma decisão difícil. Ele é muito macio.']);
      F.dedo = 1; desenhar();
      return ganhar('encapuzado');
    }
    await falar(['T', 'Quem tá ganhando?'], ['O', 'Ninguém sabe. O encapuzado tá pensando na jogada desde 1874.'], ['D', 'Eu também demoro pra escolher onde deitar.']);
  } },
  { id: 'skye', r: [1005, 110, 185, 160], nome: 'Skye', x: 1040, act: async () => {
    if (F.contador) return falar(['S', 'Trinta de vida pra dupla. Não trinta pra cada. Eu tô olhando.']);
    await falar(['S', 'Sou a juíza. Ninguém duela sem contador.'], ['T', 'Skye, quem te contratou?', '07'], ['S', 'Eu.'], ['T', 'Pera, isso é um mini amp com números?', '11'], ['S', 'Marca a vida da mesa. São duas cabeças e uma vida só: trinta pra vocês dois juntos.'], ['D', 'A gente divide a vida? Isso é CASAMENTO?'], ['S', 'É regra. Leva o contador. E não deixa ele lamber.']);
    F.contador = 1; desenhar();
  } },
  { id: 'alcapao', r: [370, 545, 160, 128], nome: 'Alçapão', x: 650, se: () => F.venceu, pronto: () => !F.fim2 && !(F.soube && !F.dedo), act: () => ir('camarim', 190) },
  { id: 'demonio', r: [1010, 300, 180, 300], nome: 'Belzebeto', x: 990, se: () => !F.venceu, act: async () => {
    await falar(['T', 'Belzebeto! Te sequestraram?', '11'], ['B', 'Mais ou menos. Me ofereceram um pufe.'], ['T', 'Quem são aqueles dois?', '08'], ['B', 'Minha ex-banda, a Hora Extra. Trezentos anos sem folga, sem férias, sem cadeira.'], ['D', 'Que horror! E o pufe?'], ['B', 'O pufe é bom. Mas ele não ronrona.']);
  } },
  { id: 'mesa', r: [612, 255, 385, 345], nome: 'Mesa do duelo', x: 800, pronto: () => pistas('duelo') === 3 && !F.venceu, act: async () => {
    if (F.venceu) return falar(F.fim2 ? ['T', 'Mesa livre. Ninguém devendo demônio pra ninguém.'] : ['T', 'Eles já desceram pro porão. A revanche é lá embaixo.', '08']);
    if (!F.desafio) {
      F.desafio = 1;
      await falar(['I', 'Então são vocês que deixaram o nosso vocalista sentar.'], ['E', 'Oi! Eu sou o Tíbio! Eu perdi um dedo hoje, alguém viu?'], ['T', 'O Belzebeto mora no meu sofá. Infelizmente.', '06'], ['I', 'Ele volta com a gente. São mais trezentos anos de turnê. Em pé.'], ['D', 'Ninguém leva o meu demônio!'], ['I', 'Então duelem. Dupla contra dupla. Quem vencer fica com ele.']);
    }
    const n = pistas('duelo');
    if (n < 3) return falar(['I', `Falta ${[!F.inscricao && 'a inscrição', !F.baralho && 'um baralho', !F.contador && 'o contador de vida'].filter(Boolean).join(' e ')}. Eu espero. Eu sempre espero.`], ['E', 'Eu também espero! Eu tô só osso, mas espero!']);
    await falar(['S', 'Inscrição, baralho e contador. Trinta de vida pra cada dupla. Nota certa bate neles. Nota errada dói em vocês.'], ['E', 'Baquetas prontas! Uma é a minha tíbia!'], ['I', 'Um, dois, três, quatro...'], ['T', 'Drogon. Igual a gente ensaiou.'], ['D', 'A gente ENSAIOU?']);
    prepararShow('duelo');
  } },
],

camarim: [
  { id: 'subir', r: [16, 245, 130, 345], nome: 'Subir pra taverna', x: 180, pronto: () => F.soube && !F.dedo, act: () => ir('taverna', 650) },
  { id: 'tibio', r: [215, 300, 180, 290], nome: 'Tíbio', x: 440, se: () => !F.dedoOk, pronto: () => F.dedo, act: async () => {
    if (F.dedo) {
      await falar(['T', 'Achei seu dedo. Tava marcando página de um livro de regras.'], ['E', 'MEU MINDINHO! Eu não toco bumbo sem ele!'], ['T', 'Você toca bumbo com o pé.', '07'], ['E', 'Por isso que soa estranho!']);
      F.dedoOk = 1; batida(); desenhar();
      return ganhar('tibio');
    }
    if (F.soube) return falar(['E', 'Mindinho, magrinho, branquinho. Responde por Júnior.']);
    F.soube = 1;
    await falar(['E', 'Oi, oi! Eu não posso tocar hoje. Perdi um dedo.'], ['T', 'Você tá perdendo pedaço e sorrindo?', '07'], ['E', 'Eu não consigo não sorrir! Eu não tenho lábio!'], ['T', 'Onde você viu ele por último?', '08'], ['E', 'Lá em cima, na taverna. Eu apostei ele na Mesa 3.'], ['D', 'Eu também aposto coisa que eu preciso! Eu apostei a pia!']);
  } },
  { id: 'contrato', r: [456, 80, 178, 500], nome: 'Contrato', x: 660, se: () => !F.fim2, act: async () => {
    if (F.contrato) return falar(['T', '"Até que o vocalista se despeça." Guarda essa frase, Drogon.', '08'], ['D', 'Guardei! Qual era?']);
    await falar(['T', 'Um contrato do tamanho de uma parede.', '11'], ['T', '"A banda Hora Extra tocará sem folga, sem férias e sem cadeira..."', '08'], ['D', 'Sem CADEIRA?'], ['T', '"...até que o vocalista se despeça." E tem mais letrinha aqui: "partidas no porão seguem as regras da casa".', '08'], ['D', 'Que casa?'], ['T', 'Nada bom começa com "regras da casa".', '06']);
    F.contrato = 1; desenhar();
    await ganhar('contrato');
  } },
  { id: 'caixao', r: [708, 296, 166, 298], nome: 'Caixão', x: 680, pronto: () => F.venceu2 && !F.carneiros, act: async () => {
    if (!F.venceu2) return falar(['T', 'O caixão da Insônia. Arrumadinho. Travesseiro sem uma marca.', '08'], ['D', 'Que desperdício de caixa.']);
    if (F.carneiros) return falar(['T', 'Quarenta e um milhões de carneirinhos. Coitada.', '07']);
    await falar(['T', 'Tem uns risquinhos aqui dentro. Ela tava contando alguma coisa.', '08'], ['T', '"Carneirinho 41.302.556: Cleiton. Carneirinho 41.302.557: Cleiton Júnior."', '08'], ['D', 'Ela deu NOME pra eles.'], ['T', 'Drogon, ela não quer trezentos anos de turnê. Ela quer dormir.', '07']);
    F.carneiros = 1; desenhar();
    await ganhar('insonia');
  } },
  { id: 'valente', r: [892, 190, 145, 400], nome: 'Valente', x: 860, act: async () => {
    if (F.cabo) return falar(['V', 'Esse amplificador é meu. Todos são.']);
    await falar(['T', 'Valente, larga esse cabo. É o som do palco inteiro.', '06'], ['V', 'É uma cobra. Eu venci.'], ['T', 'É um cabo P10.'], ['V', 'Uma cobra com nome.'], ['D', 'Eu também quero vencer uma cobra!']);
    batida(); F.cabo = 1; desenhar();
    await falar(['T', 'Peguei. Tem marca de dente, mas funciona.', '11'], ['V', 'Agora ela pica mais grosso. De nada.']);
  } },
  { id: 'palco', r: [1060, 195, 128, 395], nome: 'Palco', x: 1040, pronto: () => pistas(F.venceu2 ? 'final' : 'revanche') === (F.venceu2 ? 2 : 3) || !F.viu, act: () => ir('porao', 190) },
],

porao: [
  { id: 'camarim', r: [12, 210, 118, 380], nome: 'Voltar pro camarim', x: 150, pronto: () => F.venceu2 ? !F.carneiros : F.viu && pistas('revanche') < 3, act: () => ir('camarim', 1000) },
  { id: 'skye', r: [165, 262, 140, 150], nome: 'Skye', x: 230, act: () => falar(...(F.venceu2 ? [['S', 'Um a um. Placar que cai no chão, ponto da casa. Eu não gosto. Mas eu carimbo.']] : [['S', 'Som, músicos e regulamento lido. Sem os três, eu não autorizo barulho.'], ['T', 'Você é uma gata.', '07'], ['S', 'Eu sou uma INSTITUIÇÃO.']])) },
  { id: 'belzebeto', r: [325, 360, 190, 250], nome: 'Belzebeto', x: 330, pronto: () => F.venceu2 && !F.adeus, act: async () => {
    if (!F.venceu2) return falar(['B', 'Trouxeram meu pufe junto. Muito profissional.'], ['T', 'Você quer voltar pra banda?', '07'], ['B', 'Eu quero voltar pro sofá. Mas aí ela me olha com aquelas olheiras e eu fico mal.']);
    if (F.adeus) return falar(['B', 'Tô aquecendo a voz. Mi, mi, mi. É a única nota que eu preciso.']);
    await falar(['T', 'Belzebeto, na noite em que riram da cadeira, você se despediu da banda?', '08'], ['B', 'Eu saí correndo. No meio da música. Chorando, mas com estilo.'], ['T', 'O contrato diz que eles só param quando você se despedir.', '07'], ['B', '...Trezentos anos?'], ['B', 'Eu achei que eles gostavam.'], ['D', 'Então canta tchau com a gente! Tchau é a palavra mais triste, mas dá pra gritar!'], ['B', 'Tá. Uma última. Em pé.']);
    F.adeus = 1; desenhar();
  } },
  { id: 'banda', r: [525, 185, 540, 330], nome: 'Hora Extra', x: 560, pronto: () => !F.fim2 && pistas(F.venceu2 ? 'final' : 'revanche') === (F.venceu2 ? 2 : 3), act: async () => {
    if (F.fim2) return falar(['T', 'Palco vazio. Eles tão no meu sofá. Todos.', '06']);
    F.viu = 1;
    if (F.venceu2) {
      if (pistas('final') < 2) return falar(['I', 'Um a um. A próxima decide. Quando quiserem. Eu tô... acordada.'], ['T', !F.carneiros && !F.adeus ? 'Ela tá exausta. Tem alguma coisa errada nessa história.' : F.adeus ? 'Falta entender o que ela quer de verdade. Vou olhar o camarim.' : 'Falta falar com o Belzebeto. Ele sabe mais do que contou.', '08']);
      await falar(['T', 'Insônia. Se a gente ganhar, ele fica no sofá. E vocês dois vão descansar.'], ['I', 'Descansar? Eu nem lembro como faz.'], ['T', 'Começa com uma despedida.', '15'], ['B', 'Boa noite, porão! Essa é a última. De verdade!'], ['D', 'DROGON NA BATERIA! DE NOVO! PRA SEMPRE! QUER DIZER, ATÉ ACABAR!']);
      return prepararShow('despedida');
    }
    const n = pistas('revanche');
    if (n < 3) return falar(['I', 'Bem-vindos ao nosso porão. Aqui as regras são da casa.'], ['T', `Ainda falta ${[!F.contrato && 'ler o regulamento no camarim', !F.cabo && 'ligar o som', !F.dedoOk && 'achar o baterista de vocês'].filter(Boolean).join(' e ')}.`, '08'], ['I', 'Eu espero. É o meu talento.']);
    await falar(['E', 'Dedo no lugar! Ou no pé! Não importa!'], ['I', 'No nosso palco a gente toca mais rápido.'], ['T', 'No meu sofá também.', '15'], ['D', 'NO MEU SOFÁ!']);
    prepararShow('revanche');
  } },
] };
const locais = () => MAPA[est.cena].filter(h => !h.se || h.se());
function ver(x) {
  const c = $('#cena'), w = c.scrollWidth;
  c.scrollTo({ left: x / 1200 * w - c.clientWidth / 2, behavior: 'smooth' });
}
// casa: a sala com a banda no sofá, só pro final do capítulo 2
function desenhar(casa) {
  $('#cena').innerHTML = `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice">${casa ? ARTE.cenas.sala({ flags: { disco: 1, ritual: 1, banda: 1 } }) : ARTE.cenas[est.cena](est)}
    ${(casa ? [] : locais()).map(h => { const [x, y, w, a] = h.r; return `<g class="hs" data-id="${h.id}" role="button" tabindex="0" aria-label="${h.nome}"><rect x="${x}" y="${y}" width="${w}" height="${a}" rx="16"/>${(h.visto || (est.cena === 'sala' && F.ritual)) && !h.pronto?.() ? '' : `<circle class="ponto" cx="${x + w / 2}" cy="${y + 8}" r="8"/>`}<text x="${x + w / 2}" y="${y - 12}">${h.nome}</text></g>`; }).join('')}
    <g id="drogon" style="transform:translate(${drogonX}px,672px)">${ARTE.gato('drogon')}</g></svg>`;
  const q = CAP2.includes(est.cena) ? (F.venceu2 ? 'final' : F.venceu ? 'revanche' : 'duelo') : est.cena === 'sala' && !F.carta ? 'sala' : 'folhas';
  $('#pistas').innerHTML = ({ sala: 'Pistas ', folhas: 'Partitura ', duelo: 'Duelo ', revanche: 'Revanche ', final: 'Final ' })[q] + LISTAS[q].map(p => `<i class="${F[p] ? 'ok' : ''}"></i>`).join('') + `<span style="position:absolute;clip-path:inset(50%)">${pistas(q)} de ${LISTAS[q].length}</span>`;
  $('#item').textContent = CAP2.includes(est.cena) ? (F.dedo && !F.dedoOk ? 'Dedo' : '') : F.pipoca && !F.bau ? 'Pipoca' : F.lampada && !F.luz ? 'Fusível' : '';
}
async function ir(cena, x) {
  $('#escuro').classList.add('on'); await espera(320);
  est.cena = cena; drogonX = x; if (CAP2.includes(cena)) F.lugar = cena; salvar(); desenhar(); ver(x);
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
  const duelo = DUELOS.includes(m);
  $('#show').classList.toggle('duelo', duelo); $('#vida').hidden = !duelo;
  $('#fundoshow').innerHTML = `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice">${duelo ? ARTE.cenas[m === 'duelo' ? 'taverna' : 'porao']({ flags: { baralho: 1, contador: 1, show: 1 } }) : ARTE.cenas.picadeiro({ flags: { bau: 1, final: 0 } })}</svg>`;
  $('#rivaisshow').innerHTML = duelo ? ARTE.rivais() : '';
  if (duelo) mostrarVida({ nos: 30, eles: 30 });
  $('#drogonshow').innerHTML = ARTE.baterista();
  $('#placar').textContent = 'Troy + Drogon';
  const p = painel(`<h2>${{ abertura: 'Toca a abertura!', completa: 'O show inteiro!', duelo: 'Duelo de duplas!', revanche: 'A revanche!', despedida: 'A última música!' }[m]}</h2><p>Aperte quando a nota chegar na linha. No celular, toque nas quatro faixas.</p>${duelo ? '<p><b>Cada dupla tem 30 de vida.</b> Nota certa tira vida deles, nota perdida tira de vocês.</p>' : ''}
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
function mostrarVida(v) {
  for (const [lado, cor] of [['nos', '#d0312d'], ['eles', '#a45cc9']]) $(`#${lado}`).innerHTML = `<svg viewBox="-86 -132 172 138" role="img" aria-label="Vida ${lado === 'nos' ? 'de vocês' : 'deles'}: ${v[lado]}">${ARTE.amp(v[lado], cor)}</svg>`;
}
function atualizarVida() {
  const v = RITMO.vidas(sh.notas.length, sh.ok, sh.notas.filter(n => n.st === 2).length);
  for (const [lado, quem] of [['nos', '#troyshow'], ['eles', '#rivaisshow']]) if (v[lado] < sh.vida[lado]) for (const e of [$(`#${lado}`), $(quem)]) { e.classList.remove('dano'); e.offsetWidth; e.classList.add('dano'); }
  if (v.nos !== sh.vida.nos || v.eles !== sh.vida.eles) mostrarVida(v);
  sh.vida = v;
}
function tocar() {
  const c = som(), t0 = c.currentTime + 0.15, g = c.createGain(), volume = c.createGain();
  volume.gain.value = 0.5; g.connect(volume); volume.connect(c.destination);
  const fontes = [[grav.guitarra, g], [grav.fundo, volume]].map(([b, d]) => { const s = c.createBufferSource(); s.buffer = b; s.connect(d); s.start(t0); return s; });
  sh = { t0, g, fontes, vida: { nos: 30, eles: 30 }, notas: RITMO.notas(musica, nivel), combo: 0, melhor: 0, ok: 0, texto: '', tt: -9, luz: [-9, -9, -9, -9] };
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
  if (DUELOS.includes(musica)) atualizarVida();
  if (t > grav.fim || !sh.vida.nos) return acabou();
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
  const r = sh, pct = Math.round(r.ok / r.notas.length * 100), duelo = DUELOS.includes(musica), passou = duelo ? r.vida.nos > r.vida.eles : pct >= 55; sh = null;
  r.fontes.forEach(s => s.stop());
  medir('game_song', { song: musica, difficulty: nivel, accuracy: pct, passed: passou });
  if (duelo && !passou) {
    painel(`<h2>Vocês perderam!</h2><p>${r.vida.nos ? `A música acabou com vocês em ${r.vida.nos} e eles em ${r.vida.eles}.` : 'A vida de vocês zerou.'}</p><p><b>Insônia:</b> Podem tentar de novo. Eu tenho a eternidade e nenhum sono.</p><div class="linha"><button>Tentar de novo</button></div>`).onclick = e => { if (e.target.closest('button')) prepararShow(musica); };
    return;
  }
  if (!passou) {
    painel(`<h2>Buuuu!</h2><p>Vocês acertaram ${pct}%. Precisa de 55%.</p><p><b>Belzebeto:</b> Já ouvi porta tocar melhor. Sem ofensa à porta.</p><div class="linha"><button>Tentar de novo</button></div>`).onclick = e => { if (e.target.closest('button')) prepararShow(musica); };
    return;
  }
  const placar = `<p>${pct}% de acerto, maior combo ${r.melhor}</p>`;
  ocupado = true;
  if (duelo) mostrarVida({ ...r.vida, eles: 0 });
  F[{ abertura: 'carta', completa: 'final', duelo: 'venceu', revanche: 'venceu2', despedida: 'fim2' }[musica]] = 1; salvar(); desenhar(); ver(drogonX);
  $('#show').hidden = true; $('#topo').hidden = false;
  if (musica === 'duelo') {
    await falar(['E', 'A gente perdeu! Que divertido!'], ['I', 'Eles não erram o tempo. O gato nem olha pra bateria.'], ['D', 'Eu fecho o olho e penso em você, Troy.'], ['T', 'Stay Metal, Hora Extra!', '15'], ['S', `Resultado oficial: ${r.vida.nos} a zero. O contador fica com a dupla.`]);
    await ganhar('contador', placar);
    await falar(['B', 'Então eu posso voltar pro sofá?'], ['I', 'Calma. Isso foi só a primeira partida. É melhor de três.'], ['T', 'Ninguém falou em melhor de três.', '07'], ['I', 'Tá no verso da inscrição.'], ['O', 'Tá mesmo. Letra pequena. Desculpa, querida.'], ['D', 'MAIS DUAS! Eu vou precisar de petisco!']);
    F.lugar = 'taverna'; desenhar();
    await falar(['O', 'O porão é por aqui, queridos. Cuidado com o degrau. Só tem um.']);
    ver(450);
  } else if (musica === 'revanche') {
    await falar(['E', 'Perdemos de novo! Que dia incrível!'], ['T', 'Dois a zero! O demônio é nosso!', '15'], ['V', 'O que é isso aqui em cima da coluna?'], ['T', 'Valente, NÃO.', '06']);
    batida(); await espera(400);
    await falar(['V', 'Caiu.'], ['S', 'Contador no chão. Regra da casa número doze: placar que cai, ponto do anfitrião.'], ['T', 'SKYE! De que lado você tá?', '06'], ['S', 'Do lado do regulamento. Um a um. A próxima decide.'], ['I', 'Que bom. Mais uma. Sempre mais uma.'], ['T', 'Drogon... ela não parece feliz de ter ganhado.', '07']);
    ver(420);
  } else if (musica === 'despedida') {
    await falar(['B', 'Boa noite, Hora Extra. Foi uma honra. Acabou o expediente.'], ['E', 'O contrato pegou fogo! Lá no camarim! Tá lindo!'], ['I', 'Acabou? Então eu posso...?'], ['D', 'Pode. Encosta em mim. Eu tô feliz.']);
    const d = $('#drogon .gato'); d.classList.add('ronca'); ronron(2.6); await espera(2600); d.classList.remove('ronca');
    await falar(['I', 'Carneirinho quarenta e um milhões, trezentos e dois mil, quinhentos e cinquenta e... zzz.'], ['E', 'Ela dormiu! Eu posso dormir também? Eu tenho pálpebra?'], ['T', 'Vem todo mundo pra minha casa. Só hoje.', '01'], ['S', 'O placar oficial: duas cabeças, uma vida só. Venceram.']);
    $('#escuro').classList.add('on'); await espera(320); desenhar(1); ver(925); $('#topo').hidden = true; $('#escuro').classList.remove('on'); await espera(900);
    await falar(['T', 'Isso é um demônio, uma vampira e um esqueleto. No meu sofá.', '06'], ['B', 'Aperta um pouquinho que cabe.'], ['S', 'O sofá tem três lugares. Já fiz a escala.'], ['D', 'A gente tem uma BANDA! Troy, a gente tem uma banda!'], ['T', 'É só hoje, Drogon.', '07'], ['D', 'Miau.']);
    await ganhar('sofa', placar);
    est.cena = F.lugar = 'taverna'; drogonX = 650; salvar();
    medir('game_finish', { chapter: 2 });
    final2();
  } else if (musica === 'abertura') {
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
function final2() {
  $('#topo').hidden = true; $('#fim').hidden = false;
  $('#fim').innerHTML = `<svg viewBox="${innerWidth < innerHeight ? '700 170 500 700' : '0 0 1200 700'}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ARTE.cenas.sala({ flags: { disco: 1, ritual: 1, banda: 1 } })}<rect y="698" width="1200" height="180" fill="#c98953"/><g transform="translate(150 672)">${ARTE.gato('drogon')}</g></svg>
    <div><h2>Fim do capítulo 2</h2><p>A Hora Extra tá de folga. O sofá, não. ${est.cartas.length} de ${Object.keys(ARTE.CARTAS).length} cartas na pasta.</p>
    <p><b>Duas cabeças, uma vida só.</b> Jogue em dupla de verdade com o <a href="https://2hg.iamtroy.com.br/contador" target="_blank" rel="noopener">contador 2HG da Troy</a>, de graça, ou leve o <a href="https://www.iamtroy.com.br/loja#contador" target="_blank" rel="noopener">mini amp pra sua mesa</a>.</p>
    <div class="linha"><button id="passear">Continuar passeando</button><button id="denovo" class="sec">Jogar o capítulo de novo</button></div></div>`;
  $('#passear').onclick = () => { $('#fim').hidden = true; $('#topo').hidden = false; desenhar(); ver(drogonX); };
  $('#denovo').onclick = () => { $('#fim').hidden = true; capitulo2(); };
}
function final() {
  $('#topo').hidden = true; $('#fim').hidden = false;
  $('#fim').innerHTML = `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${ARTE.cenas.praca({ flags: { luz: 1, lampada: 1 } })}<g transform="translate(1060 690)">${ARTE.gato('drogon')}</g></svg>
    <div><h2>Fim do capítulo 1</h2><p>Brasamarga acendeu. O sofá continua ocupado. ${est.cartas.length} de ${Object.keys(ARTE.CARTAS).length} cartas na pasta.</p>
    <p>Mais Magic, metal e gatos: <a href="https://www.youtube.com/@iamtroy_27" target="_blank" rel="noopener">canal da Troy</a> e <a href="https://iamtroy.com.br" target="_blank" rel="noopener">iamtroy.com.br</a></p>
    <div class="linha"><button id="seguir">Capítulo 2</button><button id="passear" class="sec">Continuar passeando</button><button id="denovo" class="sec">Jogar de novo</button></div></div>`;
  $('#passear').onclick = () => { $('#fim').hidden = true; $('#topo').hidden = false; desenhar(); ver(drogonX); };
  $('#denovo').onclick = zerar;
  $('#seguir').onclick = () => { $('#fim').hidden = true; capitulo2(); };
}

/* Início */
$('.raios').innerHTML = [...Array(14)].map((_, i) => { const p = a => `${50 + 120 * Math.cos(a)},${70 + 120 * Math.sin(a)}`, a = i / 14 * Math.PI * 2; return `<polygon points="50,70 ${p(a)} ${p(a + Math.PI / 14)}" fill="#f0b93a"/>`; }).join('');
$('#capa').insertAdjacentHTML('beforeend', `<svg viewBox="-130 -215 270 220">${ARTE.gato('drogon')}</svg>`);
const comecou = pistas('sala') > 0;
if (comecou) { $('#jogar').textContent = 'Continuar capítulo 1'; $('#zerar').hidden = false; }
$('#zerar').onclick = zerar;
$('#jogar').onclick = async () => {
  if (CAP2.includes(est.cena)) { est.cena = 'sala'; drogonX = 470; }
  som(); $('#titulo').hidden = true; medir(comecou ? 'game_continue' : 'game_start');
  $('#topo').hidden = false; desenhar(); ver(drogonX);
  if (comecou) return;
  ocupado = true;
  await falar(['T', 'Acabou a luz, acabou a internet e acabou o café.', '06'], ['D', 'Mas não acabou EU!'], ['T', 'Verdade. Bora achar alguma coisa pra ouvir.'], ['D', 'Miau! Clica nas coisas que brilham! Eu vou atrás!']);
  ocupado = false;
};
const FLAGS2 = [...LISTAS.duelo, ...LISTAS.revanche, ...LISTAS.final, 'desafio', 'venceu', 'venceu2', 'fim2', 'soube', 'dedo', 'viu', 'lugar'];
if (F.lugar && !F.fim2) $('#cap2').textContent = 'Continuar capítulo 2';
async function capitulo2() {
  som(); $('#titulo').hidden = true; medir(F.lugar && !F.fim2 ? 'game_continue' : 'game_start', { chapter: 2 });
  if (F.fim2) for (const f of FLAGS2) delete F[f];
  const nova = !F.lugar;
  est.cena = F.lugar ??= 'taverna'; drogonX = 650; salvar(); $('#topo').hidden = false; desenhar(); ver(drogonX);
  if (!nova) return;
  ocupado = true;
  await falar(['T', 'O sofá tava vazio. Tinha só um bilhete: "Reunião da banda. Não me esperem."', '08'], ['D', 'Eu esperei! Por onze minutos! Foi horrível!'], ['T', 'E o portal veio dar numa taverna. Olha ali: ele tá com uma placa de prêmio.', '11'], ['D', 'A gente ganha ele! Clica nas coisas que brilham! Eu vou atrás!']);
  ocupado = false;
}
$('#cap2').onclick = capitulo2;
}
