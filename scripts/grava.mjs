// grava.mjs: abre o motor no Chrome (sem janela), desenha quadro a quadro e grava o MP4 (só imagem).
// Uso:
//   node grava.mjs <pasta_do_projeto>                       -> <pasta>/imagem.mp4 (vídeo inteiro)
//   node grava.mjs <pasta> --de 0 --ate 15                   -> só um trecho
//   node grava.mjs <pasta> --folha 0.5,1.7,3.2 [--saida f.jpg] -> folha de quadros para conferir (não grava vídeo)
//   node grava.mjs <pasta> --folha 1,2 --quadros <pasta>     -> também salva cada quadro em tamanho cheio
//   node grava.mjs <pasta> --folha cortes                     -> folha com o 1º quadro depois de cada corte
//   opções: --escala 0.5 (rascunho rápido)  --fps 30  --chrome "C:\...\chrome.exe"  --crf 17
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SKILL = path.resolve(AQUI, '..');
// Assets ficam fora da skill (pacote grande demais): BUDUGUINHA_ASSETS > <skill>/assets > pasta padrão no PC
const ASSETS = [process.env.BUDUGUINHA_ASSETS, path.join(SKILL, 'assets'), 'C:\\Users\\epthi\\OneDrive\\Área de Trabalho\\CLAUDE AI\\buduguinha-assets']
  .find(p => p && fs.existsSync(path.join(p, 'personagens.json')));
if (!ASSETS) { console.error('Assets não encontrados. Defina BUDUGUINHA_ASSETS ou coloque a pasta em C:\\Users\\epthi\\OneDrive\\Área de Trabalho\\CLAUDE AI\\buduguinha-assets'); process.exit(1); }
const args = process.argv.slice(2);
const PROJ = path.resolve(args[0] || '.');
const opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const P = JSON.parse(fs.readFileSync(path.join(PROJ, 'projeto.json'), 'utf8'));
const fps = +opt('fps', P.fps || 30), escala = +opt('escala', 1), de = +opt('de', 0), ate = +opt('ate', P.fim);
const folha = opt('folha', null);

// ---------- servidor local: /motor, /assets, /projeto ----------
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
// /vizinhos = pasta onde fica o projeto (um vídeo pode importar o elenco de outro: '/vizinhos/exemplo_poder_anime/personagens.js')
const RAIZ = { motor: path.join(SKILL, 'motor'), assets: ASSETS, projeto: PROJ, vizinhos: path.dirname(PROJ) };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname).split('/').filter(Boolean);
  const raiz = RAIZ[u.shift()]; const f = raiz && path.join(raiz, ...u);
  if (!f || !f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(res);
});
await new Promise(ok => srv.listen(+(opt('porta', 0)), '127.0.0.1', ok));
const porta = srv.address().port;
if (args.includes('--servir')) { console.log(`Prévia: http://127.0.0.1:${porta}/motor/index.html?assets=/assets&projeto=/projeto`); await new Promise(() => {}); }

// ---------- Chrome ----------
const { default: puppeteer } = await import('puppeteer-core');
const candidatos = [opt('chrome', null), process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  (process.env.LOCALAPPDATA || '') + '/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
const chrome = candidatos.find(c => fs.existsSync(c));
if (!chrome) { console.error('Não achei o Chrome/Edge. Use --chrome "<caminho>"'); process.exit(1); }
const semGPU = process.platform === 'linux' && !process.env.DISPLAY;
const nav = await puppeteer.launch({ executablePath: chrome, headless: 'new', protocolTimeout: 0,
  args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--ignore-gpu-blocklist', '--enable-webgl', ...(semGPU ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--use-angle=default', '--enable-gpu-rasterization'])] });
const pg = await nav.newPage();
pg.on('console', m => { const t = m.text(); if (!/GPU stall|WebGL|Automatic fallback|Failed to load resource/.test(t)) console.log('[cena]', t); });
await pg.setViewport({ width: 600, height: 600 });
await pg.goto(`http://127.0.0.1:${porta}/motor/index.html?gravar&escala=${escala}&assets=/assets&projeto=/projeto`);
await pg.waitForFunction('window.MOTOR_PRONTO || window.MOTOR_ERRO', { timeout: 0 });
const err = await pg.evaluate('window.MOTOR_ERRO'); if (err) { console.error(err); await nav.close(); process.exit(1); }
const planos = await pg.evaluate('MOTOR.planos.map(p => [p.t0, p.t1])');
fs.writeFileSync(path.join(PROJ, 'cortes.json'), JSON.stringify(planos.map(p => p[0])));
const nomes = await pg.evaluate('globalThis.PLANOS_NOMES || null'); if (nomes) fs.writeFileSync(path.join(PROJ, 'planos.json'), JSON.stringify(nomes));
const media = planos.reduce((s, p) => s + (p[1] - p[0]), 0) / planos.length;
console.log(`${planos.length} planos, média ${media.toFixed(2)} s por plano (meta 1 a 1,5)`);
const foto = (t) => pg.evaluate((t) => { MOTOR.quadro(t); return MOTOR.out.toDataURL('image/jpeg', 0.93).split(',')[1]; }, t);

