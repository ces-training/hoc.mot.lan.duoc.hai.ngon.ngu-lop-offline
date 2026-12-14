/* Dựng web dạy buổi 8–48 của Little Seed 48 và Seedling 48 THẲNG TỪ KỊCH BẢN ĐÃ CHỐT (14/12/2026).
   - Nguồn: kich-ban/ls48.json, sd48.json (python3 -W ignore buoi/cong-cu/kich_ban.py đọc từ kich-ban/LS48.md, SD48.md
     = claude/KichBan_Offline_LS48.md, SD48.md bản 13/11 sau quyết định của chị) + học liệu in của từng level
     (tranh, truyện unit, vè, thủ công, phiếu) + big book đã duyệt (tranh và giọng từng trang).
   - Mỗi dòng bảng kịch bản thành một màn: giữ khối, phút, vai cô, con dẫn, tắt chiếu, câu dùng.
   - GIỜ ĐỌC BIG BOOK 3 BƯỚC (chị chốt 14/12/2026): màn "Nghe – chỉ sách" / "Big book …" của kịch bản thành giờ đọc
       ① Trước khi đọc · trò vận động   ② Trong khi đọc · lượt tiếng Anh rồi lượt tiếng Trung   ③ Sau khi đọc · trò vận động
     Trò đổi theo vai buổi trong unit (không buổi liền nhau chơi giống nhau):
       Introduce: ① Nhớ tranh · ② nghe – chỉ, dừng đoán 2 trang · ③ Bốn góc lớp (đi bộ)
       Repeat:    ① Mảnh ghép bí mật · ② đọc nhắc từng trang · ③ Vòng quay trang, đóng băng thành tranh
       Practice:  ① Xếp trang tiếp sức · ② đôi bạn đọc cho nhau (che chữ) · ③ Bingo đứng
       Produce:   ① Mở ô bí mật · ② con kể trước máy (che chữ) · ③ Vòng quay trang
     Các trò lấy nguyên tắc và cách chơi từ Lingo Cub (Memory, Open the box, Spin wheel, Bingo, Four corners…),
     dựng lại bằng tranh big book, nhân vật và màu của CES. "Hỏi về con" cùng khối gộp vào bước ③.
     Giờ đọc nằm đúng khối có màn big book của kịch bản và giữ ngân sách phút của khối (bỏ màn ☆ trước nếu thiếu).
   Dùng: noi-dung-uN.js gọi require('./tu-kich-ban.js')(từ buổi, đến buổi); rồi node buoi/cong-cu/build.js. */
const path = require('path'), fs = require('fs');
const ROOT = path.resolve(__dirname, '..', '..');
const KB = { ls: require('./kich-ban/ls48.json'), sd: require('./kich-ban/sd48.json') };
const BBL = require('./kich-ban/bigbook.json');
const TON = require('./kich-ban/truyen-on-py.json');
const hl = f => { global.window = global; delete require.cache[require.resolve(path.join(ROOT, f))]; require(path.join(ROOT, f)); return global.window.HL; };
const web = f => { global.window = global; delete require.cache[require.resolve(path.join(ROOT, f))]; require(path.join(ROOT, f)); return global.window.SD; };
const HL = { ls: hl('little-seed/day/hoc-lieu-data.js'), sd: hl('seedling/day/hoc-lieu/hoc-lieu-data.js') };
const WEB = { ls: web('little-seed/little-seed-data.js'), sd: web('seedling/seedling-data.js') };
const DIR = { ls: 'little-seed', sd: 'seedling' }, BBDIR = { ls: 'little-seed/tai-nguyen-ls/bigbook', sd: 'seedling/tai-nguyen/bigbook' };
const NV = '../seedling/tai-nguyen/nhan-vat/';
const PRINT = { ls: '../little-seed/day/', sd: '../seedling/day/hoc-lieu/' };
const BUDGET = { ls: [8, 15, 8, 16, 14, 19, 10], sd: [8, 18, 11, 18, 12, 17, 6] };
const NAMES = { ls: ['Khởi động', 'Khối tiếng Anh', 'Vận động', 'Khối tiếng Trung', 'Nghỉ và làm tay', 'Giờ đọc big book', 'Tổng kết, việc ở nhà'],
  sd: ['Khởi động', 'Khối tiếng Anh', 'Vận động', 'Khối tiếng Trung', 'Chữ và âm', 'Giờ đọc big book, thủ công, đầu ra', 'Vinh danh, việc ở nhà'] };
