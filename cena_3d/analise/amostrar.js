// Amostra as curvas de movimento (câmera, Nina, braço, squash) das duas versões a 120 Hz.
const { abrir } = require('../servidor.js');
const fs = require('fs');
(async () => {
  const out = {};
  for (const v of ['1', '2']) {
    const { browser, page } = await abrir('analise/amostrar.html?v=' + v, 720, 1280);
    await page.waitForFunction('window.pronto', null, { timeout: 60000 });
    const passo = v === '1' ? 1 / 30 : 1 / 120;  // v1 só existe em frames de 30 fps
    out['v' + v] = await page.evaluate(p => { const r = []; for (let t = 0; t <= 12.0001; t += p) r.push(window.amostrar(t)); return r; }, passo);
    await browser.close();
  }
  fs.writeFileSync(__dirname + '/curvas.json', JSON.stringify(out));
  console.log('ok', out.v1.length, out.v2.length);
})();
