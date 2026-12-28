// Busca a lista de um deck público a partir do link, pro Deck Check. Nada é salvo:
// o Worker lê, devolve pro navegador da pessoa e esquece.
//
// O endereço buscado é sempre remontado a partir do id, nunca é o link que a pessoa colou.
// Moxfield: bloqueia servidores sem chave de API (suporte: support@moxfield.com). Quando a Troy
// tiver a chave, é só acrescentar um item em SITES. Até lá a página mostra como copiar a lista.

const UA = { 'User-Agent': 'iamtroy-deckcheck/1.0 (+https://www.iamtroy.com.br/deck-check)' };
const MAX_CARDS = 400;

const toText = (name, commanders, cards) => {
  const line = (c) => `${c.q} ${String(c.n).replace(/[\r\n]+/g, ' ')}`;
  const isCmd = new Set(commanders);
  const head = cards.filter((c) => isCmd.has(c.n)), rest = cards.filter((c) => !isCmd.has(c.n));
  return { name: String(name ?? '').slice(0, 120), text: [...(head.length ? ['Commander', ...head.map(line), ''] : []), 'Deck', ...rest.map(line)].join('\n') };
};

const SITES = [
  {
    match: (u) => /(^|\.)archidekt\.com$/.test(u.hostname) && u.pathname.match(/^\/(?:api\/)?decks\/(\d{1,12})(?:\/|$)/),
    url: (id) => `https://archidekt.com/api/decks/${id}/`,
    async read(res) {
      const d = await res.json();
      const out = new Set((d.categories ?? []).filter((c) => !c.includedInDeck).map((c) => c.name));
      const premier = new Set(['Commander', ...(d.categories ?? []).filter((c) => c.isPremier).map((c) => c.name)]);
      // no Archidekt, a primeira categoria da carta é a que vale
      const cards = (d.cards ?? []).filter((c) => !c.deletedAt && c.card?.oracleCard?.name && !out.has(c.categories?.[0]));
      return toText(d.name, cards.filter((c) => premier.has(c.categories?.[0])).map((c) => c.card.oracleCard.name),
        cards.map((c) => ({ n: c.card.oracleCard.name, q: c.quantity })));
    },
  },
  {
    match: (u) => /(^|\.)magicfinder\.app$/.test(u.hostname) && u.pathname.match(/\/deck\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:\/|$)/i),
    url: (id) => `https://magicfinder.app/deck/${id}`,
    async read(res) {
      const m = (await res.text()).match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
      const d = m && JSON.parse(m[1]).props?.pageProps?.deck;
      if (!d) return null;
      return toText(d.name, d.commanders ?? [], (d.cards ?? []).map((c) => ({ n: c.name, q: c.quantity })));
    },
  },
];

/** Devolve { status, body }. body.code: link | manual | privado | fora */
export async function fetchDeck(link, fetcher = fetch) {
  const fail = (status, code) => ({ status, body: { success: false, code } });
  let u;
  try { u = new URL(String(link).slice(0, 500)); } catch { return fail(400, 'link'); }
  for (const site of SITES) {
    const m = site.match(u);
    if (!m) continue;
    try {
      const res = await fetcher(site.url(m[1]), { headers: UA, signal: AbortSignal.timeout(10000) });
      if ([401, 403, 404].includes(res.status)) return fail(404, 'privado');
      if (!res.ok) return fail(502, 'fora');
      const deck = await site.read(res);
      if (!deck || deck.text.split('\n').length < 3 || deck.text.split('\n').length > MAX_CARDS) return fail(404, 'privado');
      return { status: 200, body: { success: true, ...deck } };
    } catch { return fail(502, 'fora'); }
  }
  return fail(422, 'manual');
}
