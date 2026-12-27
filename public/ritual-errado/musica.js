// "No Salão do Rei da Montanha", Edvard Grieg (domínio público), em arranjo próprio.
const RITMO = (() => {
  // [passo, semitom, duração]: passos em colcheias, 8 por compasso
  const A = [
    [[0,0],[1,2],[2,3],[3,5],[4,7],[5,3],[6,7,2]],
    [[0,6],[1,2],[2,6,2],[4,5],[5,1],[6,5,2]],
    [[0,0],[1,2],[2,3],[3,5],[4,7],[5,3],[6,7],[7,12]],
    [[0,10],[1,7],[2,3],[3,7],[4,10,4]],
  ];
  const b1 = [[0,7],[1,9],[2,11],[3,12],[4,14],[5,11],[6,14,2]];
  const B = [b1, [[0,15],[1,11],[2,15,2],[4,14],[5,11],[6,14,2]], b1, [[0,15],[1,11],[2,15,2],[4,14,4]]];
  const K = [
    [[0,0],[3,0],[6,0]], [[0,0],[3,0],[6,1,2]],
    [[0,0],[3,0],[6,0]], [[0,0],[2,0],[4,6,2],[6,5,2]],
  ];
  const MUSICAS = {
    abertura: [{ p: A, bpm: 126, bat: 1 }, { p: K, bpm: 134, bat: 2 }, { p: A, bpm: 164, bat: 3 }],
    completa: [
      { p: A, bpm: 118, bat: 1 }, { p: A, bpm: 128, bat: 1 }, { p: B, bpm: 138, bat: 1 }, { p: K, bpm: 134, bat: 2 },
      { p: A, bpm: 146, bat: 1 }, { p: B, bpm: 154, bat: 1 }, { p: K, bpm: 140, bat: 2 }, { p: A, bpm: 168, bat: 3 },
    ],
  };
  const INICIO = 2.4;

  function montar(musica) {
    const gt = [], bx = [], dr = [];
    let t = INICIO;
    for (let i = 0; i < 4; i++) dr.push({ t: t - (4 - i) * 0.5, s: 'chimbal' });
    for (const { p, bpm, bat } of MUSICAS[musica]) {
      const c = 30 / bpm;
      p.forEach((comp, ci) => {
        for (const [s, n, d = 1] of comp) gt.push({ t: t + s * c, n, d: d * c * 0.92, passo: s, quebra: p === K, base: p === B ? 7 : 0 });
        for (const s of p === K ? comp.map(x => x[0]) : [0, 2, 4, 6]) {
          const raiz = p === B ? 7 : ci === 1 ? (s < 4 ? 6 : 5) : 0;
          bx.push({ t: t + s * c, n: raiz, d: c * 1.6 });
        }
        for (let s = 0; s < 8; s++) {
          const q = t + s * c;
          if (s === 4) dr.push({ t: q, s: 'caixa' });
          if (bat < 3 && s % 2 === 0) dr.push({ t: q, s: 'chimbal' });
          if (bat === 1 && (s === 0 || s === 3 || s === 6)) dr.push({ t: q, s: 'bumbo' });
          if (bat === 2 && comp.some(x => x[0] === s)) dr.push({ t: q, s: 'bumbo' });
          if (bat === 3) { dr.push({ t: q, s: 'bumbo' }, { t: q + c / 2, s: 'bumbo' }); if (s % 2 === 0) dr.push({ t: q, s: 'chimbal' }); }
        }
        t += 8 * c;
      });
    }
    gt.push({ t, n: 0, d: 1.8, passo: 0, base: 0, quebra: true });
    bx.push({ t, n: 0, d: 1.8 });
    dr.push({ t, s: 'bumbo' }, { t, s: 'caixa' });
    return { gt, bx, dr, fim: t + 2.4 };
  }

  // Trilhas 0 a 2 são a guitarra da Troy, a 3 é a pata do Drogon (tempo 3 do compasso)
  function notas(musica, nivel) {
    const { gt, dr } = montar(musica);
    const guita = gt.filter(g => g.passo !== 4 && (g.passo % 2 === 0 || (g.quebra && nivel === 'metal')) && !(nivel === 'leve' && g.passo === 2))
      .map(g => { const r = g.n - g.base; return { t: g.t, l: g.quebra ? (g.n ? 2 : g.passo % 2) : r < 3 ? 0 : r < 6 ? 1 : 2 }; });
    const pata = dr.filter((d, i) => d.s === 'caixa' && i < dr.length - 1).map(d => ({ t: d.t, l: 3 }));
    return [...guita, ...pata].sort((a, b) => a.t - b.t).map(n => ({ ...n, st: 0 }));
  }

  const JANELA = 0.13;
  // st: 0 esperando, 1 acertou, 2 passou
  function julgar(lista, l, t) {
    const n = lista.find(n => n.st === 0 && n.l === l && Math.abs(n.t - t) <= JANELA);
    if (!n) return null;
    n.st = 1;
    return Math.abs(n.t - t) <= 0.055 ? 'perfeito' : 'boa';
  }

  function ruido(c) {
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }
  const hz = n => 123.47 * 2 ** (n / 12);
  function env(c, t, d, v, dest) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + 0.006);
    g.gain.setValueAtTime(v, t + d * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    g.connect(dest);
    return g;
  }
  function osc(c, tipo, f, t, d, v, dest) {
    const o = c.createOscillator(); o.type = tipo; o.frequency.value = f;
    o.connect(env(c, t, d, v, dest)); o.start(t); o.stop(t + d + 0.02);
    return o;
  }

  // A guitarra sai separada do resto: quando a pessoa erra, só ela some
  async function gravar(musica) {
    const m = montar(musica), OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = 44100;
    const g = new OC(1, Math.ceil(m.fim * sr), sr), f = new OC(1, Math.ceil(m.fim * sr), sr);
    const dist = g.createWaveShaper(), corte = g.createBiquadFilter(), saida = g.createGain();
    dist.curve = Float32Array.from({ length: 1024 }, (_, i) => Math.tanh((i / 511.5 - 1) * 5));
    corte.type = 'lowpass'; corte.frequency.value = 3600; saida.gain.value = 0.34;
    dist.connect(corte).connect(saida).connect(g.destination);
    for (const n of m.gt) {
      const o = n.quebra ? -12 : 0;
      osc(g, 'sawtooth', hz(n.n + o), n.t, n.d, 0.3, dist);
      osc(g, 'square', hz(n.n + o + 7), n.t, n.d, 0.12, dist);
      if (!n.quebra) osc(g, 'square', hz(n.n + 12), n.t, n.d, 0.22, saida);
    }
    for (const n of m.bx) osc(f, 'triangle', hz(n.n - 12), n.t, n.d, 0.42, f.destination);
    const rb = ruido(f);
    const chiado = (t, d, v, freq) => {
      const s = f.createBufferSource(), h = f.createBiquadFilter();
      s.buffer = rb; h.type = 'highpass'; h.frequency.value = freq;
      s.connect(h).connect(env(f, t, d, v, f.destination)); s.start(t, Math.random() * 0.5, d + 0.02);
    };
    for (const d of m.dr) {
      if (d.s === 'bumbo') osc(f, 'sine', 150, d.t, 0.16, 0.7, f.destination).frequency.exponentialRampToValueAtTime(42, d.t + 0.12);
      if (d.s === 'caixa') { chiado(d.t, 0.17, 0.36, 1400); osc(f, 'triangle', 190, d.t, 0.1, 0.3, f.destination); }
      if (d.s === 'chimbal') chiado(d.t, 0.05, 0.12, 7500);
    }
    const [guitarra, fundo] = await Promise.all([g, f].map(c => new Promise((ok, no) => { c.oncomplete = e => ok(e.renderedBuffer); c.startRendering()?.catch?.(no); })));
    return { guitarra, fundo, fim: m.fim };
  }
  return { montar, notas, julgar, gravar, ruido, osc, env, JANELA };
})();
