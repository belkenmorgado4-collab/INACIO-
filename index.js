// Bot WhatsApp — gestão de grupos, vendas, comprovativos, anticoncorrência e IA (Baileys).
// Estrutura:  config.js · lib/ (núcleo) · handlers/ (eventos) · commands/ (menu) · services/ (IA)
// plano pequeno (100 MB): pede ao V8 para libertar memória mais cedo
try { const v8 = require('v8'); v8.setFlagsFromString(`--max-old-space-size=${+process.env.MAX_HEAP_MB || 70}`); v8.setFlagsFromString('--max-semi-space-size=1'); } catch {}
if (!globalThis.crypto) { try { globalThis.crypto = require('crypto').webcrypto; } catch {} }   // Node 18
// hosts que exigem uma porta aberta (Render, Railway, Replit...): responde "ok" se existir a variável PORT
if (process.env.PORT) {
  const S = require('./lib/core').state;
  require('http').createServer(async (q, r) => {
    if (q.url.startsWith('/qr')) {   // QR para ligar o bot (só existe enquanto estiver à espera de ligação)
      if (!S.qr) { r.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }); return r.end('Sem QR neste momento (bot já ligado ou a usar pairing).'); }
      const img = await require('qrcode').toDataURL(S.qr, { width: 360, margin: 2 });
      r.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return r.end(`<meta http-equiv="refresh" content="15"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:sans-serif;text-align:center;padding:24px"><h3>Liga o bot ao WhatsApp</h3><img src="${img}" width="320"><p>WhatsApp › Aparelhos ligados › Ligar um aparelho</p></body>`);
    }
    r.writeHead(200); r.end('ok');
  }).listen(+process.env.PORT);
}
require('./lib/core');
const { start } = require('./handlers/conexao');
const { onMsg } = require('./handlers/mensagens');
const { onParticipants, onGroupsUpdate } = require('./handlers/participantes');
const { onCall } = require('./handlers/chamadas');
const { startScheduler } = require('./handlers/agendador');

start((sock) => {
  sock.ev.on('messages.upsert', async ({ messages }) => {
    for (const m of messages) { try { await onMsg(sock, m); } catch (e) { console.error('erro msg:', e.message); } }
  });
  sock.ev.on('group-participants.update', async (ev) => { try { await onParticipants(sock, ev); } catch (e) { console.error('participants:', e.message); } });
  sock.ev.on('groups.update', async (ups) => { try { await onGroupsUpdate(sock, ups); } catch {} });
  sock.ev.on('call', async (calls) => { try { await onCall(sock, calls); } catch {} });
});
startScheduler();
