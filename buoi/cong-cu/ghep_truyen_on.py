"""Ghép trang đông người của truyện ôn từ lớp nhân vật có sẵn (không gọi AI): đúng người, đúng số lượng.
Nền là ô nền đã vẽ trong lưới (buoi/tranh-on/nen-*/p0.webp) hoặc một trang đã có.
  python3 buoi/cong-cu/ghep_truyen_on.py
"""
import os
from PIL import Image, ImageDraw, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
NV = os.path.join(ROOT, 'seedling', 'tai-nguyen', 'nhan-vat'); TO = os.path.join(ROOT, 'buoi', 'tranh-on')
W, H = 1200, 900

def layer(name, h):
    im = Image.open(os.path.join(NV, name + '.webp')).convert('RGBA')
    im = im.crop(im.getbbox()); r = h / im.height
    return im.resize((max(1, int(im.width * r)), int(h)), Image.LANCZOS)

def place(bg, items):
    """items: (tên lớp, tâm x 0–1, đáy y 0–1, cao 0–1); vẽ từ sau ra trước theo đáy y."""
    bg = bg.convert('RGBA')
    for name, cx, by, hh in sorted(items, key=lambda t: t[2]):
        im = layer(name, hh * H); x = int(cx * W - im.width / 2); y = int(by * H - im.height)
        sh = Image.new('RGBA', bg.size, (0, 0, 0, 0)); d = ImageDraw.Draw(sh)
        d.ellipse((x + im.width * .12, by * H - 14, x + im.width * .88, by * H + 10), fill=(60, 40, 20, 70))
        bg = Image.alpha_composite(bg, sh.filter(ImageFilter.GaussianBlur(6)))
        bg.alpha_composite(im, (x, y))
    return bg.convert('RGB')

def bgimg(path):
    return Image.open(os.path.join(TO, path)).convert('RGB').resize((W, H), Image.LANCZOS)

def save(im, truyen, trang):
    d = os.path.join(TO, truyen); os.makedirs(d, exist_ok=True)
    im.save(os.path.join(d, f'p{trang}.webp'), quality=86)

KIDS = 0.44
# Seedling buổi 47 · trang 10–12: sáu người chen dưới chiếc ô to (Lan老师, Bông, Leo, Anna, Xiaomei, Vũ)
o = place(bgimg('nen-mua/p0.webp'), [('nv_lan_a', .34, .97, .54), ('kids_bong_a', .46, .99, KIDS), ('kids_leo_a', .57, .99, KIDS),
                                      ('kids_anna_a', .68, .99, KIDS), ('kids_xiaomei_a', .79, .99, KIDS), ('nv_vu_a', .90, .99, KIDS)])
save(o, 'sd47', 10); save(o, 'sd47', 11)
save(o.crop((150, 110, 1200, 898)).resize((W, H), Image.LANCZOS), 'sd47', 12)
# Seedling buổi 48 · trang 3: năm người (Lan老师 ở tranh nền + Bông, Anna, Xiaomei, Vũ), chưa có Leo
# nền: trang 2 (Bông, Anna, Xiaomei, Vũ reo hò, đã vẽ) + Lan老师 ghép bên trái
save(place(bgimg('sd48/p2.webp'), [('nv_lan_a', .08, .995, .80)]), 'sd48', 3)
# Seedling buổi 48 · trang 12: sáu người và Puppy bên bánh bị đổ
save(place(bgimg('nen-tiec/p0.webp'), [('nv_lan_a', .09, .99, .52), ('kids_bong_a', .21, .99, KIDS), ('kids_anna_a', .32, .99, KIDS),
                                       ('pets_cun_ngoi_a', .50, .78, .20), ('kids_xiaomei_a', .68, .99, KIDS),
                                       ('nv_vu_a', .80, .99, KIDS), ('kids_leo_a', .91, .99, KIDS)]), 'sd48', 12)
print('ghép xong: sd47 p10–12, sd48 p3, p12')
