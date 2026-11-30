import { EmailMessage } from 'cloudflare:email';

const LABELS = {
  pacote: 'Pacote', nome: 'Nome', email: 'E-mail', whatsapp: 'WhatsApp', instagram: 'Instagram',
  comandante: 'Comandante', bracket: 'Bracket', orcamento: 'Orçamento', mesa: 'Mesa',
  link_deck: 'Link do deck', som_da_banda: 'Som da banda (estilo de jogo)',
  cartas_que_tenho: 'Cartas que já tenho', nao_quero: 'Não quero no deck',
  horarios_call: 'Horários pra call', confirmo: 'Confirmou o pagamento',
};

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const b64 = (s) => {
  const bytes = new TextEncoder().encode(s);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
};
const encWord = (s) => `=?UTF-8?B?${b64(s)}?=`;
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

  const raw = [
    `From: ${encWord('Site da Troy')} <${env.PEDIDO_FROM}>`,
    `To: <${env.PEDIDO_TO}>`,
    `Reply-To: <${email}>`,
    `Subject: ${encWord(assunto)}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@pedidos.iamtroy.com.br>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    b64(texto).replace(/.{76}/g, '$&\r\n'),
  ].join('\r\n');

  try {
    await env.PEDIDOS.send(new EmailMessage(env.PEDIDO_FROM, env.PEDIDO_TO, raw));
    return json({ success: true });
  } catch (err) {
    console.error('pedido: falha ao enviar', err);
    return json({ success: false, message: 'falha no envio' }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/pedido') {
      if (request.method !== 'POST') return json({ success: false }, 405);
      return handlePedido(request, env);
    }
    return env.ASSETS.fetch(request);
  },
};
