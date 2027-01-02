// Desenha o resultado do Deck Check numa imagem PNG, tudo no aparelho da pessoa.
import { BRACKETS } from './deckcheck-config.js';
import { soundcheck, INSTRUMENTS, ORDER } from './deckcheck-banda.js';

const W = 1080, P = 64, IN = W - P * 2;
const C = { bg: '#0c0a0a', panel: '#1a1414', red: '#6e0c0c', hot: '#ec3b30', text: '#ede5db', muted: '#b3a79d', warn: '#ffb35c', goal: '#5a4a4a' };
const DISPLAY = "'Metal Mania', Impact, sans-serif", BODY = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const front = (n) => n.split(' // ')[0];

const loadImage = (src) => new Promise((ok) => {
  if (!src) return ok(null);
  const i = new Image(), t = setTimeout(() => ok(null), 6000);
  i.crossOrigin = 'anonymous';
  i.onload = () => { clearTimeout(t); ok(i); };
  i.onerror = () => { clearTimeout(t); ok(null); };
  i.src = src;
});

export async function drawResult(r, { artUrls, logoUrl }) {
  const [arts, logo] = await Promise.all([Promise.all(artUrls.map(loadImage)).then((l) => l.filter(Boolean)), loadImage(logoUrl), document.fonts.load(`40px 'Metal Mania'`).catch(() => {})]);
  const canvas = document.createElement('canvas');
  const x = canvas.getContext('2d');

  // Desenha duas vezes: a primeira só pra medir a altura
  const paint = (H) => {
    let y = 0;
    const font = (size, weight = 400, fam = BODY) => { x.font = `${weight} ${size}px ${fam}`; };
    const wrap = (t, max) => {
      const lines = []; let cur = '';
      for (const w of String(t).split(' ')) {
        const next = cur ? `${cur} ${w}` : w;
        if (cur && x.measureText(next).width > max) { lines.push(cur); cur = w; } else cur = next;
      }
      return [...lines, cur];
    };
    const text = (t, { size = 30, weight = 400, color = C.text, fam = BODY, left = P, max = IN, lh = 1.4 } = {}) => {
      font(size, weight, fam); x.fillStyle = color; x.textBaseline = 'alphabetic';
      for (const l of wrap(t, max)) { y += size * lh; x.fillText(l, left, y); }
    };
    const title = (t) => { y += 46; text(t, { size: 46, fam: DISPLAY, lh: 1.15 }); y += 6; };

    x.fillStyle = C.bg; x.fillRect(0, 0, W, H);
    const b = r.bracket.min, B = BRACKETS[b], hero = 430;
    x.fillStyle = C.red; x.fillRect(0, 0, W, hero);
    if (arts.length) {
      const slot = W / arts.length;
      x.save();
      arts.forEach((art, i) => {
        const s = Math.max(slot / art.width, hero / art.height), w = art.width * s, h = art.height * s;
        x.save(); x.beginPath(); x.rect(slot * i, 0, slot, hero); x.clip();
        x.drawImage(art, slot * i + (slot - w) / 2, (hero - h) * 0.25, w, h); x.restore();
      });
      const g = x.createLinearGradient(0, 0, W, 0);
      g.addColorStop(0, C.red); g.addColorStop(0.45, 'rgba(110,12,12,.88)'); g.addColorStop(1, 'rgba(110,12,12,.15)');
      x.fillStyle = g; x.fillRect(0, 0, W, hero); x.restore();
    }
    font(330, 400, DISPLAY); x.fillStyle = C.text; x.fillText(String(b), P, 330);
    y = 90;
    text(r.commanders.map(front).join(' + ') || 'Deck de Commander', { size: 34, weight: 700, left: 290, max: 640, lh: 1.2 });
    y += 8;
    text(`Bracket ${b}: ${B.name}`, { size: 62, fam: DISPLAY, left: 290, max: 700, lh: 1.1 });
    y += 8;
    text(r.strength.plays > b ? `Pela regra é ${b}, mas joga como ${r.strength.plays}.` : `${B.show}. ${B.text}`, { size: 28, left: 290, max: 560 });
    y = Math.max(y, hero);

    const sc = soundcheck(r);
    title('Passagem de som');
    text(sc.verdict, { weight: 700, size: 32 }); y += 8;
    for (const f of sc.fix.slice(0, 3)) { text(f.title, { weight: 700, color: C.warn }); text(f.text, { size: 27 }); y += 10; }
    if (sc.good.length) { text('Já tá soando bem', { weight: 700 }); text(`${sc.good.map((g) => g.title).join('. ')}.`, { size: 27, color: C.muted }); }

    title(`Por que bracket ${b}`);
    for (const c of r.bracket.checks) {
      text(`${c.ok ? '✓' : '!'}  ${c.label}${c.min > 2 ? ` (pede ${c.min}${c.min < 5 ? '+' : ''})` : ''}`, { weight: 700, color: c.ok ? C.text : '#ff8a80' });
      const items = c.combos ? c.combos.map((k) => k.cards.map(front).join(' + ')) : (c.cards ?? []).map(front);
      if (items.length) text(items.slice(0, 8).join(c.combos ? '; ' : ', ') + (items.length > 8 ? ` e mais ${items.length - 8}` : ''), { size: 26, color: C.muted, left: P + 38, max: IN - 38 });
      y += 6;
    }

    if (r.legal.length) {
      title('Confere isso');
      for (const l of r.legal) text(`${l.text} ${l.cards.map(front).join(', ')}`, { size: 28, color: C.warn });
    }

    title('O som da banda');
    text(r.themes.length ? `${Math.round(r.synergy * 100)}% das cartas trabalham pro plano: ${r.themes.map((t) => `${t.name} (${t.count})`).join(', ')}.` : 'Sem um tema dominante.');

    title('A banda completa');
    for (const id of ORDER) {
      const role = r.roles.find((q) => q.id === id), top = Math.max(20, role.count), bx = 530, bw = W - P - bx - 80;
      y += 46;
      font(28, 700); x.fillStyle = C.text; x.fillText(INSTRUMENTS[id] || role.name, P, y);
      if (INSTRUMENTS[id]) { const at = P + x.measureText(`${INSTRUMENTS[id]} `).width; font(24); x.fillStyle = C.muted; x.fillText(role.name, at + 4, y); }
      font(28, 700);
      x.fillStyle = '#000'; x.fillRect(bx, y - 20, bw, 20);
      x.fillStyle = C.goal; x.fillRect(bx + (role.min / top) * bw, y - 20, ((role.max - role.min) / top) * bw, 20);
      x.fillStyle = C.hot; x.fillRect(bx, y - 15, (role.count / top) * bw, 10);
      x.fillStyle = role.status === 'low' ? C.warn : C.text; x.textAlign = 'right'; x.fillText(String(role.count), W - P, y); x.textAlign = 'left';
    }
    y += 14;
    text('Faixa clara: quantidade ideal.', { size: 24, color: C.muted });

    title('O equalizador');
    const max = Math.max(...r.curve, 1), cw = IN / 8, base = y + 230;
    r.curve.forEach((v, i) => {
      const h = (v / max) * 180, cx = P + cw * i + cw / 2;
      x.fillStyle = C.hot; x.fillRect(cx - 38, base - h, 76, h);
      x.textAlign = 'center'; font(26, 700); x.fillStyle = C.text; x.fillText(String(v), cx, base - h - 10);
      font(26); x.fillStyle = C.muted; x.fillText(i === 7 ? '7+' : String(i), cx, base + 34); x.textAlign = 'left';
    });
    y = base + 44;
    text(`Custo médio ${r.avgMv.toFixed(2).replace('.', ',')} · ${r.lands} terrenos (faixa de ${r.landMin} a ${r.landMax})`);

    const miss = r.missing.filter((m) => m.picks.length);
    if (miss.length) {
      title('A audição');
      for (const m of miss) { text(`${INSTRUMENTS[m.id] || m.name}: ${m.picks.map((p) => front(p.name)).join(', ')}`, { size: 28 }); y += 6; }
    }
    if (r.loose.length) {
      title('Cartas soltas');
      text(r.loose.slice(0, 15).map(front).join(', ') + (r.loose.length > 15 ? ` e mais ${r.loose.length - 15}` : ''), { size: 28 });
    }

    y += 56;
    x.fillStyle = C.panel; x.fillRect(0, y, W, 140);
    if (logo) x.drawImage(logo, P, y + 26, 88 * (logo.width / logo.height), 88);
    font(30, 700); x.fillStyle = C.text; x.textAlign = 'right'; x.fillText('iamtroy.com.br/deck-check', W - P, y + 80); x.textAlign = 'left';
    return y + 140;
  };

  canvas.width = W; canvas.height = 10;
  const H = Math.ceil(paint(10));
  canvas.height = H;
  paint(H);
  return new Promise((ok, no) => canvas.toBlob((blob) => (blob ? ok(blob) : no(new Error('canvas'))), 'image/png'));
}
