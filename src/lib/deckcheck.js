// Motor do Deck Check: recebe a lista em texto e devolve a análise pronta.
// Não acessa rede nem página, então roda igual no navegador, no gerador da base e nos testes.
import { ROLES, THEMES, RESULTS, LIMITS, normalize } from './deckcheck-config.js';

const F = { CMD: 1, BANNED: 2, TURN: 4, TURN_SOFT: 8, MLD: 16, MLD_SOFT: 32, SPELL_RECURSION: 64, CHANGELING: 128, FREE: 256, LAND_BACK: 512, DRAW_ENGINE: 1024 };
const LAND = 1 << 7;
const FETCH = 64;
const COLORS = ['W', 'U', 'B', 'R', 'G'];
const roleBit = Object.fromEntries(ROLES.map((r, i) => [r.id, 1 << i]));

/** Transforma os arquivos de public/deckcheck num índice de busca. */
export function createIndex(cardsData, comboData = { two: [], three: [] }) {
  const cards = cardsData.cards.map((c, i) => ({
    i, name: c[0], types: c[1], mv: c[2], mana: c[3], ci: c[4], makes: c[5], roles: c[6], pay: c[7], ena: c[8],
    flags: c[9], gc: c[10], pair: c[11], limit: c[12], subs: c[13], typal: c[14], land: Boolean(c[1] & LAND),
  }));
  const byName = new Map();
  const add = (k, c) => { if (k && !byName.has(k)) byName.set(k, c); };
  cards.forEach((c) => add(normalize(c.name), c));
  // cartas de duas faces: aceita só a frente e, por último, só o verso
  cards.forEach((c) => { if (c.name.includes(' // ')) add(normalize(c.name.split(' // ')[0]), c); });
  cards.forEach((c) => { if (c.name.includes(' // ')) add(normalize(c.name.split(' // ')[1]), c); });
  return { cards, byName, combos: comboData, subtypes: cardsData.subtypes, troy: cardsData.troy, date: cardsData.date };
}

/** Acrescenta os nomes em português (arquivo separado, só baixado quando precisa). */
export function addNames(db, list) {
  for (const [i, ...names] of list) for (const n of names) if (!db.byName.has(n)) db.byName.set(n, db.cards[i]);
  for (const [i, ...names] of list) for (const n of names) {
    const front = n.split(' // ')[0];
    if (front !== n && !db.byName.has(front)) db.byName.set(front, db.cards[i]);
  }
}

const SIDE = /^(sideboard|side|reserva|maybeboard|maybe|considering|considerando|talvez|tokens?|fichas?|wishlist|attractions|stickers|companion|companheiro)$/;
const CMD = /^(commanders?|comandantes?|command zone|zona de comando)$/;
const MAIN = /^(deck|deck list|decklist|main|main ?deck|mainboard|principal|baralho|lista|creatures?|criaturas?|instants?|magicas? instantaneas?|instantaneas?|sorcer(y|ies)|feiticos?|artifacts?|artefatos?|enchantments?|encantamentos?|planeswalkers?|battles?|batalhas?|lands?|terrenos?|spells|magicas?|outros|others?|ramp|draw|removal|remocao|compra)$/;

