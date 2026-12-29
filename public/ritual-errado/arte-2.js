// Todos os desenhos em SVG. Cada função devolve um texto SVG.
const ARTE = (() => {
  let uid = 0;
  const INK = '#1b1216';
  // Contorno de pelo: elipse com tufos
  function pelo(cx, cy, rx, ry, n, tufo) {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const a = i / n * Math.PI * 2 - Math.PI / 2, m = a - Math.PI / n;
      const x = cx + Math.cos(a) * rx, y = cy + Math.sin(a) * ry;
      const k = 1 + tufo * (i % 2 ? 1 : 0.6);
      d += i ? `Q${(cx + Math.cos(m) * rx * k).toFixed(1)} ${(cy + Math.sin(m) * ry * k).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}` : `M${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    return d + 'Z';
  }

  const GATOS = {
    drogon: { cor: '#f6f0e1', som: '#ddd2bb', olho: '#c9c13a', rx: 88, ry: 64, tufo: 0.16, pata: '#fffaf0', rabo: '#2b2529', orelha: '#2b2529' },
    valente: { cor: '#2c211f', som: '#1d1514', olho: '#f0a92e', rx: 50, ry: 54, tufo: 0.03, pata: '#3a2a25', rabo: '#2c211f', orelha: '#2c211f' },
    skye: { cor: '#9a8468', som: '#7c6850', olho: '#9ccf5a', rx: 54, ry: 56, tufo: 0.04, pata: '#f6f0e1', rabo: '#9a8468', orelha: '#8a745a' },
  };

  function cabeca(q) {
    const g = GATOS[q], id = 'h' + ++uid, f = pelo(0, 0, 50, 42, 22, q === 'drogon' ? 0.12 : 0.02);
    const marcas = {
      drogon: `<path d="M-62-50H-8Q-10-24-24-10Q-44 2-62 6ZM62-50H10Q12-26 26-12Q44 0 62 4Z" fill="#2b2529"/>`,
      valente: `<path d="M4-50Q-2-20 6 4Q24 14 34-4Q30-34 4-50Z" fill="#b8692a"/><path d="M-46 4q12 4 18 20l-14 6zM18 22q12-6 20 0l-8 14z" fill="#8f4f22"/>`,
      skye: `<g stroke="#3b2f26" stroke-width="6" stroke-linecap="round" fill="none"><path d="M-14-42l3 16M0-44v18M14-42l-3 16M-50-6l17 3M-49 8l16-1M50-6l-17 3M49 8l-16-1"/></g><path d="M0-8Q-28 12-20 44H20Q28 12 0-8Z" fill="#f6f0e1"/>`,
    }[q];
    const manchaNariz = q === 'drogon' ? '<path d="M-19 6Q-10-2 1 7Q6 16-4 21Q-18 22-19 6ZM10 15q8-6 13 1q1 9-8 10q-8-2-5-11Z" fill="#1d181b"/>' : '';
    const palpebra = { drogon: 0, valente: 0, skye: 12 }[q];
    const olho = s => `<g class="olho" transform="translate(${s * 20} -6)"><ellipse rx="11.5" ry="12.5" fill="${g.olho}" stroke="${INK}" stroke-width="3"/><ellipse cx="${q === 'valente' ? s * -2 : 0}" cy="1" rx="${q === 'valente' ? 3 : q === 'drogon' ? 8 : 6}" ry="9.5" fill="#0d090b"/><circle cx="3" cy="-4" r="2.6" fill="#fff"/>${palpebra ? `<path d="M-13-14H13V${-13 + palpebra}H-13Z" fill="${q === 'drogon' ? '#2b2529' : g.som}" stroke="${INK}" stroke-width="2.5"/>` : ``}</g>`;
    const boca = {
      drogon: '<path d="M-15 21Q-7 31 1 22Q9 31 18 20" /><path d="M-4 27q5 12 10 0" fill="#e77b86"/>',
      valente: '<path d="M-18 18Q0 34 18 16"/><path d="M-10 23l3 7 4-5M8 24l-2 7-5-4" fill="#fff" stroke-width="2"/>',
      skye: '<path d="M-10 25Q0 17 10 25"/>',
    }[q];
    const sobr = { drogon: '', valente: '<path d="M-34-26L-12-17M34-26L12-17" stroke-width="5" stroke="#0d090b"/>', skye: '<path d="M-33-17L-9-15M33-17L9-15" stroke-width="4"/>' }[q];
    return `<g class="cabeca" stroke-linejoin="round" stroke-linecap="round">
      <g stroke="${INK}" stroke-width="5" fill="${g.orelha}"><path d="M-46-20L-43-66L-10-38Z"/><path d="M46-20L43-66L10-38Z"/></g>
      <path d="M-39-33L-37-53L-20-38ZM39-33L37-53L20-38Z" fill="#c98a8a"/>
      <clipPath id="${id}"><path d="${f}"/></clipPath>
      <path d="${f}" fill="${g.cor}"/><g clip-path="url(#${id})">${marcas}</g><path d="${f}" fill="none" stroke="${INK}" stroke-width="5"/>
      ${olho(-1)}${olho(1)}${manchaNariz}
      <path d="M-5 11H5L0 17Z" fill="${q === 'drogon' ? '#1d181b' : '#c9747a'}" stroke="${INK}" stroke-width="2"/>
      <g fill="none" stroke="${INK}" stroke-width="3.5">${boca}${sobr}</g>
      <path d="M-30 14L-66 8M-30 20L-64 24M30 14L66 8M30 20L64 24" stroke="${q === 'drogon' ? '#a99' : '#e9dcc8'}" stroke-width="2" fill="none"/>
    </g>`;
  }

  // Sentado, com os pés em (0,0)
  function gato(q) {
    const g = GATOS[q], id = 'c' + ++uid, d = pelo(0, -58, g.rx, g.ry, 28, g.tufo);
    const m = {
      drogon: '<path d="M34-124Q104-116 108-60Q74-54 58-74Q38-92 34-124ZM-112-54q40-4 44 24q-14 22-46 22Z" fill="#2b2529"/><path d="M-30-14Q0 4 30-14" stroke="#ddd2bb" stroke-width="5" fill="none"/>',
      valente: '<path d="M-50-70q24-14 34 6q-4 26-34 20ZM14-40q24-16 40 4l-6 30q-26-2-34-34Z" fill="#b8692a"/><path d="M-10-96l16 14-8 18-18-10ZM-20-22l18-6 6 20-18 8Z" fill="#8f4f22"/>',
      skye: '<g stroke="#3b2f26" stroke-width="8" stroke-linecap="round"><path d="M-54-76l22 6M-58-54l24 3M-56-32l22 0M54-76l-22 6M58-54l-24 3M56-32l-22 0"/></g><ellipse cx="0" cy="-54" rx="24" ry="44" fill="#f6f0e1"/>',
    }[q];
    const grosso = q === 'drogon' ? 30 : 15;
    const rabo = 'M' + (g.rx - 16) + '-22Q' + (g.rx + 52) + '-14 ' + (g.rx + 36) + '-74';
    const cy = q === 'drogon' ? -136 : -128;
    return `<g class="gato ${q}"><g class="rabo" fill="none" stroke-linecap="round"><path d="${rabo}" stroke="${INK}" stroke-width="${grosso + 9}"/><path d="${rabo}" stroke="${g.rabo}" stroke-width="${grosso}"/>${q === 'skye' ? `<path d="${rabo}" stroke="#3b2f26" stroke-width="${grosso}" stroke-dasharray="7 13" stroke-linecap="butt"/>` : ''}</g>
      <clipPath id="${id}"><path d="${d}"/></clipPath>
      <path d="${d}" fill="${g.cor}"/><g clip-path="url(#${id})">${m}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="5"/>
      <g fill="${g.pata}" stroke="${INK}" stroke-width="4.5"><ellipse class="pe1" cx="-22" cy="-6" rx="20" ry="12"/><ellipse class="pe2" cx="22" cy="-6" rx="20" ry="12"/></g>
      <path d="M-27-9v7M-18-9v7M18-9v7M27-9v7" stroke="${INK}" stroke-width="2.5"/>
      <g transform="translate(0 ${cy})">${cabeca(q)}</g></g>`;
  }

  // Belzebeto sentado, base em (0,0)
  function demonio() {
    return `<g class="demonio" stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-70-14Q-150 0-146 38M70-14Q150 0 146 38" stroke-width="44"/><path d="M-70-14Q-150 0-146 38M70-14Q150 0 146 38" stroke="#b5302c" stroke-width="33" fill="none"/>
      <path d="M-172 34h50v26h-56ZM172 34h-50v26h56Z" fill="#2a1a20"/>
      <path d="M-96-150Q-122-40-88-2Q0 24 88-2Q122-40 96-150Q0-200-96-150Z" fill="#c93a31"/>
      <path d="M-76-160Q-100-60-78-14Q0 4 78-14Q100-60 76-160L48-168Q0-120-48-168Z" fill="#e9dfc8"/>
      <path d="M-30-60q30 14 60 0M-46-30l12 5M44-32l-10 6" fill="none" stroke="#b9a988" stroke-width="5"/><path d="M-18-92l14 10-12 12 20-2 8 16 4-18 18-2-14-12 6-14-18 8Z" fill="#d6a72c" stroke-width="3"/>
      <path d="M-92-140Q-150-104-116-52Q-90-34-62-46M92-140Q150-104 122-58L96-46" fill="none" stroke-width="42"/><path d="M-92-140Q-150-104-116-52Q-90-34-62-46M92-140Q150-104 122-58L96-46" fill="none" stroke="#c93a31" stroke-width="31"/>
      <path d="M80-64l24-24 16 14-24 26Z" fill="#26202b"/><circle cx="100" cy="-74" r="4" fill="#f0c33c" stroke="none"/>
      <g transform="translate(0 -210)" class="cabeca">
        <path d="M-50-34Q-104-52-98-112Q-70-70-28-60ZM50-34Q104-52 98-112Q70-70 28-60Z" fill="#e8d8ae"/>
        <path d="M-66-6L-108-20L-78 20ZM66-6L108-20L78 20Z" fill="#a92b28"/>
        <path d="M0-66C54-66 76-34 72 6C70 46 38 66 0 66C-38 66-70 46-72 6C-76-34-54-66 0-66Z" fill="#d8443a"/>
        <path d="M-40-62Q-30-96-6-70Q4-104 20-70Q40-92 42-60Q0-78-40-62Z" fill="#231a2b"/>
        <ellipse cx="-27" cy="-8" rx="19" ry="17" fill="#f6e27a"/><ellipse cx="27" cy="-8" rx="19" ry="17" fill="#f6e27a"/>
        <circle cx="-24" cy="0" r="6" fill="${INK}" stroke="none"/><circle cx="30" cy="0" r="6" fill="${INK}" stroke="none"/>
        <path d="M-47-25H-7V-8Q-27-12-47-7ZM47-25H7V-8Q27-12 47-7Z" fill="#a92b28" stroke-width="4"/>
        <path d="M-40 15q12 8 24 2M16 17q12 6 24-2" fill="none" stroke="#8d2222" stroke-width="4"/>
        <path d="M-8 12Q0 20 8 12" fill="none" stroke-width="5"/>
        <path d="M-32 38Q0 26 32 38" fill="none"/><path d="M-22 35l5-13 6 11ZM22 35l-5-13-6 11Z" fill="#fff" stroke-width="3.5"/>
        <path d="M-12 62Q0 98 12 62Z" fill="#231a2b"/>
      </g></g>`;
  }

  // Seu Milho, fantasma pipoqueiro, base em (0,0)
  function milho() {
    return `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M-46 0V-70Q-46-122 0-122Q46-122 46-70V0L30-12L15 0L0-12L-15 0L-30-12Z" fill="#dff0ea"/><path d="M-40-98L-32-140H32L40-98Q0-84-40-98Z" fill="#f6f0e1"/><path d="M-18-94l3-44M4-92v-46M24-95l-4-43" stroke="#c93a31" stroke-width="8"/><ellipse cx="-16" cy="-70" rx="8" ry="11" fill="${INK}"/><ellipse cx="16" cy="-70" rx="8" ry="11" fill="${INK}"/><path d="M-30-48Q-14-62 0-50Q14-62 30-48Q14-38 0-46Q-14-38-30-48Z" fill="#7a5a3a"/><path d="M-9-34Q0-26 9-34" fill="none"/></g>`;
  }
  const cadeira = `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M-27 0V-82H28V0M-27-50H28M-22-82V-150H24V-82" fill="#c93a31"/><rect x="-34" y="-90" width="68" height="16" fill="#e0b23a"/></g>`;

  /* Capítulo 2 */
  // Insônia, baixista vampira, base em (0,0)
  function insonia(baixo = true, dorme = false) {
    return `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-62-236Q-96-120-84-40H84Q96-120 62-236Z" fill="#231a2b"/>
      <path d="M-104 0Q-112-120-44-146H44Q112-120 104 0Z" fill="#3a2a48"/><path d="M-30-146L0-70L30-146Z" fill="#cbb8d6"/><path d="M-30-146L-52-60L-4-20V-70ZM30-146L52-60L4-20V-70Z" fill="#17121b"/>
      <path d="M-34-148L-92-204L-74-120L-40-104ZM34-148L92-204L74-120L40-104Z" fill="#a8252a"/>
      <g class="cabeca" transform="translate(0 -204)"><path d="M-14 40V66H14V40Z" fill="#b7a3c4"/>
        <path d="M0-62C44-62 58-34 54 2C50 34 22 56 0 60C-22 56-50 34-54 2C-58-34-44-62 0-62Z" fill="#cbb8d6"/>
        <path d="M-54-4L-74-26L-58 18ZM54-4L74-26L58 18Z" fill="#cbb8d6"/>
        <ellipse cx="-22" cy="16" rx="17" ry="11" fill="#7d5a94" stroke-width="3"/><ellipse cx="22" cy="16" rx="17" ry="11" fill="#7d5a94" stroke-width="3"/>
        ${dorme ? '<path d="M-38 4Q-22 18-6 4M38 4Q22 18 6 4" fill="none"/>' : `<ellipse cx="-22" cy="4" rx="16" ry="13" fill="#fff"/><ellipse cx="22" cy="4" rx="16" ry="13" fill="#fff"/><circle cx="-20" cy="8" r="5.5" fill="#c9252a" stroke-width="3"/><circle cx="24" cy="8" r="5.5" fill="#c9252a" stroke-width="3"/>
        <path d="M-40-12H-4V4Q-22-2-40 5ZM40-12H4V4Q22-2 40 5Z" fill="#6d4a86" stroke-width="4"/>`}
        <path d="M-5 26l5 4 5-4" fill="none" stroke-width="4"/><path d="M-18 40Q0 34 18 40Q0 50-18 40Z" fill="#6b1424" stroke-width="4"/><path d="M-10 40l4 11 4-10ZM10 40l-4 11-4-10Z" fill="#fff" stroke-width="2.5"/>
        <path d="M0-74C-60-74-78-30-72 30Q-60 60-62 96L-40 70Q-52 10-38-22L0-52L38-22Q52 10 40 70L62 96Q60 60 72 30C78-30 60-74 0-74Z" fill="#17121b"/><path d="M14-68Q46-54 52-16L40-22L6-50Z" fill="#8f3fb5" stroke="none"/></g>
      ${baixo ? `<g transform="translate(-6 -58) rotate(-24)"><path d="M40-9H196V9H40Z" fill="#6e4028"/><path d="M192-15L236-20L246 0L236 16L192 13Z" fill="#17121b"/><path d="M-70-44Q-20-30 20-40L52-14V16L18 40Q-20 28-66 46L-46 2Z" fill="#8f3fb5"/><path d="M-34-4H230M-34 4H230" stroke="#ddd" stroke-width="2"/><path d="M-10-16V16M10-16V16" stroke-width="8"/></g>
      <circle cx="-32" cy="-48" r="17" fill="#cbb8d6"/><circle cx="92" cy="-102" r="17" fill="#cbb8d6"/>` : ''}</g>`;
  }
  // Tíbio, esqueleto baterista, base em (0,0)
  function tibio(baqueta = true) {
    const osso = '#f1ead6', braco = (x1, y1, x2, y2) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke-width="22"/><path d="M${x1} ${y1}L${x2} ${y2}" stroke="${osso}" stroke-width="11"/>`;
    return `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
      <path d="M0-140V0" stroke-width="26"/><path d="M0-140V0" stroke="${osso}" stroke-width="14" stroke-dasharray="10 9" stroke-linecap="butt"/>
      ${[-118, -92, -66].map((y, i) => `<path d="M-${48 - i * 5} ${y + 12}Q0 ${y - 14} ${48 - i * 5} ${y + 12}" stroke-width="20" fill="none"/><path d="M-${48 - i * 5} ${y + 12}Q0 ${y - 14} ${48 - i * 5} ${y + 12}" stroke="${osso}" stroke-width="9" fill="none"/>`).join('')}
      <path d="M-36-140L-84-126L-78-10H-46L-40-60ZM36-140L84-126L78-10H46L40-60Z" fill="#2f5d6e"/><path d="M-70-104l16 4M-68-88l14 3" stroke="#e0b23a"/><circle cx="62" cy="-98" r="9" fill="#e4462f" stroke-width="4"/>
      ${baqueta ? `<g class="braco1">${braco(-74, -118, -112, -86)}${braco(-112, -86, -100, -142)}<path d="M-108-132L-70-214" stroke-width="13"/><path d="M-108-132L-70-214" stroke="#d9a35b" stroke-width="6"/></g>
      <g class="braco2">${braco(74, -118, 114, -90)}${braco(114, -90, 102, -146)}<path d="M108-136L84-204" stroke-width="20"/><path d="M108-136L84-204" stroke="${osso}" stroke-width="10"/><circle cx="78" cy="-210" r="10" fill="${osso}" stroke-width="5"/><circle cx="91" cy="-214" r="10" fill="${osso}" stroke-width="5"/></g>` : ''}
      <g class="cabeca" transform="translate(0 -202)"><path d="M0-66C48-66 66-34 60 2Q58 20 40 26V44H-40V26Q-58 20-60 2C-66-34-48-66 0-66Z" fill="${osso}"/>
        <path d="M-34 38H34V62Q0 78-34 62Z" fill="${osso}"/><path d="M-32 40H32V52Q0 62-32 52Z" fill="#17121b" stroke-width="4"/><path d="M-22 40v9M-8 40v11M8 40v11M22 40v9" stroke="${osso}" stroke-width="7"/>
        <ellipse cx="-24" cy="0" rx="18" ry="20" fill="#17121b"/><ellipse cx="24" cy="0" rx="18" ry="20" fill="#17121b"/><circle cx="-20" cy="-3" r="6" fill="#b7ef2f" stroke="none"/><circle cx="18" cy="4" r="6" fill="#b7ef2f" stroke="none"/>
        <path d="M-6 24L0 13L6 24Z" fill="#17121b" stroke-width="3"/>
        <path d="M-61-22Q0-46 61-22L60-40Q46-68 0-70Q-46-68-60-40Z" fill="#e4462f"/><path d="M58-30L96-46L88-22L100-2L60-18Z" fill="#e4462f"/><path d="M30-62l12 14M36-66l-2 18" stroke-width="4"/></g></g>`;
  }
  const encapuzado = `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-37 0Q-41-98-1-102Q41-98 37 0Z" fill="#4a3a6a"/><path d="M-21-60Q-1-90 21-60Q15-36-1-36Q-17-36-21-60Z" fill="#17121b"/><circle cx="-9" cy="-58" r="4" fill="#b7ef2f" stroke="none"/><circle cx="9" cy="-58" r="4" fill="#b7ef2f" stroke="none"/></g>`;
  const dedo = `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round" fill="#f1ead6"><rect x="-6" y="-14" width="12" height="16" rx="5"/><rect x="-5" y="-28" width="10" height="15" rx="4"/><path d="M-4-27Q0-40 4-27Z"/></g>`;
  const folha = `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><path d="M-58-150H58V-20Q40-4 20-16T-20-14T-58-20Z" fill="#ead9ac"/><text x="0" y="-120" text-anchor="middle" font-family="New Rocker" font-size="22" fill="#a8252a" stroke="none">Contrato</text><path d="M-42-104H42M-42-90H42M-42-76H30M-42-62H42M-42-48H24" stroke="#7a5a3a" stroke-width="4"/><circle cx="34" cy="-34" r="13" fill="#c93a31"/></g>`;
  const caixao = contas => `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M-52 0L-78-210L-44-290H44L78-210L52 0Z" fill="#4d2a1c"/><path d="M-38-14L-60-206L-34-272H34L60-206L38-14Z" fill="#8f3fb5"/><path d="M-26-226Q0-250 26-226V-196Q0-184-26-196Z" fill="#f6f0e1"/>${contas ? `<g stroke="#e6cff2" stroke-width="3.5">${[...Array(15)].map((_, i) => { const x = -36 + (i % 3) * 26, y = -172 + Math.floor(i / 3) * 27; return `<path d="M${x} ${y}v17M${x + 5} ${y}v17M${x + 10} ${y}v17M${x + 15} ${y}v17M${x - 3} ${y + 14}L${x + 18} ${y + 3}"/>`; }).join('')}</g>` : ''}</g>`;
  // Olga, dona da taverna, base em (0,0)
  const olga = () => `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"><path d="M-92 0Q-104-110-52-138H52Q104-110 92 0Z" fill="#a8313c"/><path d="M-54 0V-96H54V0Z" fill="#f6f0e1"/><path d="M-36-138V-98M36-138V-98" stroke="#f6f0e1" stroke-width="10"/>
      <g class="cabeca" transform="translate(0 -186)"><circle cx="0" cy="-74" r="26" fill="#b45a2a"/><path d="M0-62C52-62 72-32 68 6C66 44 36 60 0 60C-36 60-66 44-68 6C-72-32-52-62 0-62Z" fill="#7fae5b"/><path d="M-66-14Q-60-66 0-66Q60-66 66-14Q30-44 0-42Q-30-44-66-14Z" fill="#b45a2a"/>
        <circle cx="0" cy="-4" r="27" fill="#fff"/><circle cx="3" cy="0" r="12" fill="#e0862a"/><circle cx="3" cy="0" r="5" fill="${INK}" stroke="none"/><path d="M-28-8Q0-36 28-8" fill="#5f8a40"/><path d="M-26 38Q0 28 26 36" fill="none"/><path d="M-18 36l4-12 6 9Z" fill="#fff" stroke-width="3"/><circle cx="-69" cy="18" r="7" fill="#e0b23a" stroke-width="3"/><circle cx="69" cy="18" r="7" fill="#e0b23a" stroke-width="3"/></g></g>`;
  // O contador da Troy: mini amp com roletes, base em (0,0)
  function amp(vida = 30, cor = '#d0312d') {
    const n = String(vida).padStart(2, '0');
    return `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><rect x="-66" y="-7" width="22" height="9" fill="#0d0b0c"/><rect x="44" y="-7" width="22" height="9" fill="#0d0b0c"/><rect x="-80" y="-128" width="160" height="124" rx="13" fill="#2b2729"/>
      ${[-20, 20].map((x, i) => `<rect x="${x - 18}" y="-120" width="36" height="46" rx="4" fill="#0d0b0c" stroke-width="3"/><text x="${x}" y="-84" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="42" fill="#fff" stroke="none">${n[i]}</text>`).join('')}
      <g stroke-width="3"><circle cx="-59" cy="-101" r="11" fill="#494246"/><circle cx="59" cy="-101" r="11" fill="#494246"/><path d="M-59-101v-8M59-101l6-6" stroke="#fff"/></g>
      <g font-family="Barlow Semi Condensed" font-weight="700" stroke="none" text-anchor="middle" fill="#cfc6c9"><text x="-59" y="-78" font-size="10">GAIN</text><text x="59" y="-78" font-size="10">VOL</text></g>
      <rect x="-68" y="-66" width="136" height="54" rx="6" fill="#171415" stroke="${cor}" stroke-width="4"/><path d="M-62-56H62M-62-47H62M-62-38H62M-62-29H62M-62-20H62" stroke="#352f31" stroke-width="2.5"/><text x="0" y="-31" text-anchor="middle" font-family="New Rocker" font-size="25" fill="${cor}" stroke="none">Stay Metal</text></g>`;
  }
  const pufe = (x, y, dono) => `<g transform="translate(${x} ${y})"><path d="M-82 0Q-94-64-54-68H54Q94-64 82 0Z" fill="#8f3fb5" stroke="${INK}" stroke-width="6"/>${dono ? `<g transform="translate(0 -56) scale(.72)">${demonio()}</g><g stroke="${INK}" stroke-width="5" transform="translate(0 -96) rotate(-6)"><rect x="-48" y="-30" width="96" height="36" rx="5" fill="#f0b93a"/><text x="0" y="-4" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="24" fill="${INK}" stroke="none">PRÊMIO</text></g>` : ''}</g>`;
  const rivais = () => `<svg viewBox="-215 -300 430 310"><g transform="translate(70 0)">${insonia()}</g><g transform="translate(-92 6)">${tibio()}</g></svg>`;

  const busto = {
    insonia: () => `<svg viewBox="-112 -290 224 184">${insonia(false)}</svg>`,
    tibio: () => `<svg viewBox="-112 -284 224 184">${tibio(false)}</svg>`,
    encapuzado: () => `<svg viewBox="-60 -112 120 100">${encapuzado}</svg>`,
    olga: () => `<svg viewBox="-112 -296 224 184">${olga()}</svg>`,
    milho: () => `<svg viewBox="-70 -152 140 130">${milho()}</svg>`,
    drogon: () => `<svg viewBox="-80 -72 160 128">${cabeca('drogon')}</svg>`,
    valente: () => `<svg viewBox="-80 -72 160 128">${cabeca('valente')}</svg>`,
    skye: () => `<svg viewBox="-80 -72 160 128">${cabeca('skye')}</svg>`,
    demonio: () => `<svg viewBox="-125 -330 250 210">${demonio()}</svg>`,
  };

  const CARTAS = {
    belzebeto: ['Belzebeto, Astro Cansado', 'Tocou trezentos anos em pé no Circo de Brasamarga. Na noite em que pediu uma cadeira, a plateia riu. Ele foi embora no meio da música, e a cidade apagou.', () => `<svg viewBox="-160 -330 320 250">${demonio()}</svg>`],
    valente: ['Valente, Fúria da Prateleira', 'Dizem que a gravidade foi inventada por ela, numa terça-feira, com um copo.', () => `<svg viewBox="-110 -205 220 172">${gato('valente')}</svg>`],
    drogon: ['Drogon, Motor da Cidade', 'Três engenheiros estudaram o gerador de Brasamarga por cem anos. Ele encostou e ficou feliz.', () => `<svg viewBox="-150 -215 300 220">${gato('drogon')}</svg>`],
    skye: ['Skye, Gerente de Tudo', 'O baú tinha três trancas, duas maldições e a Skye. Só a Skye dava medo.', () => `<svg viewBox="-110 -205 220 172">${gato('skye')}</svg>`],
    cadeira: ['A Cadeira do Astro', 'Pronta desde a noite em que ele foi embora. O bilhete embaixo diz: "Desculpa. Senta aí."', () => `<svg viewBox="-110 -165 220 172">${cadeira}</svg>`],
    brasamarga: ['Brasamarga, Cidade Acesa', 'Cada janela acende com uma nota. Quando a música para, a cidade prende a respiração.', () => `<svg viewBox="640 130 560 460">${cenas.praca({ flags: { luz: 1, lampada: 1 } })}</svg>`],
  };

  // Só o porão e a sala final usam: os três moradores novos do sofá
  const sofazinho = () => `<g transform="translate(800 520) scale(.74)">${insonia(false, true)}</g><g transform="translate(1056 520) scale(.7)">${tibio(false)}</g><g transform="translate(925 512) scale(.8)">${demonio()}</g><text x="790" y="300" font-family="New Rocker" font-size="40" fill="#f6f0e1" stroke="${INK}" stroke-width="7" paint-order="stroke">Zzz</text>`;
  CARTAS.contador = ['Mini Amp do Destino', 'Duas cabeças, uma vida só. Quem joga em dupla divide a glória, a culpa e o último pedaço de pizza.', () => `<svg viewBox="-110 -146 220 160">${amp(30)}</svg>`];

  Object.assign(CARTAS, {
    contrato: ['Contrato Eterno', 'A banda toca sem folga, sem férias e sem cadeira. A letra miúda tem letra miúda.', () => `<svg viewBox="-110 -158 220 160">${folha}</svg>`],
    encapuzado: ['Encapuzado da Mesa 3', 'Pensou na jogada por mais de cento e cinquenta anos. Passou a vez.', () => `<svg viewBox="-75 -112 150 112">${encapuzado}</svg>`],
    tibio: ['Tíbio, Osso Duro', 'Já perdeu a baqueta, o dedo e a cabeça. O ritmo, nunca.', () => `<svg viewBox="-165 -290 330 250">${tibio()}</svg>`],
    insonia: ['Insônia, Baixo sem Fim', 'Contou quarenta e um milhões de carneirinhos. Sabe o nome de todos.', () => `<svg viewBox="-160 -290 330 250">${insonia()}</svg>`],
    sofa: ['O Sofá de Três Lugares', 'Cabem um demônio, uma vampira, um esqueleto e todo o pelo do Drogon. É só hoje. Disseram isso ontem também.', () => `<svg viewBox="680 280 500 330">${cenas.sala({ flags: { ritual: 1, disco: 1, banda: 1 } })}</svg>`],
  });

  function portal(x, y, k = 1) {
    return `<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="96" ry="150" fill="#b7ef2f" opacity=".18"/><g transform="scale(1 1.6)"><g class="gira"><path d="${pelo(0, 0, 78, 78, 18, 0.22)}" fill="#b7ef2f" stroke="${INK}" stroke-width="5"/></g></g><ellipse rx="66" ry="112" fill="#4f9a1c"/><ellipse rx="50" ry="90" fill="#1f4a1a"/><ellipse rx="30" ry="60" fill="#0b160c"/><path d="M-40-40Q0-90 40-30M40 40Q0 92-40 34" fill="none" stroke="#dcff7a" stroke-width="7" stroke-linecap="round"/></g>`;
  }

  const listras = (x, y, w, h, n, c) => Array.from({ length: n }, (_, i) => `<rect x="${x + i * w / n}" y="${y}" width="${w / n / 2.4}" height="${h}" fill="${c}"/>`).join('');

  const cenas = {
    sala: s => `
      <rect width="1200" height="700" fill="#59304f"/><g opacity=".35">${listras(0, 0, 1200, 520, 20, '#6d3c5e')}</g>
      <path d="M0 520H1200V700H0Z" fill="#c98953"/><path d="M0 560H1200M0 612H1200M0 664H1200M160 520v40M480 560v52M820 520v40M1040 612v52M260 612v52" stroke="#a96c3c" stroke-width="4"/>
      <rect y="508" width="1200" height="16" fill="#381c31"/>
      <g stroke="${INK}" stroke-width="6"><rect x="730" y="60" width="230" height="200" fill="#f28b3c"/><path d="M733 205L790 170L840 200L900 160L957 190V257H733Z" fill="#8f3450" stroke="none"/><circle cx="880" cy="125" r="28" fill="#ffd75e" stroke="none"/><path d="M845 60V260M730 160H960"/><path d="M700 48H790Q770 180 700 280ZM990 48H900Q920 180 990 280Z" fill="#a8313c"/></g>
      <g transform="rotate(-3 1070 180)" stroke="${INK}" stroke-width="5"><rect x="1010" y="80" width="130" height="180" fill="#17121b"/><path d="M1069 150V92H1081V150L1108 212L1088 216L1075 186L1062 216L1042 212Z" fill="#c93a31"/><path d="M1064 98l5-16h12l5 16Z" fill="#f6f0e1"/><text x="1075" y="248" text-anchor="middle" font-family="New Rocker" font-size="22" fill="#f6f0e1" stroke="none">Stay Metal!</text></g>
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><rect x="50" y="225" width="300" height="20" fill="#8a5433"/>
      ${[...Array(9)].map((_, i) => `<rect x="${62 + i * 13}" y="${152 + (i * 7) % 12}" width="13" height="${72 - (i * 7) % 12}" fill="${['#c93a31', '#e0b23a', '#3c6e8f', '#231a2b', '#7da33a'][i % 5]}" stroke-width="3"/>`).join('')}
      <rect x="50" y="430" width="310" height="140" fill="#6e4028"/><path d="M205 430V570M180 500h12M218 500h12"/>
      <rect x="85" y="392" width="240" height="40" fill="#a8313c"/><ellipse cx="185" cy="390" rx="82" ry="18" fill="${s.flags.disco ? '#17121b' : '#a39aa8'}"/>${s.flags.disco ? '<ellipse cx="185" cy="386" rx="26" ry="6" fill="#b7ef2f" stroke-width="3"/>' : '<circle cx="185" cy="388" r="4" fill="#ccc" stroke-width="2"/>'}<path d="M300 385L292 352L225 382" fill="none" stroke="#ddd" stroke-width="7"/></g>
      ${s.flags.ritual ? portal(540, 370) : '<g stroke="' + INK + '" stroke-width="6"><path d="M560 540V250" stroke="#17121b" stroke-width="10"/><path d="M500 250L530 160H590L620 250Z" fill="#e0b23a"/><ellipse cx="560" cy="545" rx="46" ry="10" fill="#17121b"/></g>'}
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><rect x="730" y="330" width="400" height="190" rx="30" fill="#6f452d"/><path d="M930 334V480"/><rect x="742" y="466" width="376" height="66" rx="14" fill="#8d5b3b"/>${listras(756, 470, 350, 58, 9, '#3a241b')}<rect x="742" y="530" width="376" height="46" fill="#6f452d"/><rect x="690" y="410" width="66" height="170" rx="26" fill="#83523522"/><rect x="690" y="410" width="66" height="170" rx="26" fill="#835235"/><rect x="1104" y="410" width="66" height="170" rx="26" fill="#835235"/></g>
      ${s.flags.banda ? sofazinho() : s.flags.ritual ? `<g transform="translate(925 506) scale(.98)">${demonio()}</g>` : ''}
      <g transform="translate(${s.flags.banda ? '700 628' : '1137 412'}) scale(-.72 .72)">${gato('skye')}</g>
      <g transform="translate(275 226) scale(.72)">${gato('valente')}</g>`,

    praca: s => {
      const l = s.flags.luz;
      return `
      <rect width="1200" height="700" fill="#7c1d2b"/><path d="M0 170Q300 90 620 190T1200 140V460H0Z" fill="#b8342e"/><path d="M0 290Q360 220 700 310T1200 260V520H0Z" fill="#e4622f"/>
      <circle cx="600" cy="230" r="82" fill="#ffc94a"/><circle cx="612" cy="224" r="70" fill="#2a1020"/>
      <path d="M0 520V260l40-60 30 70v60l40-10v-130l36-70 34 80v90l60 20v-90l24-40 30 50v150l70-20v-110l30-50 26 60v170H700l20-190 30-50 24 60v110l60 14V200l40-80 40 90v150l60-30v-100l36-50 30 60v90l60-20V520Z" fill="#3d1026"/>
      <g fill="${l ? '#ffd75e' : '#5d1b31'}">${[[52, 300], [140, 250], [150, 330], [262, 330], [740, 330], [870, 260], [880, 330], [1010, 290], [1110, 330], [380, 360]].map(([x, y]) => `<path d="M${x} ${y}v-16q7-12 14 0v16Z"/>`).join('')}</g>
      <path d="M0 500Q600 470 1200 500V700H0Z" fill="#54203a"/><g stroke="#3d1026" stroke-width="5" fill="none"><path d="M0 548Q600 520 1200 548M0 612Q600 586 1200 612M120 505l-50 200M340 496l-26 210M600 490v210M850 494l30 210M1080 502l60 200"/></g>
      ${portal(80, 420, .75)}
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M232 590V250" stroke-width="20"/><path d="M232 590V250" stroke="#8a7b92" stroke-width="9"/>
      ${s.flags.lampada ? '<path d="M200 604l20-14 18 10 24-12 14 18Z" fill="#e0b23a"/>' : `<path d="M250 262h46v30M276 292h40l12 52h-64Z" fill="${l ? '#ffd75e' : '#4a3a55'}"/>`}
      <path d="M170 250H294" stroke-width="14"/></g><g transform="translate(222 244) scale(.62)">${gato('valente')}</g>
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M372 590V330M488 590V330" stroke="#7a4a2d" stroke-width="14"/><rect x="348" y="310" width="164" height="190" fill="#8a5433"/><path d="M364 326H494V452L462 482L438 462L410 486L364 470Z" fill="#ead9ac"/></g>
      <path d="M400 356l-10-22 24 12h30l24-12-10 22q10 40-29 44q-38-4-29-44Z" fill="#a8313c"/><path d="M382 420H476M388 436H466" stroke="#7a5a3a" stroke-width="7"/>
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><rect x="552" y="430" width="170" height="156" fill="#c93a31"/>${listras(560, 434, 158, 148, 5, '#f0e2bd')}<path d="M558 430V320M716 430V320" stroke-width="10"/><path d="M536 330L560 264H714L738 330Q720 352 704 330Q686 352 670 330Q654 352 637 330Q620 352 603 330Q586 352 570 330Q552 352 536 330Z" fill="#e0b23a"/>${l ? `<g transform="translate(637 424)">${milho()}</g>` : ""}<path d="M585 430q-6-34 14-34q4-18 24-12q18-14 32 4q22-2 20 20q14 4 6 22Z" fill="#fff3c9"/><rect x="540" y="424" width="194" height="16" fill="#7a4a2d"/></g>
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round" class="tenda"><path d="M860 590L880 350L1020 210L1160 350L1186 590Z" fill="${l ? '#d13a34' : '#5e1c2e'}"/><path d="M930 590L948 340L1020 210L1000 590ZM1060 590L1066 330L1020 210L1116 340L1130 590Z" fill="${l ? '#f0e2bd' : '#6d4a52'}"/><path d="M872 360Q895 386 918 356Q945 386 968 352Q1000 384 1020 352Q1046 384 1072 352Q1098 386 1122 356Q1146 386 1170 360" fill="${l ? '#e0b23a' : '#4a2a38'}"/><path d="M964 590Q972 470 1020 420Q1070 470 1078 590Z" fill="${l ? '#ffb43a' : '#160a12'}"/><path d="M1020 210V150L1068 168L1020 186" fill="#b7ef2f"/></g>
      ${l ? `<g fill="#fff3a6">${[...Array(12)].map((_, i) => `<circle cx="${880 + i * 26}" cy="${372 + (i % 2) * 8}" r="6"/>`).join('')}</g>` : ''}
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><rect x="762" y="500" width="96" height="80" rx="8" fill="${l ? '#7da33a' : '#5b5560'}"/><circle cx="792" cy="538" r="19" fill="#26202b"/><path d="M828 520h16M828 536h16M828 552h16M846 500V470h20" fill="none"/><circle cx="792" cy="538" r="6" fill="${l ? '#b7ef2f' : '#777'}" stroke-width="3"/><path d="M858 560Q900 600 940 588" fill="none"/></g>`;
    },

    taverna: s => {
      const f = s.flags, vela = (x, y) => `<g transform="translate(${x} ${y})"><circle r="46" fill="#ffd75e" opacity=".16"/><path d="M-8 0V-20H8V0Z" fill="#f6f0e1" stroke="${INK}" stroke-width="4"/><path d="M0-22Q-9-32 0-44Q9-32 0-22Z" fill="#ff9d3a" stroke="${INK}" stroke-width="3"/></g>`;
      const copo = (x, y, c) => `<path d="M${x - 11} ${y}V${y - 30}H${x + 11}V${y}Z" fill="${c}"/><path d="M${x + 11} ${y - 24}q14 0 0 16" fill="none"/>`;
      const cartas = (x, y, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g})" stroke-width="3">${[-18, 0, 18].map(a => `<rect x="-10" y="-34" width="20" height="30" rx="3" fill="#a8313c" transform="rotate(${a})"/>`).join('')}</g>`;
      return `
      <rect width="1200" height="700" fill="#1f4a4a"/>${listras(0, 0, 1200, 520, 12, '#1a4040')}<path d="M0 0H1200V44H0Z" fill="#4d2a1c"/><path d="M0 44H1200" stroke="${INK}" stroke-width="6"/>
      ${[60, 350, 605, 990].map(x => `<rect x="${x}" y="44" width="26" height="476" fill="#5f3522" stroke="${INK}" stroke-width="5"/>`).join('')}
      <path d="M0 520H1200V700H0Z" fill="#7a4a2d"/><path d="M0 562H1200M0 612H1200M0 662H1200M190 520v42M470 562v50M800 520v42M1050 612v50M300 612v50M650 662v38" stroke="#5c3520" stroke-width="4"/><rect y="510" width="1200" height="14" fill="#331a12"/>
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round">
        <path d="M640 44V84M940 44V84" stroke-width="5"/><path d="M618 84H962L940 122L962 160H618L640 122Z" fill="#a8252a"/><text x="790" y="137" text-anchor="middle" font-family="New Rocker" font-size="43" fill="#f6f0e1" stroke="none">Noite de Duelo</text>
        <rect x="92" y="150" width="236" height="14" fill="#8a5433"/>${[...Array(8)].map((_, i) => `<path d="M${104 + i * 28} 150v-${32 + (i * 11) % 18}q0-8 5-10v-14h8v14q5 2 5 10v${32 + (i * 11) % 18}Z" fill="${['#7da33a', '#c93a31', '#e0b23a', '#8f3fb5', '#3c6e8f'][i % 5]}" stroke-width="4"/>`).join('')}
        <path d="M150 192h130v54H150Z" fill="#231a2b"/><text x="215" y="214" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="17" fill="#f6f0e1" stroke="none">FIADO SÓ</text><text x="215" y="236" text-anchor="middle" font-family="Barlow Semi Condensed" font-weight="700" font-size="17" fill="#f0b93a" stroke="none">DEPOIS DA MORTE</text>
      </g>
      <g transform="translate(205 480) scale(.82)">${olga()}</g>
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><rect x="40" y="412" width="312" height="176" fill="#6e4028"/>${[0, 1, 2].map(i => `<rect x="${58 + i * 96}" y="446" width="82" height="122" rx="6" fill="#8a5433"/>`).join('')}<rect x="26" y="396" width="340" height="24" rx="6" fill="#a96c3c"/>${copo(88, 396, '#e0b23a')}${copo(318, 396, '#7da33a')}</g>
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><rect x="392" y="232" width="196" height="16" fill="#8a5433"/><path d="M412 248v24M568 248v24"/>${f.baralho ? '' : '<rect x="516" y="184" width="62" height="48" rx="5" fill="#3c6e8f"/><path d="M516 200H578" stroke-width="4"/><path d="M547 208l5 8 9 1-6 7 1 9-9-4-9 4 1-9-6-7 9-1Z" transform="translate(219 85) scale(.6)" fill="#f0b93a" stroke-width="3"/>'}</g>
      <g transform="translate(456 232) scale(.7)">${gato('valente')}</g>
      <g stroke="${INK}" stroke-width="5" stroke-linejoin="round">
        <g transform="translate(425 470)">${encapuzado}</g>${f.dedo ? '' : `<g transform="translate(470 494) rotate(80) scale(1.15)">${dedo}</g>`}
        <path d="M506 470Q500 420 516 408Q540 384 566 408Q584 424 578 470Z" fill="#7da33a"/><circle cx="530" cy="424" r="10" fill="#fff" stroke-width="4"/><circle cx="556" cy="424" r="10" fill="#fff" stroke-width="4"/><circle cx="532" cy="427" r="4" fill="${INK}" stroke="none"/><circle cx="554" cy="427" r="4" fill="${INK}" stroke="none"/><path d="M528 446Q542 440 556 446" fill="none"/>
        <path d="M478 482V590M446 592H512" stroke-width="16"/><ellipse cx="482" cy="478" rx="112" ry="22" fill="#a96c3c"/>${cartas(440, 474, -8)}${cartas(532, 476, 8)}</g>${vela(484, 474)}
      ${f.show || f.venceu ? '' : `<g transform="translate(726 506) scale(.92)">${insonia(false)}</g><g transform="translate(886 506) scale(.92)">${tibio(false)}</g>`}
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M700 506V604M914 506V604" stroke-width="22"/><path d="M700 506V604M914 506V604" stroke="#6e4028" stroke-width="12"/><path d="M632 482H982L1008 524H606Z" fill="#a96c3c"/><path d="M606 524H1008V544H606Z" fill="#6e4028"/>
        <path d="M674 490H940L958 516H656Z" fill="#a8252a" stroke-width="4"/>${cartas(722, 506, -4)}${cartas(890, 506, 4)}</g>
      ${f.contador ? `<g transform="translate(806 520) scale(.42)">${amp(30)}</g>` : ''}${vela(646, 498)}${vela(972, 498)}
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><rect x="1032" y="262" width="164" height="16" fill="#8a5433"/><path d="M1052 278v24M1176 278v24"/></g>
      ${f.contador ? '' : `<g transform="translate(1146 262) scale(.55)">${amp(30)}</g>`}
      <g transform="translate(1062 262) scale(-.7 .7)">${gato('skye')}</g>
      ${f.venceu && !f.show ? pufe(1110, 604, 0) : pufe(1110, 604, 1)}
      ${f.venceu ? `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M392 616H510L526 668H376Z" fill="#8f3fb5"/><path d="M404 630H498M398 642H504M390 654H512" stroke="#17121b"/><path d="M392 616L380 552H498L510 616Z" fill="#6e4028"/><circle cx="440" cy="570" r="8" fill="none"/></g>` : ''}
      ${f.baralho ? `<g stroke="${INK}" stroke-width="5" stroke-linejoin="round"><rect x="556" y="612" width="58" height="40" rx="5" fill="#3c6e8f" transform="rotate(-14 585 632)"/>${[[520, 650, -30], [630, 652, 20], [660, 640, 60]].map(([x, y, a]) => `<rect x="${x}" y="${y}" width="22" height="30" rx="3" fill="#a8313c" transform="rotate(${a} ${x} ${y})" stroke-width="3"/>`).join('')}</g>` : ''}`;
    },

    camarim: s => {
      const f = s.flags;
      return `
      <rect width="1200" height="700" fill="#4a2440"/>${[...Array(9)].map((_, l) => [...Array(11)].map((_, c) => (l * 7 + c * 3) % 4 ? '' : `<rect x="${c * 120 - (l % 2) * 60}" y="${l * 58}" width="108" height="48" rx="6" fill="#57304c"/>`).join('')).join('')}
      <path d="M0 520H1200V700H0Z" fill="#6b4a5e"/><path d="M0 566H1200M0 620H1200M160 520v46M520 520v46M860 520v46M320 566v54M700 566v54M1060 566v54" stroke="#513546" stroke-width="4"/><rect y="508" width="1200" height="16" fill="#26101f"/>
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M18 590V250H142V590Z" fill="#231a2b"/><path d="M34 590V270H126V590" fill="#ffd75e"/>${[0, 1, 2, 3, 4].map(i => `<path d="M34 ${566 - i * 48}H126V${590 - i * 48}H34Z" fill="#8a5433"/>`).join('')}
      <rect x="196" y="190" width="220" height="200" rx="10" fill="#6e4028"/><rect x="218" y="212" width="176" height="156" fill="#9cc6cf"/><path d="M236 340L330 230M270 350L350 256" stroke="#d6eef2" stroke-width="9"/>${[...Array(12)].map((_, i) => { const l = i < 5; const x = l ? 216 + i * 45 : i < 8 ? 196 : i < 11 ? 416 : 306, y = l ? 190 : i < 11 ? 236 + ((i - 5) % 3) * 56 : 390; return `<circle cx="${x}" cy="${y}" r="10" fill="#ffe08a" stroke-width="4"/>`; }).join('')}
      <path d="M186 440H426V464H186Z" fill="#a96c3c"/><path d="M200 464V590H224V464M388 464V590H412V464" fill="#6e4028"/><rect x="350" y="406" width="26" height="34" rx="4" fill="#c93a31"/><path d="M382 440v-26q10-16 20 0v26Z" fill="#7da33a"/></g>
      ${f.dedoOk ? '' : `<g transform="translate(300 590) scale(.92)">${tibio(false)}</g>`}
      ${f.fim2 ? '' : `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M470 90H620V560Q650 590 700 584L696 616Q610 630 584 590H470Z" fill="#ead9ac"/><path d="M456 78H634V102H456Z" fill="#a96c3c"/></g><text x="545" y="146" text-anchor="middle" font-family="New Rocker" font-size="30" fill="#a8252a">Contrato</text>${[...Array(18)].map((_, i) => `<path d="M490 ${172 + i * 21}H${600 - (i * 17) % 38}" stroke="#7a5a3a" stroke-width="${i > 10 ? 3 : 6}"/>`).join('')}<circle cx="586" cy="566" r="16" fill="#c93a31" stroke="${INK}" stroke-width="5"/>`}
      <g transform="translate(790 594)">${caixao(f.venceu2)}</g>
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><rect x="896" y="452" width="136" height="140" fill="#231a2b"/><rect x="908" y="340" width="112" height="112" fill="#2f2438"/><circle cx="964" cy="396" r="38" fill="#4b4152"/><circle cx="964" cy="396" r="12" fill="#8f3fb5"/><circle cx="964" cy="522" r="50" fill="#4b4152"/><circle cx="964" cy="522" r="16" fill="#8f3fb5"/></g>
      <g transform="translate(964 340) scale(.7)">${gato('valente')}</g>${f.cabo ? '' : `<path d="M926 334q-34 26 2 44t-8 40q-30 14 6 34" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M926 334q-34 26 2 44t-8 40q-30 14 6 34" fill="none" stroke="#b7ef2f" stroke-width="7" stroke-linecap="round"/>`}
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M1062 590V300Q1122 236 1184 300V590Z" fill="#17121b"/><path d="M1078 590V312Q1122 262 1168 312V590Z" fill="#8f3fb5"/><path d="M1078 590V312Q1098 288 1108 286Q1122 440 1078 590ZM1168 590V312Q1148 288 1138 286Q1124 440 1168 590Z" fill="#5d2a78"/><rect x="1070" y="196" width="104" height="42" rx="6" fill="#17121b"/></g><text x="1122" y="227" text-anchor="middle" font-family="New Rocker" font-size="30" fill="#e4462f">Palco</text>`;
    },

    porao: s => {
      const f = s.flags, zumbi = (x, c, k) => `<g transform="translate(${x} 700) scale(${k})" stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M-46 0V-50Q-46-104 0-104Q46-104 46-50V0Z" fill="${c}"/><path d="M42-20Q70-60 58-116M-42-20Q-72-50-62-104" stroke-width="22" fill="none"/><path d="M42-20Q70-60 58-116M-42-20Q-72-50-62-104" stroke="${c}" stroke-width="12" fill="none"/></g>`;
      return `
      <rect width="1200" height="700" fill="#241433"/>${[0, 1, 2, 3].map(i => `<path d="M${i * 300 + 10} 520V230Q${i * 300 + 150} 40 ${i * 300 + 290} 230V520Z" fill="#34204a" stroke="${INK}" stroke-width="6"/>`).join('')}
      <path d="M430 0H520L640 520H330ZM760 0H850L1010 520H690Z" fill="#d79bff" opacity=".16"/>
      <path d="M0 520H1200V700H0Z" fill="#3b2a4e"/><path d="M0 570H1200M0 630H1200" stroke="#2b1d3b" stroke-width="5"/>
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M14 590V300Q70 246 126 300V590Z" fill="#17121b"/><path d="M28 590V312Q70 268 112 312V590Z" fill="#ffd75e"/><rect x="24" y="210" width="96" height="38" rx="6" fill="#17121b"/><path d="M186 600V420H296V600Z" fill="#6a5a7c"/><path d="M174 402H308V424H174Z" fill="#8575a0"/>
      <path d="M560 44V92M1040 44V92" stroke-width="5"/><path d="M530 92H1070L1050 134L1070 178H530L550 134Z" fill="#17121b"/><path d="M520 548L552 486H1160V600H520Z" fill="#5d3a2b"/><path d="M520 548H1160V604H520Z" fill="#3a2119"/>${[560, 660, 760, 860, 960, 1060].map(x => `<circle cx="${x}" cy="577" r="11" fill="#d79bff" stroke-width="4"/>`).join('')}
      <path d="M1056 486L1034 330L1062 266H1130L1158 330L1136 486Z" fill="#2f2438"/><circle cx="1096" cy="330" r="32" fill="#4b4152"/><circle cx="1096" cy="420" r="36" fill="#4b4152"/><circle cx="1096" cy="330" r="10" fill="#e4462f"/><circle cx="1096" cy="420" r="11" fill="#e4462f"/></g>
      <text x="72" y="238" text-anchor="middle" font-family="New Rocker" font-size="26" fill="#f6f0e1">Camarim</text><text x="800" y="153" text-anchor="middle" font-family="New Rocker" font-size="56" fill="#d79bff">Hora Extra</text>
      ${f.show || f.fim2 ? '' : `<g transform="translate(640 508) scale(.95)">${insonia()}</g><g transform="translate(890 496) scale(.86)">${f.dedoOk ? tibio() : ''}</g><g transform="translate(890 512) scale(.86)">${bateria(true)}</g>`}
      <g transform="translate(222 402) scale(-.66 .66)">${gato('skye')}</g>${f.show ? '' : f.venceu2 && !f.fim2 ? `<g transform="translate(214 640) rotate(74) scale(.62)">${amp(0)}</g>` : `<g transform="translate(278 402) scale(.44)">${amp(30)}</g>`}
      ${pufe(420, 610, !f.fim2)}
      ${zumbi(40, '#5f8a40', .8)}${zumbi(1160, '#5b7f94', .85)}${zumbi(1040, '#7f6a94', .7)}`;
    },

    picadeiro: s => `
      <rect width="1200" height="700" fill="#4a1226"/>${[...Array(12)].map((_, i) => `<path d="M${i * 100} 0H${i * 100 + 50}L${i * 100 + 62} 500H${i * 100 - 12}Z" fill="#7a1f30"/>`).join('')}
      <path d="M0 0H1200V60Q1125 130 1050 60Q975 130 900 60Q825 130 750 60Q675 130 600 60Q525 130 450 60Q375 130 300 60Q225 130 150 60Q75 130 0 60Z" fill="#e0b23a" stroke="${INK}" stroke-width="6"/>
      <path d="M0 480H1200V700H0Z" fill="#c07c3e"/><path d="M0 480Q600 520 1200 480V500Q600 546 0 500Z" fill="#8d5327"/>
      <path d="M520 0H600L700 610H420Z" fill="#fff3a6" opacity=".2"/><ellipse cx="560" cy="606" rx="140" ry="26" fill="#ffe08a" opacity=".5"/>
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M14 590V330Q70 270 126 330V590Z" fill="#ff9d3a"/><path d="M14 590V330Q40 300 66 292Q50 480 14 590ZM126 590V330Q104 304 76 292Q92 480 126 590Z" fill="#d13a34"/>
      <rect x="190" y="470" width="190" height="112" rx="8" fill="#6e4028"/><path d="${s.flags.bau ? 'M190 470L206 400H396L380 470Z' : 'M190 474Q190 420 220 420H350Q380 420 380 474Z'}" fill="#8a5433"/><path d="M190 510H380M224 470V580M346 470V580" stroke="#e0b23a" stroke-width="8"/><rect x="268" y="462" width="36" height="42" fill="#e0b23a"/>${s.flags.bau ? '<path d="M222 470l16-26 40 10 34-14 28 30Z" fill="#ead9ac"/>' : ''}</g>
      <g transform="translate(${s.flags.bau ? '430 590' : '284 424'}) scale(.8)">${gato('skye')}</g>
      ${s.flags.final ? '' : `<g transform="translate(562 602)">${cadeira}</g>`}
      <g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M720 540L760 470H1190V600H720Z" fill="#7a4a2d"/><path d="M720 540H1190V612H720Z" fill="#4d2a1c"/>${[770, 850, 930, 1010, 1090].map(x => `<circle cx="${x}" cy="576" r="11" fill="#ffd75e" stroke-width="4"/>`).join('')}
      <rect x="1050" y="270" width="118" height="210" fill="#231a2b"/><circle cx="1109" cy="325" r="38" fill="#4b4152"/><circle cx="1109" cy="420" r="38" fill="#4b4152"/><circle cx="1109" cy="325" r="12" fill="#c93a31"/><circle cx="1109" cy="420" r="12" fill="#c93a31"/></g>
      ${s.flags.final ? `<g transform="translate(930 480) scale(.85)">${cadeira}${demonio()}</g>` : `<g transform="translate(920 500) scale(.8)">${bateria()}</g>`}
      <g stroke="${INK}" stroke-width="5" stroke-linejoin="round" transform="translate(782 494) rotate(-14)"><path d="M-9-60H9V-190H-9Z" fill="#6e4028"/><path d="M-13-190H13L19-226L-2-218L-20-232Z" fill="#17121b"/><path d="M0-76L34-96L24-48L56 0L12-14L0 10L-12-14L-56 0L-24-48L-34-96Z" fill="#c93a31"/><path d="M-14-30H14M-14-44H14"/></g>`,
  };

  function bateria(osso) {
    return `<g stroke="${INK}" stroke-width="6" stroke-linejoin="round"><path d="M-122 0L-112-150M122 0L112-150" stroke-width="7"/><ellipse cx="-114" cy="-152" rx="54" ry="11" fill="#e0b23a"/><ellipse cx="114" cy="-152" rx="54" ry="11" fill="#e0b23a"/>
      <path d="M-104-104H-34V-60H-104ZM34-104H104V-60H34Z" fill="#c93a31"/><ellipse cx="-69" cy="-104" rx="35" ry="10" fill="#f6f0e1"/><ellipse cx="69" cy="-104" rx="35" ry="10" fill="#f6f0e1"/>
      <circle cx="0" cy="-52" r="54" fill="#c93a31"/><circle cx="0" cy="-52" r="42" fill="#f6f0e1"/></g>${osso ? `<g transform="translate(0 -52) rotate(45)" stroke="${INK}" stroke-width="5" fill="#f1ead6"><rect x="-22" y="-6" width="44" height="12"/><circle cx="-25" cy="-8" r="8"/><circle cx="-25" cy="8" r="8"/><circle cx="25" cy="-8" r="8"/><circle cx="25" cy="8" r="8"/></g>` : `<g transform="translate(0 -48)" fill="#1b1216"><ellipse cy="8" rx="14" ry="12"/><circle cx="-17" cy="-7" r="6.5"/><circle cx="-6" cy="-16" r="6.5"/><circle cx="7" cy="-16" r="6.5"/><circle cx="18" cy="-7" r="6.5"/></g>`}`;
  }

  const baterista = () => `<svg viewBox="-190 -300 380 310"><g transform="translate(0 -56) scale(1.12)">${gato('drogon')}</g>${bateria()}
    <g class="pata p1"><path d="M-70-150L-110-190" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M-70-150L-110-190" stroke="#d9a35b" stroke-width="4"/><circle cx="-66" cy="-148" r="19" fill="#fffaf0" stroke="${INK}" stroke-width="5"/></g>
    <g class="pata p2"><path d="M70-150L110-190" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M70-150L110-190" stroke="#d9a35b" stroke-width="4"/><circle cx="66" cy="-148" r="19" fill="#fffaf0" stroke="${INK}" stroke-width="5"/></g></svg>`;

  return { gato, busto, cenas, baterista, rivais, amp, CARTAS };
})();
