// In sách bài tập ra PDF: node inpdf.js <url> <out.pdf> [maxpx]
const { chromium } = require('playwright');
(async () => {
  const [url, out, mx] = process.argv.slice(2); const MAX = +(mx || 800);
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1200, height: 1000 } });
  const errs = []; p.on('pageerror', e => errs.push(String(e)));
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.goto(url, { waitUntil: 'networkidle', timeout: 180000 });
  await p.evaluate(async (MAX) => {
    await document.fonts.ready;
    const wait = () => Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
    await wait();
    for (const i of [...document.images]) {
      if (!i.naturalWidth || i.src.startsWith('data:') || /\.svg/.test(i.src)) continue;
      const k = Math.min(1, MAX / Math.max(i.naturalWidth, i.naturalHeight)); const c = document.createElement('canvas');
      c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
      const g = c.getContext('2d'); g.drawImage(i, 0, 0, c.width, c.height);
      const d = g.getImageData(0, 0, c.width, c.height).data; let alpha = false;
      for (let k = 3; k < d.length; k += 4 * 97) if (d[k] < 250) { alpha = true; break; }
      if (alpha) { i.src = c.toDataURL('image/png'); continue; }   // ảnh tách nền: giữ trong suốt, không lót nền trắng
      g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      i.src = c.toDataURL('image/jpeg', .82);
    }
    await wait();
  }, MAX);
  await p.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
  console.log('xong', out, 'lỗi:', errs.length, errs.slice(0, 8).join(' | '));
  await b.close();
})();
