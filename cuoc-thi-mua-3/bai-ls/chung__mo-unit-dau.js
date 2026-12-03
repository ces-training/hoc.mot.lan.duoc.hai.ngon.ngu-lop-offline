/* =====================================================================
   ĐĂNG NHẬP CỦA CON · MỞ UNIT ĐẦU (dùng chung Little Seed + Seedling) · chị quyết 16/11/2026
   BẢN 30/11/2026 (chị quyết): ĐĂNG NHẬP DUY NHẤT BẰNG LINK RIÊNG của con (.../con/?k=MÃ hoặc quét QR trên thẻ). BỎ PIN,
   bỏ nhập mã, bỏ đăng nhập bằng họ tên. Áp cho mọi tài khoản của Little Seed và Seedling.
   1) Mở link riêng: ls-may-chu.js / seedling-may-chu.js (linkInit) ghi "đã đăng nhập" → không hiện hộp nào, học đủ mọi unit.
   2) Chưa có link trên máy: hiện lời nhắc "mở link riêng" + hotline CES; "Học thử" vẫn học Unit 1, bài chưa lưu theo tên con.
   3) Unit đầu tiên (tuần 1–3, ngày web 1–9) luôn mở cho mọi bạn; từ unit thứ hai (và reader) cần vào bằng link riêng.
   - Cô giáo (?gv=1) và bản xem thử không có máy chủ: mở hết, không hỏi đăng nhập.
   - Chạy SAU các file *-bai-moi.js, *-reader.js (thay viewDay, viewReader).
   ===================================================================== */
