"""Tranh cho phiếu tô tương tác (chị chốt 15/12/2026): AI vẽ MỚI, nhiều phong cách khác nét CES cho mới lạ, đúng chủ đề unit.
Không chép tranh trên mạng (bản quyền) – chỉ học bố cục, kiểu trò. Mỗi lưới 4K 4×3 = 12 ô 1024 px, gọi 1 lần (skill ve-tranh-tiet-kiem).
Quy tắc tranh: nét đen trên nền trắng để tô, không chữ, không bóng xám, hình kín nét; tay đủ 5 ngón, đủ tay chân; không nhân vật CES.

  GEMINI_API_KEY=... python3 chuong-trinh/cong-cu/hoc-lieu/ve_to_mau.py ve ls-u4      # vẽ lưới → tranh-tho/ls-u4.png
  python3 chuong-trinh/cong-cu/hoc-lieu/ve_to_mau.py cat ls-u4                         # cắt ô → <thư mục in>/to-moi/<ô>.png
"""
import os, sys, io, base64, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
RAW = os.path.join(HERE, 'tranh-tho'); os.makedirs(RAW, exist_ok=True)
LS, SD = 'little-seed/day/to-moi', 'seedling/day/hoc-lieu/to-moi'

CHUNG = ("A 4x3 grid of 12 separate square panels (4 columns, 3 rows) separated by plain white gutters of equal width. "
         "Every panel is a children's COLOURING PAGE drawing: pure black outlines on pure white, NO colour, NO grey, NO shading, NO hatching, "
         "closed outline shapes that a 5-year-old can colour, one subject per panel, centred, filling about 80% of the panel. "
         "Absolutely no text, letters or numbers anywhere. Any hand has exactly five fingers; any person or robot has exactly two arms and two legs. ")
LUOI = {
    'ls-u4': dict(
        style="Style: bold doodle cartoon, VERY THICK uniform black lines, chunky simple shapes, cute happy faces. ",
        panels=[(LS, 'ls-u4/robot', 'a friendly cartoon robot standing, front view: a big square head with two big round eyes and a wide smiling mouth, a box body, two arms ending in two clear open hands, two legs ending in two big flat feet'),
                (LS, 'ls-u4/ban-nho', 'a cheerful small child standing, front view, arms slightly out, with clear simple shapes for the head, two ears, two hands and two feet (shoes), plain T-shirt and shorts'),
                (LS, 'ls-u4/head', 'one round smiling face (a head) with hair, front view'),
                (LS, 'ls-u4/eyes', 'a pair of big cute eyes with eyelashes, nothing else'),
                (LS, 'ls-u4/nose', 'one cute cartoon nose, nothing else'),
                (LS, 'ls-u4/mouth', 'one big smiling mouth showing teeth, nothing else'),
                (LS, 'ls-u4/ears', 'a pair of cartoon ears, nothing else'),
                (LS, 'ls-u4/hand', 'one open hand with exactly five fingers, palm facing us'),
                (LS, 'ls-u4/foot', 'one bare cartoon foot with five toes, side view'),
                (SD, 'sd-u5/qua', 'a gift box with a big bow'),
                (SD, 'sd-u5/cup', 'a cup of water with a straw'),
                (SD, 'sd-u5/bong', 'one balloon with a curly string')]),
    'sd-u5': dict(
        style="Style: kawaii sticker style, rounded chunky outlines, big sparkly eyes on faces, playful and modern. ",
        panels=[(SD, 'sd-u5/ban-tiec', 'a birthday party table seen from the front: one big birthday cake with candles in the middle, one toy car, one teddy bear, one gift box and one glass of water on the table, a few balloons above; no people'),
                (SD, 'sd-u5/happy', 'one round kawaii face that is happy, big smile'),
                (SD, 'sd-u5/sad', 'one round kawaii face that is sad, a small tear'),
                (SD, 'sd-u5/excited', 'one round kawaii face that is very excited, sparkling star eyes, open happy mouth'),
                (SD, 'sd-u5/sleepy', 'one round kawaii face that is sleepy, closed eyes, yawning, small "zz" shapes drawn as little curls (not letters)'),
                (SD, 'sd-u5/hungry', 'one round kawaii face that is hungry, licking its lips, a fork beside it'),
                (SD, 'sd-u5/thirsty', 'one round kawaii face that is thirsty, tongue out, a water drop beside it'),
                (SD, 'sd-u5/xe', 'a toy car, side view'),
                (SD, 'sd-u5/gau', 'a teddy bear sitting, front view'),
                (SD, 'sd-u5/cake', 'a birthday cake with candles'),
                (SD, 'sd-u5/bed', 'a child sleeping in a bed with a pillow and blanket, only the head shows'),
                (SD, 'sd-u5/book', 'an open picture book')]),
}

