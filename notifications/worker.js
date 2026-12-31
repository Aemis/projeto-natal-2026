// Cloudflare Worker. As credenciais ficam nos secrets do Worker.
const origin = 'https://aemis.github.io';
const names = new Set(['Ana Flávia', 'Luzia', 'Lucas', 'Murilo', 'Rafaele', 'Genilson', 'Cecília']);
const release = Date.parse('2026-12-31T10:30:00-03:00');

export default {
  async fetch(request, env) {
    const reply = status => new Response(null, {
      status, headers: {'Access-Control-Allow-Origin': origin, 'Cache-Control': 'no-store'}
    });
    if (request.method !== 'POST' || request.headers.get('Origin') !== origin ||
        new URL(request.url).pathname !== '/abertura' || Date.now() < release) return reply(403);
    const ip = request.headers.get('CF-Connecting-IP');
    if (!ip || !/^[a-f0-9:.]{2,45}$/i.test(ip)) return reply(400);
    if (Number(request.headers.get('Content-Length')) > 100) return reply(413);
    const name = await request.text();
    if (!names.has(name)) return reply(400);
    if (!env.RESEND_API_KEY) return reply(503);
    const time = new Date().toLocaleString('pt-BR', {timeZone:'America/Sao_Paulo'});
    try {
      if (!(await env.LIMIT.limit({key:ip})).success) return reply(429);
      const result = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type':'application/json'},
        body: JSON.stringify({
          from: 'Cartas de Natal <onboarding@resend.dev>', to: ['lecmsena@gmail.com'],
          subject: '💌 Carta aberta — ' + name,
          text: 'A carta de ' + name + ' foi aberta pelo botão Play.\nHorário de Brasília: ' + time +
            '\nIP da conexão: ' + ip + '\n\nO link pode ter sido compartilhado.'
        })
      });
      return reply(result.ok ? 204 : 502);
    } catch {
      return reply(502);
    }
  }
};
