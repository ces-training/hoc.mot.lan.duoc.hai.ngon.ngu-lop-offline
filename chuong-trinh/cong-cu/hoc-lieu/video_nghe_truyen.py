#!/usr/bin/env python3
"""Video "Nghe truyện" mỗi unit (chị Duyên duyệt 16/12/2026): để trên Drive (thư mục chỉ xem), mã QR trên phiếu buổi
và bìa truyện đọc in mở đúng video của unit. Lý do: trang Reader đã gỡ khỏi web từ 12/11, QR cũ trỏ vào đó không còn dùng được.

Mỗi trang truyện: tranh + câu tiếng Anh (đọc) → câu tiếng Trung + pinyin (đọc). Giọng lấy đúng giọng web (aumap).
Trang chưa có giọng: giữ tranh 3 giây, in ra danh sách để thu bổ sung.

    python3 chuong-trinh/cong-cu/hoc-lieu/video_nghe_truyen.py OUT_DIR [LS|SD] [unit ...]
"""
import json, os, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
WEB = {'LS': ('little-seed', 'little-seed/little-seed-data.js', 'Little Seed'), 'SD': ('seedling', 'seedling/seedling-data.js', 'Seedling')}
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
W, H = 1280, 720


def load(p):
    s = open(os.path.join(ROOT, p), encoding='utf-8').read()
    return json.loads(s[s.index('{'):s.rstrip().rstrip(';').rindex('}') + 1])


def au(m, l, t):
    k = (t or '').strip()
    v = m.get(l + ':' + k) or m.get(l + ':' + re.sub(r'[!.?！。？]+$', '', k)) or ''
    return [v] if isinstance(v, str) and v else (v or [])


def frame(img, en, zh, py, title, out):
    c = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(c)
    im = Image.open(img).convert('RGBA'); bg = Image.new('RGBA', im.size, 'white'); bg.alpha_composite(im); im = bg.convert('RGB')
    im.thumbnail((W - 40, 500)); c.paste(im, ((W - im.width) // 2, 14))
    f = lambda s: ImageFont.truetype(FONT, s, index=2)   # chỉ số 2 = Noto Sans CJK SC
    def ve(y, t, s, col):
        fo = f(s)
        while d.textlength(t, font=fo) > W - 60 and s > 20: s -= 2; fo = f(s)
        d.text(((W - d.textlength(t, font=fo)) / 2, y), t, font=fo, fill=col)
    ve(528, en, 40, (34, 49, 63)); ve(584, zh, 44, (200, 48, 45)); ve(646, py, 26, (110, 110, 110))
    d.text((16, H - 30), title, font=f(18), fill=(160, 160, 160))
    c.save(out)


def run(cmd): subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def lam(L, u, out_dir):
    web, data, ten = WEB[L]; D = load(data); R = D['reader'][u]; base = os.path.join(ROOT, web)
    thieu = []; segs = []
    with tempfile.TemporaryDirectory() as td:
        for i, pg in enumerate(R['pages']):
            png = os.path.join(td, f'p{i}.png')
            frame(os.path.join(base, pg['img']), pg['en'], pg['zh'], pg.get('py', ''), f"{ten} · Unit {u} · {R['t']} {R['zh']}", png)
            parts = []
            for l in ('en', 'zh'):
                fs = [os.path.normpath(os.path.join(base, x.split('?')[0])) for x in au(D['aumap'], l, pg[l])]
                fs = [x for x in fs if os.path.isfile(x)]
                if not fs: thieu.append(f'{l}: {pg[l]}')
                parts += fs + ['SIL:0.5' if l == 'en' else 'SIL:0.9']
            if not any(not p.startswith('SIL') for p in parts): parts = ['SIL:3']
            # nối tiếng của trang thành 1 tệp wav
            inp, flt = [], []
            for k, p in enumerate(parts):
                if p.startswith('SIL'): inp += ['-f', 'lavfi', '-t', p[4:], '-i', 'anullsrc=r=44100:cl=mono']
                else: inp += ['-i', p]
                flt.append(f'[{k}:a]aresample=44100,aformat=channel_layouts=mono[a{k}]')
            wav = os.path.join(td, f'p{i}.wav')
            run(['ffmpeg', '-y', *inp, '-filter_complex', ';'.join(flt) + ';' + ''.join(f'[a{k}]' for k in range(len(parts))) + f'concat=n={len(parts)}:v=0:a=1[o]', '-map', '[o]', wav])
            seg = os.path.join(td, f'p{i}.mp4')
            run(['ffmpeg', '-y', '-loop', '1', '-framerate', '15', '-i', png, '-i', wav, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-tune', 'stillimage',
                 '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-shortest', seg])
            segs.append(seg)
        lst = os.path.join(td, 'ds.txt'); open(lst, 'w').write(''.join(f"file '{s}'\n" for s in segs))
        out = os.path.join(out_dir, f"{ten.replace(' ', '-')}-Unit-{int(u):02d}-Nghe-truyen.mp4")
        run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', '-movflags', '+faststart', out])
    return out, thieu


if __name__ == '__main__':
    out_dir = sys.argv[1]; os.makedirs(out_dir, exist_ok=True)
    lvs = [sys.argv[2]] if len(sys.argv) > 2 else ['LS', 'SD']
    for L in lvs:
        D = load(WEB[L][1]); us = sys.argv[3:] or sorted(D['reader'], key=int)
        for u in us:
            o, t = lam(L, u, out_dir)
            print(L, u, os.path.basename(o), f'{os.path.getsize(o) / 1e6:.1f} MB', ('THIẾU GIỌNG: ' + ' | '.join(t)) if t else '')
