"""Tranh bổ sung cho sách bài tập (09/12/2026), dựng từ tranh có sẵn, không vẽ AI:
 - one.webp … six.webp: chữ số cầu vồng cùng kiểu seven.webp / ten.webp (thẻ cũ của Little Seed dùng chung tranh bánh sinh nhật cho 1–6)
 - two_dogs.webp: ghép 2 tranh cún có sẵn (pets_cun_dung_a, pets_cun_ngoi_a) – thẻ "dogs / two dogs" cũ là tranh đàn bò hoặc thẻ chữ.
Chạy ở gốc repo: python3 chuong-trinh/cong-cu/hoc-lieu/tao_tranh_bo_sung.py"""
from PIL import Image, ImageDraw, ImageFont
import math
T = 'seedling/tai-nguyen/'
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
STRIPES = [(244, 143, 177), (255, 204, 128), (255, 241, 118), (165, 214, 167), (129, 212, 250), (179, 157, 219)]

def so(ch, out, W=600):
    f = ImageFont.truetype(FONT, 520)
    mask = Image.new('L', (W, W), 0); d = ImageDraw.Draw(mask)
    bb = d.textbbox((0, 0), ch, font=f); x = (W - (bb[2] - bb[0])) / 2 - bb[0]; y = (W - (bb[3] - bb[1])) / 2 - bb[1]
    d.text((x, y), ch, font=f, fill=255)
    stripes = Image.new('RGB', (W * 2, W * 2)); sd = ImageDraw.Draw(stripes)
    for i in range(0, W * 2, 60): sd.rectangle([i, 0, i + 60, W * 2], fill=STRIPES[(i // 60) % len(STRIPES)])
    stripes = stripes.rotate(30).crop((W // 2, W // 2, W // 2 + W, W // 2 + W))
    outline = Image.new('L', (W, W), 0); od = ImageDraw.Draw(outline)
    od.text((x, y), ch, font=f, fill=255, stroke_width=16, stroke_fill=255)
    im = Image.new('RGBA', (W, W), (255, 255, 255, 0))
    im.paste(Image.new('RGBA', (W, W), (92, 58, 46, 255)), (0, 0), outline)
    im.paste(stripes.convert('RGBA'), (0, 0), mask)
    hl = Image.new('L', (W, W), 0); ImageDraw.Draw(hl).text((x - 10, y - 12), ch, font=f, fill=70)   # ánh sáng nhẹ
    hl = Image.composite(hl, Image.new('L', (W, W), 0), mask)
    im.paste(Image.new('RGBA', (W, W), (255, 255, 255, 255)), (0, 0), hl)
    bg = Image.new('RGBA', (W, W), (255, 255, 255, 255)); bg.alpha_composite(im)
    bg.convert('RGB').save(out, quality=90)

for ch, name in zip('123456', ['one', 'two', 'three', 'four', 'five', 'six']):
    so(ch, f'{T}tranh/{name}.webp')

a = Image.open(T + 'nhan-vat/pets_cun_dung_a.webp').convert('RGBA'); b = Image.open(T + 'nhan-vat/pets_cun_ngoi_a.webp').convert('RGBA')
h = 520
a = a.resize((int(a.width * h / a.height), h)); b = b.resize((int(b.width * h * .92 / b.height), int(h * .92)))
W = a.width + b.width + 40; im = Image.new('RGBA', (W, h + 40), (255, 255, 255, 255))
im.alpha_composite(a, (10, 30)); im.alpha_composite(b, (a.width + 30, 30 + h - b.height))
im.convert('RGB').save(T + 'tranh/two_dogs.webp', quality=90)
print('xong: one…six, two_dogs')

# Nền bìa sách bài tập (09/12): ghép sẵn trời + cảnh thành MỘT ảnh A4 (không dùng lớp CSS gradient trong suốt –
# trình xem PDF trên máy Mac vẽ lớp đó thành dải hồng). Trời lấy đúng màu hàng trên cùng của cảnh nên không có vết nối.
for src, out in (('ls_park', 'bia_wb_ls'), ('ls_school', 'bia_wb_sd')):
    sc = Image.open(T + f'trang/{src}.webp').convert('RGB')
    W, H = 1260, 1782; sc = sc.resize((W, W))
    top = sc.crop((0, 0, W, 6)).resize((1, 1)).getpixel((0, 0))
    im = Image.new('RGB', (W, H), top); im.paste(sc, (0, H - W))
    im.save(T + f'trang/{out}.webp', quality=88)
print('xong: nền bìa workbook')
