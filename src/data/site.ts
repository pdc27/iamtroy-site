// ====== CONFIGURAÇÃO GERAL DO SITE ======
// Edite aqui links, redes, cupom e apps.

export const site = {
  name: 'Troy',
  domain: 'https://www.iamtroy.com.br',
  tagline: 'Nothing is true, everything is permitted',
  description:
    'Decks de Commander prontos pra copiar, riffs de metal e apps pra jogadores e músicos. Listas completas dos vídeos da Troy, separadas por cor.',
  email: 'troy@iamtroy.com.br',
  coupon: 'TROY',
  social: {
    instagram: 'https://www.instagram.com/iamtroy_27/',
    tiktok: 'https://www.tiktok.com/@iamtroy_27',
    youtube: 'https://www.youtube.com/@iamtroy_27',
  },
  affiliateRef: 'FU9P9UZN',
  // Google Analytics 4 (fluxo "Troy"). Eventos em src/components/Analytics.astro.
  gaId: 'G-Q8HVGC75FM',
};

// ====== E-BOOK SETLIST ======
// Cole aqui o link de checkout da Kiwify (aba "Links" do produto).
// Enquanto estiver vazio, o botão de compra aparece como "em breve".
export const ebook = {
  name: 'Setlist — Deckbuilding de Commander com a Troy',
  price: 'R$ 17,66',
  priceValue: 17.66,
  checkoutUrl: 'https://pay.kiwify.com.br/kOIeG3t',
  services: [
    { tier: 'Pista', name: 'Ajuste', price: 'R$ 66,66', text: 'Eu analiso o seu deck e indico até 10 trocas, por escrito, com o motivo de cada uma.' },
    { tier: 'Camarote', name: 'Setlist completa', price: 'R$ 166,66', text: 'Eu monto o deck do seu comandante do zero, no bracket e no orçamento que você escolher, com a explicação das escolhas.' },
    { tier: 'Backstage', name: 'Backstage', price: 'R$ 266,66', text: 'Setlist completa + 30 minutos de call comigo pra explicar o deck e ensinar a pilotar.' },
  ],
};

// ====== FORMULÁRIO DE PEDIDO (página /pedido, não listada) ======
// Envio pelo próprio Cloudflare (worker/index.js → /api/pedido), via SMTP da Titan.
// Liga quando o secret SMTP_PASSWORD estiver cadastrado no Worker.
// ====== CONTADOR DE VIDA (produto físico, design da Troy) ======
export const contador = {
  name: 'Contador de vida Stay Metal',
  short: 'Contador de vida',
  price: 'R$ 66,66',
  shipping: '+ frete',
  images: [
    { src: '/img/loja/contador-3d.webp', alt: 'Contador de vida em forma de amplificador, preto com o logo Troy e Stay Metal em vermelho' },
    { src: '/img/loja/contador-vida.webp', alt: 'Topo do contador: dois roletes de números entre os knobs Gain e Vol, com a palavra Life' },
    { src: '/img/loja/contador-frente.webp', alt: 'Frente do contador com a grade de amplificador e o logo Troy' },
    { src: '/img/loja/contador-costas.webp', alt: 'Traseira do contador com a mão fazendo o sinal do metal' },
  ],
  text: 'Um amplificador de guitarra em miniatura que marca a sua vida na mesa. Eu criei cada detalhe: a grade com o logo Troy, o Stay Metal na frente e a mão do metal na traseira.',
  points: [
    'Vida no topo, em dois roletes de números, entre os knobs Gain e Vol',
    'Design exclusivo, criado pela Troy',
    'Envio pra todo o Brasil',
  ],
};

export const orderForm = {
  enabled: true,
};

// ====== APPS ======
// TODO(Troy): confirme os links e descrições.
export const apps = [
  {
    id: 'tabs',
    name: 'TABS by Troy',
    url: 'https://tabs.iamtroy.com.br',
    icon: '/img/app-tabs.png',
    kicker: 'App de tablatura',
    tagline: 'Música vira tablatura',
    description:
      'Envie uma música e receba a tablatura em Guitar Pro com todos os instrumentos. Separa guitarra base, riff e solo, detecta a afinação e toca a tab no navegador.',
    cta: 'Abrir o TABS',
  },
  {
    id: 'bandway',
    name: 'BandWay',
    url: 'https://bandway-3d8ff.web.app', // TODO(Troy): trocar pelo domínio oficial quando sair
    icon: '/img/app-bandway.png',
    kicker: 'Gestão de bandas',
    tagline: 'Gerencie sua banda com harmonia',
    description:
      'Organize ensaios, centralize repertórios com tom e BPM, controle cachês e custos e planeje seus shows, tudo num lugar só e sincronizado com a banda inteira.',
    cta: 'Conhecer o BandWay',
  },

];

// App de Magic (fica no menu Magic e na home, não na página de música)
export const twoHG = {
  name: '2HG by Troy',
  url: 'https://2hg.iamtroy.com.br',
  icon: '/img/app-2hg.svg',
  kicker: 'App de Two-Headed Giant',
  tagline: '2HG só com decks precon',
  description:
    'Contador de vida pra dupla, mesas por QR code, ligas, rankings e sinergia entre os precons. Tudo que a mesa de Gigante de Duas Cabeças precisa.',
  cta: 'Abrir o 2HG',
};

