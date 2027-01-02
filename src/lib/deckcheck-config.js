// ====== REGRAS DO DECK CHECK ======
// Tudo que muda com o tempo (brackets, categorias, metas) fica aqui.
// Mudou aqui algo que não seja texto ou número de meta? Rode `npm run update-deckcheck`.

// Regras oficiais da Wizards, atualização de 14/12/2026:
// https://magic.wizards.com/en/news/announcements/commander-brackets-beta-update-december-14-2026
// Próximas revisões anunciadas: 08/03, 21/06, 04/10 e 13/12 de 2027.
export const RULES_DATE = '14/12/2026';
export const RULES_URL = 'https://magic.wizards.com/en/news/announcements/commander-brackets-beta-update-december-14-2026';

export const BRACKETS = {
  1: { name: 'Exhibition', show: 'Ensaio no quarto', turns: 9, text: 'Tema acima de tudo. A graça é a ideia do deck, não a força.' },
  2: { name: 'Battlecruiser', show: 'Bar da esquina', turns: 8, text: 'Jogo longo e construído aos poucos, com pouca pressão no começo.' },
  3: { name: 'Clash', show: 'Casa de show', turns: 7, text: 'Mais interação, consistência e força. Aqui entram os primeiros Game Changers.' },
  4: { name: 'High-Power', show: 'Estádio', turns: 5, text: 'Deck afiado e explosivo. Combos e turnos extras liberados.' },
  5: { name: 'Unlimited', show: 'Festival competitivo', turns: null, text: 'Sem restrição nenhuma: vale tudo pra ganhar. Inclui o cEDH.' },
};

// Limites por bracket. gc = Game Changers; fast = os de fast mana; turns = cartas de turno extra.
export const LIMITS = {
  2: { gc: 0, fast: 0, turns: 1, combo2: false, landDenial: false },
  3: { gc: 3, fast: 0, turns: 1, combo2: false, landDenial: false },
  4: { gc: 6, fast: 3, turns: Infinity, combo2: true, landDenial: false },
};

// Categorias oficiais dos Game Changers
export const GC_NAMES = { 1: 'Disrupção', 2: 'Tutor', 3: 'Vantagem de recurso', 4: 'Fast mana', 5: 'Peça de combo', 6: 'Game Changer' };
const cat = (n, list) => Object.fromEntries(list.map((c) => [c, n]));
export const GC_CATEGORY = {
  ...cat(1, ['Aura Shards', 'Braids, Cabal Minion', 'Cyclonic Rift', 'Drannith Magistrate', 'Farewell', 'Fierce Guardianship', 'Force of Will', 'Glacial Chasm', 'Grand Arbiter Augustin IV', 'Humility', 'Narset, Parter of Veils', 'Notion Thief', 'Opposition Agent', 'Orcish Bowmasters', "Teferi's Protection", 'Tergrid, God of Fright', 'The Tabernacle at Pendrell Vale']),
  ...cat(2, ['Crop Rotation', 'Demonic Consultation', 'Demonic Tutor', 'Enlightened Tutor', 'Entomb', 'Gamble', 'Gifts Ungiven', 'Imperial Seal', 'Intuition', 'Mystical Tutor', 'Natural Order', 'Survival of the Fittest', 'Tainted Pact', 'Vampiric Tutor', 'Worldly Tutor']),
  ...cat(3, ["Bolas's Citadel", 'Field of the Dead', 'Griselbrand', "Jeska's Will", 'Mana Drain', 'Necropotence', 'Rhystic Study', 'Seedborn Muse', 'Smothering Tithe', 'Sylvan Primordial', 'The One Ring']),
  ...cat(4, ['Ancient Tomb', 'Chrome Mox', "Gaea's Cradle", 'Gemstone Caverns', 'Grim Monolith', "Lion's Eye Diamond", 'Mana Vault', "Mishra's Workshop", 'Mox Amber', 'Mox Diamond', 'Mox Opal', "Serra's Sanctum"]),
  ...cat(5, ['Ad Nauseam', 'Displacer Kitten', "Thassa's Oracle", 'Underworld Breach']),
};