const CO = { ls: NV + 'huou_huou1_a.webp', sd: NV + 'nv_lan_a.webp' };
const CLS = { ls: '../seedling/tai-nguyen/trang/ls_class.webp', sd: '../seedling/tai-nguyen/canh/u1/w_kids_c.webp' };
const r = p => p ? '../' + p : '';
const exists = p => p && fs.existsSync(path.join(ROOT, 'buoi', p.split('?')[0]));
const norm = s => String(s || '').toLowerCase().replace(/[’']/g, "'").replace(/[^a-z' 一-鿿]/g, ' ').replace(/\s+/g, ' ').trim();
const pr = (lv, h, t) => ({ t, url: PRINT[lv] + h });

/* ---------- học liệu theo unit ---------- */
const unitHL = (lv, k) => HL[lv].units.find(u => u.key === String(k));
const W_ = (lv, p) => p ? '../' + DIR[lv] + '/' + p : '';
const UM = {};
function unitM(lv, k) {
  const key = lv + k; if (key in UM) return UM[key];
  const h = unitHL(lv, k), days = Object.values(WEB[lv].days).filter(d => String(d.unit) === String(k)).sort((a, c) => a.n - c.n);
  if (!h && !days.length) return (UM[key] = null);
  const steps = days.flatMap(d => d.steps || []);
  // từ: thẻ của các ngày web (tranh hoặc biểu tượng), thêm từ học liệu in nếu có
  const words = [], seen = new Set();
  const addW = w => { const id = (w.en || '') + '|' + (w.zh || ''); if (seen.has(id) || !(w.img || w.e)) return; seen.add(id); words.push(w); };
  if (h) (h.words || []).forEach(w => w.img && addW({ en: w.en, zh: w.zh || '', py: w.py || '', img: r(w.img) }));
  steps.filter(x => x.type === 'the').forEach(st => (st.cards || []).forEach(c => addW({ en: c.en, zh: c.zh, py: c.py, img: W_(lv, c.img) || theMoi(c.en), e: c.e || '', a_en: c.a_en ? [W_(lv, c.a_en)] : undefined, a_zh: c.a_zh ? [W_(lv, c.a_zh)] : undefined })));
  // truyện: các phần theo thứ tự ngày web
  let parts = [];
  if (h && h.parts) parts = h.parts.map(p => p.scenes.map(x => ({ en: x.en, zh: x.zh, py: x.py, img: r(x.img), who: x.who })));
  else { const byT = new Map(); steps.filter(x => x.type === 'truyen' && x.scenes && x.scenes.length).forEach(x => { if (/Cả truyện/.test(x.title)) return; if (!byT.has(x.title)) byT.set(x.title, x.scenes); });
    parts = [...byT.values()].map(sc => sc.map(x => ({ en: x.en, zh: x.zh, py: x.py, img: W_(lv, x.img), who: x.who, a_en: x.a_en ? [W_(lv, x.a_en)] : undefined, a_zh: x.a_zh ? [W_(lv, x.a_zh)] : undefined }))); }
  const tr = steps.find(x => x.type === 'truyen');
  const name = h ? h.name.replace(/^Unit \d+ · /, '') : (tr ? tr.title.split(' · ')[0] : (days[0] || {}).unitname || '');
  const name_zh = h ? h.name_zh : (tr ? (tr.title_zh || '').split(' · ')[0] : '');
  const veW = steps.filter(x => x.type === 've' && !/chào/i.test(x.title || '')).map(x => ({ lines: x.lines.map(l => ({ en: l.en, zh: l.zh, py: l.py })) }));
  const ve = h && h.ve && h.ve.length ? h.ve : veW;
  const who = [...new Set(parts.flat().map(x => x.who).filter(Boolean))];
  const chars = h && h.chars ? h.chars.map(c => ({ key: c.key, name: c.name, img: r(c.img) }))
    : who.filter(w => w !== 'narr').map(w => ({ key: w, name: w.length < 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1), img: (parts.flat().find(x => x.who === w) || {}).img }));
  const check = h ? (h.check || []).map(c => ({ say: c.say, l: c.l, opts: c.opts.map(r), ans: c.ans })) : [];
  const craft = h && h.craft ? { ...h.craft, img: h.craft.img ? r(h.craft.img) : '' } : null;
  return (UM[key] = { key: String(k), name, name_zh, words, parts, ve, chars, check, craft, print: !!h });
}
function bigbook(lv, k) {
  // Unit có trên web: lấy lần 1 của bước big book (đã kèm giọng từng trang); unit sau: lời đã duyệt + tranh, giọng theo số trang
  for (const d of Object.values(WEB[lv].days)) if (String(d.unit) === String(k)) {
    const s = (d.steps || []).find(x => x.type === 'bb' && x.lan === 1);
    if (s) return { title: s.title, title_zh: s.title_zh, pages: s.pages.map(p => ({ en: p.en, zh: p.zh, py: p.py, img: '../' + DIR[lv] + '/' + p.img,
      a_en: p.a_en ? ['../' + DIR[lv] + '/' + p.a_en] : undefined, a_zh: p.a_zh ? ['../' + DIR[lv] + '/' + p.a_zh] : undefined, cover: !!p.cover })) };
  }
  const L = (BBL[lv] || {})[String(k)]; if (!L) return null;
  const base = '../' + BBDIR[lv] + '/u' + k + '/';
  const pages = L.map((p, i) => { const n = i ? 'p' + i : 'bia'; const a = l => { const f = base + 'am/' + l + '_' + n + '.mp3'; return exists(f) ? [f] : undefined; };
    return { en: p.en, zh: p.zh, py: p.py, img: base + (i ? 'p' + i + '.webp' : 'bia_khung.webp'), a_en: a('en'), a_zh: a('zh'), cover: !i }; });
  return { title: L[0].en, title_zh: L[0].zh, pages };
}
function pool(lv, units) {
  const W = {}, list = [];
  for (const k of units) { const u = unitM(lv, k); if (!u) continue;
    for (const it of u.words) { list.push(it); for (const key of [norm(it.en), it.zh]) if (key && !W[key]) W[key] = it; } }
  return { W, list };
}
function findCard(P, x) {
  const k = norm(x.en), z = x.zh;
  let it = (k && P.W[k]) || (z && P.W[z]);
  if (!it && k) it = P.list.find(w => norm(w.en) && (k.includes(norm(w.en)) || norm(w.en).includes(k)));
  if (!it && z) it = P.list.find(w => w.zh && (z.includes(w.zh) || w.zh.includes(z)));
  return it ? { en: x.en || it.en, zh: x.zh || it.zh, py: x.py || it.py, img: it.img, ...(it.e ? { e: it.e } : {}) } : null;
}
const scenesOf = (u, parts) => !u ? [] : u.parts.filter((_, i) => !parts || parts.includes(i + 1)).flat().map(s => ({ ...s }));
const partsIn = t => { const m = String(t).match(/phần\s*(\d+)(?:\s*[–-]\s*(\d+))?/); if (!m) return null; const a = +m[1], b = +(m[2] || m[1]); return Array.from({ length: b - a + 1 }, (_, i) => a + i); };
const even = (a, n) => a.length <= n ? a : Array.from({ length: n }, (_, i) => a[Math.round(i * (a.length - 1) / (n - 1))]);

/* ---------- câu trong kịch bản ---------- */
// bỏ nhãn ghi chú của kịch bản khỏi lời đọc: "U11: I like red!" → "I like red!", "… + 1 câu unit trước: …" → phần trước dấu +
const sach = t => t && String(t).replace(/^U\d+\s*:\s*/, '').replace(/\s*\+\s*\d+\s*câu[^]*$/, '').trim();
const cau = row => row.cau.filter(x => x.en || x.zh).map(x => ({ en: sach(x.en), zh: sach(x.zh), py: x.py && x.py.replace(/\s*\+\s*\d+\s*câu[^]*$/, ''), ...(x.note ? { nt: x.note } : {}), ...(x.star ? { star: x.star } : {}) }));
const tu = row => row.cau.filter(x => x.kind === 'tu');
const IC = [[/gậy/, '🦯'], [/đấm lưng/, '👵'], [/ru em|bế/, '👶'], [/tay lên miệng|suỵt/, '🤫'], [/chụp ảnh/, '📸'], [/tim/, '🫶'], [/vẫy/, '👋'], [/vỗ tay/, '👏'],
  [/nhảy/, '🦘'], [/chạy/, '🏃'], [/bay|vỗ cánh/, '🕊️'], [/bơi/, '🏊'], [/ngủ|ngáp/, '😴'], [/ăn/, '😋'], [/uống/, '🥤'], [/mưa/, '🌧️'], [/nắng/, '☀️'], [/gió/, '💨'], [/lạnh|run/, '🥶'],
  [/đếm|ngón/, '🔢'], [/chạm|sờ/, '👆'], [/ngồi/, '🪑'], [/đứng/, '🧍']];
const icon = s => (IC.find(([re]) => re.test(s || '')) || [0, '⭐'])[1];
const cmdsOf = row => { const c = cau(row), withNote = c.filter(x => x.nt); return (withNote.length ? withNote : c).slice(0, 8).map(x => ({ ...x, ic: icon(x.nt) })); };
function pairsOf(row, img) {
  const c = cau(row), out = [];
  for (let i = 0; i < c.length; i++) {
    const x = c[i];
    if (x.en.includes(' – ') || x.zh.includes('–')) {
      const [qe, ae] = x.en.split(/\s+–\s+/), [qz, az] = x.zh.split(/\s*–\s*/), [qp, ap] = (x.py || '').split(/\s*–\s*/);
      out.push({ q: { en: qe, zh: qz, py: qp }, a: { en: ae || '', zh: az || '', py: ap || '' }, img }); continue;
    }
    if (/\?\s*$/.test(x.en) && c[i + 1] && !/\?\s*$/.test(c[i + 1].en)) { out.push({ q: x, a: c[i + 1], img }); i++; continue; }
    out.push({ q: x, a: x, img });
  }
  return out.length ? out : [{ q: { en: 'Your turn!', zh: '轮到你了！', py: 'Lúndào nǐ le!' }, a: { en: '', zh: '', py: '' }, img }];
}
function chuCols(row) {
  const cols = [], t = row.con + ' ' + row.t;
  const am = t.match(/Âm tiếng Anh:\s*([^:·]+?):\s*([^·★(]+)/);
  if (am) cols.push({ h: 'Âm tiếng Anh', big: am[1].trim().split(/\s+/)[0], words: am[2].split(',').map(s => s.trim()).filter(Boolean).slice(0, 4) });
  const tq = t.match(/Tiếng Trung:\s*([^·★]+)/);
  if (tq) cols.push({ h: 'Tiếng Trung', small: tq[1].trim().slice(0, 90) });
  const chars = [...new Set((t.match(/[一-鿿](?=\s*\(\d+ nét\))/g) || []).concat(row.cau.map(x => x.zh).join('').match(/[一-鿿]/g) || []))].slice(0, 4 - cols.length);
  for (const ch of chars) { const n = (t.match(new RegExp(ch + '\\s*\\((\\d+) nét\\)')) || [])[1]; cols.push({ h: ch, big: ch, zh: true, small: n ? n + ' nét' : '' }); }
  return cols.length ? cols : [{ h: 'Chữ và âm', small: row.con.slice(0, 120) }];
}

/* ---------- một dòng kịch bản → màn ---------- */
function rowToMan(row, X, i) {
  const { lv, u, P, b } = X;
  const base = { k: row.k, p: row.p, vai: row.vai, ...(row.lead ? { lead: true } : {}), ...(row.off ? { off: true } : {}), con: row.con,
    note: [row.cham ? 'Chấm đầu ra: ' + row.cham : '', row.sao ? `☆${row.sao} bỏ khi thiếu giờ.` : '', row.thang ? 'Màn có thang gợi ý 5 bậc (Lời dặn chung).' : ''].filter(Boolean) };
  let t = row.t, du = false;
  if (/^Còn thời gian/.test(t)) { du = true; t = t.replace(/^Còn thời gian\s*·\s*/, '').replace(/\s*\(dự phòng\)\s*$/, ''); }
  const id = s => `${s}-${i}`, M = (type, o) => ({ ...base, id: id(type), type, t: (du ? 'Còn thời gian · ' : '') + t, ...(du ? { du: true } : {}), ...o });
  const C = cau(row), lang = /[一-鿿]|中文|\(ZH\)/.test(t) && !/\(EN\)/.test(t) ? 'zh' : 'en';
  const scene0 = (scenesOf(u)[0] || {}).img || CLS[lv];
  const cards = (anh) => { const out = []; for (const x of (tu(row).length ? tu(row) : C)) { const c = findCard(P, x); if (c && (!anh || c.img) && !out.some(o => (o.img || o.e + o.en) === (c.img || c.e + c.en))) out.push(c); } return out; };
  const fill = (a, n) => a.length >= n ? a : a.concat(P.list.filter(w => w.img && !a.some(o => o.img === w.img)).slice(0, n - a.length));

  if (/^Chào ở cửa/.test(t)) {
    const v1 = unitM(lv, 1).ve[0];
    return [M('chao', { id: 'chao', t: 'Chào ở cửa', p: 1, img: CLS[lv], co: CO[lv], lines: C.length ? C : [{ en: 'Hello, teacher!', zh: '老师好！', py: 'Lǎoshī hǎo!' }] }),
      M('ve', { id: 've-dau', t: 'Vè chào đầu buổi · bạn nhỏ bắt nhịp', p: Math.max(1, row.p - 1), lines: v1.lines.slice(0, 4).map((x, j) => ({ ...x, mv: ['👋', '👏', '🤲', '🙋'][j] })), img: scene0, note: ['Cô chỉ bấm 🥁 Nhịp. Dòng tên gọi 2–3 bạn.'] })];
  }
  if (/^Vè chào cuối/.test(t)) { const v1 = unitM(lv, 1).ve[0]; return [M('ve', { id: 've-cuoi', lines: v1.lines.slice(4, 6).map((x, j) => ({ ...x, mv: ['👋', '🎒'][j] })), img: scene0 })]; }
  if (/^Vè/.test(t)) { const vs = /các unit/.test(t) ? X.units.map(k => (unitM(lv, k) || {}).ve).filter(v => v && v[0]).map(v => v[0].lines.slice(0, 2)).flat() : u && u.ve && u.ve[0] ? u.ve[0].lines.slice(0, 4) : [];
    if (vs.length) return [M('ve', { lines: vs.slice(0, 8), img: scene0, lang: 'en' })]; }
  if (/^Nghỉ giải lao/.test(t)) return [M('nghi', { off: true, img: CLS[lv], list: ['💧 Uống nước', '🚻 Đi vệ sinh (từng 2 bạn, thẻ toilet pass)', '🔢 Cuối giờ đếm ngược 五 四 三 二 一'] })];
  if (/^Thẻ tranh|^图卡/.test(t)) { const cs = cards(); if (cs.length) return [M('flash', { lang: /^图卡/.test(t) ? 'zh' : 'en', mode: /con nói trước/i.test(t + row.con) ? 'sts' : 'ts', cards: cs.slice(0, 10) })]; }
  if (/^(Truyện|故事)/.test(t) && u) { const pg = scenesOf(u, partsIn(t)); if (pg.length) return [M('book', { lang: /^故事/.test(t) ? 'zh' : 'en', title: u.name, title_zh: u.name_zh, pages: pg })]; }
  if (/Nghe lại nhanh|kể theo tranh|讲故事|Gọi lại theo đôi/.test(t) && u) { const pg = scenesOf(u); if (pg.length) return [M('book', { lang, hide: /kể/.test(t), title: u.name, title_zh: u.name_zh, pages: pg })]; }
  if (/^Cầu nối/.test(t)) { const g = (row.con.match(/câu chốt[^:]*:\s*(.+)$/i) || [])[1] || ''; const p0 = C.find(x => x.en && x.zh); if (p0) return [M('cau', { pairs: [{ ...p0, img: (findCard(P, p0) || {}).img || scene0, gk: g }] })]; }
  if (/Phiên dịch nhí/.test(t)) { const ps = C.filter(x => x.en && x.zh).map(x => ({ ...x, img: (findCard(P, x) || {}).img || scene0 })); if (ps.length) return [M('cau', { pdn: true, game: /đội|tiếp sức/.test(t), pairs: ps.slice(0, 6) })]; }
  if (/Leo says/.test(t)) return [M('says', { who: 'xen', lua: true, cmds: cmdsOf(row) })];
  if (/Bốn góc/.test(t)) { const cs = fill(cards(true), 4); if (cs.length >= 4) return [M('goc', { lang: 'en', items: cs.slice(0, 4) })]; }
  if (/^Vận động|Rồng lửa|Tàu đi|Ba trạm/.test(t)) return [M('move', { cmds: cmdsOf(row).length ? cmdsOf(row) : [{ en: 'Stand up!', zh: '起立！', py: 'Qǐlì!', ic: '🧍' }] })];
  if (/Hỏi về con|Phỏng vấn|Khảo sát|Dùng sản phẩm|Khoe sản phẩm|Ảnh những người con yêu|Hỏi – đáp/.test(t)) return [M('hoi', { img: scene0, lang, pairs: pairsOf(row, scene0) })];
  if (/^(Làm tay|Thủ công)/.test(t) && u && u.craft) return [M('lam', { img: u.craft.img || scene0, ten: u.craft.name, mat: u.craft.mat, steps: u.craft.steps, line: C[0], print: [pr(lv, `#/u/${u.key}/craft`, 'Thủ công Unit ' + u.key)] })];
  if (/^(Tổng kết|Hôm nay con nói được)/.test(t)) {
    const nha = (X.s.nha || '').split(' · ')[0];
    return [M('tong', { lines: C.slice(0, 3), home: [nha || 'Ngày web tiếp theo.', 'Nghe ngấm audio truyện unit lúc con chơi (không bật cả ngày).'] })];
  }
  if (/Chữ Hán|Chữ và âm|Từ hay sai/.test(t)) return [M('chu', { cols: chuCols(row) })];
  if (/Phiếu cuối unit|Dạng đề/.test(t)) {
    const l = /ZH|YCT/.test(t) ? 'zh' : 'en', ck = u ? (u.check || []).filter(c => c.l === l).slice(0, 5) : [];
    if (ck.length) return [M('kt', { off: true, items: ck.map(c => ({ say: { t: c.say, l: c.l }, opts: c.opts, ans: c.ans })), print: [pr(lv, `#/u/${u.key}/check`, 'Phiếu cuối Unit ' + u.key)] })];
    return [M('hd', { img: scene0, lines: C, ...(u && u.print ? { print: [pr(lv, `#/u/${u.key}/check`, 'Phiếu cuối Unit ' + u.key)] } : {}), note: [...base.note, 'Phiếu in của unit này chưa có trên trang học liệu in: dùng phiếu giấy của trung tâm.'] })];
  }
  if (/Ôn web vừa học|Giơ thẻ|Đúng hay sai/.test(t)) { const cs = fill(cards(true), 4); if (cs.length) return [M('chon', { lang: 'en', game: true, items: cs.slice(0, 6) })]; }
  if (/xếp tranh|Xếp tranh/i.test(t) && u) { const sc = even(scenesOf(u, partsIn(t)), 8); if (sc.length >= 3) return [M('chon', { lang, xep: true, items: sc, ...(u.print ? { print: [pr(lv, `#/u/${u.key}/strips`, 'Thẻ tranh truyện Unit ' + u.key)] } : {}) })]; }
  if (/Che ảnh|Đoán vai|Đoán tuổi|Túi bí mật/.test(t)) { const cs = fill(cards(true), 3).slice(0, 4); if (cs.length) return [M('ghep', { lang, game: true, items: cs })]; }
  if (/diễn|Diễn|Kịch|小组演|Tập 中文|Nói kiểu thi/.test(t) && u) {
    const sc = scenesOf(u, partsIn(t)).filter(x => x.en || x.zh), roles = (u.chars || []).map(c => ({ k: c.key, ten: c.name, img: c.img || scene0 }));
    if (sc.length && roles.length) { const ks = new Set(roles.map(x => x.k)); if (sc.some(x => !ks.has(x.who))) roles.push({ k: 'narr', ten: 'Lời kể', img: scene0 });
      return [M('dien', { lang, roles, img: scene0, lines: sc.map(x => ({ ...x, who: ks.has(x.who) ? x.who : 'narr' })).slice(0, 14) })]; }
  }
  return [M('hd', { img: /Sân khấu|Tập khúc|My Book/.test(t) ? null : scene0, lines: C })];
}

/* ---------- giờ đọc big book 3 bước ---------- */
const VAI_DOC = { I: ['mau', 'mau', 'mau', 'giup'], R: ['giup', 'giup', 'giup', 'giup'], P: ['giup', 'giup', 'nghe', 'nghe'], D: ['nghe', 'nghe', 'nghe', 'nghe'] };
function readingSet(role, bb, X, k, avail, hoi) {
  const pages = bb.pages, inner = pages.map((p, i) => ({ ...p, i })).filter(p => !p.cover);
  const ans = inner.filter(p => !/\?\s*$/.test(p.en)), pick = (a, n) => even(a, n).map(p => ({ en: p.en, zh: p.zh, py: p.py, img: p.img, a_en: p.a_en, a_zh: p.a_zh }));
  const T = bb.title, V = VAI_DOC[role], L = X.lv;
  // phút: ① 2–4, ② (Anh + Trung) 3–8, ③ 2–5 (+ "Hỏi về con" nếu gộp)
  const a = Math.max(7, avail); let pre = a >= 13 ? 3 : 2, post = a >= 14 ? 4 : a >= 10 ? 3 : 2, wen = Math.max(2, Math.ceil((a - pre - post) * 0.6)), wzh = Math.max(1, a - pre - post - wen);
  if (wen + wzh > 9) { const x = wen + wzh - 9; post = Math.min(5, post + x); wen = 5; wzh = 4; }
  const base = (ph, id, type, t, p, vai, o) => ({ k, ph, id: 'doc-' + id, type, t, p, vai, ...o });
  const chung = ['Gợi trước, hỏi sau: lượt đầu cô làm mẫu cách chơi, rồi các con mới làm.', 'Vận động: đi bộ, không chạy; đứng tại chỗ khi làm động tác.'];
  const out = [];
  // ① Trước khi đọc
  if (role === 'I') out.push(base('pre', 'nho', 'nho', `Nhớ tranh · ${T}`, pre, V[0], { lead: false, game: true, lang: 'en', hide: 2, sec: 5, items: pick(ans, 4),
    con: 'Cả lớp đứng. Xem 4 tranh trong 5 giây; 2 tranh bị che. Ai nhớ được tranh bị che: làm động tác của tranh đó rồi nói câu.',
    note: ['Lượt 1 cô làm mẫu: nhìn, che, cô làm động tác và nói. Lượt 2–3 các con làm.', '★ Bạn nhỏ: làm động tác, nói 1 từ · ★★ Bạn lớn: nói cả câu trong sách.', 'Hết trò: cô giơ bìa big book, hỏi "Who is in the book? What happens?" để con đoán nội dung (30″).', ...chung] }));
  if (role === 'R') out.push(base('pre', 'ghep', 'ghep', `Mảnh ghép bí mật · ${T}`, pre, V[0], { lead: true, game: true, lang: 'en', items: pick(ans, 2),
    con: 'Hai đội đứng hàng. Mỗi lượt bạn đầu hàng chọn 1 mảnh; đoán được trang nào thì cả đội nhảy lên một cái rồi nói câu của trang.',
    note: ['Bấm số trên mảnh hoặc 🧩 Mở 1 mảnh. Đoán đúng: 👀 Lộ hết, đội +1 sao.', '★ Bạn nhỏ: nói từ chính · ★★ Bạn lớn: nói cả câu.', ...chung] }));
  if (role === 'P') out.push(base('pre', 'xep', 'chon', `Xếp trang tiếp sức · ${T}`, pre, V[0], { lead: true, xep: true, lang: 'en', items: pick(inner.slice(0, 6), 5),
    con: 'Mỗi đội 5 thẻ trang in. Bạn đầu hàng đi bộ lên đặt thẻ trang tiếp theo vào hàng, nói câu của trang, rồi về đập tay bạn sau.',
    note: ['Thẻ trang in từ big book mini của đôi. Máy đọc 🔊 Câu tiếp để cả lớp kiểm tra thứ tự.', '★ Bạn nhỏ: chỉ tranh, nói từ cuối · ★★ Bạn lớn: nói cả câu.', ...chung], ...(X.u && X.u.print ? { print: [pr(L, `#/u/${X.u.key}/bigbook`, 'Big book in (cắt thành thẻ trang)')] } : {}) }));
  if (role === 'D') out.push(base('pre', 'hop', 'hop', `Mở ô bí mật · ${T}`, pre, V[0], { lead: true, game: true, lang: 'en', items: pick(ans, 6).map((p, j) => ({ ...p, task: ['Cả lớp đứng làm động tác của tranh!', 'Đóng băng như nhân vật!', 'Nói câu bằng tiếng Trung!', 'Bạn nhỏ nói, bạn lớn nói lại cả câu!', 'Thì thầm câu, rồi hô to!', 'Đập tay bạn đôi, nói câu!'][j] })),
    con: 'Đội chọn số cửa. Sau cửa là một trang big book và một việc vận động: cả đội làm rồi nói câu của trang.', note: ['Không mẫu: các con tự dẫn, cô chỉ bấm cửa và cộng sao.', ...chung] }));
  // ② Trong khi đọc · lượt tiếng Anh rồi lượt tiếng Trung
  const qIdx = inner.filter(p => /\?\s*$/.test(p.en) && pages[p.i + 1] && !/\?\s*$/.test(pages[p.i + 1].en)).map(p => p.i + 1);
  const W = {
    I: ['Nghe – chỉ · dừng đoán', 'Đôi bạn cầm big book in. Máy đọc từng trang, con chỉ tranh (★) hoặc chỉ chữ (★★). Ở trang có dấu ?, con đoán trước rồi mới lật.', { doan: qIdx.slice(0, 2), off: false },
      'Nghe – chỉ cả quyển', 'Nghe cả quyển tiếng Trung, ngón tay chỉ theo. Trang cuối đứng lên làm động tác.'],
    R: ['Đọc nhắc từng trang', 'Máy đọc một trang, cả lớp nhắc lại (trang quen đọc to cùng máy). Đọc lại: bạn nhỏ nhắc từ cuối câu.', { nhac: true, off: true },
      'Trang quen đọc cùng máy', 'Lượt tiếng Trung: trang quen đọc to cùng máy, trang mới nghe và chỉ.'],
    P: ['Đôi bạn đọc cho nhau (che chữ)', 'Chữ che. Bạn lớn nói lời trang theo trí nhớ, bạn nhỏ chỉ tranh và nhắc từ cuối; rồi máy đọc để kiểm tra. Cô đi vòng nghe 3 đôi, đánh dấu Đọc.', { hide: true, off: true },
      'Đọc to cùng máy', 'Lượt tiếng Trung: cả lớp đọc to cùng máy, ngón tay chỉ chữ.'],
    D: ['Con kể trước máy (che chữ)', 'Chữ che. Mỗi trang một bạn nói trước, máy đọc sau để cả lớp kiểm tra. Bạn nhút nhát nói cùng bạn đôi.', { hide: true, off: true },
      'Đọc to cùng máy', 'Lượt tiếng Trung: đọc to cùng máy; bạn lớn cầm bút trình chiếu lật trang.'] }[role];
  const book = (lang, t, con, o, p, vai) => base('while', 'doc-' + lang, 'book', `${t} · ${lang === 'zh' ? bb.title_zh : T}`, p, vai, { lang, title: T, title_zh: bb.title_zh, pages, con, ...o,
    note: ['Bấm ▶ Đọc cả lượt hoặc lật từng trang (Cách). Đọc hết lượt tiếng Anh rồi mới sang lượt tiếng Trung, không trộn hai tiếng trên một trang.', '★ Bạn nhỏ: chỉ tranh · ★★ Bạn lớn: chỉ chữ.', o.off ? 'Màn chiếu tắt: các con theo big book in; cô cầm quyển A3.' : 'Màn chiếu bật để cả lớp đoán trang che.'],
    ...(X.u && X.u.print ? { print: [pr(L, `#/u/${X.u.key}/bigbook`, 'Big book in (mỗi đôi 1 quyển)')] } : {}) });
  out.push(book('en', W[0], W[1], W[2], wen, V[1]));
  out.push(book('zh', W[3], W[4], { off: true }, wzh, V[2]));
  // ③ Sau khi đọc
  if (role === 'I') out.push(base('post', 'goc', 'goc', `Bốn góc lớp · ${T}`, post, V[3], { lead: true, lang: 'xen', items: pick(ans, 4),
    con: 'Bốn góc lớp dán 4 trang big book (A4). Nghe câu, đi bộ tới góc có trang đúng, chạm tranh và nói lại câu.',
    note: ['Bấm 🎲 Gọi: lượt 1 tiếng Anh, lượt 2 tiếng Trung (🔀). 👀 Đáp án khi cả lớp đã đứng vào góc.', '★ Bạn nhỏ: chạm tranh, nói từ · ★★ Bạn lớn: nói cả câu.', ...chung], ...(X.u && X.u.print ? { print: [pr(L, `#/u/${X.u.key}/bigbook`, 'Big book in (4 trang dán góc)')] } : {}) }));
  if (role === 'R' || role === 'D') out.push(base('post', 'quay', 'quay', `Vòng quay trang · ${T}`, post, V[3], { lead: true, game: true, lang: 'en', items: pick(ans, 6), task: 'Cả lớp đóng băng thành nhân vật trong tranh, rồi nói câu!',
    con: 'Bạn nhỏ bấm Quay. Vòng dừng ở trang nào: cả lớp đứng đóng băng thành nhân vật trang đó, rồi nói câu (lượt sau nói tiếng Trung).',
    note: ['Đổi tiếng sau mỗi 2 lượt (nút đổi tiếng).', '★ Bạn nhỏ: tạo dáng, nói từ · ★★ Bạn lớn: nói cả câu.', ...chung] }));
  if (role === 'P') out.push(base('post', 'bingo', 'bingo', `Bingo đứng · ${T}`, post, V[3], { lead: true, lang: 'en', items: pick(inner, 12),
    con: 'Mỗi đôi một phiếu bingo 9 tranh. Nghe câu: có tranh đó thì cả đôi đứng lên làm động tác, đánh dấu. Đủ một hàng: hô "Bingo!" và nói 3 câu của hàng đó.',
    note: ['In phiếu bingo trước buổi (mỗi phiếu khác nhau).', '★ Bạn nhỏ: đánh dấu, làm động tác · ★★ Bạn lớn: nói câu khi "Bingo!".', ...chung], print: [{ t: 'Phiếu bingo (in)', url: `in-bingo.html?lop=${L}&b=${X.b}` }] }));
  if (hoi) out.push({ ...hoi, ph: 'post', t: hoi.t + ' · nối với sách', note: ['Dùng khung câu của big book để nói về chính con.', ...(hoi.note || [])] });
  return out;
}

/* ---------- giờ đọc buổi ôn: nhiều quyển của chặng, con chọn quyển ----------
   ① Bốn góc · Sách nào đây? (bìa các quyển ở góc; nghe 1 câu, đi bộ tới bìa quyển có câu đó; lượt cuối đứng vào góc quyển muốn đọc)
   ② Quyển cả lớp chọn: lượt tiếng Anh con đọc trước máy (che chữ) · lượt tiếng Trung đọc to cùng máy
   ③ Vòng quay trang cả chặng (trang trộn từ mọi quyển; đóng băng thành nhân vật, nói câu)
   Buổi cuối khoá (ba mẹ dự): ba mẹ cùng chơi, ba mẹ đoán trang ở bước ③. */
function readingOn(bbs, X, k, avail, fin) {
  const a = Math.max(7, avail); let pre = a >= 12 ? 3 : 2, post = a >= 13 ? 3 : 2, wen = Math.max(2, Math.ceil((a - pre - post) * 0.6)), wzh = Math.max(1, a - pre - post - wen);
  if (wen + wzh > 9) { post += wen + wzh - 9; wen = 5; wzh = 4; }
  const P = p => ({ en: p.en, zh: p.zh, py: p.py, img: p.img, a_en: p.a_en, a_zh: p.a_zh });
  const ansOf = bb => bb.pages.filter(p => !p.cover && !/\?\s*$/.test(p.en));
  const corner = even(bbs, 4), names = bbs.map(b => b.title).join(' · ');
  const chung = ['Vận động: đi bộ, không chạy; đứng tại chỗ khi làm động tác.'];
  const base = (ph, id, type, t, p, vai, o) => ({ k, ph, id: 'doc-' + id, type, t, p, vai, ...o });
  const ba = fin ? ' Ba mẹ đi cùng con.' : '';
  const out = [];
  out.push(base('pre', 'goc', 'goc', `Bốn góc · Sách nào đây?`, pre, 'giup', { lead: true, lang: 'xen',
    items: corner.map(bb => ({ en: bb.title, zh: bb.title_zh, ten: bb.title, img: (bb.pages.find(p => !p.cover) || bb.pages[0]).img, calls: even(ansOf(bb), 4).map(P) })),
    con: `Mỗi góc lớp dán một trang của ${corner.length} big book (có tên sách). Nghe một câu trong sách, đi bộ tới bìa quyển có câu đó, làm động tác và nói lại câu.${ba} Lượt cuối: mỗi đôi đứng vào góc quyển muốn đọc; góc đông nhất được đọc ở màn sau.`,
    note: ['Bấm 🎲 Gọi: máy đọc một câu ngẫu nhiên của một quyển. Lượt 1 tiếng Anh, lượt 2 tiếng Trung (🔀). 👀 Đáp án khi cả lớp đã đứng vào góc.',
      '★ Bạn nhỏ: chạm bìa, nói tên sách · ★★ Bạn lớn: nói lại cả câu.', ...(bbs.length > corner.length ? [`Ở góc là ${corner.length} quyển; màn sau chọn được mọi quyển của ${fin ? 'cả khoá' : 'chặng'}.`] : []), ...chung] }));
  const books = bbs.map(bb => ({ title: bb.title, title_zh: bb.title_zh, thumb: (bb.pages.find(p => !p.cover) || bb.pages[0]).img, pages: bb.pages }));
  const book = (lang, t, con, o, p) => base('while', 'doc-' + lang, 'book', t, p, 'nghe', { lang, books, title: books[0].title, title_zh: books[0].title_zh, con, ...o,
    note: ['Chạm bìa nhỏ bên phải để chọn quyển cả lớp đã chọn ở màn trước. Đọc hết lượt tiếng Anh rồi mới sang lượt tiếng Trung, không trộn hai tiếng trên một trang.',
      '★ Bạn nhỏ: chỉ tranh, nói từ cuối · ★★ Bạn lớn: nói cả câu trước máy.', `Các quyển: ${names}.`] });
  out.push(book('en', `Con đọc trước máy · quyển cả lớp chọn`, fin ? 'Con cầm sách, chỉ cho ba mẹ và nói lời trang trước; máy đọc sau để kiểm tra.' : 'Chữ che. Mỗi trang một đôi nói trước theo trí nhớ, máy đọc sau để cả lớp kiểm tra. Bạn nhút nhát nói cùng bạn đôi.', { hide: true, off: true }, wen));
  out.push(book('zh', `Đọc to cùng máy · 中文`, fin ? 'Lượt tiếng Trung: con và ba mẹ đọc to cùng máy, ngón tay chỉ chữ.' : 'Lượt tiếng Trung: cả lớp đọc to cùng máy, ngón tay chỉ chữ; bạn lớn lật trang.', { off: true }, wzh));
  const mix = []; for (let i = 0; mix.length < 8 && i < 6; i++) for (const bb of bbs) { const an = even(ansOf(bb), 3); if (an[i] && mix.length < 8) mix.push(P(an[i])); }
  out.push(base('post', 'quay', 'quay', `Vòng quay trang ${fin ? 'cả khoá' : 'cả chặng'}`, post, 'nghe', { lead: true, game: !fin, lang: 'en', items: even(mix, 8),
    task: fin ? 'Con đóng băng, ba mẹ đoán trang!' : 'Đóng băng như nhân vật, nói câu!',
    con: fin ? 'Bạn nhỏ bấm Quay. Trang dừng ở đâu: con đứng đóng băng thành nhân vật, ba mẹ đoán, con nói câu (lượt sau tiếng Trung).' : 'Bạn nhỏ bấm Quay. Trang của quyển nào trong chặng cũng có thể ra: cả lớp đóng băng thành nhân vật, nói câu, rồi gọi tên quyển (lượt sau tiếng Trung).',
    note: ['Đổi tiếng sau mỗi 2 lượt (nút đổi tiếng).', '★ Bạn nhỏ: tạo dáng, nói từ · ★★ Bạn lớn: nói cả câu và tên quyển.', ...chung] }));
  return out;
}

/* ---------- giờ đọc buổi ôn bằng TRUYỆN ÔN (chị Duyên chốt 14/12) ----------
   Truyện mới gộp từ của chặng (kich-ban/truyen-on.json), trang có câu đinh của big book cũ hiện tranh nhỏ "Nhớ không?".
   ① Bốn góc · Gợi lại truyện cũ: mỗi góc một trang big book cũ, máy chỉ đọc câu đinh của trang đó.
   ② Truyện ôn: lượt tiếng Anh con nói trước (che chữ) · lượt tiếng Trung đọc to cùng máy.
   ③ Vòng quay trang của truyện ôn.
   Tranh: buoi/tranh-on/<lv><buổi>/pN.webp (bia.webp); chưa có thì tạm dùng trang big book cũ. */
function readingStory(lv, b, X, k, avail, fin) {
  const S = TON[lv][String(b)];
  const a = Math.max(7, avail); let pre = a >= 12 ? 3 : 2, post = a >= 13 ? 3 : 2, wen = Math.max(2, Math.ceil((a - pre - post) * 0.6)), wzh = Math.max(1, a - pre - post - wen);
  if (wen + wzh > 9) { post += wen + wzh - 9; wen = 5; wzh = 4; }
  const P = p => ({ en: p.en, zh: p.zh, py: p.py, img: p.img });
  const dinh = u => { const bb = bigbook(lv, u); if (!bb) return null; const i = Math.min(TON.dinh[lv][String(u)] || 1, bb.pages.length - 1); return { bb, pg: bb.pages[i] }; };
  const dir = 'tranh-on/' + lv + b + '/';
  const used = [...new Set(S.pages.map(p => p.goi).filter(Boolean))].sort((x, y) => x - y);
  let lastTmp = null;
  const pages = S.pages.map((p, i) => {
    const own = dir + (i ? 'p' + i : 'bia') + '.webp';
    // câu này có đúng là câu của big book cũ không: có thì hiện tranh nhỏ "Nhớ không?" của đúng trang đó
    const bb = p.goi ? bigbook(lv, p.goi) : null, n = x => norm(x || '').replace(/[^a-z' ]/g, '').trim();
    const old = bb && !p.cover ? bb.pages.slice(1).filter(q => n(q.en).length > 5 && (n(p.en) === n(q.en) || n(p.en).includes(n(q.en))))
      .sort((x, y) => n(y.en).length - n(x.en).length)[0] : null;
    const d = old ? { bb, pg: old } : p.goi ? dinh(p.goi) : null;
    const tmp = d ? d.pg.img : lastTmp || (dinh(used[0]) || {}).pg.img;
    if (d) lastTmp = d.pg.img;
    return { en: p.en, zh: p.zh, py: p.py, img: exists(own) ? own : tmp, ...(p.cover ? { cover: true } : {}),
      ...(old ? { goi: { img: old.img, t: bb.title } } : {}) };
  });
  if (!exists(dir + 'bia.webp')) pages[0].img = pages[1].img;
  const title = pages[0].en, title_zh = pages[0].zh;
  const corner = even(used, 4).map(dinh).filter(Boolean);
  const chung = ['Vận động: đi bộ, không chạy; đứng tại chỗ khi làm động tác.'];
  const base = (ph, id, type, t, p, vai, o) => ({ k, ph, id: 'doc-' + id, type, t, p, vai, ...o });
  const ba = fin ? ' Ba mẹ đi cùng con.' : '';
  const out = [];
  out.push(base('pre', 'goc', 'goc', 'Bốn góc · Gợi lại truyện cũ', pre, 'giup', { lead: true, lang: 'xen',
    items: corner.map(d => ({ en: d.pg.en, zh: d.pg.zh, py: d.pg.py, ten: d.bb.title, img: d.pg.img, a_en: d.pg.a_en, a_zh: d.pg.a_zh })),
    con: `Mỗi góc lớp là một trang big book đã học. Máy đọc câu quen của một trang; con đi bộ tới góc có trang đó, làm động tác và nói theo.${ba}`,
    note: ['Bấm 🎲 Gọi: máy đọc câu quen của một quyển. Lượt 1 tiếng Anh, lượt 2 tiếng Trung (🔀). 👀 Đáp án khi cả lớp đã đứng vào góc.',
      '★ Bạn nhỏ: chạm tranh, nói từ · ★★ Bạn lớn: nói lại cả câu và tên sách.', `Hôm nay đọc truyện mới "${title}": các câu quen này sẽ xuất hiện trong truyện.`, ...chung] }));
  const book = (lang, t, con, o, p) => base('while', 'doc-' + lang, 'book', t, p, 'nghe', { lang, title, title_zh, pages, con, ...o,
    note: ['Trang có tranh nhỏ "Nhớ không?" là câu của big book cũ: cô chỉ tranh nhỏ, hỏi con nhớ truyện nào.', 'Đọc hết lượt tiếng Anh rồi mới sang lượt tiếng Trung, không trộn hai tiếng trên một trang.',
      '★ Bạn nhỏ: chỉ tranh, nói từ cuối · ★★ Bạn lớn: nói cả câu trước máy.'] });
  out.push(book('en', 'Truyện ôn · con nói trước máy', fin ? 'Con cầm sách, chỉ cho ba mẹ và nói lời trang trước; máy đọc sau để kiểm tra.' : 'Chữ che. Truyện mới nhưng toàn câu đã học: con đoán và nói trước, máy đọc sau để cả lớp kiểm tra. Bạn nhút nhát nói cùng bạn đôi.', { hide: true, off: true }, wen));
  out.push(book('zh', 'Truyện ôn · đọc to cùng máy · 中文', fin ? 'Lượt tiếng Trung: con và ba mẹ đọc to cùng máy, ngón tay chỉ chữ.' : 'Lượt tiếng Trung: cả lớp đọc to cùng máy, ngón tay chỉ chữ; bạn lớn lật trang.', { off: true }, wzh));
  const st = pages.filter(p => !p.cover && !/\?\s*$/.test(p.en));
  out.push(base('post', 'quay', 'quay', 'Vòng quay trang truyện ôn', post, 'nghe', { lead: true, game: !fin, lang: 'en', items: even(st, 8).map(P),
    task: fin ? 'Con đóng băng, ba mẹ đoán trang!' : 'Đóng băng như nhân vật, nói câu!',
    con: fin ? 'Bạn nhỏ bấm Quay. Trang dừng ở đâu: con đóng băng thành nhân vật, ba mẹ đoán, con nói câu (lượt sau tiếng Trung).' : 'Bạn nhỏ bấm Quay. Trang dừng ở đâu: cả lớp đóng băng thành nhân vật trong tranh, rồi nói câu của trang (lượt sau tiếng Trung).',
    note: ['Đổi tiếng sau mỗi 2 lượt (nút đổi tiếng).', '★ Bạn nhỏ: tạo dáng, nói từ · ★★ Bạn lớn: nói cả câu.', ...chung] }));
  return out;
}

// thẻ từ trước chỉ có emoji, nay có tranh vẽ (buoi/tranh-on/the/<từ>/p1.webp)
function theMoi(en) { const f = 'tranh-on/the/' + String(en || '').toLowerCase().trim().replace(/\s+/g, '-') + '/p1.webp'; return exists(f) ? f : undefined; }

/* ---------- một buổi ---------- */
function session(lv, b) {
  const s = KB[lv][b]; if (!s) return null;
  const nums = s.unit.units, on = s.unit.on;
  const units = on && nums.length === 2 ? Array.from({ length: nums[1] - nums[0] + 1 }, (_, i) => nums[0] + i) : nums;
  const main = units[units.length - 1], u = unitM(lv, main), P = pool(lv, units.length ? units : [main]);
  const X = { lv, b, s, u, P, units };
  let MAN = [];
  s.rows.forEach((row, i) => { MAN.push(...rowToMan(row, X, i)); });
  const role = on ? null : /^Produce/.test(s.vai_buoi) ? 'D' : /^Practice/.test(s.vai_buoi) ? 'P' : /^Repeat/.test(s.vai_buoi) ? 'R' : /^Introduce/.test(s.vai_buoi) ? 'I' : null;
  const bb = bigbook(lv, main); let docOn = false;
  const isDoc = m => /^Nghe – chỉ sách|^Big book/.test(m.t.replace(/^Còn thời gian · /, ''));
  if (role && bb && MAN.some(isDoc)) {
    const k = MAN.find(isDoc).k, firstAt = MAN.findIndex(m => m.k === k);
    const hoiIdx = MAN.findIndex(m => m.k === k && m.type === 'hoi' && !m.du && /Hỏi về con|Dùng sản phẩm|Khoe sản phẩm/.test(m.t));
    const hoi = hoiIdx >= 0 && (role === 'I' || role === 'R') ? MAN[hoiIdx] : null;
    let others = MAN.filter(m => m.k === k && !isDoc(m) && m !== hoi);
    const sum = a => a.filter(m => !m.du).reduce((x, m) => x + (m.p || 0), 0);
    let avail = BUDGET[lv][k - 1] - sum(others) - (hoi ? hoi.p : 0);
    for (const m of [...others].filter(m => !m.du && /☆(\d)/.test((m.note || []).join(' '))).sort((a, c) => +a.note.join(' ').match(/☆(\d)/)[1] - +c.note.join(' ').match(/☆(\d)/)[1])) {
      if (avail >= 9) break; m.du = true; m.note = [...m.note, 'Chuyển thành màn dự phòng để đủ giờ đọc big book.']; avail += m.p;
    }
    const doc = readingSet(role, bb, X, k, avail, hoi);
    const keep = MAN.filter(m => !(m.k === k && (isDoc(m) || m === hoi)));
    // giờ đọc đặt sau các màn khác của khối (truyện, thủ công…), trước màn dự phòng
    const lastIdx = keep.map((m, i) => [m, i]).filter(([m]) => m.k === k && !m.du).map(([, i]) => i).pop();
    const at = lastIdx == null ? keep.findIndex(m => m.k > k) : lastIdx + 1;
    MAN = [...keep.slice(0, at < 0 ? keep.length : at), ...doc, ...keep.slice(at < 0 ? keep.length : at)];
    void firstAt;
  }
  else if (on && MAN.some(isDoc)) {
    // buổi ôn: giờ đọc 3 bước trên các quyển của chặng (cuối khoá: cả 12 quyển)
    const fin = /cả khoá/i.test(s.vai_buoi);
    const bbs = (fin ? Array.from({ length: 12 }, (_, i) => i + 1) : units).map(n => bigbook(lv, n)).filter(Boolean);
    const k = MAN.find(isDoc).k;
    const others = MAN.filter(m => m.k === k && !isDoc(m));
    const avail = BUDGET[lv][k - 1] - others.filter(m => !m.du).reduce((x, m) => x + (m.p || 0), 0);
    const doc = TON[lv] && TON[lv][String(b)] ? readingStory(lv, b, X, k, avail, fin) : bbs.length ? readingOn(bbs, X, k, avail, fin) : [];
    const keep = MAN.filter(m => !(m.k === k && isDoc(m)));
    const lastIdx = keep.map((m, i) => [m, i]).filter(([m]) => m.k === k && !m.du).map(([, i]) => i).pop();
    const at = lastIdx == null ? keep.findIndex(m => m.k > k) : lastIdx + 1;
    if (doc.length) { MAN = [...keep.slice(0, at), ...doc, ...keep.slice(at)]; docOn = true; }
  }
  else if (bb) MAN = MAN.map(m => isDoc(m) ? { ...m, type: 'book', lang: 'en', title: bb.title, title_zh: bb.title_zh, pages: bb.pages, lines: undefined, img: undefined } : m);
  // id không trùng
  const seen = {}; MAN.forEach(m => { seen[m.id] = (seen[m.id] || 0) + 1; if (seen[m.id] > 1) m.id += '-' + seen[m.id]; });
  // khối theo tổng phút thật của màn (không tính dự phòng)
  let t0 = 0; const KHOI = NAMES[lv].map((nm, i) => { const sMin = MAN.filter(x => x.k === i + 1 && !x.du).reduce((a, x) => a + (x.p || 0), 0); const o = { n: i + 1, t: nm, tu: t0, den: t0 + sMin }; t0 += sMin; return o; })
    .filter(k => MAN.some(m => m.k === k.n));
  const vaiB = /^Produce/.test(s.vai_buoi) ? 'nghe' : /^Introduce$/.test(s.vai_buoi) ? 'mau' : 'giup';
  const loi = s.loi_lop ? ` Lời lớp học mới: ${s.loi_lop}.` : '';
  return { t: `Buổi ${b} · ${(/cả khoá/i.test(s.vai_buoi) && s.unit.on ? 'Ôn · Cả khoá' : s.unit.nhan).replace(/^U(\d+)/, 'Unit $1')} · ${s.vai_buoi}`, vai: vaiB, days: s.days,
    about: `${s.about}. ${s.muc.join(' ')}${loi}`.replace(/\.\./g, '.'), MAN, KHOI, docBB: !!(role && bb) || docOn };
}

module.exports = (from, to) => {
  const out = { NOI: require('./noi-dung-u1.js').NOI, lv: {} };
  for (const lv of ['ls', 'sd']) {
    const buoi = {}; for (let b = from; b <= to; b++) { const x = session(lv, b); if (x) buoi[b] = x; }
    out.lv[lv] = { ten: lv === 'ls' ? 'Little Seed' : 'Seedling', buoi };
  }
  return out;
};
