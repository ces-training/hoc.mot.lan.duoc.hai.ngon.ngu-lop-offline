# Web dạy buổi trên lớp · lớp offline 48 buổi (Little Seed, Seedling)

Link: https://anh-trung-kids-ces.github.io/hoc.mot.lan.duoc.hai.ngon.ngu/buoi/?lop=ls&b=1 (`lop` = `ls` | `sd`, `b` = số buổi).
Nối tiếp Buổi 0 (`khai-giang/`, nút "Buổi 1 ›"); trang học liệu in của hai lớp có nút "Web dạy buổi 1–3".

**Đủ 48 buổi cả hai lớp (14/12/2026).** Buổi 1–7 soạn tay (`cong-cu/noi-dung-u1.js`, `noi-dung-u2.js`, chị đã xem).
Buổi 8–48 dựng THẲNG TỪ KỊCH BẢN ĐÃ CHỐT bằng `cong-cu/tu-kich-ban.js` (mỗi dòng bảng kịch bản = một màn, giữ khối, phút,
vai cô, con dẫn, tắt chiếu, câu dùng). Sửa nội dung thì sửa kịch bản `cong-cu/kich-ban/LS48.md`, `SD48.md` rồi chạy:
    python3 -W ignore buoi/cong-cu/kich_ban.py      (đọc kịch bản → JSON, sinh pinyin theo từ điển; cần jieba pycccedict pypinyin)
    node buoi/cong-cu/build.js                      (ghép tranh, giọng → data-u3.js … data-u12.js)
`data-uN.js` chứa nhóm buổi: u3 = 8–11, u4 = 12–15, … u12 = 44–48 (Seedling cùng số buổi).

## Giờ đọc big book 3 bước (chị chốt 14/12/2026)
Màn "Nghe – chỉ sách" / "Big book" của kịch bản thành giờ đọc: ① Trước khi đọc (trò vận động) → ② Trong khi đọc
(cả lượt tiếng Anh rồi cả lượt tiếng Trung) → ③ Sau khi đọc (trò vận động; "Hỏi về con" cùng khối nối vào đây).
| Vai buổi | ① Trước | ② Trong (EN rồi ZH) | ③ Sau |
|---|---|---|---|
| Introduce | Nhớ tranh | nghe – chỉ, dừng đoán 2 trang (tranh mờ) | Bốn góc lớp (đi bộ) |
| Repeat | Mảnh ghép bí mật | đọc nhắc từng trang | Vòng quay trang · đóng băng thành tranh |
| Practice | Xếp trang tiếp sức | đôi bạn đọc cho nhau, che chữ | Bingo đứng (phiếu in: `in-bingo.html?lop=ls&b=10`) |
| Produce | Mở ô bí mật | con kể trước máy, che chữ | Vòng quay trang |
Trò lấy nguyên tắc và cách chơi từ Lingo Cub (Memory, Open the box, Spin wheel, Bingo, Four corners), dựng lại bằng
tranh big book, nhân vật và màu CES. Giờ đọc giữ ngân sách phút của khối (màn ☆ của khối chuyển dự phòng khi thiếu giờ).
Buổi ôn (Seedling 12, 29, 30, 47; buổi 48 hai lớp) đọc trên nhiều quyển của chặng (buổi 48: cả 12 quyển), con chọn quyển:
| ① Trước khi đọc | ② Trong khi đọc | ③ Sau khi đọc |
|---|---|---|
| Bốn góc · Sách nào đây? (mỗi góc một quyển; nghe câu, đi bộ tới quyển có câu đó; lượt cuối đứng vào góc quyển muốn đọc) | quyển cả lớp chọn (chạm bìa nhỏ để đổi quyển): con đọc trước máy, che chữ · rồi đọc to cùng máy tiếng Trung | Vòng quay trang cả chặng (trang trộn từ mọi quyển) |
Buổi 48 ba mẹ cùng chơi; bước ③ ba mẹ đoán trang. Little Seed buổi 15, 31, 47 và 48: khối 6 dài 21′ (hơn khung 2′, chị Duyên đồng ý 14/12).
Lời big book Unit 4–12: `cong-cu/kich-ban/bigbook-loi.json` (bản chị duyệt 13/11); tranh và giọng từng trang lấy trong kho.

## Nguyên tắc tổ chức buổi
Tài liệu "GrapeSEED và Budding Bean: nguyên tắc tổ chức buổi học offline" (Docs, 12/11/2026). Tóm tắt:
giữ 7 khối của khung; trong khối là màn ngắn ≤ 5–6′ (số phút ghi ở mỗi màn); vận động chuyển tiếp mỗi 5–8′;
từ (thẻ tranh) chỉ đi kèm văn bản dạy ngay sau; vai cô theo buổi: buổi Introduce làm mẫu → Repeat/Practice giúp con đáp
→ Produce nghe con; truyện, big book đọc cả lượt tiếng Anh rồi cả lượt tiếng Trung; mở – đóng bằng vè chào; mỗi buổi có màn dự phòng.