// Cartas que a comunidade marca como "mass land denial" ou "turno extra", mas que só fazem isso
// às vezes, em parte ou pro oponente: viram aviso, não sobem o bracket. (Planeswalkers também.)
export const SOFT_LAND_DENIAL = [
  'Price of Glory', 'Worldslayer', "Thieves' Auction", 'Pox', 'Pox Plague', 'Death Cloud', 'Stoneshaker Shaman', 'Storm Cauldron',
  'Mana Breach', 'Overburden', 'Gilt-Leaf Archdruid', 'Tainted Aether', 'Whims of the Fates', 'Rakdos the Defiler', "Tsabo's Web",
  'Shivan Harvest', 'Equipoise', 'Break the Ice', 'Desolation', 'Razing Snidd', 'Raiding Party', 'Earthlink', 'Drought', 'Curse of the Cabal',
  'Bearer of the Heavens', 'Rumbling Crescendo', 'Razia\'s Purification', 'Zhao, the Moon Slayer', 'Volcanic Awakening',
];
export const SOFT_EXTRA_TURN = [
  'Emrakul, the Promised End', 'Perch Protection', 'Eon Frolicker', "Ugin's Nexus", 'Ichormoon Gauntlet', 'Regenerations Restored', 'Timesifter', 'Seedtime',
];

// Funções do deck. `tags` são do Scryfall Tagger; min/max é a faixa saudável num deck de 100.
export const ROLES = [
  { id: 'ramp', name: 'Ramp', min: 8, max: 14, tags: ['land-ramp', 'mana-rock', 'mana-dork', 'ritual', 'extra-land', 'repeatable-treasures'], not: ['donate-rampant-growth'], why: 'Pedras, criaturas de mana e feitiços que buscam terreno: é o que põe o deck pra jogar antes da mesa.' },
  { id: 'draw', name: 'Compra de cartas', min: 7, max: 16, tags: ['draw-engine', 'burst-draw', 'impulsive-draw'], text: /\byou draw (two|three|four|five|six|seven|X|that many) cards|(^|\n|, |\. |: )draw (two|three|four|five|six|seven|X|that many) cards/i, why: 'Sem gasolina o show para no meio. Conta o que dá mais de uma carta ou compra todo turno.' },
  { id: 'removal', name: 'Interação', min: 7, max: 14, tags: ['spot-removal', 'counterspell'], why: 'Remoção pontual e anulação: a resposta pra ameaça que ia acabar com a mesa.' },
  { id: 'sweeper', name: 'Limpa-mesa', min: 2, max: 5, tags: ['sweeper'], why: 'Pra quando alguém dispara na frente e remoção pontual não resolve.' },
  { id: 'protection', name: 'Proteção', min: 2, max: 10, tags: ['protects-all', 'protects-creature', 'gives-hexproof', 'gives-indestructible'], why: 'Mantém o comandante e as peças principais vivas.' },
  { id: 'recursion', name: 'Recursão', min: 1, max: 12, tags: ['recursion'], not: ['recursion-self'], why: 'Traz de volta o que foi pro cemitério.' },
  { id: 'tutor', name: 'Tutores', min: 0, max: 5, tags: ['tutor-to'], not: ['tutor-land'], why: 'Quanto mais tutor, mais o deck faz sempre a mesma coisa, e mais forte ele joga.' },
  // Novas funções entram sempre no fim: a posição na lista é o que liga a carta à função
  { id: 'finisher', name: 'Finalizadores', min: 2, max: 8, tags: ['overrun', 'alternate-win-condition', 'extra-combat-phase', 'damage-multiplier'], text: /each opponent loses (X|half)|(deals|deal) (X|twice X) damage to each (opponent|player)|deals? [2-9]\d damage|(opponent|player)s? loses? the game|gain control of all creatures|untap all creatures and gain control of them/i, textX: /each opponent loses|damage to (each opponent|each player|any target|each of up to|target player)/i, why: 'O que transforma a mesa montada em vitória.' },
];

