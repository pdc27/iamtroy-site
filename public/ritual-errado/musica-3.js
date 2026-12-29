// abertura: "No Salão do Rei da Montanha", Edvard Grieg (domínio público), em arranjo próprio.
// O resto (circo, duelo, revanche, despedida) é metal original, composto pro jogo.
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
  };
  const INICIO = 2.4;

  // Show do circo, em Mi menor. Cada texto é um compasso de 16 passos, "nota:passos"
  // (semitons a partir do Mi; x = corda abafada, r = pausa)
  const R1 = 'x:2 x:1 x:1 8:2 x:1 x:1 x:2 x:1 x:1 10:2 7:2';
  const RIFF = [R1, 'x:2 x:1 x:1 8:2 x:1 x:1 5:2 x:1 x:1 3:2 1:2', R1, 'x:2 x:1 x:1 x:2 x:1 x:1 1:3 3:3 6:2'];
  const V1 = '0:3 x:1 x:2 x:1 x:1 8:2 x:1 x:1 7:2 1:2', V2 = '0:3 x:1 x:2 x:1 x:1 10:2 x:1 x:1 8:2 7:2';
  const Q1 = '0:4 r:2 x:1 x:1 0:2 1:2 x:1 x:1 x:2';
  const arpejo = a => [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1, 0, 1, 2, 3].map(i => a[i] + ':1').join(' ');
  const SHOW = [
    { bpm: 126, bat: 'calma', oitava: 12, solo: ['0:2 7:2 12:2 15:2 14:2 12:2 7:2 3:2', '-4:2 3:2 8:2 15:2 12:2 8:2 7:2 3:2', '-7:2 0:2 5:2 12:2 8:2 5:2 3:2 0:2', '-5:2 2:2 7:2 11:2 14:4 11:4'] },
    { bpm: 176, bat: 'galope', riff: [...RIFF, ...RIFF] },
    { bpm: 176, bat: 'galope', riff: [V1, V2, V1, V2] },
    { bpm: 176, bat: 'duplo', oitava: 24, base: [0, 8, 5, 7, 0, 8, 5, 7], solo: ['7:6 8:2 7:4 3:4', '8:6 7:2 3:8', '5:6 7:2 8:4 5:4', '7:4 6:4 2:4 -1:4', '7:6 8:2 10:4 12:4', '12:6 10:2 8:8', '8:4 7:4 5:4 3:4', '2:6 3:2 -1:8'] },
    { bpm: 126, bat: 'lenta', riff: [Q1, '0:4 r:2 x:1 x:1 6:4 5:4', Q1, '1:4 3:4 6:4 7:4'] },
    { bpm: 176, bat: 'galope', oitava: 24, base: [0, 5, 8, 7, 0, 5, 1, 7], dupla: true, solo: ['0:2 2:2 3:2 5:2 7:2 5:2 3:2 2:2', '5:2 7:2 8:2 10:2 12:2 10:2 8:2 7:2', '8:2 10:2 12:2 8:2 7:2 8:2 3:2 7:2', '7:2 6:2 7:2 -1:2 2:2 3:2 2:2 -1:2',
      arpejo([0, 3, 7, 12]), arpejo([5, 8, 12, 17]), arpejo([1, 5, 8, 13]), arpejo([-1, 2, 7, 11])] },
    { bpm: 176, bat: 'duplo', riff: RIFF },
  ];
  // Duelo na taverna: metalcore, um tom abaixo
  const M1 = 'x:1 x:1 12:1 x:1 x:1 11:1 x:1 x:1 8:1 x:1 x:2 1:2 0:2', M2 = 'x:1 x:1 12:1 x:1 x:1 11:1 x:1 x:1 7:1 x:1 x:2 3:2 1:2';
  const D1 = '0:3 r:1 0:1 r:1 0:2 r:4 1:2 r:2', D2 = '0:3 r:1 0:1 r:1 0:2 r:2 0:1 0:1 6:2 r:2';
  const DUELO = [
    { bpm: 148, bat: 'quebrada', riff: [M1, M2, M1, M2] },
    { bpm: 148, bat: 'galope', oitava: 24, base: [0, 8, 3, 10, 0, 8, 3, 7], solo: ['7:6 10:2 12:4 10:4', '8:6 7:2 3:8', '3:6 5:2 7:4 8:4', '10:6 8:2 5:8', '12:6 10:2 12:4 15:4', '12:4 10:4 8:8', '10:6 8:2 7:4 3:4', '2:6 3:2 -1:8'] },
    { bpm: 110, bat: 'lenta', riff: [D1, D2, D1, D2] },
    { bpm: 148, bat: 'duplo', riff: [M1, M2, M1, '1:4 3:4 6:4 7:4'] },
  ];
  // Revanche no porão: mais rápida e mais grave
  const P1 = '0:2 x:2 x:1 x:1 3:2 x:2 x:1 x:1 5:2 3:2', P2 = '0:2 x:2 x:1 x:1 6:2 x:2 x:1 x:1 5:2 1:2';
  const REVANCHE = [
    { bpm: 172, bat: 'galope', riff: [P1, P2, P1, P2] },
    { bpm: 172, bat: 'duplo', oitava: 24, base: [0, 8, 5, 10, 0, 8, 1, 7], solo: ['12:4 11:4 12:4 7:4', '15:6 14:2 12:8', '12:4 8:4 7:4 8:4', '10:4 5:4 10:4 14:4', '12:4 11:4 12:4 7:4', '15:6 14:2 19:8', '17:4 13:4 8:4 5:4', '11:4 14:4 11:8'] },
    { bpm: 118, bat: 'lenta', riff: [D2, '0:4 r:2 3:2 0:4 1:4', D2, '6:4 5:4 3:4 1:4'] },
    { bpm: 172, bat: 'galope', oitava: 24, base: [0, 10, 8, 7], dupla: true, solo: ['0:2 3:2 7:2 3:2 8:2 7:2 3:2 0:2', '2:2 5:2 10:2 5:2 8:2 7:2 5:2 2:2', '3:2 7:2 12:2 7:2 10:2 8:2 7:2 3:2', '7:2 6:2 7:2 8:2 7:2 2:2 3:2 -1:2'] },
    { bpm: 172, bat: 'duplo', riff: [P1, P2, P1, '1:4 3:4 5:4 6:4'] },
  ];
  // Final: cantiga de ninar que vira pancadaria, repete o refrão do duelo e volta a ninar
  const N1 = '0:2 x:1 12:1 x:1 x:1 10:1 x:1 0:2 x:1 8:1 x:1 x:1 7:2', N2 = '0:2 x:1 12:1 x:1 x:1 10:1 x:1 1:3 3:3 6:2', REFRAO = DUELO[1];
  const DESPEDIDA = [
    { bpm: 96, bat: 'calma', oitava: 24, solo: ['7:4 3:2 5:2 7:4 3:4', '8:4 7:2 5:2 3:8', '5:4 3:2 5:2 8:4 5:4', '7:4 6:2 7:2 -1:8'] },
    { bpm: 150, bat: 'quebrada', riff: [N1, N2, N1, N2] },
    { ...REFRAO, bpm: 150 },
    { bpm: 104, bat: 'lenta', riff: [D1, D2, D1, '1:4 3:4 6:4 7:4'] },
    { bpm: 150, bat: 'galope', oitava: 24, base: [0, 8, 5, 7, 0, 8, 3, 7], dupla: true, solo: ['7:2 8:2 7:2 5:2 3:4 7:4', '8:2 10:2 12:2 10:2 8:4 3:4', '5:2 7:2 8:2 7:2 5:4 8:4', '7:2 6:2 7:2 8:2 7:4 2:4', arpejo([0, 3, 7, 12]), arpejo([3, 8, 12, 15]), arpejo([3, 7, 10, 15]), arpejo([-1, 2, 7, 11])] },
    { ...REFRAO, bpm: 150, bat: 'duplo', base: REFRAO.base.slice(4), solo: REFRAO.solo.slice(4) },
    { bpm: 84, bat: 'calma', oitava: 24, solo: ['7:4 5:4 3:4 2:4', '3:4 2:4 0:8'] },
  ];
  const SHOWS = { completa: { partes: SHOW, tom: 0 }, duelo: { partes: DUELO, tom: -2 }, revanche: { partes: REVANCHE, tom: -4 }, despedida: { partes: DESPEDIDA, tom: -2 } };
  const BATERIA = {
    calma: { bumbo: [0, 6], caixa: [8] },
    lenta: { bumbo: [0, 6, 7, 10], caixa: [8] },
    galope: { bumbo: [0, 2, 3, 6, 7, 8, 10, 11, 14], caixa: [4, 12] },
    duplo: { bumbo: [...Array(16).keys()], caixa: [4, 12] },
    quebrada: { bumbo: [0, 1, 3, 6, 7, 9, 10, 14], caixa: [4, 12] },
  };
  const TERCA = { '-1': 2, 0: 3, 2: 5, 3: 7, 5: 8, 6: 9, 7: 10, 8: 12, 10: 14, 12: 15 };

  function montarShow(musica) {
    const rt = [], ld = [], bx = [], dr = [], jogo = [];
    let t = INICIO;
    for (let i = 0; i < 4; i++) dr.push({ t: t - (4 - i) * 0.476, s: 'chimbal' });
    for (const { bpm, bat, riff, solo, base, oitava, dupla } of SHOWS[musica].partes) {
      const c = 15 / bpm;
      const ler = txt => { let s = 0; return txt.split(' ').map(x => { const [n, d] = x.split(':'), o = { s, d: +d, mudo: n === 'x', n: n === 'x' ? 0 : +n, r: n === 'r' }; s += o.d; return o; }).filter(o => !o.r); };
      const tons = solo?.flatMap(x => ler(x).map(o => o.n)), min = tons && Math.min(...tons), faixa = tons && Math.max(...tons) - min + 1;
      dr.push({ t, s: 'prato' });
      (riff || solo).forEach((txt, ci) => {
        const B = BATERIA[bat];
        for (const o of ler(txt)) {
          const q = t + o.s * c, d = o.d * c;
          if (riff) { rt.push({ t: q, n: o.n, d, mudo: o.mudo }); bx.push({ t: q, n: o.n, d }); }
          else {
            ld.push({ t: q, n: o.n + oitava, d, voz: 1 });
            if (dupla && ci < 4) ld.push({ t: q, n: TERCA[o.n] + oitava, d, voz: 2 });
          }
          const l = riff ? (o.mudo ? (o.s ? 1 : 0) : o.n < 2 ? 0 : o.n < 8 ? 1 : 2) : Math.floor(3 * (o.n - min) / faixa);
          if (!B.caixa.includes(o.s)) jogo.push({ t: q, l, s: o.s, ci });
        }
        if (base) for (let s = 0; s < 16; s++) if (s % 4 !== 1) {
          const o = { t: t + s * c, n: base[ci], d: c * (s % 4 ? 1 : 2) };
          rt.push({ ...o, mudo: s % 8 !== 0, fundo: true }); bx.push(o);
        }
        if (!riff && !base) bx.push({ t, n: [0, 8, 5, 7][ci], d: 15 * c });
        for (const s of B.bumbo) dr.push({ t: t + s * c, s: 'bumbo' });
        for (const s of B.caixa) { dr.push({ t: t + s * c, s: 'caixa' }); jogo.push({ t: t + s * c, l: 3, s, ci }); }
        for (let s = 0; s < 16; s += 4) dr.push({ t: t + s * c, s: 'chimbal' });
        t += 16 * c;
      });
      for (let s = 1; s < 4; s++) dr.push({ t: t - s * c, s: 'caixa' });
    }
    rt.push({ t, n: 0, d: 2 }); bx.push({ t, n: 0, d: 2 }); ld.push({ t, n: 24, d: 2, voz: 1 }, { t, n: 31, d: 2, voz: 2 });
    dr.push({ t, s: 'bumbo' }, { t, s: 'caixa' }, { t, s: 'prato' });
    jogo.push({ t, l: 0, s: 0, ci: 0 });
    return { rt, ld, bx, dr, jogo, tom: SHOWS[musica].tom, fim: t + 2.6 };
  }

  function montar(musica) {
    if (SHOWS[musica]) return montarShow(musica);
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
    if (SHOWS[musica]) return montarShow(musica).jogo
      .filter(({ l, s, ci }) => nivel === 'leve' ? s === 0 || (s === 8 && (l === 3 || ci % 2)) || (s === 12 && l === 3) : l === 3 || s === 0 || s === 8 || s === 14 || (s === 6 && ci % 2))
      .sort((a, b) => a.t - b.t).map(({ t, l }) => ({ t, l, st: 0 }));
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

  // Duelo de duplas: 30 de vida por dupla, como no 2HG. Acerto tira deles, erro tira da gente
  const vidas = (total, ok, erros) => ({ nos: Math.max(0, Math.round(30 - 30 * erros / (total * 0.55))), eles: Math.max(1, Math.round(30 - 30 * ok / (total * 0.8))) });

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

  // Onda de pulso, o timbre dos videogames de 8 bits
  function pulso(c, largura) {
    const re = new Float32Array(32);
    for (let i = 1; i < 32; i++) re[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * largura);
    return c.createPeriodicWave(re, new Float32Array(32));
  }

  // Poucos canais fixos, como num chip: um oscilador por nota deixava a gravação 15x mais lenta
  function canal(c, onda, dest, notas) {
    const o = onda instanceof AudioBuffer ? c.createBufferSource() : c.createOscillator(), g = c.createGain(), v = g.gain;
    if (onda instanceof AudioBuffer) { o.buffer = onda; o.loop = true; }
    else if (typeof onda === 'string') o.type = onda;
    else o.setPeriodicWave(onda);
    v.value = 0;
    notas.sort((x, y) => x.t - y.t).forEach((n, i) => {
      const d = Math.min(n.d, (notas[i + 1]?.t ?? 1e9) - n.t - 0.003);
      if (n.hz) o.frequency.setValueAtTime(n.hz, n.t);
      if (n.ate) o.frequency.exponentialRampToValueAtTime(n.ate, n.t + d * 0.8);
      if (n.vibra) {
        o.detune.setValueAtTime(0, n.t);
        for (let q = 0.16, k = 1; q < d; q += 0.045, k = -k) o.detune.setValueAtTime(k * 18, n.t + q);
      }
      v.setValueAtTime(0, n.t); v.linearRampToValueAtTime(n.v, n.t + 0.003);
      v.setValueAtTime(n.v, n.t + d * 0.6); v.linearRampToValueAtTime(0, n.t + d);
    });
    o.connect(g).connect(dest); o.start();
  }

  function tocarShow(g, f, m) {
    const mi = n => 82.41 * 2 ** ((n + m.tom) / 12);
    for (const [c, fundo, vol] of [[g, false, 0.34], [f, true, 0.2]]) {
      const dist = c.createWaveShaper(), corte = c.createBiquadFilter(), saida = c.createGain(), fino = pulso(c, 0.25);
      // Distorção em degraus: 4 bits de volume
      dist.curve = Float32Array.from({ length: 4097 }, (_, i) => Math.round(Math.tanh((i / 2048 - 1) * 6) * 7) / 7);
      corte.type = 'lowpass'; corte.frequency.value = 4200; saida.gain.value = vol;
      dist.connect(corte).connect(saida).connect(c.destination);
      const r = m.rt.filter(n => !!n.fundo === fundo);
      const corda = (som, v, abafada) => r.filter(n => abafada || !n.mudo).map(n => ({ t: n.t, d: n.mudo ? Math.min(n.d * 0.7, 0.075) : n.d * 0.95, hz: mi(n.n + som), v: n.mudo ? abafada : v }));
      canal(c, 'square', dist, corda(0, 0.3, 0.3));
      canal(c, fino, dist, corda(7, 0.2, 0.1));
      canal(c, fino, dist, corda(12, 0.14, 0));
      if (!fundo) for (const voz of [1, 2]) canal(c, fino, c.destination, m.ld.filter(n => n.voz === voz).map(n => ({ t: n.t, d: n.d * 0.95, hz: mi(n.n), v: 0.26, vibra: true })));
    }
    canal(f, 'triangle', f.destination, m.bx.map(n => ({ t: n.t, d: n.d * 0.9, hz: mi(n.n - 12), v: 0.37 })));
    const rb = ruido(f), x = rb.getChannelData(0);
    for (let i = 0; i < x.length; i++) x[i] = x[i - i % 5]; // chiado grosso de 8 bits
    const pecas = (s, o) => m.dr.filter(d => d.s === s).map(d => ({ t: d.t, ...o }));
    for (const [s, freq, d, v] of [['caixa', 900, 0.14, 0.4], ['chimbal', 7000, 0.04, 0.12], ['prato', 4500, 0.9, 0.16]]) {
      const h = f.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = freq; h.connect(f.destination);
      canal(f, rb, h, pecas(s, { d, v }));
    }
    canal(f, 'square', f.destination, pecas('bumbo', { d: 0.075, v: 0.3, hz: 160, ate: 45 }));
    canal(f, 'triangle', f.destination, pecas('caixa', { d: 0.08, v: 0.3, hz: 200 }));
  }

  function tocarAbertura(g, f, m) {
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
  }

  // A guitarra sai separada do resto: quando a pessoa erra, só ela some
  async function gravar(musica) {
    const m = montar(musica), OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, sr = 44100;
    const g = new OC(1, Math.ceil(m.fim * sr), sr), f = new OC(1, Math.ceil(m.fim * sr), sr);
    if (SHOWS[musica]) tocarShow(g, f, m);
    else tocarAbertura(g, f, m);
    const [guitarra, fundo] = await Promise.all([g, f].map(c => new Promise((ok, no) => { c.oncomplete = e => ok(e.renderedBuffer); c.startRendering()?.catch?.(no); })));
    return { guitarra, fundo, fim: m.fim };
  }
  return { montar, notas, julgar, vidas, gravar, ruido, osc, env, JANELA };
})();