**Chị duyệt 12/11 tối (lớp offline là các con lớp 1–5 học chung):**
- mỗi màn ghi `vai` cô (`mau` làm mẫu · `giup` giúp con đáp · `nghe` nghe con dẫn); nội dung mới luôn `mau`;
- `lead: true` = con làm chủ (đôi bạn, nhóm, bạn làm "cô", con nói một mình); tăng dần buổi 1 → 3 (≈15′ → 30–40′ → ≥ 60′);
- `off: true` = tắt chiếu (thẻ in, rối, người giấy): cửa sổ chiếu hiện "Look at me! 看老师！"; ≥ 30′ mỗi buổi;
- mỗi buổi có màn **Nghe – chỉ sách** (đôi bạn cầm big book in, máy đọc, con chỉ ngón tay theo; như giờ nghe – chỉ sách của Budding Bean);
- 2–3 câu hỏi về chính con mỗi unit; đôi bạn lớn – bạn nhỏ cố định cả unit, bạn lớn dẫn và kèm bạn nhỏ;
- build tự tính "con làm chủ" và "tắt chiếu" từng buổi (hiện trên thanh buổi) và báo lỗi nếu màn chưa ghi `vai`.

## Loại màn (buoi.js)
chao · song (YouTube) · ve (vè, nhịp, hát to – nhỏ, đổi tiếng) · hoi (hỏi – đáp mẫu) · flash (thẻ tranh, "Cô trước" / "Con trước")
· book (truyện, big book; che chữ; câu hỏi theo trang) · cua (Cửa lớp thần kỳ / chào đúng người) · chon (chỉ tranh; `xep` = xếp tranh theo thứ tự)
· says (Leo says / Xiaomei says) · cau (cầu nối Leo – Xiaomei; `pdn` = Phiên dịch nhí) · dien (diễn, kịch, có vai) · move (chuyển tiếp vận động)
· lam (làm tay, tắt chiếu, link trang in) · nghi (đồng hồ nghỉ) · tong (tổng kết, việc ở nhà) · kt (phiếu cuối unit nghe – khoanh) · chu (chữ và âm)
· nho (Nhớ tranh) · ghep (Mảnh ghép bí mật) · hop (Mở ô bí mật) · quay (Vòng quay) · goc (Bốn góc lớp) · bingo (Bingo đứng) · hd (hoạt động chung theo kịch bản).
Màn có `ph` = pre | while | post hiện nhãn bước đọc; sách có `doan` (trang che tranh để đoán) và `nhac` (dừng cho con nhắc).

Lời cô bên phải: Việc của con, vai cô, câu trên màn, ô "Chưa dạy màn này" (chấm đỏ trên dải khối, danh sách hiện ở màn tổng kết).
📺 Cửa sổ chiếu (`?chieu`) đi theo màn của cô; 🎙 thu giọng cô dùng chung kho với Buổi 0.

## Sửa nội dung
Sửa `cong-cu/noi-dung-u1.js` (ngữ liệu lấy thẳng từ `little-seed/day/hoc-lieu-data.js` và `seedling/day/hoc-lieu/hoc-lieu-data.js`)
rồi chạy `node buoi/cong-cu/build.js` ở gốc repo: sinh `data-u1.js`, `data-u2.js`, ghép giọng có sẵn (nguyên câu, rồi tự tách câu theo dấu phẩy để ghép mảnh),
kiểm tra id màn, tổng phút từng khối không vượt khung, tranh có thật; ghi `cong-cu/giong-thieu.json` (câu chưa có giọng).
Unit sau: thêm `noi-dung-u2.js` (cùng cấu trúc), thêm `<script src="data-u2.js">` vào `index.html`. Đổi `?v=` sau mỗi lần sửa.

Giọng còn thiếu: tạo theo lô bằng Gemini TTS (khoá chị cấp, xoá sau khi dùng):
`GEMINI_API_KEY=... python3 seedling/cong-cu/gemini/gen_audio.py buoi/cong-cu/giong-thieu.json buoi/giong buoi/cong-cu/giong-map.json`, rồi chạy lại build.


## Truyện ôn, tranh và giọng (14/12/2026)
- Lời: `cong-cu/kich-ban/truyen-on.json` (chị Duyên duyệt 14/12); pinyin tự sinh vào `truyen-on-py.json` bằng `kich_ban.py`.
- Tranh: `tranh-on/<lớp><buổi>/pN.webp` (bia.webp là bìa). Vẽ lưới 3×3 bằng `cong-cu/ve_truyen_on.py` theo mô tả `kich-ban/ve-truyen-on.json` (Nano Banana 2.1, kèm tờ mẫu nhân vật); trang đông người ghép từ lớp nhân vật bằng `cong-cu/ghep_truyen_on.py`. Lưới gốc 4K ở `cong-cu/tranh-on-tho/` không đưa vào kho.
- Thẻ từ trước dùng emoji (feel, right, right hand, a pair, nice): `tranh-on/the/<từ>/p1.webp`.
- Giọng: màn buổi bằng `seedling/cong-cu/gemini/gen_audio.py` (giọng cô) → `giong/` + `cong-cu/giong-map.json`; truyện ôn theo vai bằng `cong-cu/giong_truyen_on.py` → `cong-cu/giong-map-truyen.json` (Bông Leda, Leo Fenrir, Anna Laomedeia nâng ×1,15, Xiaomei Aoede nâng, Vũ Zubenelgenubi nâng, Lan老师 Callirrhoe, ông Rasalgethi (bộ chị chọn 13/11), người kể Sulafat; "cả lớp" chồng 3 giọng lệch 30 ms). Tất cả đã kiểm bằng chép lời.
- Khung câu có chỗ trống (`___`) không thu giọng, không đọc máy.
