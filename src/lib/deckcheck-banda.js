// ====== OS COMENTÁRIOS DO DECK CHECK ======
// Todo texto de "banda" que aparece no resultado fica aqui, na linguagem do e-book Setlist.
// Só texto: as contas vêm de deckcheck.js e as metas de deckcheck-config.js.

// Instrumento de cada função (faixa 3 do Setlist). Recursão e tutor não têm instrumento no livro.
export const INSTRUMENTS = {
  ramp: 'Bateria', draw: 'Baixo', removal: 'Guitarra base', sweeper: 'Breakdown',
  protection: 'Roadie', plan: 'Solo e teclado', finisher: 'Vocal', recursion: '', tutor: '',
};
export const ORDER = ['ramp', 'draw', 'removal', 'sweeper', 'protection', 'finisher', 'recursion', 'tutor'];

const n = (v, one, many) => `${v} ${v === 1 ? one : many}`;
const dec = (v) => v.toFixed(2).replace('.', ',');
const front = (c) => c.split(' // ')[0];

// Cada comentário devolve { tone: 'ok' | 'low' | 'high', title, text }. `title` entra no resumo do topo.
const SAY = {
  ramp(r, x) {
    const { cmdMv, rampOnTime: on } = r.band, limit = cmdMv - 2;
    // A conta do menos 2 (episódio 2 da série Setlist)
    const tempo = !x.count || !cmdMv ? '' : cmdMv <= 2
      ? ' Seu comandante já desce cedo sozinho. Aqui a bateria acelera o resto do show.'
      : ` Faz a conta do menos 2: seu comandante custa ${cmdMv}, e só ramp de custo ${limit}${limit > 1 ? ' ou menos' : ''} adianta a entrada dele. ${on ? `Você tem ${on}.` : 'Você não tem nenhum.'}${limit > 1 && on < x.count / 2 ? ' Começa trocando os lentos.' : ''}`;
    if (!x.count) return { tone: 'low', title: 'Banda sem bateria', text: 'Não achei nenhum ramp. Sem ninguém marcando o tempo, a mesa já tá no refrão e você ainda tá afinando.' };
    if (x.status === 'low') return { tone: 'low', title: 'A bateria tá fraca', text: `${n(x.count, 'ramp só', 'ramps')}, e eu partiria de 8. O deck entra atrasado na música.${tempo}` };
    if (x.status === 'high') return { tone: 'high', title: 'Tem bateria demais', text: `${x.count} ramps. Muita batida e pouca música: no fim do jogo você compra mana quando queria comprar solo. Só faz sentido se o deck gasta tudo isso.${tempo}` };
    return { tone: 'ok', title: 'A bateria segura o tempo', text: `${x.count} ramps. Dá pra entrar no ritmo.${tempo}` };
  },
  draw(r, x) {
    const { drawEngines: eng, drawCmd } = r.band, once = x.count - eng;
    const house = !x.count ? '' : drawCmd ? ' E o seu comandante já é banda da casa: compra sem parar enquanto tá em jogo.'
      : !eng ? ' Falta uma banda da casa, aquela carta que fica na mesa e compra toda hora. Começa por ela.'
      : ` ${eng === 1 ? '1 é banda da casa, que fica na mesa comprando' : `${eng} são banda da casa, que ficam na mesa comprando`}${once > 0 ? `, e ${once === 1 ? '1 é show único, que compra' : `${once} são show único, que compram`} uma vez e vai embora` : ''}.`.replace('compram uma vez e vai', 'compram uma vez e vão');
    if (!x.count) return { tone: 'low', title: 'Banda sem baixo', text: 'Não achei compra de cartas. A mão esvazia no meio do show e daí pra frente é uma carta por turno e torcer.' };
    if (x.status === 'low') return { tone: 'low', title: 'Falta baixo', text: `${n(x.count, 'compra só', 'compras')}, e eu partiria de ${x.min} ou 8. O começo soa bem, mas a mão acaba antes do jogo.${house}` };
    if (x.status === 'high') return { tone: 'high', title: 'Tem baixo demais', text: `${x.count} compras. Mão cheia não ganha jogo com a mesa vazia. Confere se sobra mana pra jogar tudo isso.${house}` };
    return { tone: 'ok', title: 'O baixo enche o som', text: `${x.count} compras. Sua mão tem fôlego pra chegar no bis.${house}` };
  },
  removal(r, x) {
    if (!x.count) return { tone: 'low', title: 'Sem guitarra base', text: 'Nenhuma resposta pontual. Alguém desce a carta que acaba com o jogo, e você só assiste.' };
    if (x.status === 'low') return { tone: 'low', title: 'Guitarra base baixa', text: `${n(x.count, 'resposta só', 'respostas')}. Numa mesa de quatro aparece mais ameaça do que isso. Prefere as baratas, que dá pra usar sem parar o seu som.` };
    if (x.status === 'high') return { tone: 'high', title: 'Muita guitarra base', text: `${x.count} respostas. Num deck de controle é isso mesmo. Se não for o caso, você tá tocando a música dos outros em vez da sua.` };
    return { tone: 'ok', title: 'Guitarra base no volume certo', text: `${x.count} respostas. Dá pra tirar o problema da mesa e voltar pro seu riff.` };
  },
  sweeper(r, x) {
    if (!x.count) return { tone: 'low', title: 'Falta um breakdown', text: 'Nenhum limpa-mesa. Se alguém dispara na frente, você não tem como parar tudo e recomeçar a música. Uns 2 ou 3 já resolvem.' };
    if (x.status === 'low') return { tone: 'low', title: 'Um breakdown só', text: 'Um limpa-mesa é melhor que nenhum, mas em 99 cartas ele quase nunca aparece na hora. Mais um ou dois ajudam.' };
    if (x.status === 'high') return { tone: 'high', title: 'Breakdown demais', text: `${x.count} limpa-mesas. Cuidado pra não derrubar o seu próprio palco: se o plano é ter criatura na mesa, corta alguns.` };
    return { tone: 'ok', title: 'Breakdown na manga', text: `${x.count} limpa-mesas. Se o jogo sair do controle, dá pra zerar e recomeçar.` };
  },
  protection(r, x) {
    const cmd = r.commanders.length > 1 ? 'seus comandantes' : front(r.commanders[0] ?? 'seu comandante');
    if (!x.count) return { tone: 'low', title: 'Show sem roadie', text: `Ninguém cuida do equipamento. Se o plano depende de ${cmd} em jogo, a primeira remoção da mesa já para o show.` };
    if (x.status === 'low') return { tone: 'low', title: 'Um roadie só', text: `Uma proteção pro deck inteiro. Se você precisa de ${cmd} em jogo, chama mais um.` };
    if (x.status === 'high') return { tone: 'high', title: 'Mais roadie que músico', text: `${x.count} proteções. Equipamento seguro, mas quem toca? Algumas dessas vagas rendem mais no motor do deck.` };
    return { tone: 'ok', title: 'Roadie a postos', text: `${x.count} proteções pra segurar ${cmd} e as peças principais.` };
  },
  finisher(r, x) {
    const w = r.band.wins, loop = w ? ` ${x.count ? 'E tem' : 'Tem'} ${n(w, 'combo que fecha', 'combos que fecham')} o jogo: é o pedal de loop, grava o riff uma vez e ele toca sozinho.` : '';
    if (x.status === 'high') return { tone: 'high', title: 'Todo mundo quer ser vocal', text: `${x.count} finalizadores. Muita gente brigando pelo microfone e pouca fazendo a música andar.${loop}` };
    if (x.count + w >= 2) return { tone: 'ok', title: 'O show tem final', text: `${x.count ? `${n(x.count, 'finalizador', 'finalizadores')}.` : 'Nenhum finalizador clássico.'}${loop} Se a mesa responde a um, ainda tem outro.` };
    if (x.count + w === 1) return { tone: 'low', title: 'Um vocal só', text: `${x.count ? `O grito final depende de ${front(x.cards[0])}.` : loop.trim()} Se a mesa responder, como você ganha? Ter dois jeitos é mais seguro. Se o deck fecha no combate, esse já é o segundo.` };
    return { tone: 'low', title: 'Quem canta o final?', text: 'Não achei um finalizador claro. Se o deck ganha atacando, beleza, o vocal é a mesa inteira. Se você não sabe dizer como ele ganha, começa por aqui.' };
  },
  recursion(r, x) {
    return x.count ? { tone: x.status === 'high' ? 'high' : 'ok', title: '', text: `${n(x.count, 'carta traz', 'cartas trazem')} de volta o que foi pro cemitério. É o bis: a peça boa toca de novo.` }
      : { tone: 'low', title: 'Show sem bis', text: 'Nada volta do cemitério. Uma carta dessas já salva a peça que você mais precisa.' };
  },
  tutor(r, x) {
    return !x.count ? { tone: 'ok', title: '', text: 'Nenhum tutor. Cada show sai diferente, e em mesa casual isso é ótimo.' }
      : x.status === 'high' ? { tone: 'high', title: '', text: `${x.count} tutores. O deck toca sempre a mesma setlist, e isso pesa na conversa de bracket.` }
      : { tone: 'ok', title: '', text: `${n(x.count, 'tutor', 'tutores')}. Você pede a música e ela vem, sem deixar todo show igual.` };
  },
};