// Temas. `pay` = carta que recompensa o tema; `ena` = carta que alimenta o tema.
// need = mínimo de recompensas pra o tema existir (só ter muitos artefatos não faz um deck de artefatos).
export const THEMES = [
  { id: 'tokens', name: 'Fichas', need: 2, pay: ['anthem', 'creature-count-matters', 'token-increaser', 'synergy-token'], ena: ['repeatable-creature-tokens'], payText: /whenever (a|another|one or more)( other)? (nontoken )?creatures?( you control)? enters?( the battlefield)?( under your control)?,/i, enaText: /\bcreates? [^.\n]*creature tokens?/i },
  { id: 'counters', name: 'Marcadores +1/+1', need: 2, pay: ['p1-p1-counters-matter', 'counters-matter', 'repeatable-proliferate'], ena: ['gives-p1-p1-counters', 'repeatable-p1-p1-counters'] },
  { id: 'sacrifice', name: 'Sacrifício', need: 3, pay: ['death-trigger', 'sacrifice-matters'], ena: ['sacrifice-outlet-creature'] },
  { id: 'graveyard', name: 'Cemitério', need: 3, pay: ['reanimate-creature', 'cards-in-graveyard-matter', 'gives-castable-from-graveyard', 'mass-regrowth'], ena: ['mill-self', 'graveyard-fuel'] },
  { id: 'spells', name: 'Mágicas instantâneas e feitiços', need: 6, pay: ['synergy-instant', 'synergy-sorcery', 'copy-spell'], ena: [], enaType: /^(Instant|Sorcery)/ },
  { id: 'artifacts', name: 'Artefatos', need: 6, pay: ['synergy-artifact', 'affinity-for-artifacts'], ena: ['repeatable-artifact-tokens'], enaType: /Artifact/ },
  { id: 'enchantments', name: 'Encantamentos', need: 5, pay: ['synergy-enchantment'], ena: [], enaType: /Enchantment/ },
  { id: 'lands', name: 'Terrenos (landfall)', need: 4, pay: ['landfall', 'land-count-matters'], ena: ['extra-land', 'land-ramp'] },
  { id: 'blink', name: 'Blink', need: 4, pay: [], ena: [], payText: /\b(exile (it|that card|target|another target|any number|up to)[^.]*(\.|,)? ?(then )?return (it|that card|them|those cards) to the battlefield)/i, enaText: /when [^.\n]{0,40}enters,/i },
  { id: 'lifegain', name: 'Ganho de vida', need: 3, pay: ['lifegain-matters'], ena: ['repeatable-lifegain'] },
  { id: 'voltron', name: 'Equipamentos e auras', need: 3, pay: ['synergy-equipment', 'synergy-aura'], ena: [], enaType: /Equipment|Aura/ },
  { id: 'damage', name: 'Dano direto', need: 4, pay: ['damage-multiplier', 'burn-player-each', 'opponent-life-loss-matters'], ena: ['burn-player'] },
  { id: 'wheels', name: 'Descarte e compra forçada', need: 3, pay: ['discard-matters', 'draw-matters', 'draw-hate'], ena: ['wheel', 'discard'] },
  { id: 'mill', name: 'Mill nos oponentes', need: 4, pay: ['mill-opponent'], ena: ['synergy-mill'] },
  { id: 'combat', name: 'Combate', need: 8, pay: ['attacking-matters', 'extra-combat-phase'], ena: ['gives-evasion', 'gives-haste'] },
  { id: 'treasure', name: 'Tesouros', need: 5, pay: ['repeatable-treasures'], ena: ['synergy-treasure'] },
  { id: 'energy', name: 'Energia', need: 4, pay: ['energy-generator'], ena: ['synergy-energy'] },
  { id: 'poison', name: 'Veneno', need: 5, pay: ['poison-mechanics'], ena: ['repeatable-proliferate'] },
  { id: 'theft', name: 'Roubo', need: 5, pay: ['theft'], ena: [] },
  { id: 'clones', name: 'Cópias de criatura', need: 5, pay: ['copy-creature'], ena: [] },
];

// O que cada combo faz, em português. `win` = acaba com o jogo ou destrava recurso infinito.
export const RESULTS = [
  { re: /^win the game|^(target|each|an?) (opponent|player)s? loses? the game/i, label: 'ganha o jogo', win: true },
  { re: /infinite turns/i, label: 'turnos infinitos', win: true },
  { re: /infinite .*mana(?! value)/i, label: 'mana infinita', win: true },
  { re: /infinite (combat )?damage|infinite lifeloss|infinite life loss/i, label: 'dano infinito ou quase', win: true },
  { re: /infinite combat phases/i, label: 'combates infinitos', win: true },
  { re: /infinite .*tokens/i, label: 'fichas infinitas', win: true },
  { re: /infinite card draw|exile your library|infinite looting/i, label: 'compra o deck todo', win: true },
  { re: /infinite mill|infinite self-mill/i, label: 'mill infinito ou quase', win: true },
  { re: /infinite lifegain$/i, label: 'vida infinita', win: true },
  { re: /infinite (untap|storm|magecraft|blinking|proliferate)|infinite copies/i, label: 'ações infinitas', win: false },
  { re: /infinit(e|ely) .*(counters|large|powerful)/i, label: 'criatura gigante', win: false },
  { re: /infinite .*(ETB|LTB|triggers)/i, label: 'gatilhos infinitos', win: false },
  { re: /^lock$/i, label: 'trava a mesa', win: true },
  { re: /mass land denial/i, label: 'destrói terrenos', win: true },
];

export const normalize = (s) =>
  s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/æ/g, 'ae').replace(/œ/g, 'oe').replace(/[’‘`´']/g, '').replace(/[^a-z0-9/]+/g, ' ').replace(/\s*\/+\s*/g, ' // ').trim();
