"""Vẽ tranh truyện ôn theo lưới rồi cắt (skill ve-tranh-tiet-kiem). Khoá chỉ qua biến môi trường GEMINI_API_KEY.

  python3 buoi/cong-cu/ve_truyen_on.py ve <id lưới> [...]    # vẽ lưới, lưu buoi/cong-cu/tranh-on-tho/<id>.png
  python3 buoi/cong-cu/ve_truyen_on.py cat <id lưới> [...]   # cắt ô theo viền trắng → buoi/tranh-on/<lv><buổi>/pN.webp

Mô tả từng lưới ở kich-ban/ve-truyen-on.json: refs (tờ mẫu nhân vật, trang mẫu nét), size (2K/4K), grid (cột×hàng), panels [{trang, mô tả}].
Trang đông người (hơn 4 người) không vẽ AI: ghép bằng ghep_truyen_on.py từ lớp nhân vật có sẵn.
"""
import json, os, sys, base64, io
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'seedling', 'cong-cu', 'gemini'))
try:
    import gem
except KeyError:
    gem = None  # chỉ cắt, không cần khoá
from PIL import Image
import numpy as np

CFG = json.load(open(os.path.join(HERE, 'kich-ban', 've-truyen-on.json'), encoding='utf-8'))
RAW = os.path.join(HERE, 'tranh-on-tho'); os.makedirs(RAW, exist_ok=True)

def ref_path(r):
    return r if os.path.isabs(r) else os.path.join(ROOT, r)

def prompt(g):
    cols, rows = g['grid']
    n = cols * rows
    head = (f"A {cols}x{rows} grid of {n} separate children's picture-book illustrations for a 6-year-old English and Chinese class, "
            "separated by thin plain white gutters of equal width, each panel the same size with a 4:3 landscape shape. "
            "Same art style as the style reference pages: clean bold dark-brown outlines, flat soft colours, warm cheerful light, "
            "cute characters with big heads. Draw every named character exactly as in the character sheets (same hair, clothes, colours). "
            "Every person has two arms, two legs and five fingers on each hand. No text, no letters, no numbers, no speech bubbles, no panel borders other than the white gutters. "
            "Only the people named in each panel; no extra people. ")
    body = ' '.join(f"Panel {i + 1} ({pos(i, cols, rows)}): {p['mo_ta']}" for i, p in enumerate(g['panels']))
    tail = ''.join(f" Panel {i + 1} ({pos(i, cols, rows)}): a plain empty white panel." for i in range(len(g['panels']), n))
    return head + CFG['chung'] + ' ' + body + tail

def pos(i, cols, rows):
    r, c = divmod(i, cols)
    rn = ['top', 'middle', 'bottom'] if rows == 3 else ['top', 'bottom']
    cn = ['left', 'centre', 'right'] if cols == 3 else ['left', 'right']
    return f"{rn[r]} row, {cn[c]}"

def draw(gid):
    g = CFG['luoi'][gid]
    refs = [ref_path(r) for r in CFG['refs_chung'] + g.get('refs', [])]
    parts = []
    for p in refs:
        mt = 'image/png' if p.endswith('.png') else 'image/webp'
        parts.append({'inlineData': {'mimeType': mt, 'data': base64.b64encode(open(p, 'rb').read()).decode()}})
    parts.append({'text': prompt(g)})
    body = {'contents': [{'parts': parts}], 'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': '4:3', 'imageSize': g.get('size', '4K')}}}
    d = gem.call(CFG.get('model', 'gemini-nano-banana-2.1'), body, timeout=600)
    for p in d['candidates'][0]['content']['parts']:
        if 'inlineData' in p:
            out = os.path.join(RAW, gid + '.png')
            Image.open(io.BytesIO(base64.b64decode(p['inlineData']['data']))).save(out)
            print('vẽ xong', gid, Image.open(out).size, d.get('usageMetadata', {}).get('candidatesTokenCount'))
            return out
    raise RuntimeError('không có ảnh: ' + json.dumps(d)[:300])

def runs(mask):
    """Các đoạn liên tục không phải viền trắng."""
    out, s = [], None
    for i, v in enumerate(mask):
        if v and s is None: s = i
        if not v and s is not None: out.append((s, i)); s = None
    if s is not None: out.append((s, len(mask)))
    return out

def cut(gid):
    g = CFG['luoi'][gid]; cols, rows = g['grid']
    im = Image.open(os.path.join(RAW, gid + '.png')).convert('RGB'); a = np.asarray(im).astype(int)
    white = (a.min(axis=2) > 235)
    H, W = white.shape
    # cột/hàng gần như toàn trắng là viền; chia theo đoạn nội dung, nếu số đoạn không khớp thì chia đều
    def bands(frac_white, n, L):
        segs = [s for s in runs(frac_white < 0.97) if s[1] - s[0] > L / (n * 3)]
        if len(segs) == n: return segs
        step = L / n; return [(int(i * step), int((i + 1) * step)) for i in range(n)]
    xs = bands(white.mean(axis=0), cols, W); ys = bands(white.mean(axis=1), rows, H)
    for i, p in enumerate(g['panels']):
        dest = os.path.join(ROOT, 'buoi', 'tranh-on', p.get('truyen', g['truyen'])); os.makedirs(dest, exist_ok=True)
        r, c = divmod(i, cols); x0, x1 = xs[c]; y0, y1 = ys[r]
        tile = im.crop((x0, y0, x1, y1))
        # bỏ viền trắng sót và đưa về khung 4:3, rộng 1200 px
        tw, th = tile.size; tr = 4 / 3
        if tw / th > tr: nw = int(th * tr); tile = tile.crop(((tw - nw) // 2, 0, (tw - nw) // 2 + nw, th))
        else: nh = int(tw / tr); tile = tile.crop((0, (th - nh) // 2, tw, (th - nh) // 2 + nh))
        tile = tile.resize((1200, 900), Image.LANCZOS)
        f = os.path.join(dest, f"p{p['trang']}.webp"); tile.save(f, quality=86)
        if p.get('bia'): tile.save(os.path.join(dest, 'bia.webp'), quality=86)
    print('cắt xong', gid, len(g['panels']), 'ô')

if __name__ == '__main__':
    cmd, ids = sys.argv[1], sys.argv[2:]
    if cmd == 've':
        from concurrent.futures import ThreadPoolExecutor
        def one(g):
            try: return draw(g)
            except Exception as e: print('LỖI', g, str(e)[:200]); return None
        list(ThreadPoolExecutor(4).map(one, ids))
    else:
        for gid in ids: cut(gid)