function planNote(r) {
  const { plan, spells } = r.band, pct = Math.round(r.synergy * 100), names = r.themes.map((t) => (t.name.startsWith('Tribal: ') ? `tribal de ${t.name.slice(8)}` : t.name.toLowerCase())).join(' e ').replace(/ e (?=.* e )/g, ', ');
  if (!r.themes.length) return { tone: 'low', title: 'Qual é o som dessa banda?', text: 'Não achei um tema dominante. Pode ser controle, cartas boas soltas ou um plano que os meus dados não enxergam. Faz o teste: escreve numa frase o que o seu comandante quer. Carta que não ajuda a frase precisa de um motivo muito bom pra ficar.' };
  const asks = r.themes.some((t) => t.inCmd);
  const lead = `O som é ${names}${asks ? ', e é isso que o comandante pede' : ''}. ${plan} de ${spells} cartas tocam esse plano (${pct}%).`;
  if (!asks) return { tone: plan < 16 ? 'low' : 'ok', title: plan < 16 ? 'O som ainda tá indefinido' : 'A banda toca junto', text: `${lead} Só não vi o comandante pedindo isso no texto dele. Confere se o frontman e a banda tão tocando a mesma música.` };
  if (plan < 16) return { tone: 'low', title: 'Falta solo e teclado', text: `${lead} Pela regra do 8 seriam umas 16: as que fazem o plano andar e as que te recompensam por isso.` };
  return { tone: 'ok', title: 'A banda toca junto', text: `${lead} Motor e recompensa não faltam.` };
}