// ====== MÚSICA AUTORAL: HURRICANE ======
// TODO(Troy): preencha quando tiver. Campo vazio não aparece no site.
export const hurricane = {
  title: 'Hurricane',
  ep: 'Shattered',
  status: 'Em produção', // ex.: 'Lançamento em 13/03' ou 'Já disponível'
  release: '', // data por extenso, ex.: '13 de março de 2027'
  style: '', // ex.: 'Heavy metal com pegada de metalcore'
  credits: '', // ex.: 'Composição: Troy · Bateria: Fulano · Mix: Ciclano'
  links: [] as { name: string; url: string }[], // ex.: { name: 'Spotify', url: 'https://...' }
};

// ====== ORDO CUSTODUM ======
// Quando a página da Steam abrir, cole o link em steamUrl: o botão principal vira "Adicionar à lista de desejos".
// trailer: link do vídeo no YouTube (aparece no topo da página do jogo).
export const ordo = {
  steamUrl: '',
  trailer: '',
};

// ====== PLAYLIST ======
// "O que eu tô ouvindo" na home. Duas formas:
// 1) Cole em `listening` o link de uma playlist sua (youtube.com ou music.youtube.com, com list=...).
//    Se tiver link, ele tem prioridade.
// 2) Sem link, o site monta a playlist com os clipes oficiais de `mix` (id = código do vídeo
//    depois de watch?v=). Pra trocar uma música, é só trocar a linha.
export const playlist = {
  listening: '',
  title: 'Metalcore no talo',
  mix: [
    { artist: 'Bad Omens', song: 'Just Pretend', id: 'GLRFl26Q92s' },
    { artist: 'I Prevail', song: 'Bad Things', id: '8BMXHQg9WqE' },
    { artist: 'Spiritbox', song: 'Holy Roller', id: 'cWE0sSZ9yLc' },
    { artist: 'Bullet For My Valentine', song: "Tears Don't Fall", id: '9sTQ0QdkN3Q' },
    { artist: 'Architects', song: 'Animals', id: 'jdWhJcrrjQs' },
    { artist: 'Starset', song: 'My Demons', id: 'nkll0StZJLA' },
    { artist: 'Bring Me The Horizon', song: 'Can You Feel My Heart', id: 'QJJYpsA5tv8' },
    { artist: 'Bad Omens', song: 'The Death of Peace of Mind', id: 'ouW_RCAI0sg' },
    { artist: 'I Prevail', song: 'Body Bag', id: 'zEzYKLLUAI4' },
    { artist: 'Spiritbox', song: 'Circle With Me', id: 'I0WzT0OJ-E0' },
    { artist: 'Bullet For My Valentine', song: 'Waking the Demon', id: 'q2I0ulTZWXA' },
    { artist: 'Motionless In White', song: 'Another Life', id: 'Pj2miRJ6bZs' },
    { artist: 'Architects', song: 'Doomsday', id: 'RvWbcK3YQ_o' },
    { artist: 'Starset', song: 'Monster', id: 'Bq6IuZIJhuI' },
    { artist: 'Asking Alexandria', song: 'The Final Episode', id: 'b5D9HWDpNSk' },
    { artist: 'Bad Omens', song: 'Like a Villain', id: 'Aibxit_PpAg' },
    { artist: 'I Prevail', song: 'Gasoline', id: '0Eh4b0Ge-sM' },
    { artist: 'Spiritbox', song: 'Jaded', id: 'EjnZVpVvJ-k' },
    { artist: 'Bullet For My Valentine', song: 'Scream Aim Fire', id: 'gqI-6xag8Mg' },
    { artist: 'Parkway Drive', song: 'Wishing Wells', id: '5uwyvvxNvqQ' },
    { artist: 'Architects', song: 'Gone With the Wind', id: '0d-1ZilyKdw' },
    { artist: 'Starset', song: 'Carnivore', id: '7TkokQjF71Q' },
    { artist: 'Bring Me The Horizon', song: 'Shadow Moses', id: '-k9qDxyxS3s' },
    { artist: 'I Prevail', song: 'Deep End', id: 'QbSX8x6d5fs' },
    { artist: 'Bullet For My Valentine', song: 'Your Betrayal', id: 'IHgFJEJgUrg' },
  ],
  covers: 'https://www.youtube.com/playlist?list=PLIgU_JB-P4lM',
};

// ====== PARCERIAS ======
export const partners = [
  { name: 'Deal Cards', logo: '/img/parceiros/dealcards.webp', url: 'https://www.dealcards.com.br', note: '' },
  { name: 'MagicFinder', logo: '/img/parceiros/magicfinder.webp', url: 'https://www.magicfinder.app/i/FU9P9UZN?utm_source=influencer&utm_medium=affiliate&utm_campaign=fu9p9uzn', note: 'App pra montar e organizar decks. Todas as minhas listas estão lá.' },
  { name: 'NextDraw Card Games', logo: '/img/parceiros/nextdraw.webp', url: 'https://www.nextdraw.com.br', note: '' },
  { name: 'Storm Card Games', logo: '/img/parceiros/storm.webp', url: 'https://mypcards.com/StormCardGames/magic', note: '' },
  { name: 'Mundo Cards', logo: '/img/parceiros/mundocards.webp', url: 'https://mundo.cards/promo/troy', note: '' },
  { name: 'MTG Relics', logo: '/img/parceiros/mtgrelics.webp', url: 'https://mtgrelics.com/tools', note: '' },
  { name: '3D TCG', logo: '/img/parceiros/3dtcg.webp', url: 'https://www.instagram.com/_3dtcg/', note: '' },
  { name: 'Luz Negra Editora', logo: '/img/parceiros/luznegra.webp', url: 'https://luznegra.com.br/2cmww', note: 'Editora dos RPGs Infaernum, Tenebra e Breu.' },
];

