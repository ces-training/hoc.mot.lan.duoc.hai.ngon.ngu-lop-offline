/* =====================================================================
   HỌC LIỆU IN · web dạy lớp offline 48 buổi (Little Seed, Seedling) – mẫu Unit 1–3, buổi 1–11 (11/11/2026)
   Dữ liệu: hoc-lieu-data.js (sinh bởi chuong-trinh/cong-cu/hoc-lieu/build_hoc_lieu.py từ web học).
   #/                 danh sách theo unit và buổi
   #/u/<unit>/<loại>  bộ đồ dùng in của unit: flash, mini, bingo, strips, puppets, names, bigbook, chant, craft, check, reader, sbt, key
   #/b/<buổi>         sách bài tập của buổi
   Đồ của con (thẻ, phiếu, sách bài tập, reader) không có chữ tiếng Việt; phần hướng dẫn cho cô thì có.
   ===================================================================== */
(function () {
const H = window.HL, app = document.getElementById('app');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const src = p => !p ? '' : (p.startsWith('to-mau/') ? p : H.root + p);
const img = (p, st) => p ? `<img src="${esc(src(p))}" style="${st || ''}" alt="">` : '';
const U = k => H.units.find(u => u.key === k);
const chunk = (a, n) => a.reduce((r, x, i) => (i % n ? r[r.length - 1].push(x) : r.push([x]), r), []);
const LS = H.level === 'LS';
const ICON = {
  crayon: '<svg class="ico" viewBox="0 0 40 40"><rect x="8" y="14" width="24" height="12" rx="3" fill="#F2C14E" stroke="#333" stroke-width="1.6" transform="rotate(-35 20 20)"/><path d="M27 6 L35 4 L33 12 Z" fill="#C8372D" stroke="#333" stroke-width="1.4"/></svg>',
  pencil: '<svg class="ico" viewBox="0 0 40 40"><path d="M8 32 L10 24 L28 6 L34 12 L16 30 Z" fill="#F2C14E" stroke="#333" stroke-width="1.6"/><path d="M8 32 L10 24 L16 30 Z" fill="#fff" stroke="#333" stroke-width="1.4"/></svg>',
  link: '<svg class="ico" viewBox="0 0 40 40"><circle cx="8" cy="12" r="4" fill="#333"/><circle cx="32" cy="28" r="4" fill="#333"/><path d="M8 12 C 20 12, 20 28, 32 28" fill="none" stroke="#C8372D" stroke-width="2.4"/></svg>',
  glue: '<svg class="ico" viewBox="0 0 40 40"><rect x="13" y="12" width="14" height="22" rx="3" fill="#7CC4E8" stroke="#333" stroke-width="1.6"/><rect x="15" y="5" width="10" height="8" rx="2" fill="#F2C14E" stroke="#333" stroke-width="1.6"/></svg>',
  lo: '<svg class="ico" viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#fff" stroke="#333" stroke-width="2"/><circle cx="9" cy="20" r="2.6" fill="#333"/><circle cx="31" cy="20" r="2.6" fill="#333"/><path d="M2 12 C 6 18, 6 22, 9 20 M38 12 C 34 18, 34 22, 31 20" fill="none" stroke="#C8372D" stroke-width="1.8"/></svg>',
  tick: '<svg class="ico" viewBox="0 0 40 40"><path d="M7 21 L16 30 L33 10" fill="none" stroke="#2E8B80" stroke-width="4"/></svg>',
  scissors: '<svg class="ico" viewBox="0 0 40 40"><circle cx="10" cy="29" r="5" fill="none" stroke="#333" stroke-width="2"/><circle cx="22" cy="31" r="5" fill="none" stroke="#333" stroke-width="2"/><path d="M13 25 L33 6 M19 27 L34 12" stroke="#333" stroke-width="2"/></svg>',
  ear: '<svg class="ico" viewBox="0 0 40 40"><path d="M14 30 C 8 22, 10 8, 21 7 C 31 7, 33 17, 27 22 C 23 25, 24 30, 19 32 C 16 33, 15 32, 14 30" fill="#FCD9B6" stroke="#333" stroke-width="1.6"/></svg>',
};
function hz(ch, upto, color) {   // chữ Hán theo nét (hanzi-writer-data); upto = số nét vẽ, nét cuối màu đỏ
  const st = (H.hz || {})[ch]; if (!st) return `<svg viewBox="0 0 1024 1024"><text x="512" y="800" font-size="900" text-anchor="middle" fill="${color || '#ccc'}">${esc(ch)}</text></svg>`;
  const n = upto == null ? st.length : upto;
  return `<svg viewBox="0 0 1024 1024"><g transform="scale(1,-1) translate(0,-900)">${st.map((d, i) => `<path d="${d}" fill="${i < n ? (upto != null && i === n - 1 ? '#C8372D' : (color || '#333')) : '#EEE'}"/>`).join('')}</g></svg>`;
}
const pages = [];
const pg = (inner, land, cls) => pages.push(`<div class="pg ${land ? 'l' : ''} ${cls || ''}">${inner}</div>`);
// (16/12) qr: mã QR mở video Nghe truyện của unit trên Drive (thư mục chỉ xem của chị Duyên) – in ở góc phải tiêu đề phiếu buổi
const qrBox = q => q ? `<div style="display:flex;align-items:center;gap:1.5mm;margin-left:4mm"><div style="width:13mm;height:13mm">${q.svg.replace('<svg', '<svg style="width:100%;height:100%"')}</div><div style="font-size:7.5pt;line-height:1.15;color:#555;text-align:center">🎧<br>Listen</div></div>` : '';
const head = (t, sub, q) => `<div class="hd"><div><div class="t">${t}</div>${sub ? `<div style="font-size:10pt;color:#888">${sub}</div>` : ''}</div><div style="display:flex;align-items:flex-end"><div class="nm">Name · <span class="zh">名字</span>: ______________</div>${qrBox(q)}</div></div>`;
const tag = s => `${LS ? 'Little Seed' : 'Seedling'} · ${s}`;
function show(title, back, note) {
  app.innerHTML = `<div class="top noprint"><a class="btn" href="${back}">◀ Danh sách</a><b>${esc(title)}</b><span class="sp"></span><button class="btn p" onclick="window.print()">🖨 In / Lưu PDF</button></div>
  ${note ? `<div class="wrap noprint"><div class="note">${note}</div></div>` : ''}<div class="pw">${pages.join('') || '<div class="wrap">Chưa có nội dung.</div>'}</div>`;
  pages.length = 0; window.scrollTo(0, 0);
}
const KIND = {
  flash: ['Flashcard lớn (A4 ngang)', 'Mặt tranh cho con, mặt chữ cho cô · gấp đôi dán lưng'],
  mini: ['Thẻ mini tranh – chữ Anh – chữ Trung', 'Memory, Go fish, Đập thẻ, ghép tranh – chữ'],
  bingo: ['Bingo 3 × 3', '4 bảng khác nhau · cô đọc tiếng Anh rồi tiếng Trung'],
  strips: ['Dải câu đôi bạn', 'Câu của truyện unit: một bạn nói tiếng Anh, bạn kia nói tiếng Trung'],
  puppets: ['Rối que nhân vật', 'Cắt, dán que · đóng vai truyện unit'],
  names: ['Thẻ tên của con', 'Dùng khi hát vè chào, vòng hỏi tên'],
  bigbook: ['Big book in (A4 ngang)', 'Đóng gáy hoặc kẹp file · cô đọc, con chỉ tranh và điền tên mình'],
  chant: ['Lời vè (treo lớp)', 'Chữ hoa là phách mạnh · vỗ tay theo phách'],
  craft: ['Thủ công của unit', 'Hướng dẫn cho cô + mẫu cắt, tô cho con'],
  check: ['Phiếu cuối unit', 'Con nghe – khoanh tranh · kèm lời cô đọc và đáp án'],
  reader: ['Reader A5', 'Truyện in A5 (2 trang mỗi tờ A4 ngang) để con đọc ở nhà'],
  sbt: [LS ? 'Phiếu tô – dán cả unit' : 'Sách bài tập cả unit', LS ? '1 trang mỗi buổi' : '2 trang mỗi buổi: trang Anh, trang Trung'],
  key: ['Đáp án sách bài tập', 'Cho cô chấm'],
};

/* ---------------- trang chủ ---------------- */
function home() {
  app.innerHTML = `<div class="top"><b>🖨 ${esc(H.title)} · Web dạy · Học liệu in</b><span class="sp"></span><a class="btn" href="${H.root}khai-giang/?lop=${LS ? 'ls' : 'sd'}">🎉 Buổi 0 · Khai giảng</a><a class="btn" href="${H.root}buoi/?lop=${LS ? 'ls' : 'sd'}&b=1">🧑‍🏫 Web dạy buổi 1–3</a><a class="btn" href="${H.root}${H.web}/?gv=1">Web học của con</a>${LS ? '' : '<a class="btn" href="../">Web dạy 48 buổi</a>'}</div>
  <div class="wrap">
    <div class="note"><b>Unit ${H.units.filter(u => u.key !== 'on').map(u => u.key).join(', ')} · big book truyện ôn.</b> Mở từng mục rồi bấm <b>In / Lưu PDF</b> (chọn khổ A4, lề "Không", bật "Đồ họa nền"). Tranh, từ, câu, big book, vè lấy đúng từ web học con đã gặp. Đồ của con không in chữ tiếng Việt.
    ${LS ? 'Little Seed lớp offline có hiện chữ (NL-4).' : 'Sách bài tập Seedling: trang tiếng Anh khó hơn trang tiếng Trung (lớp đã có tiếng Anh Pre A1).'}</div>
    ${H.units.map(u => `<div class="ucard"><h2>${u.only ? 'Truyện ôn · ' : ''}${esc(u.name)}${u.name_zh ? ` · <span class="zh">${esc(u.name_zh)}</span>` : ''}</h2>
      <div class="muted">${u.only ? 'Big book in của truyện ôn: ' + u.bb.map(b => `buổi ${b.buoi} · ${esc(b.title)}`).join(' · ') : `Ngày web ${u.days[0]}–${u.days[u.days.length - 1]} · ${u.words.length} từ · truyện ${u.parts.length} phần · big book ${u.bb.map(b => esc(b.title)).join(', ')} · thủ công: ${esc(u.craft.name)}`}</div>
      <div class="links">${Object.entries(KIND).filter(([k]) => (k !== 'names' || u.key === '1') && (!u.only || u.only.includes(k))).map(([k, [t, d]]) => `<a href="#/u/${u.key}/${k}" title="${esc(d)}">🖨 ${esc(t)}</a>`).join('')}</div>
      ${u.only ? '' : `<table class="ss"><tr><th>Buổi</th><th>Nội dung buổi</th><th>Ngày web</th><th>${LS ? 'Phiếu tô – dán' : 'Sách bài tập'}</th></tr>
      ${H.sessions.filter(s => s.unit === u.key).map(s => `<tr><td><b>${s.n}</b></td><td>${esc(s.t.replace(/^Buổi \d+ trên lớp · /, ''))}<div class="muted">${esc(s.about)}</div></td><td>${s.days.join(', ')}</td>
        <td><a href="#/b/${s.n}">🖨 Buổi ${s.n}</a><div class="muted">${LS ? 'tô tranh truyện · nối tranh · dán ảnh' : esc(s.wb.en.words.map(w => w.w).join(', ')) + ' · <span class="zh">' + esc(s.wb.zh.chars.join(' ')) + '</span>'}</div></td></tr>`).join('')}</table>`}</div>`).join('')}
  </div>`;
}

/* bìa khung dán ảnh làm bằng trang in (truyện ôn, chị chọn 14/12): tranh bìa thu nhỏ + ô dán ảnh con */
const coverFrame = b => `<div style="display:flex;gap:10mm;align-items:center;justify-content:center;width:100%;margin-bottom:6mm;height:118mm">${img(b.frame, 'max-height:112mm;max-width:150mm;border-radius:4mm')}
  <div style="width:86mm;height:112mm;border:2mm solid #F2C14E;border-radius:6mm;padding:4mm;background:#fffdf5"><div style="height:100%;border:.6mm dashed #bbb;border-radius:3mm;display:flex;align-items:center;justify-content:center">
  <svg viewBox="0 0 60 60" style="width:22mm;opacity:.35"><circle cx="30" cy="22" r="11" fill="none" stroke="#333" stroke-width="2.4"/><path d="M8 56 C 10 38, 50 38, 52 56" fill="none" stroke="#333" stroke-width="2.4"/></svg></div></div></div>`;

/* ---------------- đồ dùng in theo unit ---------------- */
function kit(u, kind) {
  // (15/12) các từ dùng chung một tranh (eye/eyes, foot/feet…) gộp thành một thẻ, để thẻ từ, bingo không có hai ô giống hệt nhau
  const W = [], byImg = {};
  u.words.forEach(w => { const g = byImg[w.img]; if (!g) { byImg[w.img] = { ...w }; W.push(byImg[w.img]); return; }
    for (const f of ['en', 'zh', 'py']) if (w[f] && !g[f].split(' / ').includes(w[f])) g[f] += ' / ' + w[f]; });
  // bingo: bỏ từ chức năng có tranh trùng ý với từ khác (touch = tranh chạm mũi, giống thẻ nose)
  const PHU = ['touch', 'have', 'i', 'feel', 'a pair', 'right', 'want', 'can', 'these', 'those', 'that', 'this', 'look', 'how old'];
  const P = W.filter(w => w.line && (u.pics || []).includes(w.img) && !PHU.includes(w.en.split(' / ')[0].toLowerCase()));
  if (kind === 'flash') W.forEach(w => pg(`<div style="display:grid;grid-template-columns:1fr 1fr;height:100%"><div class="cell" style="border-right:.5mm dashed #999">${img(w.img, 'max-height:150mm;max-width:125mm')}</div>
    <div class="cell"><div class="en" style="font-size:${w.en.length > 14 ? 30 : 46}pt">${esc(w.en)}</div><div class="zh" style="font-size:${w.zh.length > 4 ? 40 : 60}pt;font-weight:700;margin-top:6mm">${esc(w.zh)}</div><div class="py" style="font-size:20pt">${esc(w.py)}</div></div></div>`, true));
  if (kind === 'mini') [['img', 'tranh'], ['en', 'English'], ['zh', '中文']].forEach(([f]) => chunk(f === 'img' ? W.filter(w => (u.pics || []).includes(w.img)) : W, 12).forEach(ch => pg(`<div class="ph"><span>${tag(u.name)} · ${f === 'img' ? 'picture cards' : f === 'en' ? 'word cards' : '汉字卡'}</span>${ICON.scissors}</div>
    <div class="grid" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,64mm)">${ch.map(w => `<div class="cell cut">${f === 'img' ? img(w.img, 'max-height:54mm') : f === 'en' ? `<div class="en" style="font-size:${w.en.length > 12 ? 16 : 24}pt">${esc(w.en)}</div>` : `<div class="zh" style="font-size:${w.zh.length > 4 ? 22 : 34}pt;font-weight:700">${esc(w.zh)}</div><div class="py" style="font-size:12pt">${esc(w.py)}</div>`}</div>`).join('')}</div>`)));
  if (kind === 'bingo') { const pool = P.length >= 9 ? P : W; const boards = [0, 1, 2, 3].map(b => { const a = pool.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (i * 7 + b * 13 + 5) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, 9); });
    chunk(boards, 2).forEach((pair, pi) => pg(`<div class="ph"><span>${tag(u.name)} · Bingo · 宾果</span></div>${pair.map((b, k) => `<div style="margin:3mm auto;width:150mm"><b>Bingo ${pi * 2 + k + 1}</b><div class="grid" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,40mm);border:.6mm solid #333">${b.map(w => `<div class="cell" style="border:.3mm solid #999">${img(w.img, 'max-height:30mm')}<div style="font-size:9pt" class="en">${esc(w.en)}</div></div>`).join('')}</div></div>`).join('')}`));
    pg(`<div class="ph"><span>${tag(u.name)} · Bingo · calling cards · 叫号卡</span>${ICON.scissors}</div><div class="grid" style="grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(6,42mm)">${pool.slice(0, 24).map(w => `<div class="cell cut"><div class="en" style="font-size:13pt">${esc(w.en)}</div><div class="zh" style="font-size:16pt">${esc(w.zh)}</div><div class="py" style="font-size:9pt">${esc(w.py)}</div></div>`).join('')}</div>`); }
  if (kind === 'strips') chunk(u.strips, 6).forEach(ch => pg(`<div class="ph"><span>${tag(u.name)} · pair strips · 对话条</span>${ICON.scissors}</div>${ch.map(x => `<div class="cut" style="display:grid;grid-template-columns:1fr 1fr;height:41mm;margin-bottom:2mm">
    <div class="cell" style="border-right:.4mm dashed #888;align-items:flex-start;padding-left:5mm"><div class="en" style="font-size:${x.en.length > 40 ? 15 : 19}pt;text-align:left">${esc(x.en)}</div></div>
    <div class="cell" style="align-items:flex-start;padding-left:5mm"><div class="zh" style="font-size:${x.zh.length > 14 ? 17 : 22}pt;font-weight:700;text-align:left">${esc(x.zh)}</div><div class="py" style="font-size:11pt;text-align:left">${esc(x.py)}</div></div></div>`).join('')}`));
  if (kind === 'puppets') chunk(u.chars, 6).forEach(ch => pg(`<div class="ph"><span>${tag(u.name)} · stick puppets</span>${ICON.scissors}</div><div class="grid" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,130mm)">${ch.map(c => `<div class="cell"><div class="cut" style="border-radius:50% 50% 8mm 8mm;width:58mm;height:92mm;display:flex;align-items:flex-end;justify-content:center;padding:2mm">${img(c.img, 'max-height:86mm')}</div>
    <div style="width:8mm;height:28mm;border:.4mm dashed #888;border-top:0;background:repeating-linear-gradient(45deg,#f6e3b0 0 3mm,#fff 3mm 6mm)"></div><div class="en" style="font-size:12pt">${esc(c.name)}</div></div>`).join('')}</div>`));
  if (kind === 'names') { const k4 = (u.craft.kids || u.chars.filter(c => ['bong', 'leo', 'anna', 'xiaomei'].includes(c.key))).slice(0, 4); const all = Array.from({ length: 8 }, (_, i) => k4[i % k4.length]);
    pg(`<div class="ph"><span>${tag('name tags')}</span>${ICON.scissors}</div><div class="grid" style="grid-template-columns:1fr 1fr;grid-template-rows:repeat(4,66mm);gap:3mm">${all.map(c => `<div class="cut" style="border-radius:5mm;display:flex;align-items:center;gap:3mm;padding:3mm">${img(c.img, 'height:56mm')}<div><div class="en" style="font-size:16pt">My name is</div><div style="border-bottom:.5mm solid #333;height:12mm;width:50mm"></div><div class="zh" style="font-size:16pt;margin-top:3mm">我叫</div></div></div>`).join('')}</div>`); }
  if (kind === 'bigbook') u.bb.forEach(b => { pg(`<div class="cell" style="height:100%">${b.frame ? coverFrame(b) : ''}${b.cover ? `<div style="width:100%;margin-bottom:6mm">${img(b.cover, 'max-height:118mm;border-radius:4mm')}</div>` : ''}<div class="en" style="font-size:44pt;color:#C8372D">${esc(b.title)}</div><div class="zh" style="font-size:44pt;font-weight:700;margin-top:6mm">${esc(b.title_zh)}</div><div style="margin-top:10mm;font-size:14pt">${tag(u.name)} · Big Book</div></div>`, true);
    b.pages.forEach((p, i) => pg(`<div style="display:grid;grid-template-columns:1.25fr 1fr;height:100%;gap:6mm"><div class="cell">${img(p.img, 'max-height:175mm')}</div><div class="cell" style="align-items:flex-start;text-align:left">
      <div class="en" style="font-size:${p.en.length > 40 ? 26 : 34}pt;line-height:1.25">${esc(p.en).replace(/___/g, '<span style="display:inline-block;border-bottom:.8mm solid #333;width:45mm"></span>')}</div>
      <div class="zh" style="font-size:${p.zh.length > 14 ? 26 : 34}pt;font-weight:700;margin-top:8mm;line-height:1.3">${esc(p.zh).replace(/___/g, '<span style="display:inline-block;border-bottom:.8mm solid #333;width:40mm"></span>')}</div>
      <div class="py" style="font-size:15pt;margin-top:3mm">${esc(p.py)}</div><div style="position:absolute;bottom:8mm;right:12mm;color:#aaa">${i + 1}</div></div></div>`, true)); });
  if (kind === 'chant') u.ve.forEach((v, vi) => pg(`${head(vi === 0 && u.key === '1' ? 'Hello and Goodbye · 你好，再见' : (u.bb[vi] ? esc(u.bb[vi].title) + ' · Chant' : 'Chant'), tag(u.name))}
    <div style="font-size:10pt;color:#888;margin-bottom:5mm">CAPITALS = strong beat · clap · 拍手</div>
    ${v.lines.map((l, i) => `<div style="display:grid;grid-template-columns:12mm 1fr;align-items:baseline;margin:0 0 7mm"><div style="font-size:20pt;color:#C8372D;font-weight:800">${i + 1}</div><div>
      <div class="en" style="font-size:24pt;letter-spacing:.3mm">${esc(l.en)}</div><div class="zh" style="font-size:24pt;font-weight:700">${esc(l.zh)}</div><div class="py" style="font-size:12pt">${esc(l.py)}</div></div></div>`).join('')}`));
  if (kind === 'craft') craft(u);
  if (kind === 'check') {
    pg(`${head(u.name + ' · Listen and circle', '<span class="zh">听一听，圈一圈</span>')}${u.check.map((q, i) => `<div style="display:grid;grid-template-columns:12mm repeat(3,1fr);align-items:center;height:38mm;border-bottom:.3mm solid #eee">
      <div style="font-size:20pt;font-weight:800;color:#C8372D">${i + 1}</div>${q.opts.map(o => `<div class="cell">${img(o, 'max-height:30mm')}</div>`).join('')}</div>`).join('')}`);
    pg(`<div class="hd"><div class="t">Phiếu cuối unit · lời cô đọc và đáp án</div></div><p style="font-size:12pt">Cô đọc mỗi câu 2 lần, con khoanh tranh đúng. Câu 1–3 tiếng Anh, câu 4–6 tiếng Trung. Mỗi câu đúng 1 điểm; 5–6: vững · 3–4: đang học · 0–2: cô ôn lại ở buổi sau. Ghi điểm vào Bảng của cô.</p>
      <table class="ss" style="font-size:13pt"><tr><th>Câu</th><th>Cô đọc</th><th>Đáp án (tranh thứ)</th></tr>${u.check.map((q, i) => `<tr><td>${i + 1}</td><td class="${q.l === 'zh' ? 'zh' : ''}">${esc(q.say)}</td><td>${q.ans + 1}</td></tr>`).join('')}</table>`); }
  if (kind === 'reader') u.readers.forEach(r => reader(r, u));
  if (kind === 'sbt') H.sessions.filter(s => s.unit === u.key).forEach(s => wb(s));
  if (kind === 'key') key(u);
}

function craft(u) {
  const c = u.craft;
  pg(`<div class="hd"><div class="t">${esc(c.name)}</div><div class="nm">${tag(u.name)}</div></div><p style="font-size:12pt"><b>Chuẩn bị:</b> ${esc(c.mat)}</p>
    <ol style="font-size:13pt;line-height:1.6">${c.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <div class="note" style="font-size:11pt">Trang này cho cô, chỉ hiện trên màn hình, KHÔNG in (tiết kiệm giấy). Các trang sau là mẫu in cho con.</div>`, false, 'noprint');
  if (c.kind === 'necklace') pg(`<div class="ph"><span>${tag('name necklace')}</span>${ICON.scissors}${ICON.crayon}</div><div class="grid" style="grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:5mm;height:262mm">${c.kids.map(k => `<div class="cut" style="border-radius:8mm;display:flex;flex-direction:column;align-items:center;padding:4mm;position:relative">
    <div style="position:absolute;top:4mm;left:12mm" class="dot"></div><div style="position:absolute;top:4mm;right:12mm" class="dot"></div>${img(k.line, 'height:68mm;margin-top:6mm')}
    <div class="en" style="font-size:15pt;margin-top:2mm">${esc(c.en)}</div><div style="border-bottom:.5mm solid #333;width:70mm;height:10mm"></div><div class="zh" style="font-size:15pt;margin-top:2mm">${esc(c.zh)}</div><div style="border-bottom:.5mm solid #333;width:70mm;height:10mm"></div></div>`).join('')}</div>`);
  if (c.kind === 'cake') pg(`<div class="ph"><span>${tag('birthday cake')}</span>${ICON.crayon}${ICON.scissors}${ICON.glue}</div><div class="cell" style="height:150mm">${img(c.cake, 'max-height:145mm')}</div>
    <div class="en" style="font-size:26pt;text-align:center">${esc(c.en)} <span class="zh">${esc(c.zh)}</span></div>
    <div class="grid" style="grid-template-columns:repeat(10,1fr);height:70mm;margin-top:6mm">${['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'].map((z, i) => `<div class="cut" style="margin:0 1mm;border-radius:2mm 2mm 0 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:3mm;background:repeating-linear-gradient(0deg,#fff 0 6mm,#fafafa 6mm 12mm)">
    <svg viewBox="0 0 20 30" style="width:7mm"><path d="M10 2 C 15 10, 15 16, 10 18 C 5 16, 5 10, 10 2 Z" fill="none" stroke="#333" stroke-width="1.4"/></svg><div class="en" style="font-size:16pt">${i + 1}</div><div class="zh" style="font-size:14pt">${z}</div></div>`).join('')}</div>`);
  if (c.kind === 'album') pg(`<div style="text-align:center"><div class="en" style="font-size:28pt;color:#C8372D">My Family</div><div class="zh" style="font-size:24pt;font-weight:700">我的家</div></div>
    <div class="grid" style="grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:6mm;height:236mm;margin-top:4mm">${c.slots.map(s => `<div style="border:1mm solid #F2C14E;border-radius:6mm;display:flex;flex-direction:column;padding:4mm">
    <div style="flex:1;border:.5mm dashed #bbb;border-radius:4mm;display:flex;align-items:center;justify-content:center">${img(s.line, 'max-height:70mm;opacity:.35')}</div>
    <div style="text-align:center;margin-top:3mm"><span class="en" style="font-size:18pt">This is my ${esc(s.en.toLowerCase())}.</span> <span class="zh" style="font-size:18pt">这是我${esc(s.zh)}。</span></div></div>`).join('')}</div>`);
  if (c.kind === 'puppet') { const part = (en, zh, w, h, r, extra) => `<div class="cut" style="width:${w}mm;height:${h}mm;border-radius:${r};display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;margin:3mm">${extra || ''}<div class="en" style="font-size:12pt">${esc(en)}</div><div class="zh" style="font-size:12pt">${esc(zh)}</div></div>`;
    const dot = (t, l) => `<span class="dot" style="position:absolute;top:${t};left:${l}"></span>`;
    pg(`<div class="ph"><span>${tag('paper puppet · My Body')}</span>${ICON.crayon}${ICON.scissors}</div><div style="display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:center">
      ${part('head', '头', 70, 70, '50%', `<div style="width:56mm;height:40mm;overflow:hidden;display:flex;justify-content:center">${img(c.face, 'width:56mm;object-fit:cover;object-position:top;height:120mm')}</div>`)}
      ${part('body', '身体', 70, 95, '10mm', dot('4mm', '32mm') + dot('14mm', '3mm') + dot('14mm', '63mm') + dot('85mm', '18mm') + dot('85mm', '48mm'))}
      ${part('arm', '胳膊', 22, 80, '11mm', dot('4mm', '9mm'))}${part('arm', '胳膊', 22, 80, '11mm', dot('4mm', '9mm'))}
      ${part('leg', '腿', 26, 95, '12mm', dot('4mm', '11mm'))}${part('leg', '腿', 26, 95, '12mm', dot('4mm', '11mm'))}
      ${part('hand', '手', 30, 30, '50%')}${part('hand', '手', 30, 30, '50%')}${part('foot', '脚', 40, 24, '12mm')}${part('foot', '脚', 40, 24, '12mm')}</div>`); }
  if (c.kind === 'crown') { const half = side => `<svg viewBox="0 0 400 140" style="width:186mm;height:65mm;display:block;margin:2mm auto"><path d="M5 135 L5 45 L55 95 L105 20 L155 95 L205 30 L255 95 L305 20 L355 95 L395 45 L395 135 Z" fill="#fff" stroke="#555" stroke-width="2" stroke-dasharray="8 5"/>
      <text x="200" y="125" font-size="26" text-anchor="middle" style="font-family:'Be Vietnam Pro','Noto Sans SC',sans-serif" font-weight="800">${side ? 'Happy birthday!' : '生日快乐！'}</text></svg>`;
    pg(`<div class="ph"><span>${tag('birthday crown')}</span>${ICON.crayon}${ICON.scissors}${ICON.glue}</div>${half(1)}${half(0)}
      <div class="en" style="text-align:center;font-size:18pt;margin:4mm 0">${esc(c.en)} <span class="zh">${esc(c.zh)}</span></div>
      <div class="grid" style="grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,48mm)">${c.nums.map(n => `<div class="cell"><div class="cut" style="width:44mm;height:44mm;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center"><div class="en" style="font-size:30pt">${n.n}</div><div style="font-size:11pt">${esc(n.en)} <span class="zh">${esc(n.zh)}</span></div></div></div>`).join('')}</div>`); }
  if (c.kind === 'frame') pg(`<div style="text-align:center"><div class="en" style="font-size:26pt;color:#C8372D">Our Family Photos</div><div class="zh" style="font-size:22pt;font-weight:700">我们的家庭照片</div></div>
    <div class="grid" style="grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr);gap:5mm;height:240mm;margin-top:3mm">${c.slots.map(([en, zh]) => `<div style="border:1mm solid #F2C14E;border-radius:5mm;display:flex;flex-direction:column;padding:3mm">
    <div style="flex:1;border:.5mm dashed #bbb;border-radius:3mm"></div><div style="text-align:center;margin-top:2mm"><span class="en" style="font-size:14pt">He / She is my ${esc(en)}.</span><br><span class="zh" style="font-size:14pt">他 / 她是我${esc(zh)}。</span></div></div>`).join('')}</div>`);  if (c.kind === 'robot') robot(c);
  if (c.kind === 'card') bcard(c);
  if (c.kind === 'mau') mau(c);
}

/* Robo giấy (LS Unit 4): trang 1 thân Robo để tô và dán, trang 2 các chi tiết cắt sẵn (nhãn lấy đúng thẻ từ của unit) */
function robot(c) {
  const S = 'fill="#fff" stroke="#555" stroke-width="2"', D = 'stroke-dasharray="7 5"';
  pg(`<div class="ph"><span>${tag('paper robot')}</span>${ICON.crayon}${ICON.glue}</div>
    <svg viewBox="0 0 400 520" style="width:150mm;height:195mm;display:block;margin:2mm auto">
      <rect x="105" y="6" width="190" height="150" rx="16" fill="none" stroke="#bbb" stroke-width="2" ${D}/>
      <rect x="180" y="156" width="40" height="18" ${S}/>
      <rect x="95" y="174" width="210" height="210" rx="22" ${S}/>
      <circle cx="200" cy="235" r="30" ${S}/><circle cx="200" cy="235" r="12" ${S}/>
      <rect x="130" y="290" width="140" height="60" rx="10" ${S}/>${[150, 180, 210, 240].map(x => `<circle cx="${x + 10}" cy="320" r="8" ${S}/>`).join('')}
      <rect x="40" y="192" width="55" height="26" rx="8" ${S}/><rect x="305" y="192" width="55" height="26" rx="8" ${S}/>
      <rect x="0" y="180" width="48" height="50" rx="10" fill="none" stroke="#bbb" stroke-width="2" ${D}/><rect x="352" y="180" width="48" height="50" rx="10" fill="none" stroke="#bbb" stroke-width="2" ${D}/>
      <rect x="125" y="384" width="40" height="80" rx="8" ${S}/><rect x="235" y="384" width="40" height="80" rx="8" ${S}/>
      <rect x="100" y="464" width="80" height="48" rx="10" fill="none" stroke="#bbb" stroke-width="2" ${D}/><rect x="220" y="464" width="80" height="48" rx="10" fill="none" stroke="#bbb" stroke-width="2" ${D}/>
    </svg>
    <div style="text-align:center"><div class="en" style="font-size:26pt">${esc(c.en)}</div><div class="zh" style="font-size:26pt;font-weight:700">${esc(c.zh)}</div></div>`);
  const lab = p => `<div class="en" style="font-size:11pt;line-height:1.1">${esc(p.en)}</div><div class="zh" style="font-size:11pt">${esc(p.zh)}</div>`;
  // cỡ chi tiết khớp ô dán trên thân Robo (thang 0,375 mm mỗi đơn vị): đầu 71 × 56 mm, bàn tay 18 mm, bàn chân 30 × 18 mm
  const piece = (p, w, h, vw, vh, svg) => `<div class="cell" style="width:${Math.max(w, 18)}mm;margin:1.5mm"><svg viewBox="0 0 ${vw} ${vh}" style="width:${w}mm;height:${h}mm">${svg}</svg>${lab(p)}</div>`;
  const P = Object.fromEntries(c.parts.map(p => [p.en, p]));
  const cut = 'fill="#fff" stroke="#555" stroke-width="2.4" stroke-dasharray="8 5"', ln = 'fill="none" stroke="#555" stroke-width="2.4"';
  const eye = piece(P.eye, 18, 18, 104, 104, `<circle cx="52" cy="52" r="48" ${cut}/><circle cx="52" cy="52" r="22" ${ln}/><circle cx="58" cy="46" r="7" fill="#555"/>`);
  const ear = piece(P.ear, 13, 20, 88, 136, `<path d="M84 4 C 10 8, 4 128, 84 132 Z" ${cut}/><circle cx="60" cy="68" r="12" ${ln}/>`);
  const hand = piece(P.hand, 18, 18, 136, 136, `<path d="M68 132 L68 88 C 20 84, 8 40, 30 10 L52 22 C 40 44, 52 64, 68 64 C 84 64, 96 44, 84 22 L106 10 C 128 40, 116 84, 68 88" ${cut}/>`);
  const foot = piece(P.foot, 30, 18, 160, 96, `<path d="M20 4 L90 4 L90 50 C 140 50, 156 64, 156 92 L4 92 L4 20 C 4 10, 10 4, 20 4 Z" ${cut}/>`);
  const set = `<div><div style="display:flex;justify-content:center;align-items:flex-end;margin-top:3mm">${piece(P.head, 71, 58, 360, 294, `<rect x="10" y="40" width="340" height="248" rx="36" ${cut}/><path d="M180 40 L180 16" ${ln}/><circle cx="180" cy="12" r="9" ${ln}/><rect x="34" y="64" width="292" height="200" rx="24" ${ln}/>`)}</div><div style="display:flex;justify-content:center;align-items:flex-end;margin-top:3mm">${piece(P.nose, 14, 13, 120, 112, `<path d="M60 8 L112 104 L8 104 Z" ${cut}/>`)}${piece(P.mouth, 40, 17, 224, 96, `<rect x="6" y="10" width="212" height="76" rx="30" ${cut}/>${[50, 90, 130, 170].map(x => `<path d="M${x} 20 L${x} 76" ${ln}/>`).join('')}`)}</div><div style="display:flex;justify-content:center;align-items:flex-end;margin-top:3mm">${eye}${eye}${ear}${ear}</div><div style="display:flex;justify-content:center;align-items:flex-end;margin-top:3mm">${hand}${hand}</div><div style="display:flex;justify-content:center;align-items:flex-end;margin-top:3mm">${foot}${foot}</div></div>`;
  // 2 bộ chi tiết mỗi trang (2 con), cắt đôi theo vạch giữa
  pg(`<div class="ph"><span>${tag('paper robot · cut out')}</span>${ICON.crayon}${ICON.scissors}</div><div style="display:grid;grid-template-columns:1fr 1fr"><div>${set}</div><div style="border-left:.5mm dashed #999">${set}</div></div>`);
}

/* Thiệp sinh nhật (SD Unit 5): A4 ngang gấp đôi; trang 1 mặt ngoài (sau | trước), trang 2 mặt trong (hộp quà để vẽ | dòng kẻ viết lời chúc) */
function bcard(c) {
  const fold = 'border-left:.6mm dashed #999';
  const balloon = (x, col) => `<g transform="translate(${x} 0)"><ellipse cx="0" cy="40" rx="26" ry="32" fill="none" stroke="#555" stroke-width="2.4"/><path d="M0 72 C 8 92, -8 108, 4 130" fill="none" stroke="#555" stroke-width="1.6"/></g>`;
  pg(`<div style="display:grid;grid-template-columns:1fr 1fr;height:100%">
    <div class="cell" style="justify-content:flex-end;padding-bottom:12mm"><svg viewBox="0 0 240 140" style="width:80mm">${balloon(60)}${balloon(120)}${balloon(180)}</svg>
      <div style="display:flex;align-items:flex-end;gap:3mm;margin-top:10mm"><span class="en" style="font-size:18pt">From:</span><span style="border-bottom:.5mm solid #333;width:80mm;height:10mm;display:inline-block"></span></div></div>
    <div class="cell" style="${fold}">${img(c.line, 'max-height:120mm;max-width:120mm;clip-path:inset(1.5%)')}
      <div class="en" style="font-size:28pt;color:#C8372D;margin-top:4mm">${esc(c.en)}</div><div class="zh" style="font-size:26pt;font-weight:700;margin-top:2mm">${esc(c.zh)}</div></div></div>`, true);
  pg(`<div style="display:grid;grid-template-columns:1fr 1fr;height:100%">
    <div class="cell"><svg viewBox="0 0 300 300" style="width:115mm;height:115mm"><rect x="30" y="110" width="240" height="170" rx="10" fill="none" stroke="#555" stroke-width="3" stroke-dasharray="10 7"/>
      <rect x="20" y="80" width="260" height="40" rx="8" fill="none" stroke="#555" stroke-width="3"/><path d="M150 80 C 110 20, 60 40, 100 78 M150 80 C 190 20, 240 40, 200 78" fill="none" stroke="#555" stroke-width="3"/></svg>
      <div style="margin-top:2mm">${ICON.crayon}</div></div>
    <div class="cell" style="${fold};align-items:flex-start;padding-left:8mm">${ICON.pencil}${guide('Happy birthday!', 125)}${guide('', 125)}${guide('', 125)}
      <div class="zh" style="font-size:30pt;font-weight:700;margin-top:8mm">生日快乐！</div></div></div>`, true);
}

/* Thủ công U5–12 (15/12): khuôn chung theo hình (shape) – hình nền để tô + thẻ cắt dán lấy tranh nét của thẻ từ unit.
   Câu in chỉ là câu đã duyệt của web dạy (c.en / c.zh) và tên thẻ từ; không thêm chữ tiếng Việt trên đồ của con. */
/* (15/12, chị góp ý trang ếch "nhìn vào chưa biết chơi thế nào") dải các bước bằng hình, đánh số – không chữ, con nhìn là làm theo được */
const BI = {
  to: ICON.crayon, cat: ICON.scissors, dan: ICON.glue, viet: ICON.pencil, lo: ICON.lo,
  gap: '<svg class="ico" viewBox="0 0 40 40"><path d="M4 30 L14 10 L24 30 L34 10" fill="none" stroke="#333" stroke-width="2.6" stroke-dasharray="4 3"/><path d="M28 34 C 34 34, 37 30, 37 25" fill="none" stroke="#C8372D" stroke-width="2"/><path d="M34 23 L37 27 L40 23" fill="none" stroke="#C8372D" stroke-width="2"/></svg>',
  que: '<svg class="ico" viewBox="0 0 40 40"><circle cx="20" cy="13" r="10" fill="#FCE9B0" stroke="#333" stroke-width="2"/><circle cx="16" cy="11" r="1.6"/><circle cx="24" cy="11" r="1.6"/><path d="M15 16 Q20 20 25 16" fill="none" stroke="#333" stroke-width="1.6"/><rect x="18" y="23" width="4" height="16" fill="#E2B866" stroke="#333" stroke-width="1.4"/></svg>',
  bang: '<svg class="ico" viewBox="0 0 40 40"><circle cx="20" cy="24" r="11" fill="#FCE9B0" stroke="#333" stroke-width="2"/><path d="M8 18 C 14 12, 26 12, 32 18" fill="none" stroke="#2E8B80" stroke-width="4"/><circle cx="20" cy="9" r="6" fill="#fff" stroke="#333" stroke-width="1.6"/></svg>',
  ghim: '<svg class="ico" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="none" stroke="#333" stroke-width="2"/><circle cx="20" cy="20" r="3.5" fill="#C8372D"/><path d="M20 20 L31 12" stroke="#333" stroke-width="2.4"/></svg>',
  quay: '<svg class="ico" viewBox="0 0 40 40"><path d="M32 20 A12 12 0 1 1 26 9.6" fill="none" stroke="#2E8B80" stroke-width="3"/><path d="M22 5 L28 9 L23 14" fill="none" stroke="#2E8B80" stroke-width="3"/></svg>',
  an: '<svg class="ico" viewBox="0 0 40 40"><path d="M14 4 L14 20 M8 14 L14 21 L20 14" fill="none" stroke="#C8372D" stroke-width="3"/><path d="M6 34 C 14 20, 26 20, 34 34" fill="none" stroke="#2E8B80" stroke-width="2.4" stroke-dasharray="3 3"/><circle cx="30" cy="30" r="4" fill="#7BC67E" stroke="#333" stroke-width="1.4"/></svg>',
  mac: '<svg class="ico" viewBox="0 0 40 40"><circle cx="20" cy="8" r="5" fill="#FCE9B0" stroke="#333" stroke-width="1.6"/><path d="M12 16 L28 16 L30 28 L10 28 Z" fill="#7CC4E8" stroke="#333" stroke-width="1.6"/><path d="M16 28 L16 38 M24 28 L24 38" stroke="#333" stroke-width="2"/></svg>',
  giau: '<svg class="ico" viewBox="0 0 40 40"><circle cx="17" cy="17" r="10" fill="none" stroke="#333" stroke-width="2.6"/><path d="M24 24 L35 35" stroke="#333" stroke-width="4"/></svg>',
  anh: '<svg class="ico" viewBox="0 0 40 40"><rect x="5" y="8" width="30" height="24" rx="3" fill="#fff" stroke="#333" stroke-width="2"/><circle cx="20" cy="18" r="5" fill="none" stroke="#333" stroke-width="1.6"/><path d="M11 30 C 14 23, 26 23, 29 30" fill="none" stroke="#333" stroke-width="1.6"/></svg>',
  dem: '<svg class="ico" viewBox="0 0 40 40"><text x="20" y="27" font-size="15" text-anchor="middle" font-weight="800" style="font-family:Arial">123</text></svg>',
  noi: '<svg class="ico" viewBox="0 0 40 40"><path d="M6 8 H34 V26 H18 L10 33 V26 H6 Z" fill="#fff" stroke="#333" stroke-width="2"/><circle cx="14" cy="17" r="2"/><circle cx="20" cy="17" r="2"/><circle cx="26" cy="17" r="2"/></svg>',
  tick: '<svg class="ico" viewBox="0 0 40 40"><rect x="4" y="8" width="14" height="14" fill="none" stroke="#333" stroke-width="2"/><path d="M6 15 L10 19 L17 10" fill="none" stroke="#2E8B80" stroke-width="2.6"/><rect x="22" y="8" width="14" height="14" fill="none" stroke="#333" stroke-width="2"/><path d="M25 11 L33 19 M33 11 L25 19" stroke="#C8372D" stroke-width="2.6"/></svg>',
};
const BUOC = { matque: ['to', 'cat', 'dan', 'que', 'noi'], mask: ['to', 'cat', 'lo', 'bang', 'noi'], bag: ['to', 'cat', 'gap', 'dan', 'noi'], box: ['to', 'cat', 'gap', 'dan', 'noi'],
  house: ['to', 'cat', 'dan', 'giau', 'noi'], plate: ['to', 'cat', 'dan', 'noi'], wheel: ['to', 'cat', 'ghim', 'quay', 'noi'], cover: ['to', 'noi'], count: ['to', 'dem', 'viet', 'noi'],
  frog: ['to', 'cat', 'gap', 'dan', 'an'], doll: ['to', 'cat', 'gap', 'mac', 'noi'], invite: ['to', 'cat', 'gap', 'viet'] };
const buoc = (S, extra) => { const L = (BUOC[S] || []).slice(); if (extra) L.splice(L.length - 1, 0, extra);
  return `<div style="display:flex;justify-content:center;gap:2.5mm;margin:0 0 2.5mm">${L.map((k, i) => `<div style="display:flex;align-items:center;gap:1mm;border:.4mm solid #ddd;border-radius:3mm;padding:1mm 2mm">
    <span style="width:6mm;height:6mm;border-radius:50%;background:#F2C14E;font-weight:800;font-size:10pt;display:inline-flex;align-items:center;justify-content:center">${i + 1}</span><span style="display:inline-block;width:10mm;height:10mm">${BI[k].replace('class="ico"', 'style="width:10mm;height:10mm"')}</span>
    ${i < L.length - 1 ? '' : ''}</div>`).join('<span style="align-self:center;color:#bbb">›</span>')}</div>`; };
/* chia câu dài thành nhiều dòng tô (không thu nhỏ chữ): mỗi dòng tối đa n ký tự, ngắt ở dấu cách */
const dong = (t, n) => String(t).split(' ').reduce((a, w) => { const l = a[a.length - 1]; if (l && (l + ' ' + w).length <= n) a[a.length - 1] = l + ' ' + w; else a.push(w); return a; }, []);
function mau(c) {
  /* (15/12, chị góp ý "tranh nhoè, nhiều trang, tốn giấy") MỖI THỦ CÔNG GỌN TRONG 1 TRANG A4: hình nền + thẻ cắt chung một trang.
     Tranh thẻ từ gốc chỉ 360 px nên in tối đa ~45 mm (≈ 200 dpi) cho nét sắc; hướng dẫn cho cô chỉ hiện trên màn hình, không in. */
  const P = c.pieces || [], st = 'fill="#fff" stroke="#555" stroke-width="2.4"', ct = 'fill="#fff" stroke="#555" stroke-width="2.4" stroke-dasharray="9 6"';
  const tim = re => P.find(p => re.test(p.en)) || P[0] || {};
  const say = (sz, mt) => `<div style="text-align:center;margin-top:${mt == null ? 3 : mt}mm"><span class="en" style="font-size:${sz || 20}pt;font-weight:700">${esc(c.en)}</span> <span class="zh" style="font-size:${sz || 20}pt;font-weight:700">${esc(c.zh)}</span></div>`;
  const lab = (p, sz) => `<div class="en" style="font-size:${sz || 11}pt;line-height:1.1;font-weight:600">${esc(p.en)}</div><div class="zh" style="font-size:${sz || 11}pt">${esc(p.zh)}</div>`;
  const MAX = 45;   // mm – cỡ in tối đa của tranh nét 360 px
  const ph = (t) => `<div class="ph"><span>${tag(t)}</span></div>${buoc(c.shape, !LS && c.shape === 'plate' ? 'tick' : null)}`;
  // lưới thẻ cắt: cột, chiều cao ô (mm); tranh không quá MAX
  const cards = (list, cols, h, extra) => `<div class="grid" style="grid-template-columns:repeat(${cols},1fr);grid-auto-rows:${h}mm;gap:2.5mm;margin-top:3mm">${list.map(p => `<div class="cell cut" style="border-radius:3mm;position:relative;padding:1.5mm">${extra ? extra(p) : ''}${img(p.line, `max-height:${Math.min(MAX, h - 13)}mm;max-width:${Math.min(MAX, 180 / cols - 6)}mm`)}${lab(p, h > 46 ? 11 : 10)}</div>`).join('')}</div>`;
  const S = c.shape;
  if (S === 'matque') {   // (15/12 chị góp ý: mặt nạ mà in cả người thì vô lý) MẶT vẽ bằng nét SVG (sắc, đúng là khuôn mặt): vui – buồn, 2 bộ/trang
    const MAT = { happy: '<circle cx="36" cy="44" r="5" fill="#333"/><circle cx="64" cy="44" r="5" fill="#333"/><path d="M30 62 Q50 82 70 62" fill="none" stroke="#333" stroke-width="4" stroke-linecap="round"/>',
      sad: '<circle cx="36" cy="44" r="5" fill="#333"/><circle cx="64" cy="44" r="5" fill="#333"/><path d="M32 76 Q50 60 68 76" fill="none" stroke="#333" stroke-width="4" stroke-linecap="round"/><path d="M66 52 C 62 60, 64 64, 67 64 C 70 64, 72 60, 66 52 Z" fill="none" stroke="#333" stroke-width="2"/>' };
    const face = p => `<div class="cell"><div style="display:flex;flex-direction:column;align-items:center"><svg viewBox="0 0 100 100" style="width:74mm;height:74mm"><circle cx="50" cy="50" r="46" ${ct}/>${MAT[p.en.toLowerCase()] || ''}</svg>
      <div class="cut" style="width:9mm;height:30mm;border-radius:2mm;margin-top:-1mm;background:repeating-linear-gradient(45deg,#f6e3b0 0 3mm,#fff 3mm 6mm)"></div><div style="margin-top:1mm">${lab(p, 14)}</div></div></div>`;
    pg(`${ph('stick masks')}${say(18, 0)}<div class="grid" style="grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;height:218mm;margin-top:2mm">${[0, 1].map(() => P.slice(0, 2).map(face).join('')).join('')}</div>`); }
  if (S === 'mask') {   // mặt nạ con vật bế sẵn: 6 con mỗi trang, 2 lỗ xỏ dây chun – cô in theo sĩ số, con chọn 1 con để tô và đeo
    const A = P.slice(0, 6);
    pg(`${ph('animal masks')}${say(18, 0)}<div class="grid" style="grid-template-columns:repeat(2,1fr);grid-auto-rows:78mm;gap:2mm;margin-top:2mm">${A.map(p => `<div class="cell"><div class="cut" style="position:relative;width:72mm;height:72mm;border-radius:50%;display:flex;flex-direction:column;align-items:center;justify-content:center">
      <span class="dot" style="position:absolute;top:34mm;left:3mm"></span><span class="dot" style="position:absolute;top:34mm;right:3mm"></span>${img(p.line, `max-height:${MAX}mm;max-width:${MAX}mm`)}${lab(p, 12)}</div></div>`).join('')}</div>`); }
  if (S === 'bag' || S === 'box' || S === 'plate' || S === 'house') {   // hình nền (≈ 150 mm) + thẻ cắt bên dưới, chung 1 trang
    const n = P.length, cols = n > 8 ? 6 : n > 4 ? 5 : 4, rows = Math.max(1, Math.ceil(n / cols)), ty = S === 'plate' ? 1 : 0.75;
    // (15/12) hình nền rộng tối đa 186 mm; phần cao còn lại chia hết cho thẻ cắt (không để nửa trang trống)
    const hb = Math.min(150, 186 * ty), ch = Math.max(40, Math.min(75, (248 - hb - 16) / rows - 2.5));
    let base = '', rest = P;
    if (S === 'bag') base = `<svg viewBox="0 0 400 300" style="height:${hb}mm;max-width:186mm;display:block;margin:0 auto"><path d="M150 50 C 150 4, 250 4, 250 50" fill="none" stroke="#555" stroke-width="9"/><rect x="40" y="50" width="320" height="244" rx="26" ${ct}/><path d="M60 58 L340 58 L340 150 C 340 172, 60 172, 60 150 Z" ${st}/><rect x="185" y="146" width="30" height="34" rx="6" ${st}/></svg>`;
    if (S === 'box') base = `<svg viewBox="0 0 400 300" style="height:${hb}mm;max-width:186mm;display:block;margin:0 auto"><rect x="100" y="80" width="200" height="140" fill="none" stroke="#555" stroke-width="2.4"/>${[[100, 10, 200, 70], [100, 220, 200, 70], [30, 80, 70, 140], [300, 80, 70, 140]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${ct}/>`).join('')}${[[82, 10], [300, 10], [82, 220], [300, 220]].map(([x, y]) => `<rect x="${x}" y="${y}" width="18" height="70" fill="#eee" stroke="#555" stroke-width="1.4" stroke-dasharray="5 4"/>`).join('')}</svg>`;
    if (S === 'plate') base = `<svg viewBox="0 0 400 400" style="height:${hb}mm;display:block;margin:0 auto"><circle cx="200" cy="200" r="194" ${st}/><circle cx="200" cy="200" r="150" fill="none" stroke="#999" stroke-width="2"/></svg>`;
    if (S === 'house') { const k = LS ? 4 : 3, rooms = P.filter(p => /room|kitchen/i.test(p.en)).slice(0, k); rest = P.filter(p => !rooms.includes(p));
      base = `<svg viewBox="0 0 400 300" style="height:${hb}mm;max-width:186mm;display:block;margin:0 auto"><path d="M10 100 L200 6 L390 100 Z" ${st}/><rect x="10" y="100" width="380" height="196" ${st}/>
        ${LS ? '<path d="M200 100 L200 296 M10 198 L390 198" stroke="#555" stroke-width="2.4"/>' : '<path d="M136.7 100 L136.7 296 M263.3 100 L263.3 296" stroke="#999" stroke-width="2" stroke-dasharray="8 6"/>'}
        ${rooms.map((r, i) => `<text x="${73 + i * 126.7}" y="124" font-size="15" text-anchor="middle" style="font-family:'Be Vietnam Pro',sans-serif">${esc(r.en)}</text>`).join('')}</svg>`; }
    const tick = !LS && S === 'plate' ? () => `<div style="position:absolute;top:1.5mm;right:1.5mm;width:6mm;height:6mm;border:.5mm solid #555;border-radius:1mm"></div>` : null;
    pg(`${ph(S === 'house' ? 'paper house' : S === 'plate' ? 'my plate' : S === 'box' ? 'pencil box' : 'paper school bag', ICON.crayon, ICON.scissors, ICON.glue)}${base}${say(18, 1)}${cards(rest, Math.max(cols, Math.min(6, rest.length)), ch, tick)}`); }
  if (S === 'wheel') {
    const W = P.slice(0, 6), n = W.length || 1, R = 190;
    const sec = W.map((p, i) => { const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2, am = (a0 + a1) / 2;
      const x0 = 200 + R * Math.cos(a0), y0 = 200 + R * Math.sin(a0), x1 = 200 + R * Math.cos(a1), y1 = 200 + R * Math.sin(a1), cx = 200 + 118 * Math.cos(am), cy = 200 + 118 * Math.sin(am);
      return `<path d="M200 200 L${x0.toFixed(1)} ${y0.toFixed(1)} A${R} ${R} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="#fff" stroke="#555" stroke-width="2.4"/><image href="${esc(src(p.line))}" x="${(cx - 40).toFixed(1)}" y="${(cy - 48).toFixed(1)}" width="80" height="72"/>
        <text x="${cx.toFixed(1)}" y="${(cy + 40).toFixed(1)}" font-size="15" text-anchor="middle" style="font-family:'Be Vietnam Pro',sans-serif">${esc(p.en)}</text>`; }).join('');
    pg(`${ph('weather wheel', ICON.crayon, ICON.scissors)}<svg viewBox="0 0 400 400" style="width:166mm;height:166mm;display:block;margin:1mm auto">${sec}<circle cx="200" cy="200" r="8" fill="#555"/></svg>
      <div style="display:flex;justify-content:center;gap:8mm;align-items:center;margin-top:4mm"><svg viewBox="0 0 200 60" style="width:70mm">${'<path d="M10 22 L140 22 L140 6 L192 30 L140 54 L140 38 L10 38 Z" ' + ct + '/><circle cx="30" cy="30" r="4" fill="#555"/>'}</svg>${say(18, 0)}</div>`); }
  if (S === 'cover') {   // bìa album: cầu vồng có tên màu trên từng dải (đọc tên – tô đúng màu) + trái tim tô màu con thích, nói câu
    const TT = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'], C = TT.map(k => P.find(p => p.en.toLowerCase() === k)).filter(Boolean), n = C.length || 1, R0 = 190, w = 160 / n;
    // tên màu ghi NGAY TRONG từng dải (giữa đỉnh cầu vồng), con đọc tên rồi tô dải đó
    const band = C.map((p, i) => { const r1 = R0 - i * w, r2 = r1 - w, ym = 200 - (r1 + r2) / 2; return `<path d="M${200 - r1} 200 A${r1} ${r1} 0 0 1 ${200 + r1} 200 L${200 + r2} 200 A${r2} ${r2} 0 0 0 ${200 - r2} 200 Z" fill="#fff" stroke="#555" stroke-width="2"/>
      <rect x="160" y="${(ym - 9).toFixed(1)}" width="80" height="18" rx="4" fill="#fff"/><text x="200" y="${(ym + 5).toFixed(1)}" font-size="13" text-anchor="middle" style="font-family:'Be Vietnam Pro','Noto Sans SC',sans-serif"><tspan font-weight="700">${esc(p.en)}</tspan> ${esc(p.zh)}</text>`; }).join('');
    pg(`${ph('album cover')}<svg viewBox="0 0 400 204" style="width:186mm;display:block;margin:2mm auto">${band}</svg>
      <div style="display:flex;align-items:center;justify-content:center;gap:10mm;margin-top:6mm"><svg viewBox="0 0 100 92" style="width:80mm;height:74mm"><path d="M50 88 C 8 60, 2 32, 18 16 C 32 2, 46 10, 50 22 C 54 10, 68 2, 82 16 C 98 32, 92 60, 50 88 Z" ${st}/></svg>
      <div>${say(24, 0)}</div></div>`); }
  if (S === 'count') {   // trang cuối album: 10 cái bánh để tô, đếm, viết số
    const k = tim(/cake/i);
    pg(`${ph('party page', ICON.crayon, ICON.pencil)}<div class="grid" style="grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(2,42mm);margin-top:4mm">${Array.from({ length: 10 }, () => `<div class="cell">${img(k.line, 'max-height:38mm;max-width:33mm')}</div>`).join('')}</div>
      <div style="display:flex;align-items:center;justify-content:center;gap:8mm;margin-top:6mm">${img(c.kid, 'max-height:96mm')}<div>${say(22)}<div style="display:flex;justify-content:center;margin-top:6mm"><div style="width:30mm;height:30mm;border:.8mm solid #555;border-radius:4mm"></div></div></div></div>`); }
  if (S === 'frog') {   // ếch nhảy: 4 ếch (2 con mỗi trang) + 4 lò xo gấp đàn xếp
    const f = tim(/frog/i);
    pg(`${ph('jumping frog', ICON.crayon, ICON.scissors, ICON.glue)}<div class="grid" style="grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;height:228mm">${[0, 1, 2, 3].map(() => `<div style="display:flex;align-items:center;justify-content:center;gap:4mm">
      <div class="cut" style="width:62mm;height:62mm;border-radius:50%;display:flex;align-items:center;justify-content:center">${img(f.line, `max-height:${MAX}mm;max-width:${MAX}mm`)}</div>
      <svg viewBox="0 0 50 240" style="width:15mm;height:72mm"><rect x="2" y="2" width="46" height="236" ${ct}/>${[48, 96, 144, 192].map((y, i) => `<path d="M2 ${y} L48 ${y}" stroke="${i % 2 ? '#C8372D' : '#2E8B80'}" stroke-width="2" stroke-dasharray="4 4"/>`).join('')}</svg></div>`).join('')}</div>${say(18, 0)}`); }
  if (S === 'doll') {   // búp bê cao 140 mm; quần áo in cỡ vừa người búp bê (≈ 58 mm), có mấu gấp – để mặc được thật
    const tab = () => `<div style="position:absolute;top:-1mm;left:40%;width:8mm;height:4mm;border:.4mm dashed #888;border-bottom:0;background:#eee"></div>`;
    const ao = P.slice(0, 6).map(p => `<div class="cell cut" style="border-radius:3mm;position:relative;padding:1mm">${tab()}${img(p.line, 'max-height:58mm;max-width:52mm')}${lab(p, 10)}</div>`).join('');
    pg(`${ph('paper doll')}${say(16, 0)}<div style="display:grid;grid-template-columns:72mm 1fr;gap:3mm;height:226mm;margin-top:2mm"><div class="cell"><div class="cut" style="border-radius:6mm;padding:2mm">${img(c.kid, 'max-height:140mm;max-width:66mm')}</div></div>
      <div class="grid" style="grid-template-columns:1fr 1fr;grid-auto-rows:72mm;gap:2.5mm">${ao}</div></div>`); }
  if (S === 'invite') {   // 2 thiệp mỗi trang A4 (1 mặt in): cắt đôi, gấp đôi – mặt trước tranh + câu, mặt sau đồng hồ vẽ kim + dòng tô
    const k = tim(/party|cake|balloon/i);
    const clock = `<svg viewBox="0 0 300 300" style="width:62mm;height:62mm"><circle cx="150" cy="150" r="140" fill="#fff" stroke="#555" stroke-width="4"/>${Array.from({ length: 12 }, (_, i) => { const a = (i + 1) / 12 * 2 * Math.PI - Math.PI / 2; return `<text x="${(150 + 112 * Math.cos(a)).toFixed(1)}" y="${(160 + 112 * Math.sin(a)).toFixed(1)}" font-size="28" text-anchor="middle" style="font-family:'Be Vietnam Pro',sans-serif">${i + 1}</text>`; }).join('')}<circle cx="150" cy="150" r="7" fill="#555"/></svg>`;
    const one = `<div class="cut" style="display:grid;grid-template-columns:1fr 1fr;height:114mm;border-radius:4mm"><div class="cell">${img(k.line, `max-height:${MAX + 15}mm;max-width:80mm`)}${say(15)}</div>
      <div class="cell" style="border-left:.6mm dashed #999;align-items:flex-start;padding-left:4mm">${clock}${dong(c.en, 18).map(t => guide(esc(t), 82)).join('')}<div style="display:flex;align-items:flex-end;gap:2mm;margin-top:3mm"><span class="en" style="font-size:12pt">From:</span><span style="border-bottom:.5mm solid #333;width:52mm;height:7mm;display:inline-block"></span></div></div></div>`;
    pg(`${ph('party invitation', ICON.crayon, ICON.scissors, ICON.pencil)}${one}<div style="height:4mm"></div>${one}`); }
}

function reader(r, u) {
  const half = inner => `<div class="a5">${inner}</div>`;
  const ps = [half(`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><div class="en" style="font-size:30pt;color:#C8372D">${esc(r.t)}</div><div class="zh" style="font-size:28pt;font-weight:700">${esc(r.zh)}</div>
    ${img(r.pages[0] && r.pages[0].img, 'max-height:85mm;margin:6mm 0;border-radius:4mm')}<div style="font-size:10pt">${tag('Reader')}</div></div>`)];
  r.pages.forEach((p, i) => ps.push(half(`<div style="flex:1;display:flex;align-items:center;justify-content:center">${img(p.img, 'max-width:128mm;max-height:112mm;border-radius:4mm')}</div>
    <div class="en" style="font-size:${p.en.length > 50 ? 13 : 16}pt;margin-top:3mm">${esc(p.en)}</div><div class="zh" style="font-size:${p.zh.length > 20 ? 14 : 17}pt;font-weight:700">${esc(p.zh)}</div><div class="py" style="font-size:10pt">${esc(p.py)}</div>
    <div style="text-align:right;color:#aaa;font-size:9pt">${i + 1}</div>`)));
  ps.push(half(`<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><div class="en" style="font-size:22pt">The End · <span class="zh">完</span></div><div style="margin-top:8mm;font-size:12pt">Read it again with Mummy and Daddy!<br><span class="zh">和爸爸妈妈再读一遍！</span></div>${r.qr ? `<div style="width:30mm;height:30mm;margin-top:8mm">${r.qr.replace('<svg', '<svg style="width:100%;height:100%"')}</div><div style="font-size:11pt">🎧 Listen</div>` : ''}</div>`));
  chunk(ps, 2).forEach(pair => pg(`<div style="display:flex;height:100%;margin:-11mm -12mm">${pair.join('')}</div>`, true));
}


/* ---------------- phiếu tô tương tác (chị chốt 15/12): thay mục Colour của LS, thêm 1 trang tô mỗi buổi SD ----------------
   Kiểu: doc-to (đọc và tô) · ma (tô theo mã) · xucxac (gieo xúc xắc và tô) · ispy (tìm, đếm và tô) · banhxe (bánh xe cảm xúc)
         vehinh (dạy vẽ từng bước) · vemat (vẽ mặt theo câu). Câu lệnh chỉ tiếng Anh (không thêm câu tiếng Trung mới). */
const MAU = { red: '#E53935', yellow: '#FDD835', blue: '#1E88E5', green: '#43A047', orange: '#FB8C00', pink: '#F48FB1', purple: '#8E24AA', brown: '#8D6E63', black: '#333', grey: '#9E9E9E' };
const sw = c => `<svg viewBox="0 0 60 22" style="width:15mm;height:5.5mm;vertical-align:middle"><path d="M4 4 H44 L56 11 L44 18 H4 Z" fill="${MAU[c] || '#ccc'}" stroke="#333" stroke-width="1.4"/><text x="25" y="15" font-size="11" text-anchor="middle" fill="${c === 'yellow' || c === 'pink' ? '#333' : '#fff'}" style="font-family:'Be Vietnam Pro',Arial;font-weight:700">${c}</text></svg>`;
const anh = (p, st) => p ? img(p, st) : `<div style="border:.6mm dashed #bbb;border-radius:4mm;width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:#aaa;font-size:11pt">(tranh tô mới · chờ vẽ)</div>`;
const DICE = n => { const P = { 1: [[20, 20]], 2: [[10, 10], [30, 30]], 3: [[10, 10], [20, 20], [30, 30]], 4: [[10, 10], [30, 10], [10, 30], [30, 30]], 5: [[10, 10], [30, 10], [20, 20], [10, 30], [30, 30]], 6: [[10, 10], [30, 10], [10, 20], [30, 20], [10, 30], [30, 30]] }[n];
  return `<svg viewBox="0 0 40 40" style="width:11mm;height:11mm"><rect x="1.5" y="1.5" width="37" height="37" rx="7" fill="#fff" stroke="#333" stroke-width="2"/>${P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="#333"/>`).join('')}</svg>`; };
const TITLE = { 'the-to': 'Read and colour', 'the-ma': 'Colour by code', 'doc-to': 'Read and colour', ma: 'Colour by code', xucxac: 'Roll and colour', ispy: 'Find, count and colour', banhxe: 'Colour, cut and spin', vehinh: 'Draw with me', vemat: 'Draw the face' };
const TICON = { 'the-to': 'crayon', 'the-ma': 'crayon', 'doc-to': 'crayon', ma: 'crayon', xucxac: 'crayon', ispy: 'crayon', banhxe: 'scissors', vehinh: 'pencil', vemat: 'pencil' };
function toMau(t, h) {   // h = chiều cao vùng (mm)
  const lab = `<div class="lab">${ICON[TICON[t.kind]]} ${TITLE[t.kind]}</div>`;
  const H2 = h - 10;
  /* (15/12, chị góp ý mục Colour cũ "khó hiểu, chưa có key màu") tô theo lệnh bằng tranh thẻ từ của buổi (tranh gốc nhỏ nên in ≤ 45 mm):
     the-to: mỗi tranh có tên + ô màu (đọc và tô); the-ma: bảng mã màu ở trên, tranh bên dưới không ghi tên – con đọc mã, tìm tranh, tô */
  if (t.kind === 'the-to' || t.kind === 'the-ma') { const n = t.items.length, cols = n > 4 ? 3 : n, rows = Math.ceil(n / cols), ma = t.kind === 'the-ma';
    const keyH = ma ? 14 : 0, cellH = (H2 - keyH - 2) / rows, im = Math.min(45, cellH - (ma ? 6 : 15));
    const order = ma ? t.items.map((x, i) => [((i * 7 + 3) % n), x]).sort((a, b) => a[0] - b[0]).map(a => a[1]) : t.items;
    return `<div class="sec">${lab}${ma ? `<div style="display:flex;flex-wrap:wrap;gap:2mm 5mm;justify-content:center;border:.4mm solid #ddd;border-radius:3mm;padding:1.5mm 2mm;margin-bottom:2mm">${t.items.map(l => `<span style="display:inline-flex;align-items:center;gap:1.5mm"><span class="en" style="font-size:12pt;font-weight:700">${esc(l.en)}</span> = ${sw(l.col)}</span>`).join('')}</div>` : ''}
      <div style="display:grid;grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},${cellH.toFixed(1)}mm);gap:0 2mm">${order.map(x => `<div class="cell" style="border:.3mm solid #eee;border-radius:3mm">${img(x.line, `max-height:${im.toFixed(0)}mm;max-width:${Math.min(45, 180 / cols - 8)}mm`)}
        ${ma ? '' : `<div style="display:flex;align-items:center;gap:2mm;margin-top:1.5mm"><span class="en" style="font-size:12pt">${esc(x.en)}</span>${sw(x.col)}</div>`}</div>`).join('')}</div></div>`; }
  // (15/12) trang tô cả tờ (Seedling, h > 150): tranh to rộng hết trang ở trên, lệnh màu xếp hàng ngang bên dưới – không để nửa trang trống
  if ((t.kind === 'doc-to' || t.kind === 'ma') && H2 > 150) return `<div class="sec">${lab}<div class="cell" style="height:${H2 - 40}mm">${anh(t.img, `max-height:${H2 - 42}mm;max-width:178mm`)}</div>
      ${t.kind === 'ma' ? '<div style="font-weight:800;font-size:12pt;margin:2mm 0 1mm;text-align:center">Colour key</div>' : ''}<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:2mm 6mm;margin-top:2mm">
      ${t.lines.map(l => t.kind === 'ma' ? `<div style="display:flex;align-items:center;gap:2mm;font-size:13pt"><span class="en" style="font-weight:700">${esc(l.en)}</span> = ${sw(l.col)}</div>`
        : `<div style="display:flex;align-items:center;gap:2mm"><span class="box"></span><span class="en" style="font-size:13pt">${esc(l.en)}</span>${sw(l.col)}</div>`).join('')}</div></div>`;
  if (t.kind === 'doc-to' || t.kind === 'ma') return `<div class="sec">${lab}<div style="display:grid;grid-template-columns:1fr ${t.kind === 'ma' ? 52 : 70}mm;gap:4mm;height:${H2}mm;align-items:center">
      <div class="cell" style="height:${H2}mm">${anh(t.img, `max-height:${H2 - 2}mm`)}</div>
      <div style="display:flex;flex-direction:column;gap:${t.kind === 'ma' ? 3 : 4}mm">${t.kind === 'ma' ? '<div style="font-weight:800;font-size:12pt;border-bottom:.4mm solid #ddd;padding-bottom:1mm">Colour key</div>' : ''}
        ${t.lines.map(l => t.kind === 'ma' ? `<div style="display:flex;align-items:center;gap:2mm;font-size:13pt"><span class="en" style="font-weight:700;min-width:16mm">${esc(l.en)}</span> = ${sw(l.col)}</div>`
          : `<div style="display:flex;align-items:center;gap:2mm"><span class="box"></span><span class="en" style="font-size:13pt">${esc(l.en)}</span>${sw(l.col)}</div>`).join('')}</div></div></div>`;
  if (t.kind === 'xucxac') return `<div class="sec">${lab}<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:2mm;margin-bottom:2mm">
      ${t.items.map((x, i) => `<div class="cell" style="border:.4mm solid #eee;border-radius:3mm;padding:1mm">${DICE(i + 1)}<div style="height:14mm;display:flex;align-items:center">${anh(x.img, 'max-height:13mm')}</div><span class="en" style="font-size:10pt">${esc(x.en)}</span></div>`).join('')}</div>
      <div style="display:grid;grid-template-columns:repeat(${H2 > 150 ? 6 : 9},1fr);gap:1mm;height:${H2 - 34}mm">${Array.from({ length: 18 }, (_, k) => t.items[(k * 5 + 2) % 6]).map(x => `<div class="cell" style="padding:.5mm">${anh(x.line, 'max-height:' + ((H2 - 36) / (H2 > 150 ? 3 : 2) - 2).toFixed(0) + 'mm;max-width:' + (H2 > 150 ? 28 : 19) + 'mm')}</div>`).join('')}</div></div>`;
  if (t.kind === 'ispy' && !t.img) { let seed = t.seed || 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    const items = []; t.key.forEach((k, i) => { for (let j = 0; j < k.n; j++) items.push(k); });
    for (let j = 0; j < (t.nhieu || 8); j++) items.push({ svg: j % 2 ? '<path d="M50 12 L61 40 L91 40 L67 58 L76 88 L50 70 L24 88 L33 58 L9 40 L39 40 Z" fill="none" stroke="#333" stroke-width="4"/>' : '<path d="M50 86 C 10 58, 8 22, 32 18 C 42 16, 48 24, 50 30 C 52 24, 58 16, 68 18 C 92 22, 90 58, 50 86 Z" fill="none" stroke="#333" stroke-width="4"/>' });
    const cols = H2 > 150 ? 4 : 6, rows = Math.ceil(items.length / cols), order = items.map((x, i) => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    const W = 132, cw = W / cols, ch = (H2 - 4) / rows;
    const field = order.map((x, i) => { const c = i % cols, r = Math.floor(i / cols), sz = Math.min(cw, ch) * (0.78 + rnd() * 0.18), dx = (cw - sz) * rnd(), dy = (ch - sz) * rnd(), rot = Math.round(rnd() * 50 - 25);
      const st = `position:absolute;left:${(c * cw + dx).toFixed(1)}mm;top:${(r * ch + dy).toFixed(1)}mm;width:${sz.toFixed(1)}mm;height:${sz.toFixed(1)}mm;transform:rotate(${rot}deg)`;
      return x.svg ? `<svg viewBox="0 0 100 100" style="${st};width:${(sz * .6).toFixed(1)}mm;height:${(sz * .6).toFixed(1)}mm">${x.svg}</svg>` : (x.img ? `<img src="${esc(src(x.img))}" style="${st};object-fit:contain" alt="">` : `<div style="${st};border:.4mm dashed #ccc;border-radius:2mm"></div>`); }).join('');
    return `<div class="sec">${lab}<div style="display:grid;grid-template-columns:${W}mm 1fr;gap:3mm;height:${H2}mm"><div style="position:relative;height:${H2}mm;border:.4mm solid #eee;border-radius:3mm">${field}</div>
      <div style="display:flex;flex-direction:column;justify-content:center;gap:3mm">${t.key.map(k => `<div style="display:grid;grid-template-columns:14mm 1fr;align-items:center;gap:1mm;border:.4mm solid #eee;border-radius:3mm;padding:1mm">
        <div class="cell" style="height:13mm;padding:0">${anh(k.img, 'max-height:12mm')}</div><div><div>${sw(k.col)}</div><div style="font-size:10pt;margin-top:1mm">How many? <span class="box" style="width:9mm"></span></div></div></div>`).join('')}</div></div></div>`; }
  if (t.kind === 'ispy') return `<div class="sec">${lab}<div style="display:grid;grid-template-columns:1fr 46mm;gap:3mm;height:${H2}mm">
      <div class="cell" style="height:${H2}mm">${anh(t.img, `max-height:${H2 - 2}mm`)}</div>
      <div style="display:flex;flex-direction:column;justify-content:center;gap:3mm">${t.key.map(k => `<div style="display:grid;grid-template-columns:14mm 1fr;align-items:center;gap:1mm;border:.4mm solid #eee;border-radius:3mm;padding:1mm">
        <div class="cell" style="height:13mm;padding:0">${anh(k.img, 'max-height:12mm')}</div><div><div>${sw(k.col)}</div><div style="font-size:10pt;margin-top:1mm">How many? <span class="box" style="width:9mm"></span></div></div></div>`).join('')}</div></div></div>`;
  if (t.kind === 'banhxe') { const n = t.items.length, R0 = 46;
    const seg = t.items.map((x, i) => { const a0 = (i / n) * 2 * Math.PI - Math.PI / 2, a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2, am = (a0 + a1) / 2;
      return `<path d="M50 50 L${50 + R0 * Math.cos(a0)} ${50 + R0 * Math.sin(a0)} A${R0} ${R0} 0 0 1 ${50 + R0 * Math.cos(a1)} ${50 + R0 * Math.sin(a1)} Z" fill="none" stroke="#333" stroke-width=".7"/>
        ${x.line || x.img ? `<image href="${esc(src(x.line || x.img))}" x="${50 + 25 * Math.cos(am) - 10}" y="${50 + 25 * Math.sin(am) - 10}" width="20" height="20"/>` : ''}
        <text x="${50 + 40 * Math.cos(am)}" y="${50 + 40 * Math.sin(am) + 1.2}" font-size="3.4" transform="rotate(${(am * 180 / Math.PI + 90 + 360) % 360 > 90 && (am * 180 / Math.PI + 90 + 360) % 360 < 270 ? (am * 180 / Math.PI - 90) : (am * 180 / Math.PI + 90)} ${50 + 40 * Math.cos(am)} ${50 + 40 * Math.sin(am)})" text-anchor="middle" style="font-family:'Be Vietnam Pro',Arial;font-weight:700">${esc(x.en)}</text>`; }).join('');
    const big = H2 > 150, D = big ? 165 : Math.min(H2, 112);
    return `<div class="sec">${lab}<div style="display:grid;grid-template-columns:${big ? '1fr' : '1fr 58mm'};gap:3mm;align-items:center;overflow:hidden">
      <svg viewBox="0 0 100 100" style="width:${D}mm;height:${D}mm;margin:auto"><circle cx="50" cy="50" r="${R0 + 2}" fill="none" stroke="#999" stroke-width=".5" stroke-dasharray="1.6 1.2"/>${seg}<circle cx="50" cy="50" r="2.2" fill="#fff" stroke="#333" stroke-width=".6"/></svg>
      <div><svg viewBox="0 0 60 30" style="width:50mm"><path d="M4 15 L40 6 L40 11 L56 15 L40 19 L40 24 Z" fill="none" stroke="#333" stroke-width="1" stroke-dasharray="2 1.4"/><circle cx="12" cy="15" r="2" fill="none" stroke="#333" stroke-width=".8"/></svg>
        <ol style="font-size:11pt;padding-left:5mm;line-height:1.5"><li>Colour the faces.</li><li>Cut out the wheel and the arrow.</li><li>Pin the arrow in the middle.</li><li>Spin and say: <b>${esc(t.say || 'I feel …')}</b></li></ol></div></div></div>`; }
  if (t.kind === 'vehinh') { const st = VEHINH[t.steps] || [];
    return `<div class="sec">${lab}<div style="display:grid;grid-template-columns:repeat(${st.length},1fr) 1.4fr;gap:3mm;height:${H2}mm;align-items:stretch">
      ${st.map((sv, i) => `<div class="cell" style="border:.4mm solid #eee;border-radius:3mm"><div style="font-weight:800;color:#C8372D">${i + 1}</div><svg viewBox="0 0 100 100" style="width:100%;max-height:${H2 - 22}mm">${sv.svg}</svg><span class="en" style="font-size:11pt">${esc(sv.en)}</span></div>`).join('')}
      <div class="cell" style="border:.7mm dashed #F2C14E;border-radius:4mm"><span class="en" style="font-size:13pt;font-weight:700;margin-top:auto">Now you!</span></div></div></div>`; }
  if (t.kind === 'vemat') return `<div class="sec">${lab}<div style="display:grid;grid-template-columns:repeat(${t.items.length > 4 ? 3 : 2},1fr);gap:4mm;${H2 > 150 ? 'grid-auto-rows:' + ((H2 - 8) / 2).toFixed(0) + 'mm' : ''}">
      ${t.items.map(x => `<div class="cell" style="border:.4mm solid #eee;border-radius:3mm"><svg viewBox="0 0 100 100" style="width:${H2 > 150 ? 78 : (t.items.length > 4 ? 38 : 50)}mm">${MAT}</svg><span class="en" style="font-size:14pt;font-weight:600">${esc(x.en)}</span></div>`).join('')}</div></div>`;
  return '';
}
const MAT = '<circle cx="50" cy="52" r="40" fill="none" stroke="#333" stroke-width="2.2"/><path d="M14 40 C 18 12, 82 12, 86 40" fill="none" stroke="#333" stroke-width="2.2"/><circle cx="9" cy="54" r="6" fill="none" stroke="#333" stroke-width="2"/><circle cx="91" cy="54" r="6" fill="none" stroke="#333" stroke-width="2"/>';
const VEHINH = {   // các bước vẽ bằng nét (không dùng tranh AI); nét mới của bước màu đỏ
  face: [
    { en: 'head', svg: '<circle cx="50" cy="52" r="34" fill="none" stroke="#C8372D" stroke-width="3"/>' },
    { en: 'eyes', svg: '<circle cx="50" cy="52" r="34" fill="none" stroke="#333" stroke-width="2.4"/><circle cx="37" cy="46" r="5" fill="#C8372D"/><circle cx="63" cy="46" r="5" fill="#C8372D"/>' },
    { en: 'nose, mouth', svg: '<circle cx="50" cy="52" r="34" fill="none" stroke="#333" stroke-width="2.4"/><circle cx="37" cy="46" r="5" fill="#333"/><circle cx="63" cy="46" r="5" fill="#333"/><path d="M50 52 L46 60 L52 60" fill="none" stroke="#C8372D" stroke-width="2.6"/><path d="M38 68 Q 50 78 62 68" fill="none" stroke="#C8372D" stroke-width="3"/>' },
    { en: 'ears, hair', svg: '<circle cx="50" cy="52" r="34" fill="none" stroke="#333" stroke-width="2.4"/><circle cx="37" cy="46" r="5" fill="#333"/><circle cx="63" cy="46" r="5" fill="#333"/><path d="M50 52 L46 60 L52 60" fill="none" stroke="#333" stroke-width="2.2"/><path d="M38 68 Q 50 78 62 68" fill="none" stroke="#333" stroke-width="2.4"/><path d="M16 46 C 6 46, 6 62, 17 62 M84 46 C 94 46, 94 62, 83 62" fill="none" stroke="#C8372D" stroke-width="3"/><path d="M20 38 C 22 14, 78 14, 80 38 C 70 26, 56 22, 50 30 C 42 22, 30 26, 20 38" fill="none" stroke="#C8372D" stroke-width="3"/>' }]
};

/* Mê cung (chị chốt 15/12, thay mục Match + This is me của phiếu LS): đường đúng đi qua tranh từ của buổi, ngõ cụt có tranh nhiễu */
function meCung(seedN, onPath, decoys, Wmm, Hmm) {
  let seed = seedN * 7919 + 13; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  const C = 7, R = 5, wall = Array.from({ length: R }, () => Array.from({ length: C }, () => ({ e: 1, s: 1 }))), seen = Array.from({ length: R }, () => Array(C).fill(0));
  const st = [[0, 0]]; seen[0][0] = 1;
  while (st.length) { const [r, c] = st[st.length - 1]; const nb = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < R && b < C && !seen[a][b]);
    if (!nb.length) { st.pop(); continue; } const [a, b] = nb[Math.floor(rnd() * nb.length)];
    if (a === r) wall[r][Math.min(b, c)].e = 0; else wall[Math.min(a, r)][c].s = 0; seen[a][b] = 1; st.push([a, b]); }
  const open = (r, c, a, b) => a === r ? !wall[r][Math.min(b, c)].e : !wall[Math.min(a, r)][c].s;
  const prev = {}, q = [[0, 0]], key = (r, c) => r + ',' + c; prev[key(0, 0)] = null;   // đường đúng từ góc trên trái tới góc dưới phải
  while (q.length) { const [r, c] = q.shift(); for (const [a, b] of [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]]) if (a >= 0 && b >= 0 && a < R && b < C && !(key(a, b) in prev) && open(r, c, a, b)) { prev[key(a, b)] = [r, c]; q.push([a, b]); } }
  const path = []; for (let x = [R - 1, C - 1]; x; x = prev[key(...x)]) path.unshift(x);
  const onSet = new Set(path.map(x => key(...x)));
  const deg = (r, c) => [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < R && b < C && open(r, c, a, b)).length;
  const dead = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (!onSet.has(key(r, c)) && deg(r, c) === 1) dead.push([r, c]);
  const place = {}; onPath.forEach((w, i) => { const x = path[Math.round((i + 1) * (path.length - 1) / (onPath.length + 1))]; place[key(...x)] = w; });
  decoys.forEach((w, i) => { const x = dead[Math.floor((i + .5) * dead.length / Math.max(1, decoys.length))]; if (x && !place[key(...x)]) place[key(...x)] = w; });
  const cw = Wmm / C, ch = Hmm / R, ln = [];
  ln.push(`<line x1="${cw}" y1="0" x2="${Wmm}" y2="0"/><line x1="0" y1="${Hmm}" x2="${Wmm - cw}" y2="${Hmm}"/><line x1="0" y1="0" x2="0" y2="${Hmm}"/><line x1="${Wmm}" y1="0" x2="${Wmm}" y2="${Hmm}"/>`);   // cửa vào ở cạnh trên ô đầu, cửa ra ở cạnh dưới ô cuối
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { if (wall[r][c].e && c < C - 1) ln.push(`<line x1="${(c + 1) * cw}" y1="${r * ch}" x2="${(c + 1) * cw}" y2="${(r + 1) * ch}"/>`); if (wall[r][c].s && r < R - 1) ln.push(`<line x1="${c * cw}" y1="${(r + 1) * ch}" x2="${(c + 1) * cw}" y2="${(r + 1) * ch}"/>`); }
  const pics = Object.entries(place).map(([k, w]) => { const [r, c] = k.split(',').map(Number), sz = Math.min(cw, ch) * .78;
    return `<img src="${esc(src(w.img))}" style="position:absolute;left:${(c * cw + (cw - sz) / 2).toFixed(1)}mm;top:${(r * ch + (ch - sz) / 2).toFixed(1)}mm;width:${sz.toFixed(1)}mm;height:${sz.toFixed(1)}mm;object-fit:contain" alt="">`; }).join('');
  return { html: `<div style="position:relative;width:${Wmm}mm;height:${Hmm}mm;margin:6mm auto 4mm">
      <svg viewBox="0 0 ${Wmm} ${Hmm}" style="position:absolute;inset:0;width:${Wmm}mm;height:${Hmm}mm;overflow:visible"><g stroke="#333" stroke-width="1.4" stroke-linecap="round">${ln.join('')}</g>
        <path d="M${cw / 2} -9 L${cw / 2} -2 M${cw / 2 - 2.5} -5 L${cw / 2} -1.5 L${cw / 2 + 2.5} -5" stroke="#C8372D" stroke-width="1.2" fill="none"/>
        <path d="M${Wmm - cw / 2} ${Hmm + 2} L${Wmm - cw / 2} ${Hmm + 9} M${Wmm - cw / 2 - 2.5} ${Hmm + 5.5} L${Wmm - cw / 2} ${Hmm + 9} L${Wmm - cw / 2 + 2.5} ${Hmm + 5.5}" stroke="#2E8B80" stroke-width="1.2" fill="none"/></svg>
      <div style="position:absolute;left:${cw / 2 + 4}mm;top:-8mm;font-weight:800;color:#C8372D;font-size:11pt">Start</div>
      <div style="position:absolute;right:${cw / 2 + 4}mm;bottom:-9mm;font-weight:800;color:#2E8B80;font-size:11pt">Finish ★</div>${pics}</div>`, path: onPath.map(w => w.en) };
}
/* ---------------- sách bài tập ---------------- */
function wb(s) {
  const u = U(s.unit), w = s.wb;
  if (LS) {
    const m = w.match, ord = w.order;
    pg(`${head(tag('Session ' + s.n), esc(u.name), w.qr)}
      ${w.to ? toMau(w.to, 108) : `<div class="sec"><div class="lab">${ICON.crayon} Colour · <span class="zh">涂一涂</span></div><div class="cell" style="height:92mm">${img(w.scene.line, 'max-height:90mm')}</div>
        <div style="text-align:center"><span class="en" style="font-size:14pt">${esc(w.scene.en)}</span> · <span class="zh" style="font-size:14pt">${esc(w.scene.zh)}</span></div></div>`}
      <div class="sec"><div class="lab">${ICON.pencil} Find the way. Say the words!</div>${meCung(s.n, w.match, w.decoy || [], 150, w.qr ? 103 : 108).html}</div>`);
    return;
  }
  const e = w.en, z = w.zh;
  pg(`${head(tag('Session ' + s.n) + ' · English', esc(u.name), w.qr)}
    <div class="sec"><div class="lab">${ICON.pencil} Trace and write.</div>${e.words.map(x => `<div style="display:grid;grid-template-columns:28mm 1fr;gap:3mm;align-items:center;margin-bottom:3mm"><div class="cell" style="height:26mm;border:.3mm solid #eee;border-radius:3mm">${x.img ? img(x.img, 'max-height:24mm') : ''}</div>
      <div>${guide(x.w.length > 7 ? esc(x.w) : esc(x.w) + '\u2003\u2003' + esc(x.w))}${guide('')}</div></div>`).join('')}</div>
    <div class="sec"><div class="lab">${ICON.tick} Look and read. Tick ✓ or cross ✗.</div>${e.tick.map((t, i) => `<div style="display:grid;grid-template-columns:42mm 1fr 22mm;gap:4mm;align-items:center;border-bottom:.3mm solid #eee;padding:2mm 0">
      <div class="cell" style="height:31mm">${img(t.img || t.line, 'max-height:30mm;border-radius:2mm')}</div><div class="en" style="font-size:16pt;font-weight:600">${i + 1}. ${esc(t.en)}</div><div><span class="box">✓</span> <span class="box">✗</span></div></div>`).join('')}</div>`);
  if (w.to) pg(`${head(tag('Session ' + s.n) + ' · Colour', esc(u.name))}${toMau(w.to, 240)}`);
  pg(`${head(tag('Session ' + s.n) + ' · 中文', esc(u.name))}
    <div class="sec"><div class="lab">${ICON.pencil} <span class="zh">描一描，写一写</span></div>${z.chars.map(ch => { const n = ((H.hz || {})[ch] || []).length; return `<div style="margin-bottom:4mm">
      <div style="display:flex;align-items:center;gap:3mm;margin-bottom:2mm"><span class="zh" style="font-size:22pt;font-weight:700">${esc(ch)}</span><span class="py" style="font-size:13pt">${esc(pyOf(ch))}</span><span style="font-size:10pt;color:#888">${n} 笔</span>
      ${Array.from({ length: n }, (_, k) => `<span class="so">${hz(ch, k + 1)}</span>`).join('')}</div>
      <div>${[0, 1, 2, 3, 4, 5, 6].map(k => `<span class="tzg">${k < 3 ? hz(ch, null, k === 0 ? '#999' : '#DDD') : ''}</span>`).join('')}</div></div>`; }).join('')}</div>
    <div class="sec"><div class="lab">${ICON.link} <span class="zh">连一连</span></div><div style="display:grid;grid-template-columns:1fr 34mm 1fr;align-items:center">
      ${z.match.map((x, i) => { const y = z.match[z.order[i]]; return `<div class="cell" style="height:30mm;flex-direction:row;justify-content:flex-end;gap:3mm">${img(x.img, 'max-height:28mm')}<span class="dot"></span></div><div></div>
      <div style="display:flex;align-items:center;gap:3mm"><span class="dot"></span><div><div class="zh" style="font-size:22pt;font-weight:700">${esc(y.zh)}</div><div class="py" style="font-size:12pt">${esc(y.py)}</div></div></div>`; }).join('')}</div></div>`);
}
function guide(t, w) {   // dòng kẻ 4 đường (đường chân chữ ở 11,4 mm), chữ mẫu xám để con tô; w = bề rộng (mm), mặc định 150
  w = w || 150;
  return `<svg viewBox="0 0 150 16" style="width:${w}mm;height:${(16 * w / 150).toFixed(1)}mm;display:block"><line x1="0" x2="150" y1="3" y2="3" stroke="#9ec7e0" stroke-width=".3"/><line x1="0" x2="150" y1="7.6" y2="7.6" stroke="#e7b7b7" stroke-width=".25" stroke-dasharray="1.2 .8"/>
    <line x1="0" x2="150" y1="11.4" y2="11.4" stroke="#e7b7b7" stroke-width=".3"/><line x1="0" x2="150" y1="15" y2="15" stroke="#9ec7e0" stroke-width=".3"/>
    ${t ? `<text x="2" y="11.4" font-size="11.5" fill="#BDBDBD" style="font-family:'Be Vietnam Pro',Arial,sans-serif;letter-spacing:1.4px">${t}</text>` : ''}</svg>`;
}
function pyOf(ch) { for (const u of H.units) for (const w of u.words) { const i = [...w.zh].indexOf(ch); if (i >= 0) { const p = (w.py || '').split(/\s+/); if (p.length === [...w.zh].filter(c => /[一-鿿]/.test(c)).length) return p[[...w.zh].slice(0, i).filter(c => /[一-鿿]/.test(c)).length]; } } return ''; }
function key(u) {
  const ss = H.sessions.filter(s => s.unit === u.key);
  pg(`<div class="hd"><div class="t">Đáp án ${LS ? 'phiếu tô – dán' : 'sách bài tập'} · ${esc(u.name)}</div></div>
    <table class="ss" style="font-size:12pt"><tr><th>Buổi</th><th>${LS ? 'Mê cung' : 'Nối (trái → phải)'}</th>${LS ? '' : '<th>Đọc – đánh dấu</th><th>Nối tiếng Trung</th>'}</tr>
    ${ss.map(s => { const w = s.wb; if (LS) return `<tr><td>${s.n}</td><td>Mê cung · đường đúng đi qua: ${w.match.map(x => esc(x.en)).join(' → ')}${(w.decoy || []).length ? ' (tranh ở ngõ cụt: ' + w.decoy.map(x => esc(x.en)).join(', ') + ')' : ''}</td></tr>`;
      return `<tr><td>${s.n}</td><td>—</td><td>${w.en.tick.map((t, i) => `${i + 1}. ${t.ok ? '✓' : '✗ (đúng: ' + esc(t.goc) + ')'}`).join('<br>')}</td>
        <td class="zh">${w.zh.match.map((x, i) => `${i + 1} → ${w.zh.order.indexOf(i) + 1} (${esc(x.zh)})`).join(' · ')}</td></tr>`; }).join('')}</table>
    ${ss.filter(s => s.wb.to && s.wb.to.kind === 'ispy').map(s => `<p style="font-size:12pt"><b>Buổi ${s.n} · Find, count and colour:</b> ${s.wb.to.key.map(k => `${esc(k.en || '')} ${k.n}`).join(' · ')}</p>`).join('')}
    <p style="font-size:11pt;color:#666">${LS ? 'Phiếu tô – dán khoảng 10 phút, ba mẹ ngồi cùng con. Cô xem trang dán ảnh ở buổi sau và cho con kể "This is me! / This is my ___."' : 'Trang tiếng Anh: tô 2 lần rồi tự viết 1 lần trên dòng trống; đọc câu, nhìn tranh, đánh dấu. Trang tiếng Trung: tô theo thứ tự nét (nét đỏ là nét mới), viết ở ô trống.'}</p>`);
}

function route() {
  const h = location.hash.replace(/^#\/?/, '').split('/');
  if (h[0] === 'u' && U(h[1])) { const u = U(h[1]); kit(u, h[2] || 'flash'); return show(`${u.name} · ${(KIND[h[2]] || KIND.flash)[0]}`, '#/', esc((KIND[h[2]] || KIND.flash)[1])); }
  if (h[0] === 'b') { const s = H.sessions.find(x => x.n === +h[1]); if (s) { wb(s); return show(`Buổi ${s.n} · ${LS ? 'phiếu tô – dán' : 'sách bài tập'}`, '#/', esc(s.t)); } }
  home();
}
window.addEventListener('hashchange', route); route();
})();
