#!/usr/bin/env python3
"""Áp 12 tranh mới của Unit 1 (H1-H6, G1, G2, G4-G8, chị Duyên duyệt 01/12/2026) vào little-seed-data.js.

Vì sao có công cụ này: little-seed-data.js đã được chỉnh qua nhiều bước sau build_ls.py, nên dựng lại từ build_ls.py
sẽ làm đổi giọng, tên con, nhiều unit khác. Công cụ này chỉ đổi ĐƯỜNG DẪN ẢNH, theo từng cặp (lời, ảnh cũ) -> ảnh mới,
giữ nguyên mọi thứ còn lại. Chạy lại nhiều lần vẫn cho cùng kết quả. Chạy ở thư mục gốc kho (gốc hoặc nhân bản có little-seed/):
    python3 little-seed/cong-cu/ap_tranh_moi_u1.py [--thu]
Vá 3 tệp: little-seed-data.js, little-seed/day/hoc-lieu-data.js (trang Học liệu), chuong-trinh/ve48/ve48-ls.js (bìa bài hát).
(build_ls.py cũng đã đổi cùng bảng này để lần dựng sau khỏi mất.)
"""
import json, os, re, sys

# (tệp, tiền tố đường dẫn ảnh tính từ chỗ tệp tham chiếu)
FILES = [
    ('little-seed/little-seed-data.js', ''),                    # ảnh tính từ thư mục little-seed
    ('little-seed/day/hoc-lieu-data.js', 'little-seed/'),       # ảnh tính từ gốc kho
    ('chuong-trinh/ve48/ve48-ls.js', ''),                       # ảnh tính từ thư mục little-seed
]
NEW = 'tai-nguyen-ls/canh/u1/'

# (chuẩn hoá lời, tên tệp ảnh cũ) -> tệp ảnh mới
CAU = {
    ('good morning, mommy!', 'v1_n1_cum_hello_mommy_l1.webp'): 'h2_good_morning.webp',
    ('hello, mommy!', 'v1_n1_cum_hello_mommy_l1.webp'): 'h4_hello_mommy.webp',
    ('goodbye, mommy!', 'v1_n1_cau_goodbye_mommy_l1.webp'): 'g6_goodbye_mommy.webp',
    ('goodbye, bông!', 'v1_n1_cum_goodbye_mommy_l1.webp'): 'g1_goodbye.webp',
    ('hello, everyone!', 'v1_n3_tu_teacher_l1.webp'): 'h6_hello_everyone.webp',
    ('hello, friend!', 'v1_n4_cau_hello_friend_l1.webp'): 'h1_hello.webp',
    ('goodbye, teacher!', 'v1_n4_cum_goodbye_teacher_l1.webp'): 'g7_goodbye_teacher.webp',
    ('goodbye, all! see you tomorrow!', 'co_tam_biet.webp'): 'g8_goodbye_all.webp',
    ('goodbye, see you tomorrow!', 'w_kids_c.webp'): 'g8_goodbye_all.webp',
    ('goodbye, friend!', 'leo_vu_ve.webp'): 'g5_goodbye_friend.webp',
    # thẻ từ / đáp án chọn
    ('good morning', 'sunny.webp'): 'h2_good_morning.webp',
    ('good night', 'go_to_bed.webp'): 'h3_good_night.webp',
    ('goodbye', 'v1_n1_tu_goodbye_l1.webp'): 'g1_goodbye.webp',
    ('hello', 'v1_n1_tu_hello_l1.webp'): 'h1_hello.webp',
    ('everyone', 'v1_n3_tu_everyone_l1.webp'): 'h6_hello_everyone.webp',
    ('see you', 'see_you_tomorrow.webp'): 'g2_see_you_tomorrow.webp',
    ('tomorrow', 'see_you_tomorrow.webp'): 'g2_see_you_tomorrow.webp',
    ('all', 'w_kids_c.webp'): 'g8_goodbye_all.webp',
    # bìa bài hát (ve48-ls.js, khoá ten)
    ('goodbye, goodbye!', 'co_tam_biet.webp'): 'g8_goodbye_all.webp',
}


def chuan(s):
    return re.sub(r'\s+', ' ', str(s)).strip().lower()


def ten_anh(p):
    return p.rsplit('/', 1)[-1]


def lay_loi(o):
    """lời gắn với ảnh trong một mục: en, hoặc câu đầu của say[]"""
    if isinstance(o.get('en'), str):
        return o['en']
    if isinstance(o.get('ten'), str):
        return o['ten']
    say = o.get('say')
    if isinstance(say, list) and say and isinstance(say[0], dict) and say[0].get('l') == 'en':
        return say[0].get('t', '')
    return ''


def ap(o, dem, pre):
    if isinstance(o, dict):
        im = o.get('img')
        if isinstance(im, str) and im:
            moi = CAU.get((chuan(lay_loi(o).replace('___', '').replace(' ,', ',')) if False else chuan(lay_loi(o)), ten_anh(im)))
            if moi is None and ten_anh(im) == 'me_vay.webp' and chuan(lay_loi(o)).startswith('good night'):
                moi = 'h5_good_night_mommy.webp'
            if moi:
                o['img'] = pre + NEW + moi
                dem[moi] = dem.get(moi, 0) + 1
        for v in o.values():
            ap(v, dem, pre)
    elif isinstance(o, list):
        for v in o:
            ap(v, dem, pre)


def doc_js(t):
    """tách tệp JS dạng  <đầu> {JSON} <đuôi>  và kiểm tra ghi lại đúng từng byte"""
    a = t.index('{', t.index('window.'))
    d, e = json.JSONDecoder().raw_decode(t, a)
    for sep in (None, (',', ':')):
        if json.dumps(d, ensure_ascii=False, separators=sep) == t[a:e]:
            return t[:a], d, t[e:], sep
    raise SystemExit('không ghi lại khớp từng byte được, dừng để không làm hỏng tệp')


def main():
    thu = '--thu' in sys.argv
    tong = 0
    for f, pre in FILES:
        if not os.path.exists(f):
            print('bỏ qua (không có):', f)
            continue
        t = open(f, encoding='utf-8').read()
        dau, d, duoi, sep = doc_js(t)
        dem = {}
        ap(d, dem, pre)
        for k in dem:
            assert os.path.exists(os.path.join('little-seed', NEW + k)), 'thiếu tệp ' + k
        print('%s: đã đổi %d chỗ ảnh' % (f, sum(dem.values())))
        for k in sorted(dem):
            print('  %-26s %d' % (k, dem[k]))
        tong += sum(dem.values())
        if not thu and dem:
            open(f, 'w', encoding='utf-8').write(dau + json.dumps(d, ensure_ascii=False, separators=sep) + duoi)
    print('tổng', tong, 'chỗ;', 'chưa ghi (--thu)' if thu else 'đã ghi')


main()