function eqNote(r) {
  const big = r.curve[6] + r.curve[7], peak = r.curve.indexOf(Math.max(...r.curve)), low = r.curve[0] + r.curve[1] + r.curve[2], avg = dec(r.avgMv);
  if (peak >= 5 || r.avgMv > 3.5 || big > 12) return { tone: 'low', title: 'Equalizador no talo', text: `Som embolado. Custo médio de ${avg}${big ? ` e ${n(big, 'carta', 'cartas')} de 6 ou mais` : ''}: o deck passa os primeiros turnos calado. Troca as caras por versões mais baratas da mesma função.` };
  if (r.avgMv <= 2.5) return { tone: 'ok', title: 'Equalizador limpo', text: `Som limpo e rápido. Custo médio de ${avg}, com ${low} cartas de custo 2 ou menos: você toca desde a primeira música.` };
  return { tone: 'ok', title: 'Equalizador limpo', text: `Som limpo. Custo médio de ${avg}${big ? ` e ${n(big, 'carta', 'cartas')} de 6 ou mais, que é o grito final, não a música inteira` : ' e nenhuma carta de 6 ou mais'}.` };
}

function stageNote(r) {
  const range = `${r.landMin} a ${r.landMax}`, backs = r.landBacks ? ` e mais ${r.landBacks} com terreno no verso (conto como meio)` : '', head = `${n(r.lands, 'terreno', 'terrenos')}${backs}.`;
  const weak = r.colors.filter((c) => c.low).length;
  const color = weak ? ' E olha as cores ali embaixo: tem cor pedindo mais do que os terrenos dão.' : '';
  if (r.landStatus === 'low') return { tone: 'low', title: 'O palco tá pequeno', text: `${head} Com essa curva eu usaria de ${range}. Tudo acontece em cima do palco: não corta terreno pra caber mais uma carta legal.${color}` };
  if (r.landStatus === 'high') return { tone: 'high', title: 'Palco maior que a banda', text: `${head} De ${range} já resolve com essa curva. Essas vagas rendem mais com gente tocando.${color}` };
  if (r.landStatus === 'above') return { tone: 'ok', title: 'Palco firme', text: `${head} Passou um pouco da faixa que eu usaria com essa curva (${range}), mas não chega a ser problema.${color}` };
  return { tone: 'ok', title: 'Palco firme', text: `${head} Combina com a curva (faixa de ${range}).${color}` };
}

/** Todos os comentários de um resultado do analyze(). */
export function soundcheck(r) {
  const notes = Object.fromEntries(r.roles.map((x) => [x.id, SAY[x.id](r, x)]));
  notes.plan = planNote(r); notes.curve = eqNote(r); notes.lands = stageNote(r);
  // Ordem de conserto: o que mais derruba deck vem primeiro
  const order = ['lands', 'ramp', 'draw', 'plan', 'removal', 'curve', 'finisher', 'protection', 'sweeper'];
  const pick = (tones) => order.filter((id) => tones.includes(notes[id].tone)).map((id) => ({ id, ...notes[id] }));
  const fix = pick(['low']), extra = pick(['high']), good = pick(['ok']);
  const verdict = !fix.length ? 'Banda afinada. Agora é ensaiar e subir no palco.'
    : fix.length <= 2 ? 'A banda tá quase pronta. Falta pouco ajuste.'
    : fix.length <= 4 ? 'Tem banda aqui, mas precisa de mais ensaio.'
    : 'Ainda é ensaio de garagem. Arruma uma coisa de cada vez.';
  return { notes, fix, extra, good, verdict };
}
