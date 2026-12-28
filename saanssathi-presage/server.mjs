// SaansSathi — breathing-paced focus companion (Presage SmartSpectra SDK)
// Live mode: SMARTSPECTRA_API_KEY=... node server.mjs  (webcam via SDK)
// Judge mode: node server.mjs --demo  (keyboard/slider signals, NO SDK, clearly labelled)
import http from 'node:http';
import { readFile } from 'node:fs/promises';

const demo = process.argv.includes('--demo');
const clients = new Set();
const send = (obj) => { for (const res of clients) res.write(`data: ${JSON.stringify(obj)}\n\n`); };

async function startSdk() {
  const key = process.env.SMARTSPECTRA_API_KEY;
  if (!key) { console.error('Set SMARTSPECTRA_API_KEY (free at physiology.presagetech.com) or use --demo'); process.exit(1); }
  const S = await import('@smartspectra/node-sdk');
  const sdk = new S.SmartSpectraSDK({
    apiKey: key,
    requestedMetrics: [...S.breathingMetrics, ...S.cardioMetrics, ...S.faceMetrics],
    enableTelemetry: false,
  });
  sdk.on('metrics', (buf) => {
    const d = S.decodeMetrics(buf);
    if (Buffer.isBuffer(d)) return;
    send({ source: 'smartspectra', metrics: d });
  });
  sdk.on('validationStatus', (code, _ts, hint) => send({ source: 'status', code, hint }));
  sdk.useCamera(S.CameraSelection.default);
  sdk.start();
  console.log('SmartSpectra live session started (telemetry off)');
}

const server = http.createServer(async (req, res) => {
  if (req.url === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
    clients.add(res); req.on('close', () => clients.delete(res));
    res.write(`data: ${JSON.stringify({ source: demo ? 'demo' : 'smartspectra' })}\n\n`);
    return;
  }
  const html = await readFile(new URL('./public/index.html', import.meta.url));
  res.writeHead(200, { 'Content-Type': 'text/html' }); res.end(html);
});
server.listen(8711, '127.0.0.1', async () => {
  console.log(`SaansSathi http://127.0.0.1:8711 ${demo ? '(demo signals)' : '(live SmartSpectra)'}`);
  if (!demo) await startSdk();
});
