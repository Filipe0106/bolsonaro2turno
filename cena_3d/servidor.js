// Abre páginas locais no Chromium do Playwright servindo os arquivos desta pasta.
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const MIME = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.woff': 'font/woff' };
async function abrir(pagina, w, h) {
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  page.on('console', m => console.log('[pagina]', m.text()));
  page.on('pageerror', e => console.log('[erro]', e.message));
  await page.route('http://cena.local/**', r => {
    const f = path.join(__dirname, decodeURIComponent(new URL(r.request().url()).pathname));
    if (!fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: MIME[path.extname(f)] || 'application/octet-stream', body: fs.readFileSync(f) });
  });
  await page.goto('http://cena.local/' + pagina);
  return { browser, page };
}
module.exports = { abrir };
