// Renderiza a cena frame a frame no Chromium e monta o MP4 com ffmpeg.
// Uso: node render.js saida.mp4
const { abrir } = require('./servidor.js');
const { spawn } = require('child_process');
(async () => {
  const out = process.argv[2] || 'a_pipa_presa.mp4';
  const { browser, page } = await abrir('index.html?render', 720, 1280);
  await page.waitForFunction('window.pronto', null, { timeout: 60000 });
  const n = await page.evaluate('window.totalFrames'); const fps = await page.evaluate('window.FPS');
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = 0; i < n; i++) {
    const d = await page.evaluate(k => window.renderFrame(k), i);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) console.log(`frame ${i}/${n}`);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await browser.close(); console.log('ok', out);
})();
