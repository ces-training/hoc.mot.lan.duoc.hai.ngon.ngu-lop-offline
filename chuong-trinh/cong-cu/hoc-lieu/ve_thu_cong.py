"""Vẽ mẫu thủ công cần tranh mới (skill ve-tranh-tiet-kiem: một lưới 4K rồi cắt). Khoá chỉ qua biến môi trường GEMINI_API_KEY.
Chỉ 2 bộ thủ công U4–12 cần vẽ: mặt nạ con vật (Little Seed U8) và búp bê giấy + quần áo (Seedling U11). Các bộ khác ghép từ tranh có sẵn.

  GEMINI_API_KEY=... python3 chuong-trinh/cong-cu/hoc-lieu/ve_thu_cong.py ve mat-na     # vẽ lưới → chuong-trinh/cong-cu/hoc-lieu/tranh-tho/mat-na.png
  python3 chuong-trinh/cong-cu/hoc-lieu/ve_thu_cong.py cat mat-na                        # cắt ô → little-seed/day/thu-cong/mat-na/<con vật>.png
"""
import os, sys, io, base64, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
RAW = os.path.join(HERE, 'tranh-tho'); os.makedirs(RAW, exist_ok=True)
STYLE = 'seedling/cong-cu/gemini/mau_phong_cach_21ngay.png'

LUOI = {
    'mat-na': dict(
        out='little-seed/day/thu-cong/mat-na', size='4K', aspect='1:1', grid=(3, 3),
        refs=[STYLE, 'seedling/tai-nguyen/tranh/duck.webp', 'seedling/tai-nguyen/tranh/frog.webp', 'seedling/tai-nguyen/tranh/rabbit.webp'],
        panels=['dog', 'cat', 'duck', 'frog', 'bird', 'fish', 'rabbit', 'horse', 'mouse'],
        prompt=("A 3x3 grid of 9 separate animal face masks for 5-year-old children to colour and cut out, separated by thin plain white gutters of equal width. "
                "Each panel shows ONE cute animal face seen straight from the front, filling most of the panel, drawn in the same cute style as the reference pictures "
                "but as BLACK LINE ART ONLY: clean bold black outlines on pure white, no colour, no grey, no shading, no background. "
                "Each face has two large empty almond-shaped eye holes with a simple outline (left empty for cutting out), a friendly smile, and ears or beak drawn as part of the outline. "
                "No text, no letters, no numbers, no people, no hands, no panel borders other than the white gutters. "
                "Panel 1 (top row, left): a puppy dog face with floppy ears. Panel 2 (top row, centre): a kitten cat face with pointed ears and whiskers. "
                "Panel 3 (top row, right): a duck face with a wide flat beak. Panel 4 (middle row, left): a frog face with big round eye bumps on top. "
                "Panel 5 (middle row, centre): a little bird face with a small pointed beak and feather tuft. Panel 6 (middle row, right): a fish face seen from the front with fins at the sides. "
                "Panel 7 (bottom row, left): a rabbit face with two long upright ears. Panel 8 (bottom row, centre): a horse face with a mane and two short ears. "
                "Panel 9 (bottom row, right): a mouse face with big round ears.")),
}

def draw(gid):
    sys.path.insert(0, os.path.join(ROOT, 'seedling', 'cong-cu', 'gemini')); import gem
    g = LUOI[gid]; parts = []
    for p in g['refs']:
        mt = 'image/png' if p.endswith('.png') else 'image/webp'
        parts.append({'inlineData': {'mimeType': mt, 'data': base64.b64encode(open(os.path.join(ROOT, p), 'rb').read()).decode()}})
    parts.append({'text': g['prompt']})
    body = {'contents': [{'parts': parts}], 'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': g['aspect'], 'imageSize': g['size']}}}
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
    g = LUOI[gid]; cols, rows = g['grid']
    im = Image.open(os.path.join(RAW, gid + '.png')).convert('L'); a = np.asarray(im)
    H, W = a.shape; dark = a < 200
    def bands(frac, n, L):   # chia theo dải trắng giữa các ô; không khớp số ô thì chia đều
        segs, s = [], None
        for i, v in enumerate(frac > 0.003):
            if v and s is None: s = i
            if not v and s is not None: segs.append((s, i)); s = None
        if s is not None: segs.append((s, L))
        segs = [x for x in segs if x[1] - x[0] > L / (n * 4)]
        return segs if len(segs) == n else [(int(i * L / n), int((i + 1) * L / n)) for i in range(n)]
    xs = bands(dark.mean(axis=0), cols, W); ys = bands(dark.mean(axis=1), rows, H)
    os.makedirs(os.path.join(ROOT, g['out']), exist_ok=True)
    for i, name in enumerate(g['panels']):
        r, c = divmod(i, cols); (x0, x1), (y0, y1) = xs[c], ys[r]
        cell = im.crop((x0, y0, x1, y1)); bw = cell.point(lambda v: 0 if v < 150 else 255).convert('1')
        bb = Image.eval(bw.convert('L'), lambda v: 255 - v).getbbox()
        if bb: bw = bw.crop((max(0, bb[0] - 12), max(0, bb[1] - 12), min(bw.width, bb[2] + 12), min(bw.height, bb[3] + 12)))
        bw.save(os.path.join(ROOT, g['out'], name + '.png'), optimize=True); print('cắt', name, bw.size)

if __name__ == '__main__':
    act, ids = sys.argv[1], sys.argv[2:]
    for gid in ids: (draw if act == 've' else cut)(gid)