/** Lê a lista colada: Moxfield, Archidekt, MagicFinder, Arena, MTGO, LigaMagic ou digitada na mão. */
export function parseList(text) {
  const rows = [];
  let section = 'main', filled = false;
  for (const rawLine of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    let line = rawLine.trim();
    if (!line) { if (section === 'cmd' && filled) section = 'main'; continue; }

    const head = normalize(line.replace(/^(\/\/|#+|\[|~+|=+|-+)\s*/, '').replace(/[\s:([]*\d*\s*[)\]:=~-]*$/, ''));
    if (SIDE.test(head)) { section = 'side'; continue; }
    if (CMD.test(head)) { section = 'cmd'; filled = false; continue; }
    if (MAIN.test(head)) { section = 'main'; continue; }
    if (/^(\/\/|#)/.test(line) || /^(about|name)\b/i.test(line)) continue;

    let where = section;
    if (/^SB:\s*/i.test(line)) { where = 'side'; line = line.replace(/^SB:\s*/i, ''); }
    if (/\*CMDR\*|\[commander\b[^\]]*\]/i.test(line)) where = 'cmd';
    else if (/\[(maybeboard|sideboard)\b[^\]]*\]|\{noDeck\}/i.test(line)) where = 'side';

    let q = 1, m;
    if ((m = line.match(/^(\d{1,3})\s*[xX]?\s+(.+)$/))) { q = Number(m[1]); line = m[2]; }
    else if ((m = line.match(/^(.+?)\s+[xX](\d{1,3})$/))) { q = Number(m[2]); line = m[1]; }
    const name = line
      .replace(/\s*\*[A-Z]+\*/g, '').replace(/\s*\^[^^]*\^/g, '').replace(/\s*\[[^\]]*\]/g, '').replace(/\s+#.*$/, '')
      .replace(/\s*\([^)]*\)(\s+[\w★†-]+)?\s*$/, '').replace(/\s*<[^>]*>/g, '').trim();
    if (!name || q === 0) continue;
    if (where === 'cmd') filled = true;
    rows.push({ q, name, where });
  }
  return rows;
}

const MATCH = { 'quer-background': 'background', background: 'quer-background', companheiro: 'doctor', doctor: 'companheiro' };
/** Esses dois podem ser comandantes juntos? Partner, Partner with, Friends forever, Background, Doctor... */
function canPair(a, b) {
  if (!a.pair || !b.pair || a === b) return false;
  const theirs = b.pair.split('|');
  return a.pair.split('|').some((w) => (w.startsWith('com:')
    ? w.slice(4) === b.name.split(' // ')[0]
    : theirs.includes(w.startsWith('grupo:') ? w : MATCH[w])));
}

const isCommander = (c) => Boolean(c.flags & F.CMD);

/** Busca de comandante pelo nome, em inglês ou português. Com `mate`, só quem pode jogar junto dele (busca vazia lista todos). */
export function searchCommanders(db, query, mate, n = 8) {
  const q = normalize(query);
  if (q.length < 2 && !(mate && !q)) return [];
  const partner = mate && findCommander(db, mate), best = new Map();
  for (const [name, c] of db.byName) {
    if (!isCommander(c) || (partner ? !canPair(partner, c) : c.pair === 'background')) continue;
    const at = name.indexOf(q);
    if (at < 0) continue;
    const rank = at === 0 ? 0 : name[at - 1] === ' ' ? 1 : 2;
    if (!best.has(c) || rank < best.get(c)) best.set(c, rank);
  }
  // empate: a base já vem da carta mais jogada pra menos jogada
  return [...best].sort((a, b) => a[1] - b[1] || a[0].i - b[0].i).slice(0, n)
    .map(([c]) => ({ name: c.name, ci: COLORS.filter((_, i) => c.ci & (1 << i)) }));
}
export function findCommander(db, name) {
  const c = db.byName.get(normalize(name ?? ''));
  return c && isCommander(c) ? c : null;
}
/** Esse comandante pode ter um segundo (parceiro, background, companheiro do Doctor)? */
export const takesPartner = (db, name) => Boolean(findCommander(db, name)?.pair);

function closest(db, name) {
  const a = normalize(name);
  if (a.length < 5) return null;
  let best = null, bestD = a.length > 9 ? 3 : 2;
  let prev = new Array(a.length + 1), cur = new Array(a.length + 1);
  for (const [b, c] of db.byName) {
    if (Math.abs(b.length - a.length) >= bestD) continue;
    for (let i = 0; i <= a.length; i++) prev[i] = i;
    for (let j = 1; j <= b.length; j++) {
      cur[0] = j; let low = j;
      for (let i = 1; i <= a.length; i++) {
        cur[i] = Math.min(prev[i] + 1, cur[i - 1] + 1, prev[i - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (cur[i] < low) low = cur[i];
      }
      [prev, cur] = [cur, prev];
      if (low >= bestD) break;
    }
    if (prev[a.length] < bestD) { bestD = prev[a.length]; best = c.name; }
  }
  return best;
}

const has = (set, row, n) => { for (let i = 0; i < n; i++) if (!set.has(row[i])) return false; return true; };

function findCombos(db, ids, cmdIds, rows, n) {
  const out = [];
  for (const row of rows) {
    if (!has(ids, row, n)) continue;
    const res = row[n], flag = row[n + 1];
    if (flag & 1 && !cmdIds.has(row[0])) continue;
    const results = RESULTS.filter((_, i) => res & (1 << i));
    const win = results.some((r) => r.win);
    out.push({
      cards: row.slice(0, n).map((i) => db.cards[i].name),
      ids: row.slice(0, n),
      results: [...results].sort((a, b) => b.win - a.win).slice(0, 3).map((r) => r.label),
      // fraco = não termina o jogo sozinho e a comunidade marca como combo que depende de mais coisa
      soft: Boolean(flag & 2) && !win,
    });
  }
  return out;
}

/** Bracket pelas regras oficiais: o menor bracket em que a lista cabe, e o que está segurando ela lá. */
function bracketOf({ gcs, turns, combos2, landDenial }) {
  const fast = gcs.filter((c) => c.gc === 4);
  const hard = combos2.filter((c) => !c.soft);
  const fits = (b) => {
    const l = LIMITS[b];
    return gcs.length <= l.gc && fast.length <= l.fast && turns.length <= l.turns && (l.combo2 || !hard.length) && (l.landDenial || !landDenial.length);
  };
  const min = [2, 3, 4].find(fits) ?? 5;
  const names = (l) => l.map((c) => c.name);
  const s = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  const checks = [
    { id: 'gc', ok: !gcs.length, cards: names(gcs), label: gcs.length ? s(gcs.length, 'Game Changer', 'Game Changers') : 'Nenhum Game Changer', min: gcs.length > 6 ? 5 : gcs.length > 3 ? 4 : gcs.length ? 3 : 2 },
    { id: 'fast', ok: !fast.length, cards: names(fast), label: fast.length ? s(fast.length, 'Game Changer de fast mana', 'Game Changers de fast mana') : 'Nenhum Game Changer de fast mana', min: fast.length > 3 ? 5 : fast.length ? 4 : 2 },
    { id: 'combo', ok: !hard.length, combos: hard, label: hard.length ? s(hard.length, 'combo de duas cartas', 'combos de duas cartas') : 'Nenhum combo de duas cartas', min: hard.length ? 4 : 2 },
    { id: 'turns', ok: turns.length <= 1, cards: names(turns), label: turns.length ? s(turns.length, 'carta de turno extra', 'cartas de turno extra') : 'Nenhum turno extra', min: turns.length > 1 ? 4 : 2 },
    { id: 'mld', ok: !landDenial.length, cards: names(landDenial), label: landDenial.length ? s(landDenial.length, 'carta de destruição ou trava de terrenos', 'cartas de destruição ou trava de terrenos') : 'Nada que destrua ou trave terrenos em massa', min: landDenial.length ? 5 : 2 },
  ];

  // O que sairia pra caber em cada bracket abaixo do atual
  const down = [];
  for (let b = min - 1; b >= 2; b--) {
    const l = LIMITS[b], todo = [];
    if (landDenial.length) todo.push({ text: 'tirar', cards: names(landDenial) });
    if (!l.combo2 && hard.length) todo.push({ text: 'desmontar cada combo de duas cartas (tirar uma das peças já resolve)', cards: [] });
    if (turns.length > l.turns) todo.push({ text: `ficar com no máximo 1 carta de turno extra, de`, cards: names(turns) });
    if (fast.length > l.fast) todo.push(l.fast ? { text: `ficar com no máximo ${l.fast} de fast mana, de`, cards: names(fast) } : { text: 'tirar o fast mana:', cards: names(fast) });
    const rest = l.fast ? gcs : gcs.filter((c) => c.gc !== 4);
    if (rest.length > l.gc) todo.push(l.gc ? { text: `ficar com no máximo ${l.gc} Game Changers, de`, cards: names(rest) } : { text: 'tirar os Game Changers:', cards: names(rest) });
    down.push({ bracket: b, todo });
  }
  return { min, checks, down };
}

/** Sinais de que o deck joga mais forte do que a regra diz. É leitura minha, não regra oficial. */
function strengthOf({ min, tutors, earlyRamp, avgMv, free, combos3, interaction }) {
  const signals = [];
  const add = (pts, label) => { if (pts) signals.push({ pts, label }); };
  add(tutors >= 8 ? 2 : tutors >= 5 ? 1 : 0, `${tutors} tutores`);
  add(earlyRamp >= 14 ? 2 : earlyRamp >= 11 ? 1 : 0, `${earlyRamp} ramps de custo 2 ou menos`);
  add(avgMv <= 2.1 ? 2 : avgMv <= 2.5 ? 1 : 0, `custo médio de ${avgMv.toFixed(2).replace('.', ',')}`);
  add(free >= 5 ? 2 : free >= 3 ? 1 : 0, `${free} mágicas que podem sair de graça`);
  add(combos3 >= 4 ? 2 : combos3 >= 1 ? 1 : 0, combos3 === 1 ? '1 combo de três cartas' : `${combos3} combos de três cartas`);
  add(interaction >= 16 ? 1 : 0, `${interaction} peças de interação`);
  const points = signals.reduce((s, x) => s + x.pts, 0);
  const plays = min === 2 ? (points >= 6 ? 4 : points >= 3 ? 3 : 2) : min === 3 ? (points >= 4 ? 4 : 3) : min === 4 ? (points >= 6 ? 5 : 4) : 5;
  return { points, signals, plays };
}

export function analyze(db, text, opts = {}) {
  const unknown = [], bag = new Map(), marked = [];
  let side = 0;
  for (const r of parseList(text)) {
    if (r.where === 'side') { side += r.q; continue; }
    const c = db.byName.get(normalize(r.name)) ?? db.byName.get(normalize(r.name.split('/')[0]));
    if (!c) { unknown.push({ q: r.q, name: r.name }); continue; }
    const e = bag.get(c.i);
    // comandante repetido na seção e na lista conta uma vez só
    if (e) { if (r.where !== 'cmd' && !marked.includes(c)) e.q += r.q; } else bag.set(c.i, { c, q: r.q });
    if (r.where === 'cmd' && !marked.includes(c)) marked.push(c);
  }
  if (!bag.size) return { empty: true, unknown, side };

  // O comandante escolhido manda. Se ele não veio na lista colada, entra aqui.
  const asked = (opts.commanders ?? []).map((n) => db.byName.get(normalize(n))).filter(Boolean);
  const commanders = asked.length ? asked : marked;
  for (const c of asked) if (!bag.has(c.i)) bag.set(c.i, { c, q: 1 });
  const entries = [...bag.values()];

  const ids = new Set(bag.keys()), cmdIds = new Set(commanders.map((c) => c.i));
  const ci = commanders.reduce((m, c) => m | c.ci, 0);
  const sum = (fn) => entries.reduce((s, e) => s + (fn(e.c) ? e.q : 0), 0);
  const list = (fn) => entries.filter((e) => fn(e.c)).map((e) => e.c);
  const total = entries.reduce((s, e) => s + e.q, 0) + unknown.reduce((s, u) => s + u.q, 0);

  // ---- Legalidade ----
  const legal = [];
  if (!commanders.length) legal.push({ text: 'A lista não diz quem é o comandante.', cards: [] });
  if (total !== 100) legal.push({ text: `O deck tem ${total} cartas. Commander pede 100, contando o comandante.`, cards: [] });
  const bad = commanders.filter((c) => !(c.flags & F.CMD));
  if (bad.length) legal.push({ text: 'Não pode ser comandante:', cards: bad.map((c) => c.name) });
  if (commanders.length > 2 || (commanders.length === 2 && !canPair(...commanders))) legal.push({ text: 'Esses comandantes não podem jogar juntos:', cards: commanders.map((c) => c.name) });
  const banned = list((c) => c.flags & F.BANNED);
  if (banned.length) legal.push({ text: 'Banidas em Commander:', cards: banned.map((c) => c.name) });
  const off = commanders.length ? list((c) => c.ci & ~ci) : [];
  if (off.length) legal.push({ text: 'Fora da identidade de cor do comandante:', cards: off.map((c) => c.name) });
  const dup = entries.filter((e) => e.q > e.c.limit);
  if (dup.length) legal.push({ text: 'Repetidas (só terreno básico pode):', cards: dup.map((e) => `${e.q}x ${e.c.name}`) });

  // ---- Curva e mana ----
  const spells = entries.filter((e) => !e.c.land);
  const nSpells = spells.reduce((s, e) => s + e.q, 0);
  const lands = sum((c) => c.land), landBacks = sum((c) => c.flags & F.LAND_BACK);
  const avgMv = nSpells ? spells.reduce((s, e) => s + e.c.mv * e.q, 0) / nSpells : 0;
  const curve = Array(8).fill(0);
  spells.forEach((e) => { curve[Math.min(7, Math.floor(e.c.mv))] += e.q; });

  const pips = {}, sources = {};
  COLORS.forEach((k, i) => { if (ci & (1 << i)) { pips[k] = 0; sources[k] = 0; } });
  for (const { c, q } of spells) for (const [, sym] of c.mana.matchAll(/\{([^}]+)\}/g)) {
    const cs = sym.split('/').filter((x) => x in pips);
    cs.forEach((x) => { pips[x] += q / cs.length; });
  }
  let landSources = 0;
  for (const { c, q } of entries) if (c.land) {
    if (c.makes) landSources += q;
    COLORS.forEach((k, i) => { if (k in sources && (c.makes & FETCH || c.makes & (1 << i))) sources[k] += q; });
  }
  const pipTotal = Object.values(pips).reduce((a, b) => a + b, 0) || 1;
  const colors = Object.keys(pips).map((k) => ({
    c: k, pips: pips[k], share: pips[k] / pipTotal, sources: sources[k],
    low: landSources > 0 && pips[k] / pipTotal >= 0.12 && sources[k] / landSources < (pips[k] / pipTotal) * 0.85,
  }));

  // ---- Funções ----
  const roles = ROLES.map((r) => {
    const cards = list((c) => c.roles & roleBit[r.id]);
    const count = sum((c) => c.roles & roleBit[r.id]);
    return { id: r.id, name: r.name, why: r.why, min: r.min, max: r.max, count, cards: cards.map((c) => c.name), status: count < r.min ? 'low' : count > r.max ? 'high' : 'ok' };
  });
  const count = (id) => roles.find((r) => r.id === id).count;

  // Terrenos: estimativa pela curva e pelo ramp barato. É o topo da faixa; 4 a menos já é o piso,
  // porque Commander tem um mulligan de graça. Carta com terreno no verso conta pela metade.
  const cheap = sum((c) => !c.land && c.mv <= 2 && c.roles & (roleBit.ramp | roleBit.draw));
  const landMax = Math.max(33, Math.min(40, Math.round(31.42 + 3.13 * avgMv - 0.28 * cheap)));
  const landMin = landMax - 4, effective = lands + landBacks / 2;
  const landStatus = effective < landMin ? 'low' : effective > landMax + 2 ? 'high' : effective > landMax ? 'above' : 'ok';

  // ---- Combos, Game Changers e bracket ----
  const combos2 = findCombos(db, ids, cmdIds, db.combos.two, 2);
  const hard = combos2.filter((c) => !c.soft);
  const combos3 = findCombos(db, ids, cmdIds, db.combos.three, 3)
    .filter((c) => !c.soft && !hard.some((h) => h.ids.every((i) => c.ids.includes(i))));
  const gcs = list((c) => c.gc).sort((a, b) => a.gc - b.gc);
  const turns = list((c) => c.flags & F.TURN), landDenial = list((c) => c.flags & F.MLD);
  const bracket = bracketOf({ gcs, turns, combos2, landDenial });
  const notes = [];
  const spellRec = sum((c) => c.flags & F.SPELL_RECURSION);
  if (turns.length === 1 && spellRec >= 4) notes.push({ text: `Você tem ${turns[0].name} e ${spellRec} jeitos de reaproveitar mágicas. Se a ideia é repetir o turno extra, a regra já pede bracket 4.`, cards: [] });
  const softTurns = list((c) => c.flags & F.TURN_SOFT), softMld = list((c) => c.flags & F.MLD_SOFT);
  if (softTurns.length) notes.push({ text: 'Mexem com turno extra só em parte ou às vezes, então não contei:', cards: softTurns.map((c) => c.name) });
  if (softMld.length) notes.push({ text: 'Podem atrapalhar terrenos da mesa. Não contei, mas avise antes do jogo:', cards: softMld.map((c) => c.name) });
  const softCombos = combos2.filter((c) => c.soft);
  if (softCombos.length) notes.push({ text: 'Loops de duas cartas que precisam de mais alguma coisa pra ganhar. Não contei, mas vale falar pra mesa:', cards: softCombos.slice(0, 6).map((c) => c.cards.join(' + ')) });

  const strength = strengthOf({
    min: bracket.min, tutors: count('tutor'), avgMv, combos3: combos3.length, interaction: count('removal') + count('sweeper'),
    earlyRamp: sum((c) => c.roles & roleBit.ramp && c.mv <= 2), free: sum((c) => c.flags & F.FREE),
  });

  // ---- Temas e sinergia ----
  const themeCounts = {}, themes = [];
  THEMES.forEach((t, i) => {
    const bit = 1 << i;
    const pay = sum((c) => c.pay & bit), n = sum((c) => !c.land && (c.pay | c.ena) & bit);
    themeCounts[t.id] = n;
    const inCmd = commanders.some((c) => c.pay & bit);
    if (pay < (inCmd ? Math.max(1, t.need - 2) : t.need) || n < 8) return;
    const base = db.troy?.themes[t.id] ?? 8;
    themes.push({ id: t.id, name: t.name, count: n, pay, inCmd, score: (n / (base + 5)) * (inCmd ? 1.5 : 1), test: (c) => (c.pay | c.ena) & bit, cards: list((c) => !c.land && (c.pay | c.ena) & bit).map((c) => c.name) });
  });
  const typal = new Map();
  for (const { c } of entries) for (const s of c.typal) typal.set(s, (typal.get(s) ?? 0) + 1);
  for (const [s, pay] of typal) {
    const member = (c) => c.subs.includes(s) || c.flags & F.CHANGELING;
    const inCmd = commanders.some((c) => c.typal.includes(s)), n = sum(member);
    if (n < (inCmd ? 8 : 12) || pay < (inCmd ? 1 : 3)) continue;
    const test = (c) => member(c) || c.typal.includes(s);
    themes.push({ id: `typal-${s}`, name: `Tribal: ${db.subtypes[s]}`, count: sum(test), pay, inCmd, score: (sum(test) / 11) * (inCmd ? 1.5 : 1), test, cards: list(test).map((c) => c.name) });
  }
  themes.sort((a, b) => b.score - a.score);
  const top = themes.filter((t, i) => i === 0 || t.score >= 1.15 || t.inCmd).slice(0, 4);
  const inPlan = (c) => top.some((t) => t.test(c));
  const synergy = nSpells && top.length ? sum((c) => !c.land && inPlan(c)) / nSpells : 0;
  const loose = top.length ? list((c) => !c.land && !cmdIds.has(c.i) && !c.gc && !c.roles && !inPlan(c)).sort((a, b) => b.mv - a.mv).map((c) => c.name) : [];

  // ---- Sugestões: as mais jogadas da cor, dando preferência ao tema, sem subir o bracket ----
  const suggest = (role, n = 5) => {
    const bit = roleBit[role], picks = [];
    const partners = new Set();
    if (bracket.min < 4) for (const [a, b] of db.combos.two) { if (ids.has(a)) partners.add(b); if (ids.has(b)) partners.add(a); }
    let seen = 0;
    for (const c of db.cards) {
      if (seen >= 60) break;
      if (!(c.roles & bit) || c.land || c.gc || ids.has(c.i) || c.ci & ~ci || partners.has(c.i)) continue;
      if (c.flags & (F.BANNED | F.TURN | F.MLD | F.TURN_SOFT | F.MLD_SOFT) || (role !== 'tutor' && c.roles & roleBit.tutor)) continue;
      picks.push({ name: c.name, onPlan: Boolean(inPlan(c)), rank: seen * (inPlan(c) ? 0.35 : 1) });
      seen++;
    }
    return picks.sort((a, b) => a.rank - b.rank).slice(0, n);
  };
  // Combo que ganha o jogo também fecha o show
  const wins = hard.length + combos3.length;
  const cmdMv = commanders.length ? Math.max(...commanders.map((c) => c.mv)) : 0;
  const band = {
    wins, cmdMv, spells: nSpells,
    rampOnTime: sum((c) => c.roles & roleBit.ramp && c.mv <= cmdMv - 2),
    drawEngines: sum((c) => c.roles & roleBit.draw && c.flags & F.DRAW_ENGINE),
    drawCmd: commanders.some((c) => c.roles & roleBit.draw && c.flags & F.DRAW_ENGINE),
    plan: top.length ? sum((c) => !c.land && inPlan(c)) : 0,
  };
  const missing = commanders.length ? roles.filter((r) => r.status === 'low' && !(r.id === 'finisher' && r.count + wins >= r.min)).map((r) => ({ id: r.id, name: r.name, need: r.min - r.count, picks: suggest(r.id) })) : [];

  return {
    commanders: commanders.map((c) => c.name), ci: COLORS.filter((_, i) => ci & (1 << i)),
    total, side, unknown: unknown.map((u) => ({ ...u, near: opts.near === false ? null : closest(db, u.name) })), legal,
    lands, landBacks, landMin, landMax, landStatus, avgMv, curve, colors, roles, combos2: hard, combos3, gcs: gcs.map((c) => ({ name: c.name, cat: c.gc })),
    bracket, notes, strength, themeCounts, themes: top.map(({ test, ...t }) => t), band, synergy, loose, missing,
  };
}
