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

  if (!env.SMTP_PASSWORD) {
    console.error('pedido: secret SMTP_PASSWORD não configurado');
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