const cam2 = opt('camadas', null);
if (cam2) {
  // ---------- gravação final em camadas: <pasta>/00001.jpg (imagem) e 00001.png (texto). --subs <json>: quantas posições somar em cada quadro ----------
  fs.mkdirSync(cam2, { recursive: true }); const subs = opt('subs', null) ? JSON.parse(fs.readFileSync(opt('subs'), 'utf8')) : null;
  for (let n = Math.round(de * fps); n < Math.round(ate * fps); n++) {
    const b = path.join(cam2, String(n).padStart(5, '0')); if (fs.existsSync(b + '.png')) continue;
    const [a, t] = await pg.evaluate((t, k) => MOTOR.camadas(t, k), n / fps, subs?.[n] ?? P.cine?.sub ?? 1);
    fs.writeFileSync(b + '.jpg', Buffer.from(a.split(',')[1], 'base64')); fs.writeFileSync(b + '.tmp', Buffer.from(t.split(',')[1], 'base64')); fs.renameSync(b + '.tmp', b + '.png');
  }
} else if (folha) {
  // ---------- folha de quadros ----------
  let ts = folha === 'cortes' ? planos.map(p => Math.min(p[0] + 0.05, p[1] - 0.01)) : folha.split(',').map(Number);
  ts = ts.filter(t => t >= de && t <= ate);
  const imgs = []; for (const t of ts) imgs.push([t, await foto(t)]);
  // --quadros <pasta>: também salva cada quadro em tamanho cheio (quadro_1.20.jpg ...)
  const qd = opt('quadros', null); if (qd) { fs.mkdirSync(qd, { recursive: true }); for (const [t, b] of imgs) fs.writeFileSync(path.join(qd, `quadro_${t.toFixed(2)}.jpg`), Buffer.from(b, 'base64')); console.log('quadros:', qd); }
  const saida = opt('saida', path.join(PROJ, 'folha.jpg'));
  const b64 = await pg.evaluate(async (imgs) => {
    const col = Math.min(6, imgs.length), w = 270, h = 480, lin = Math.ceil(imgs.length / col);
    const c = document.createElement('canvas'); c.width = col * w; c.height = lin * h; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < imgs.length; i++) { const im = new Image(); im.src = 'data:image/jpeg;base64,' + imgs[i][1]; await im.decode(); g.drawImage(im, (i % col) * w, Math.floor(i / col) * h, w, h);
      g.fillStyle = '#ff2bd6'; g.font = '900 22px sans-serif'; g.fillText(imgs[i][0].toFixed(2), (i % col) * w + 6, Math.floor(i / col) * h + 24); }
    return c.toDataURL('image/jpeg', 0.9).split(',')[1];
  }, imgs);
  fs.writeFileSync(saida, Buffer.from(b64, 'base64')); console.log('folha:', saida);
} else {
  // ---------- vídeo ----------
  const ff = process.env.FFMPEG || 'ffmpeg';
  const saida = opt('saida', path.join(PROJ, de > 0 || ate < P.fim ? `imagem_${de}-${ate}.mp4` : 'imagem.mp4'));
  const enc = spawn(ff, ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
    '-c:v', 'libx264', '-preset', opt('preset', 'medium'), '-crf', opt('crf', '17'), '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-movflags', '+faststart', saida], { stdio: ['pipe', 'inherit', 'inherit'] });
  const n0 = Math.round(de * fps), n1 = Math.round(ate * fps); const t0 = Date.now();
  for (let n = n0; n < n1; n++) {
    const jpg = Buffer.from(await foto(n / fps), 'base64');
    if (!enc.stdin.write(jpg)) await new Promise(ok => enc.stdin.once('drain', ok));
    if ((n - n0) % fps === 0) { const f = (n - n0 + 1) / (n1 - n0), s = (Date.now() - t0) / 1000; process.stdout.write(`\r${(n / fps).toFixed(1)} s  ${(f * 100).toFixed(0)}%  falta ~${Math.round(s / f - s)} s   `); }
  }
  enc.stdin.end(); await new Promise(ok => enc.on('close', ok));
  console.log('\nimagem:', saida);
}
await nav.close(); srv.close();