(function () {
  const HOTLINE = '0974.840.845', TEL = 'tel:0974840845';
  const first = (SD.map && SD.map[0]) || { items: [] };
  const FREE_DAYS = new Set(first.items.filter(x => x[0] === 'day').map(x => +x[1]));
  const FREE_UNITS = new Set([...FREE_DAYS].map(n => SD.days[n] && String(SD.days[n].unit)).filter(Boolean));
  const DN = KEY + '-dang-nhap';   // { id, cach: 'ma' (mã/PIN của CES) | 'ten' (họ tên tự nhập), ten }
  const getDn = () => { try { const v = sget(DN, null); return typeof v === 'string' ? (v ? { id: v, cach: 'ma' } : {}) : (v || {}); } catch (e) { return {}; } };
  const setDn = o => { try { sset(DN, o || {}); } catch (e) {} };
  const isGV = () => { try { return !!GV; } catch (e) { return false; } };
  const on = () => API_ON && !isGV();

  /* đã đăng nhập trên máy này (bất kỳ cách nào) */
  function signedIn() { const d = getDn(); return !!d.id && d.id === (P.kidId || ''); }
  /* đủ quyền học từ Unit 2: mã + PIN của CES */
  function loggedIn() { if (!on()) return true; const d = getDn(); return signedIn() && d.cach === 'ma'; }

  /* hỏi máy chủ bằng mã (nếu con có PIN, tai-khoan-con.js tự hiện ô nhập PIN) */
  async function verify(id) {
    if (!id) return { ok: false };
    const r = await api({ action: 'kid', id });
    if (r && r.ok && r.kid) return { ok: true, kid: r.kid };
    if (r && r.ok && !r.kid) return { ok: false, err: 'Chưa tìm thấy mã này. Ba mẹ kiểm tra lại thẻ của con nhé.' };
    if (r && r.net) return { ok: false, net: true, err: 'Chưa nối được máy chủ. Kiểm tra mạng rồi thử lại nhé.' };
    if (r && (r.need === 'pin' || r.need === 'duyet')) return { ok: false, err: r.need === 'duyet' ? 'Máy này đang chờ cô duyệt.' : 'Con cần nhập PIN 4 số để học ở máy này.' };
    return { ok: false, err: (r && r.err) || 'Chưa đăng nhập được, thử lại nhé.' };
  }
  /* ---------- giao diện ---------- */
  function css() {
    if (document.getElementById('mu-css')) return; const s = document.createElement('style'); s.id = 'mu-css';
    s.textContent = `.mu-ov{position:fixed;inset:0;z-index:99990;background:rgba(40,30,10,.55);display:flex;align-items:center;justify-content:center;padding:16px}
.mu-box{background:#fff;border:4px solid #1FA5A0;border-radius:22px;max-width:380px;width:100%;padding:20px 18px;text-align:center;box-shadow:0 14px 40px rgba(0,0,0,.3);font-family:inherit;max-height:92vh;overflow:auto}
.mu-box h3{margin:0 0 6px;font-size:20px;line-height:1.3}.mu-box p{margin:6px 0;font-size:14px;line-height:1.5}
.mu-hi{width:84px;height:84px;object-fit:contain;display:block;margin:-6px auto 2px}
.mu-in{font-size:20px;text-align:center;width:100%;box-sizing:border-box;border:3px solid #ccc;border-radius:14px;padding:10px;margin:8px 0 2px}.mu-in.ma{letter-spacing:3px;text-transform:uppercase}
.mu-btn{display:block;width:100%;margin-top:8px;border:0;border-radius:14px;padding:12px;font-size:16px;font-weight:800;background:#1FA5A0;color:#fff;cursor:pointer;text-decoration:none;box-sizing:border-box;line-height:1.3}
.mu-btn small{display:block;font-weight:500;font-size:12.5px;opacity:.92}
.mu-btn.pin{background:#F28C00}.mu-btn.call{background:#E3262E}.mu-btn.o{background:#fff;color:#555;border:2px solid #ddd;font-weight:600}.mu-btn.who{background:#EAF7F6;color:#155E5B;border:2px solid #1FA5A0}
.mu-link{background:none;border:0;color:#666;text-decoration:underline;font-size:13.5px;margin-top:10px;cursor:pointer}
.mu-err{color:#C0392B;font-weight:700;min-height:1.3em;font-size:14px}
.mu-hot{background:#FFF8E6;border:2px dashed #F5D58A;border-radius:14px;padding:8px 10px;margin-top:12px;font-size:13.5px}.mu-hot a{color:#E3262E;font-weight:800;text-decoration:none}`;
    document.head.appendChild(s);
  }
  let ov = null;
  const close = () => { if (ov) { ov.remove(); ov = null; } };
  const hot = `<div class="mu-hot">Chưa có link riêng của con? Ba mẹ liên hệ <b>CES</b>:<br><a href="${TEL}">📞 Hotline ${HOTLINE}</a></div>`;
  const AVA = '../../seedling/tai-nguyen/nhan-vat/huou_huou1_a.webp';
  function box(html, kind) {
    css(); close(); ov = document.createElement('div'); ov.className = 'mu-ov'; ov.dataset.h = location.hash; ov.dataset.kind = kind || '';
    ov.innerHTML = `<div class="mu-box" role="dialog" aria-modal="true">${html}</div>`; document.body.appendChild(ov); return ov;
  }
  const $ = s => ov && ov.querySelector(s);
  const err = t => { const e = $('#muErr'); if (e) e.textContent = t || ''; };
  const busy = (b, on) => { if (b) b.disabled = !!on; };

  /* cửa sổ khi vào web */
  function welcome(done) {
    done = done || (() => {});
    const d = getDn();
    if (loggedIn()) {
      const o = box(`<img class="mu-hi" src="${AVA}" alt=""><h3>👋 Chào ${esc(P.name || d.ten || 'con')}!</h3>
        <p>Cô Hươu ghi nhận bài luyện tập của con hôm nay nhé.</p>
        <button class="mu-btn" id="muGo" type="button">▶ Vào học</button>`, 'chao');
      o.querySelector('#muGo').onclick = () => { close(); done(); };
      return;
    }
    choose(done);
  }
  /* chưa vào bằng link riêng: chỉ nhắc mở link (không PIN, không nhập mã, không đăng nhập bằng tên) */
  function choose(done, why) {
    const o = box(`<img class="mu-hi" src="${AVA}" alt=""><h3>Con mở link riêng của con để học nhé!</h3>
      ${why ? `<p>${why}</p>` : ''}<p>Mỗi bạn có <b>một link riêng</b> do CES gửi ba mẹ (hoặc quét mã QR trên thẻ). Mở link là vào học ngay, không cần mã hay PIN. Bài con học, sao con nhận lưu theo con, đổi máy cũng không mất.</p>
      ${hot}<button class="mu-link" id="muSkip" type="button">Học thử Unit 1, chưa lưu bài</button>`, 'chon');
    o.querySelector('#muSkip').onclick = () => { close(); try { toast('Con đang học thử: bài chưa lưu theo tên con.'); } catch (e) {} if (done) done(false); };
  }

  /* thông báo khi mở ngày/reader từ unit thứ hai mà chưa vào bằng link riêng */
  function gate(then, why) {
    try { sfx.no(); } catch (e) {}
    choose(null, `<b>Unit 1</b> mở cho mọi bạn. Từ <b>${esc(why || 'unit này')}</b> trở đi, con cần mở <b>link riêng</b> của con.`);
    const sk = $('#muSkip'); if (sk) { sk.textContent = 'Về Unit 1'; sk.onclick = () => { close(); location.hash = '#/ban-do/' + (first.key || ''); }; }
  }
  /* đã có mã CES trên máy nhưng chưa xác nhận (vd. ba mẹ nhập mã ở nút ❓) → hỏi máy chủ trước */
  async function need(then, why) {
    if (loggedIn()) return then();
    const id = P.kidId || '', d = getDn();
    if (id) {
      const r = await verify(id); if (r.ok) { setDn({ id, cach: 'ma', ten: (r.kid && r.kid.ten) || P.name || '' }); return then(); }
      if (r.net) { try { toast('Chưa nối được máy chủ 📶 Kiểm tra mạng rồi mở lại ngày này nhé.'); } catch (e) {} location.hash = '#/ban-do'; return; }
    }
    gate(then, why);
  }

  /* ---------- chặn ngày web và reader ngoài unit đầu ---------- */
  const unitName = d => (d && d.unit !== 'Ôn') ? 'Unit ' + d.unit : 'phần ôn tập';
  const _viewDay = viewDay;
  viewDay = function (n, sub) {
    if (FREE_DAYS.has(+n) || loggedIn() || !SD.days[n] || (typeof dayOpen === 'function' && !dayOpen(+n))) return _viewDay(n, sub);
    try { stopAll(); } catch (e) {}
    const here = location.hash;
    need(() => { if (location.hash === here) _viewDay(n, sub); else location.hash = here; }, unitName(SD.days[n]));
  };
  if (typeof viewReader === 'function') {
    const _viewReader = viewReader;
    viewReader = function (u, i) {
      if (FREE_UNITS.has(String(u)) || loggedIn()) return _viewReader(u, i);
      const here = location.hash;
      need(() => { if (location.hash === here) _viewReader(u, i); else location.hash = here; }, 'Unit ' + u);
    };
  }
  window.addEventListener('hashchange', () => { if (ov && ov.dataset.h !== location.hash && ov.dataset.kind === 'ma') close(); });

  /* ---------- vào web: chờ con chạm "bắt đầu" rồi hiện cửa sổ đăng nhập ---------- */
  async function start() {
    if (!on()) return;
    if (typeof LINK_READY !== 'undefined') await LINK_READY;   // link riêng kiểm xong rồi mới quyết định
    if (ov) return;   // đang có thông báo khác (vd. mở thẳng một ngày bị khoá)
    if (loggedIn()) { try { toast('Chào ' + (P.name || getDn().ten || 'con') + '! Học vui nhé!'); } catch (e) {} return; }
    choose();
  }
  (function waitSplash(t) {
    if (!document.querySelector('.splash')) return setTimeout(start, 250);
    if (t > 3600) return;   // ~30 phút không chạm thì thôi
    setTimeout(() => waitSplash(t + 1), 500);
  })(0);
  /* máy đã đăng nhập bằng mã: thầm kiểm lại (cô đổi PIN, gỡ máy…) */
  if (on() && getDn().cach === 'ma' && getDn().id === P.kidId) setTimeout(() => { api({ action: 'kid', id: P.kidId }).then(r => { if (r && r.need) setDn({}); }); }, 4000);

  window.MoUnitDau = { loggedIn, signedIn, FREE_DAYS, FREE_UNITS, HOTLINE, welcome };
  if (/^#\/(ngay|reader)\//.test(location.hash) && !document.querySelector('.splash')) route();
})();
