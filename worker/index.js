import { WorkerMailer } from 'worker-mailer';

const LABELS = {
  pacote: 'Pacote', nome: 'Nome', email: 'E-mail', whatsapp: 'WhatsApp', instagram: 'Instagram',
  comandante: 'Comandante', bracket: 'Bracket', orcamento: 'Orçamento', mesa: 'Mesa',
  link_deck: 'Link do deck', som_da_banda: 'Som da banda (estilo de jogo)',
  cartas_que_tenho: 'Cartas que já tenho', nao_quero: 'Não quero no deck',
  horarios_call: 'Horários pra call', confirmo: 'Confirmou o pagamento',
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const clean = (s, max = 4000) => String(s ?? '').replace(/\r/g, '').trim().slice(0, max);
const oneLine = (s) => clean(s, 200).replace(/\n/g, ' ');

async function handlePedido(request, env) {
  const origin = request.headers.get('origin');
  if (origin && !/^https:\/\/(www\.)?iamtroy\.com\.br$/.test(origin)) return json({ success: false }, 403);

  let form;
  try { form = await request.formData(); } catch { return json({ success: false, message: 'formato inválido' }, 400); }

  // Honeypot: robô preencheu o campo escondido → finge sucesso e descarta.
  if (form.get('botcheck')) return json({ success: true });

  const nome = oneLine(form.get('nome'));
  const email = oneLine(form.get('email'));
  if (!nome || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ success: false, message: 'Preencha nome e e-mail válidos.' }, 400);
  }

  const linhas = [];
  for (const [key, label] of Object.entries(LABELS)) {
    const v = clean(form.get(key));
    if (v) linhas.push(`${label}:\n${v}\n`);
  }
  const texto = `Novo pedido de deck pelo site\n\n${linhas.join('\n')}`;
  const pacote = oneLine(form.get('pacote')) || 'pacote';
  const assunto = `Novo pedido: ${pacote} — ${nome}`;

  return sendMail(env, { nome, email, assunto, texto, tag: 'pedido' });
}

async function sendMail(env, { nome, email, assunto, texto, tag }) {
  if (!env.SMTP_PASSWORD) {
    console.error(`${tag}: secret SMTP_PASSWORD não configurado`);
    return json({ success: false, message: 'envio não configurado' }, 503);
  }
  try {
    const mailer = await WorkerMailer.connect({
      host: env.SMTP_HOST,
      port: Number(env.SMTP_PORT),
      secure: true,
      credentials: { username: env.SMTP_USER, password: env.SMTP_PASSWORD },
      authType: ['plain', 'login'],
      socketTimeoutMs: 15000,
      responseTimeoutMs: 15000,
    });
    await mailer.send({
      from: { name: 'Site da Troy', email: env.SMTP_USER },
      to: env.PEDIDO_TO,
      reply: { name: nome, email },
      subject: assunto,
      text: texto,
    });
    await mailer.close?.();
    return json({ success: true });
  } catch (err) {
    console.error(`${tag}: falha ao enviar`, err);
    return json({ success: false, message: 'falha no envio' }, 502);
  }
}

// Recados do site: sugestão de comandante, lista do Ordo Custodum e "fala comigo".
const RECADO = {
  sugestao: { assunto: 'Sugestão de comandante', campos: { comandante: 'Comandante sugerido', mensagem: 'Por quê' } },
  ordo: { assunto: 'Lista do Ordo Custodum', campos: { mensagem: 'Recado' } },
  recado: { assunto: 'Recado pelo site', campos: { mensagem: 'Mensagem' } },
  contador: { assunto: 'Pedido de contador de vida', campos: { quantidade: 'Quantidade', cep: 'CEP', whatsapp: 'WhatsApp', mensagem: 'Observação' } },
};

async function handleRecado(request, env) {
  const origin = request.headers.get('origin');
  if (origin && !/^https:\/\/(www\.)?iamtroy\.com\.br$/.test(origin)) return json({ success: false }, 403);

  let form;
  try { form = await request.formData(); } catch { return json({ success: false, message: 'formato inválido' }, 400); }
  if (form.get('botcheck')) return json({ success: true });

  const tipo = RECADO[form.get('tipo')] ? form.get('tipo') : 'recado';
  const cfg = RECADO[tipo];
  const nome = oneLine(form.get('nome')) || 'Sem nome';
  const email = oneLine(form.get('email'));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ success: false, message: 'Coloca um e-mail válido.' }, 400);
  }
  const linhas = [`Nome:\n${nome}\n`, `E-mail:\n${email}\n`];
  for (const [key, label] of Object.entries(cfg.campos)) {
    const v = clean(form.get(key), 2000);
    if (v) linhas.push(`${label}:\n${v}\n`);
  }
  if (tipo === 'sugestao' && !clean(form.get('comandante'))) {
    return json({ success: false, message: 'Qual comandante?' }, 400);
  }
  if (tipo === 'contador') {
    if (oneLine(form.get('cep')).replace(/\D/g, '').length !== 8) return json({ success: false, message: 'Confere o CEP (8 números).' }, 400);
  }
  const destaque = tipo === 'sugestao' ? ` — ${oneLine(form.get('comandante'))}`
    : tipo === 'contador' ? ` — CEP ${oneLine(form.get('cep'))}` : '';
  return sendMail(env, {
    nome, email, tag: `recado:${tipo}`,
    assunto: `${cfg.assunto}${destaque} (${nome})`,
    texto: `${cfg.assunto} pelo site\n\n${linhas.join('\n')}`,
  });
}

import { fetchVideos } from './youtube.js';
import { fetchDeck } from './deck.js';

// Lista de vídeos do canal, guardada no cache da Cloudflare por 30 min.
async function handleVideos(request, ctx) {
  const cache = caches.default;
  const key = new Request(new URL('/api/videos', request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  try {
    const list = await fetchVideos();
    const res = new Response(JSON.stringify(list), {
      headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=1800' },
    });
    ctx.waitUntil(cache.put(key, res.clone()));
    return res;
  } catch {
    return json({ success: false }, 502);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/pedido') {
      if (request.method !== 'POST') return json({ success: false }, 405);
      return handlePedido(request, env);
    }
    if (url.pathname === '/api/videos') {
      if (request.method !== 'GET') return json({ success: false }, 405);
      return handleVideos(request, ctx);
    }
    if (url.pathname === '/api/deck') {
      if (request.method !== 'GET') return json({ success: false }, 405);
      const { status, body } = await fetchDeck(url.searchParams.get('url') ?? '');
      const res = json(body, status);
      res.headers.set('cache-control', 'no-store');
      return res;
    }
    if (url.pathname === '/api/recado') {
      if (request.method !== 'POST') return json({ success: false }, 405);
      return handleRecado(request, env);
    }
    // Página de RPG saiu do site (dez/2026): manda pra home.
    if (url.pathname === '/rpg' || url.pathname === '/rpg.html') {
      return Response.redirect(`${url.origin}/`, 301);
    }
    return env.ASSETS.fetch(request);
  },
};
