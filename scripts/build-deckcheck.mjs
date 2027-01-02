// Monta a base própria do Deck Check em src/data/deckcheck/.
// O site NÃO consulta API nenhuma quando alguém analisa um deck: tudo sai destes arquivos.
//
// Uso: npm run update-deckcheck   (baixa uns 280 MB e leva 1 a 2 minutos)
// Rode quando sair coleção nova, banimento ou mudança na lista de Game Changers.
//
// Fontes (só aqui, na montagem):
//   Scryfall: cartas, nomes em português e tags da comunidade (Tagger)
//   Commander Spellbook: combos de 2 e 3 cartas

import fs from 'node:fs/promises';
import path from 'node:path';
import readline from 'node:readline';
import { Readable } from 'node:stream';
import { createGunzip } from 'node:zlib';
import { ROLES, THEMES, GC_CATEGORY, SOFT_LAND_DENIAL, SOFT_EXTRA_TURN, RESULTS, normalize } from '../src/lib/deckcheck-config.js';
import { createIndex, analyze } from '../src/lib/deckcheck.js';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'src/data/deckcheck');
const UA = { 'User-Agent': 'iamtroy-site-importer/1.0', Accept: '*/*' };

async function open(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res;
}
/** O fetch já descompacta quando o servidor manda Content-Encoding: gzip; senão, descompacta aqui. */
async function stream(url) {
  const res = await open(url);
  const body = Readable.fromWeb(res.body);
  return res.headers.get('content-encoding') ? body : body.pipe(createGunzip());
}
async function* lines(url, keep = () => true) {
  const input = await stream(url);
  for await (const l of readline.createInterface({ input, crlfDelay: Infinity })) if (l && keep(l)) yield JSON.parse(l);
}

/** O arquivo de combos tem mais de 800 MB aberto: lê um combo por vez, contando chaves. */
async function* combos(url) {
  const input = await stream(url);
  let depth = 0, inStr = false, esc = false, parts = [], start = -1;
  for await (const buf of input) {
    if (depth >= 2) start = 0;
    for (let i = 0; i < buf.length; i++) {
      const c = buf[i];
      if (inStr) {
        if (esc) esc = false; else if (c === 92) esc = true; else if (c === 34) inStr = false;
      } else if (c === 34) inStr = true;
      else if (c === 123) { if (++depth === 2) start = i; }
      else if (c === 125 && --depth === 1) {
        parts.push(buf.subarray(start, i + 1));
        yield JSON.parse(Buffer.concat(parts).toString('utf8'));
        parts = []; start = -1;
      }
    }
    if (depth >= 2) parts.push(buf.subarray(start));
  }
}

const TYPES = ['Creature', 'Planeswalker', 'Battle', 'Instant', 'Sorcery', 'Artifact', 'Enchantment', 'Land'];
const mask = (letters = []) => letters.reduce((m, c) => m | ({ W: 1, U: 2, B: 4, R: 8, G: 16, C: 32 }[c] ?? 0), 0);

async function loadTags(url) {
  const byId = new Map();
  for await (const t of lines(url)) byId.set(t.id, t);
  const bySlug = new Map([...byId.values()].map((t) => [t.slug, t]));
  const closure = (slug) => {
    const root = bySlug.get(slug);
    if (!root) throw new Error(`Tag "${slug}" não existe mais no Scryfall Tagger: ajuste src/lib/deckcheck-config.js`);
    const seen = new Set(), ids = new Set(), stack = [root];
    while (stack.length) {
      const t = stack.pop();
      if (!t || seen.has(t.id)) continue;
      seen.add(t.id);
      t.taggings.forEach((x) => ids.add(x.oracle_id));
      t.child_ids.forEach((c) => stack.push(byId.get(c)));
    }
    return ids;
  };
  const typal = [...bySlug.keys()].filter((s) => s.startsWith('typal-'));
  return { closure, typal };
}