def prompt(gid):
    g = LUOI[gid]
    return CHUNG + g['style'] + ' '.join(f'Panel {i + 1} (row {i // 4 + 1}, column {i % 4 + 1}): {p[2]}.' for i, p in enumerate(g['panels']))

def draw(gid):
    sys.path.insert(0, os.path.join(ROOT, 'seedling', 'cong-cu', 'gemini')); import gem
    body = {'contents': [{'parts': [{'text': prompt(gid)}]}],
            'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '4:3', 'imageSize': '4K'}}}
    d = gem.call('gemini-nano-banana-2.1', body, timeout=600)
    from PIL import Image
    for p in d['candidates'][0]['content']['parts']:
        if 'inlineData' in p:
            out = os.path.join(RAW, gid + '.png'); Image.open(io.BytesIO(base64.b64decode(p['inlineData']['data']))).save(out)
            print('vẽ xong', gid, Image.open(out).size, d.get('usageMetadata', {})); return out
    raise RuntimeError('không có ảnh: ' + json.dumps(d)[:300])

def cut(gid):
    import numpy as np
    from PIL import Image
    g = LUOI[gid]; cols, rows = 4, 3
    im = Image.open(os.path.join(RAW, gid + '.png')).convert('L'); a = np.asarray(im); H, W = a.shape; dark = a < 200
    def bands(frac, n, L):
        segs, s = [], None
        for i, v in enumerate(frac > 0.003):
            if v and s is None: s = i
            if not v and s is not None: segs.append((s, i)); s = None
        if s is not None: segs.append((s, L))
        segs = [x for x in segs if x[1] - x[0] > L / (n * 4)]
        return segs if len(segs) == n else [(int(i * L / n), int((i + 1) * L / n)) for i in range(n)]
    xs = bands(dark.mean(axis=0), cols, W); ys = bands(dark.mean(axis=1), rows, H)
    for i, (base, rel, _) in enumerate(g['panels']):
        r, c = divmod(i, cols); (x0, x1), (y0, y1) = xs[c], ys[r]
        cell = np.asarray(im.crop((x0, y0, x1, y1))) < 150; h, w = cell.shape
        # bỏ khung ô nếu AI vẽ khung: dòng/cột gần mép tối > 60% thì cắt vào trong nó
        t = next((i + 1 for i in range(min(h // 8, 120)) if cell[i].mean() > .6), 0); b = h - next((i + 1 for i in range(min(h // 8, 120)) if cell[h - 1 - i].mean() > .6), 0)
        l = next((j + 1 for j in range(min(w // 8, 120)) if cell[:, j].mean() > .6), 0); r = w - next((j + 1 for j in range(min(w // 8, 120)) if cell[:, w - 1 - j].mean() > .6), 0)
        while t < b and cell[t].mean() > .3: t += 1
        while b > t and cell[b - 1].mean() > .3: b -= 1
        while l < r and cell[:, l].mean() > .3: l += 1
        while r > l and cell[:, r - 1].mean() > .3: r -= 1
        m = 6; t, b, l, r = t + m, b - m, l + m, r - m
        bw = im.crop((x0 + l, y0 + t, x0 + r, y0 + b)).point(lambda v: 0 if v < 150 else 255).convert('1')
        bb = Image.eval(bw.convert('L'), lambda v: 255 - v).getbbox()
        if bb: bw = bw.crop((max(0, bb[0] - 16), max(0, bb[1] - 16), min(bw.width, bb[2] + 16), min(bw.height, bb[3] + 16)))
        out = os.path.join(ROOT, base, rel + '.png'); os.makedirs(os.path.dirname(out), exist_ok=True)
        bw.save(out, optimize=True); print('cắt', rel, bw.size)

if __name__ == '__main__':
    act, ids = sys.argv[1], sys.argv[2:]
    for gid in ids: {'ve': draw, 'cat': cut, 'in': lambda g: print(prompt(g))}[act](gid)
