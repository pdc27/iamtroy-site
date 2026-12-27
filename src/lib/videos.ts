// Seção "No canal" da home: o mesmo HTML é gerado no build e, no navegador,
// refeito com a lista fresca do /api/videos (assim um vídeo novo aparece sem precisar de deploy).
export interface Video { id: string; title: string; published: string; views: number; setlist: boolean }

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const date = (iso: string) =>
  new Date(iso).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/Sao_Paulo' }).replace(/\./g, '');
const isNew = (iso: string, now = Date.now()) => now - new Date(iso).getTime() < 8 * 864e5;
const thumb = (id: string, size = 'hqdefault') => `https://i.ytimg.com/vi/${id}/${size}.jpg`;

// Destaque = episódio mais recente da Setlist (ou o vídeo mais novo); depois os outros mais recentes.
export function pickVideos(list: Video[], n = 4) {
  const featured = list.find((v) => v.setlist) ?? list[0];
  return { featured, rest: list.filter((v) => v.id !== featured.id).slice(0, n) };
}

const tags = (v: Video) =>
  (v.setlist ? '<span class="yt-tag">Setlist</span>' : '') + (isNew(v.published) ? '<span class="yt-tag yt-tag--new">Novo</span>' : '');

export function renderVideos(list: Video[]) {
  if (!list.length) return '';
  const { featured: f, rest } = pickVideos(list);
  return `
  <div class="yt-feat" data-id="${f.id}">
    <button type="button" class="yt-feat__play" aria-label="Assistir: ${esc(f.title)}">
      <img src="${thumb(f.id, 'maxresdefault')}" alt="" width="1280" height="720" loading="lazy" onerror="this.onerror=null;this.src='${thumb(f.id, 'hqdefault')}'" />
      <span class="yt-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="34" height="34"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span>
    </button>
    <div class="yt-feat__info">
      <div class="yt-tags">${tags(f)}</div>
      <h3 class="yt-feat__title">${esc(f.title)}</h3>
      <time datetime="${f.published}">${date(f.published)}</time>
    </div>
  </div>
  <ol class="yt-list">${rest.map((v) => `
    <li><a class="yt-item" href="https://www.youtube.com/watch?v=${v.id}" data-id="${v.id}" data-title="${esc(v.title)}" data-date="${v.published}" data-setlist="${v.setlist}" target="_blank" rel="noopener">
      <span class="yt-item__thumb"><img src="${thumb(v.id)}" alt="" width="480" height="360" loading="lazy" /><span class="yt-play yt-play--sm" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M8 5v14l11-7z" fill="currentColor"/></svg></span></span>
      <span class="yt-item__body"><span class="yt-tags">${tags(v)}</span><span class="yt-item__title">${esc(v.title)}</span><time datetime="${v.published}">${date(v.published)}</time></span>
    </a></li>`).join('')}
  </ol>`;
}