// "Banda da casa": permanente que compra (ou joga do topo) toda hora, não só quando entra
const DRAW_LOOP = /^[^\n]*(at the beginning of|whenever|\{T\}[^:\n]*:|^\+\d:)[^\n]*(\bdraw |exile the top)/im;

const anyOf = (closure, slugs) => { const s = new Set(); for (const g of slugs) for (const id of closure(g)) s.add(id); return s; };

async function main() {
  const bulk = (await (await open('https://api.scryfall.com/bulk-data')).json()).data;
  const link = (type) => bulk.find((b) => b.type === type).jsonl_download_uri;

  // Os três downloads grandes não dependem um do outro
  const loadCards = async () => {
    const out = [];
    for await (const c of lines(link('oracle_cards'))) if (c.legalities.commander !== 'not_legal') out.push(c);
    return out;
  };
  const loadPt = async () => {
    const out = new Map();
    for await (const c of lines(link('all_cards'), (l) => l.includes('"lang":"pt"'))) {
      const id = c.oracle_id ?? c.card_faces?.[0]?.oracle_id;
      const names = [c.printed_name, c.card_faces?.[0]?.printed_name].filter(Boolean);
      if (!out.has(id)) out.set(id, new Set());
      names.forEach((n) => out.get(id).add(n));
    }
    return out;
  };
  const loadCombos = async () => {
    const out = [];
    for await (const v of combos('https://json.commanderspellbook.com/variants.json.gz')) {
      if (v.status === 'OK' && !v.requires.length && (v.uses.length === 2 || v.uses.length === 3)) out.push(v);
    }
    return out;
  };
  const [tags, raw, pt, variants] = await Promise.all([loadTags(link('oracle_tags')), loadCards(), loadPt(), loadCombos()]);
  console.log(`${raw.length} cartas, ${pt.size} com nome em português, ${variants.length} combos lidos`);

  raw.sort((a, b) => (a.edhrec_rank ?? 1e6) - (b.edhrec_rank ?? 1e6) || a.name.localeCompare(b.name));

  const text = (c) => (c.oracle_text ?? c.card_faces?.map((f) => f.oracle_text).join('\n') ?? '');
  const front = (c) => c.type_line.split('//')[0];
  const isLand = (c) => front(c).includes('Land');

  const roleSets = ROLES.map((r) => ({ yes: anyOf(tags.closure, r.tags), no: anyOf(tags.closure, r.not ?? []) }));
  const themeSets = THEMES.map((t) => ({ pay: anyOf(tags.closure, t.pay), ena: anyOf(tags.closure, t.ena) }));
  const drawEngine = tags.closure('draw-engine');
  const extraTurn = tags.closure('extra-turn'), landDenial = tags.closure('mass-land-denial');
  const landTutor = tags.closure('tutor-land'), spellRecursion = anyOf(tags.closure, ['recursion-instant', 'recursion-sorcery']);

  // Tipos de criatura que existem e quais cartas ligam pra cada um
  const subs = new Map();
  for (const c of raw) if (/Creature|Kindred/.test(c.type_line)) {
    for (const side of c.type_line.split('//')) for (const s of (side.split('—')[1] ?? '').trim().split(/\s+/)) {
      if (s && /Creature|Kindred/.test(side)) subs.set(s, (subs.get(s) ?? 0) + 1);
    }
  }
  const subtypes = [...subs].filter(([, n]) => n >= 8).sort((a, b) => b[1] - a[1]).map(([s]) => s);
  const subIndex = new Map(subtypes.map((s, i) => [s, i]));
  const typalOf = new Map();
  for (const slug of tags.typal) {
    const i = subtypes.findIndex((s) => s.toLowerCase() === slug.slice(6));
    if (i < 0) continue;
    for (const id of tags.closure(slug)) (typalOf.get(id) ?? typalOf.set(id, []).get(id)).push(i);
  }

  const problems = [];
  const cards = raw.map((c) => {
    const f = front(c), t = text(c), id = c.oracle_id ?? c.card_faces?.[0]?.oracle_id;
    const faceMana = c.mana_cost ?? c.card_faces?.[0]?.mana_cost ?? '';
    const pw = f.includes('Planeswalker');
    let roles = 0;
    ROLES.forEach((r, i) => {
      const hit = (roleSets[i].yes.has(id) && !roleSets[i].no.has(id)) || r.text?.test(t) || (faceMana.includes('{X}') && r.textX?.test(t));
      if (hit && !isLand(c)) roles |= 1 << i;
    });
    let pay = 0, ena = 0;
    THEMES.forEach((th, i) => {
      if (themeSets[i].pay.has(id) || th.payText?.test(t)) pay |= 1 << i;
      if (themeSets[i].ena.has(id) || th.enaType?.test(c.type_line) || th.enaText?.test(t)) ena |= 1 << i;
    });
    if (isLand(c)) { pay = 0; ena = 0; }

    const legendary = f.includes('Legendary');
    const hasPT = (c.power ?? c.card_faces?.[0]?.power) != null;
    const cmd = (legendary && (f.includes('Creature') || (/Vehicle|Spacecraft/.test(f) && hasPT) || f.includes('Background'))) || /can be your commander/i.test(t);
    let gc = 0;
    if (c.game_changer) {
      gc = GC_CATEGORY[c.name.split(' // ')[0]] ?? 0;
      if (!gc) { problems.push(`Game Changer sem categoria: ${c.name}`); gc = 6; }
    }
    const kw = c.keywords ?? [];
    // Jeito de ter dois comandantes: 0 = joga sozinho; ver canPair em src/lib/deckcheck.js
    const own = c.oracle_text ?? c.card_faces?.[0]?.oracle_text ?? '';
    const withName = own.match(/^Partner with ([^(\n]+)/m)?.[1].trim();
    const variant = own.match(/^Partner—([^(\n]+)/m)?.[1].trim().toLowerCase();
    // Uma carta pode ter mais de um jeito (Amy Pond, Faceless One)
    const pair = [
      withName ? `com:${withName}` : variant ? `grupo:${variant}` : /^Partner\b/m.test(own) && 'grupo:partner',
      /^Choose a background/im.test(own) && 'quer-background',
      f.includes('Background') && 'background',
      /^Doctor's companion/m.test(own) && 'companheiro',
      /— Time Lord Doctor\s*$/.test(f) && 'doctor',
    ].filter(Boolean).join('|') || 0;
    const limit = /any number of cards named/i.test(t) || /Basic/.test(f) ? 99
      : /up to seven cards named/i.test(t) ? 7 : /up to nine cards named/i.test(t) ? 9 : 1;
    const flags =
      (cmd ? 1 : 0) | (c.legalities.commander === 'banned' ? 2 : 0) |
      (extraTurn.has(id) ? (pw || SOFT_EXTRA_TURN.includes(c.name) ? 8 : 4) : 0) |
      (landDenial.has(id) ? (pw || SOFT_LAND_DENIAL.includes(c.name) ? 32 : 16) : 0) |
      (spellRecursion.has(id) ? 64 : 0) | (kw.includes('Changeling') ? 128 : 0) |
      (/without paying (its|their) mana cost|rather than pay this spell's mana cost/i.test(t) && /if you control (a|your) commander|rather than pay this spell/i.test(t) ? 256 : 0) |
      (!isLand(c) && c.type_line.split('//')[1]?.includes('Land') ? 512 : 0) |
      (!/Instant|Sorcery/.test(f) && (drawEngine.has(id) || DRAW_LOOP.test(t)) ? 1024 : 0);
    const st = [];
    if (/Creature|Kindred/.test(f)) for (const s of (f.split('—')[1] ?? '').trim().split(/\s+/)) if (subIndex.has(s)) st.push(subIndex.get(s));
    const types = TYPES.reduce((m, ty, i) => (f.includes(ty) ? m | (1 << i) : m), 0);
    const makes = isLand(c) && landTutor.has(id) ? 64 : mask(c.produced_mana ?? []);
    return [c.name, types, c.cmc ?? 0, faceMana, mask(c.color_identity), makes, roles, pay, ena, flags, gc, pair, limit, st, typalOf.get(id) ?? []];
  });

  const byOracle = new Map(raw.map((c, i) => [c.oracle_id ?? c.card_faces?.[0]?.oracle_id, i]));

  // Nome em português só entra se não for igual a um nome em inglês de outra carta
  const taken = new Set(cards.flatMap((c) => c[0].split(' // ').concat(c[0]).map(normalize)));
  const ptNames = [];
  for (const [id, names] of pt) {
    const i = byOracle.get(id);
    if (i === undefined) continue;
    const list = [...new Set([...names].map(normalize))].filter((n) => n && !taken.has(n));
    if (list.length) ptNames.push([i, ...list]);
  }

  const two = [], three = [];
  for (const v of variants) {
    const idx = v.uses.map((u) => byOracle.get(u.card.oracleId));
    if (idx.some((i) => i === undefined) || new Set(idx).size !== idx.length || v.uses.some((u) => u.quantity > 1)) continue;
    let res = 0;
    for (const p of v.produces) RESULTS.forEach((r, i) => { if (r.re.test(p.feature.name)) res |= 1 << i; });
    if (!res) continue;
    const cmdAt = v.uses.findIndex((u) => u.mustBeCommander);
    if (cmdAt > 0) idx.unshift(...idx.splice(cmdAt, 1));
    // Etiqueta "E" no Commander Spellbook = combo fraco, sem efeito sozinho ou que exige muita coisa
    const row = [...idx, res, (cmdAt >= 0 ? 1 : 0) | (v.bracketTag === 'E' ? 2 : 0)];
    if (idx.length === 2) two.push(row);
    else if ((v.popularity ?? 0) >= 10) three.push([v.popularity, row]);
  }
  three.sort((a, b) => b[0] - a[0]);

  const cardsData = { date: new Date().toISOString().slice(0, 10), subtypes, cards };
  const comboData = { two, three: three.map(([, r]) => r) };

  // Média dos decks da própria Troy, pra comparar cada deck analisado com o jeito dela de montar
  const db = createIndex(cardsData, comboData);
  const decks = JSON.parse(await fs.readFile(path.join(ROOT, 'src/data/decks.json'), 'utf8')).filter((d) => d.format === 'commander' && d.cards && d.commanders?.length);
  const res = decks.map((d) => analyze(db, d.cards.map((c) => `${c.q} ${c.n}`).join('\n'), { commanders: d.commanders })).filter((r) => r.total >= 98 && !r.unknown.length);
  const avg = (fn) => +(res.reduce((s, r) => s + fn(r), 0) / res.length).toFixed(2);
  cardsData.troy = {
    decks: res.length, lands: avg((r) => r.lands), avgMv: avg((r) => r.avgMv),
    roles: Object.fromEntries(ROLES.map((r) => [r.id, avg((x) => x.roles.find((y) => y.id === r.id).count)])),
    themes: Object.fromEntries(THEMES.map((t) => [t.id, avg((x) => x.themeCounts[t.id])])),
  };

  await fs.mkdir(OUT, { recursive: true });
  const write = async (name, data) => {
    const s = JSON.stringify(data);
    await fs.writeFile(path.join(OUT, name), s);
    console.log(`  ${name}: ${(s.length / 1e6).toFixed(2)} MB`);
  };
  await write('cards.json', cardsData);
  await write('combos.json', comboData);
  await write('nomes-pt.json', ptNames);
  console.log(`${two.length} combos de 2 cartas, ${three.length} de 3 cartas`, cardsData.troy);
  problems.forEach((p) => console.warn('ATENÇÃO:', p));
}

main().catch((e) => { console.error(e); process.exit(1); });
