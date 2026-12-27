// Vídeos longos do canal da Troy, lidos dos feeds RSS públicos do YouTube (sem chave de API).
// Usado no build do site (src/pages/index.astro) e no Worker (/api/videos), que mantém a
// lista atualizada entre um deploy e outro.

export const CHANNEL_ID = 'UCFCMmOjR9mlPtCbpJrcKQFQ';
export const SETLIST_PLAYLIST = 'PLaK2xsosgGnY';
// "UULF" + id do canal = só os vídeos longos (sem Shorts e sem lives).
const LONG_FEED = `https://www.youtube.com/feeds/videos.xml?playlist_id=UULF${CHANNEL_ID.slice(2)}`;
const SETLIST_FEED = `https://www.youtube.com/feeds/videos.xml?playlist_id=${SETLIST_PLAYLIST}`;

// Assuntos que não entram no site (a Troy não faz mais conteúdo de RPG).
const HIDE = /\bRPG\b|D&D|D&amp;D|paranormal/i;

const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

export function parseFeed(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => {
    const get = (re) => (e.match(re) || [])[1] || '';
    return {
      id: get(/<yt:videoId>([^<]+)</),
      title: decode(get(/<title>([^<]*)</)).trim(),
      published: get(/<published>([^<]+)</),
      views: Number(get(/views="(\d+)"/)) || 0,
      short: e.includes('/shorts/'),
    };
  }).filter((v) => v.id && !v.short);
}

// Junta os dois feeds: marca o que é da série Setlist e devolve do mais novo pro mais antigo.
export async function fetchVideos(fetcher = fetch) {
  const [longXml, setXml] = await Promise.all(
    [LONG_FEED, SETLIST_FEED].map(async (u) => {
      const r = await fetcher(u, { headers: { 'User-Agent': 'Mozilla/5.0 (iamtroy.com.br)' } });
      if (!r.ok) throw new Error(`YouTube feed ${r.status}`);
      return r.text();
    }),
  );
  const setlistIds = new Set(parseFeed(setXml).map((v) => v.id));
  const byId = new Map();
  for (const v of [...parseFeed(setXml), ...parseFeed(longXml)]) {
    if (!byId.has(v.id) && !HIDE.test(v.title)) byId.set(v.id, { ...v, setlist: setlistIds.has(v.id) });
  }
  const list = [...byId.values()].sort((a, b) => (a.published < b.published ? 1 : -1));
  if (!list.length) throw new Error('Feed vazio');
  return list.map(({ short, ...v }) => v);
}
