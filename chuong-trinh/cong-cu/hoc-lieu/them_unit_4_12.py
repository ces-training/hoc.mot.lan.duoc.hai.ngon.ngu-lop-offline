"""Học liệu in Unit 4–12 + big book in 6 truyện ôn cho lớp offline 48 buổi (Little Seed, Seedling) – chị Duyên chốt 14/12/2026.
Cùng khuôn U1–3 (build_hoc_lieu.py) nhưng KHÔNG dựng lại U1–3: dữ liệu U1–3 đang chạy đã được vá sau build (chữ Trung, pinyin),
nên công cụ này đọc hoc-lieu-data.js hiện có, thêm/thay đúng các unit và buổi được cấu hình bên dưới, giữ nguyên phần còn lại.
  - Big book U4–12: lời đã duyệt (buoi/cong-cu/kich-ban/bigbook.json, có pinyin) + tranh, bìa khung ở tai-nguyen*/bigbook/uN/.
  - Vè: lấy từ bước vè của web (giữ chữ hoa phách mạnh).
  - Câu in trên thủ công, trang dán ảnh: chỉ câu đã duyệt (kịch bản 48 buổi, truyện, big book) – không thêm câu tiếng Trung mới.
  - Seedling U1: big book thân thể đổi sang "Touch Your…" đã duyệt (bigbook.json sd/4), thay "This Is My Body" cũ (chị chọn 14/12).
  - Truyện ôn (buoi/cong-cu/kich-ban/truyen-on-py.json, tranh buoi/tranh-on/<lớp><buổi>/): unit đặc biệt key "on", chỉ có big book in;
    bìa là khung dán ảnh làm bằng trang in (tên truyện + ô ảnh + tranh bìa thu nhỏ), không vẽ thêm (chị chọn 14/12).
Chạy ở gốc repo: python3 -I chuong-trinh/cong-cu/hoc-lieu/them_unit_4_12.py [thư mục hanzi-writer-data]
"""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
# dùng lại các hàm của build_hoc_lieu.py (load_js, PY, lineart, the_chu, qr_svg, hz_data…) mà không chạy phần dựng U1–3
_src = open(os.path.join(HERE, 'build_hoc_lieu.py'), encoding='utf-8').read()
exec(compile(_src[:_src.index('\nfor L, C in LEVELS.items():')], os.path.join(HERE, 'build_hoc_lieu.py'), 'exec'))

BB = json.load(open('buoi/cong-cu/kich-ban/bigbook.json', encoding='utf-8'))
TON = json.load(open('buoi/cong-cu/kich-ban/truyen-on-py.json', encoding='utf-8'))
# câu đã soi bằng mắt thấy không hợp làm câu ✗ (tranh có 2 bong bóng, đổi xong vẫn có thể đúng) – thêm khi chị/em phát hiện
KHONG_THAY = re.compile(r"\b(favourite|thank|thanks|please|name|years? old|chinese|vietnamese|english|want|like|love|know|think|learn|sorry|meet|tomorrow|today|number|tell)\b", re.I)
KL_PATH = 'chuong-trinh/cong-cu/hoc-lieu/kiem-look-read.json'
KL = json.load(open(KL_PATH, encoding='utf-8')) if os.path.exists(KL_PATH) else {}
CHO = []
KHONG_X = {"Thank you! Oh, I'm hungry, Mummy."}
STOP = {'touch', 'have', 'i', 'ha ha', 'feel', 'a pair', 'right', 'want', 'can', "can't", 'not', 'these', 'those', 'that', 'this', 'look',
        'where', 'how many', 'how do you feel?', 'thank you', 'here it is!', 'it looks nice', 'nice', 'really', 'or', 'they', 'use', 'now', 'word', 'a lot', 'out',
        'today', 'make', 'colour', 'weather', 'animal', 'game', 'new', 'in', 'on', 'under', 'come', 'go away', 'go out', 'close', 'open', 'read', 'write'}
BBDIR = {'LS': 'little-seed/tai-nguyen-ls/bigbook', 'SD': 'seedling/tai-nguyen/bigbook'}

# ---------- cấu hình theo unit (khoá = số unit trên web; Seedling U4 đã gộp vào U1 in) ----------
CFG = {
    'LS': {
        '4': dict(photo=('This is me!', '这是我！'),
                  craft=dict(kind='robot', name='Robo giấy · I Have a Big Head!', mat='giấy bìa A4 (mẫu in trang sau), bút sáp, kéo đầu tròn, keo khô',
                             steps=['Trước buổi: cô in trang Robo và trang chi tiết, cắt sẵn (hoặc bế sẵn) theo sĩ số; mỗi rổ nhóm một bộ.',
                                    'Con tô màu thân Robo và các chi tiết: đầu, mắt, mũi, miệng, tai, tay, chân.',
                                    'Con dán từng chi tiết lên thân Robo, vừa dán vừa nói: "I have two eyes! 我有两只眼睛！"',
                                    'Bạn lớn chỉ cách một lần, không làm hộ. Phần trang trí thêm làm ở nhà.',
                                    'Dùng Robo: đôi bạn chỉ từng bộ phận và nói câu; nhóm cầm Robo, mỗi bạn nói một câu cho một bộ phận.'],
                             en='I have two eyes!', zh='我有两只眼睛！',
                             parts=['head', 'eye', 'nose', 'mouth', 'ear', 'hand', 'foot'])),
    },
    'SD': {
        '5': dict(photo=('Happy birthday, Leo!', 'Leo，生日快乐！'),
                  craft=dict(kind='card', name='Thiệp sinh nhật cho Leo · Happy Birthday, Leo!', mat='giấy A4 (in 2 mặt, lật cạnh ngắn; hoặc in 2 tờ dán lưng vào nhau), bút sáp, bút chì',
                             steps=['Trước buổi: cô in thiệp, gấp đôi theo nét đứt (bế sẵn theo sĩ số).',
                                    'Con tô màu Leo ở mặt trước thiệp.',
                                    'Mở thiệp: con vẽ món quà tặng Leo vào hộp quà.',
                                    'Bạn lớn tô rồi tự viết "Happy birthday!" trên dòng kẻ; bạn nhỏ tô chữ mẫu. Viết tên mình ở dòng From.',
                                    'Dùng thiệp: tặng Leo (rối tay), nói "Happy birthday, Leo! Leo，生日快乐！". Bạn lớn chỉ cách 1 lần, bạn nhỏ tự làm.'],
                             en='Happy birthday, Leo!', zh='Leo，生日快乐！', who='leo')),
    },
}
# Thủ công U5–12 (15/12): đúng hoạt động "Làm tay / Thủ công" đã có trên web dạy (buoi/data-uN.js), câu đã duyệt của web dạy.
# Mẫu in dựng bằng khuôn chung mau() trong hoc-lieu.js (hình nền để tô + thẻ cắt dán lấy tranh nét của thẻ từ unit), không cần vẽ AI.
THU = {
    'LS': {'5': ('matque', 'Mặt nạ cảm xúc (que)', 'Hai mặt in sẵn vui – buồn; con tô, dán que.', 'I am happy! I am sad!', '我很开心！我很难过！', ['happy', 'sad']),
           '6': ('bag', 'Cặp sách giấy', 'Cặp bế sẵn có nếp gấp; con dán thẻ đồ dùng vào trong.', 'This is my book!', '这是我的书！', None),
           '7': ('house', 'Nhà giấy', 'Nhà bế sẵn; con dán giường, sô-pha, bàn, ghế, giấu sách giấy ở một chỗ.', 'Where is my book? On the bed!', '我的书在哪儿？在床上！', None),
           '8': ('mask', 'Mặt nạ con vật', 'Mặt nạ bế sẵn; con tô con vật mình chọn.', 'I am a rabbit. I can jump!', '我是兔子。我会跳！', None),
           '9': ('plate', 'Đĩa ăn của con', 'Đĩa giấy và thẻ món ăn in sẵn; con dán món mình thích.', 'I like bananas!', '我喜欢香蕉！', None),
           '10': ('wheel', 'Vòng thời tiết', 'Đĩa giấy in sẵn, kim đã bấm ghim; con tô và quay.', 'It is sunny today!', '今天是晴天！', None),
           '11': ('cover', 'Bìa Album nhiều màu', 'Bìa in sẵn; con tô bằng các màu đã học.', 'I like red!', '我喜欢红色！', None),
           '12': ('count', 'Album · trang cuối Tiệc của con', 'Trang in sẵn bánh và bạn; con tô, đếm và viết số.', 'How many cakes? Ten cakes!', '几个蛋糕？十个蛋糕！', None)},
    'SD': {'6': ('box', 'Hộp bút của con', 'Hộp bế sẵn; con trang trí, dán thẻ tên đồ dùng.', 'This is a pencil.', '这是铅笔。', None),
           '7': ('house', 'Ngôi nhà gấp', 'Bìa có nếp gấp sẵn 3 phòng; con dán đồ, giấu quả bóng giấy.', 'This is my bedroom.', '这是我的卧室。', None),
           '8': ('frog', 'Ếch bìa có nếp sẵn', 'Ếch bìa đã có nếp gấp; con tô, ấn cho nhảy.', 'It can jump!', '它会跳！', None),
           '9': ('plate', 'Đĩa món yêu thích', 'Đĩa giấy và thẻ món in sẵn; con dán món thích, đánh ✗ món không thích.', 'I like noodles!', '我喜欢面条！', None),
           '10': ('wheel', 'Vòng thời tiết', 'Đĩa in sẵn, kim đã bấm ghim; con tô và quay.', "It's sunny today!", '今天是晴天！', None),
           '11': ('doll', 'Búp bê giấy thay quần áo', 'Búp bê và quần áo bế sẵn; con tô và mặc cho búp bê.', "It's a brown jacket!", '这是一件棕色的夹克！', None),
           '12': ('invite', 'Thiệp mời ngày hội', 'Thiệp bế sẵn; con tô, bạn lớn viết giờ.', "The party is at eight o'clock!", '派对八点开始！', None)},
}
# thẻ cắt dán chỉ lấy từ đúng loại của thủ công (15/12: vòng thời tiết lẫn "park, play"; búp bê lẫn "cool, gold")
LOAI = {'bag': 'book pen pencil ruler rubber eraser crayon crayons glue scissors bag schoolbag notebook paper pencil case',
        'box': 'pen pencil ruler rubber eraser crayon crayons glue scissors notebook paper',
        'house': 'bed sofa table chair lamp door window ball book bedroom bathroom kitchen living room dining room toy box clock tv',
        'mask': 'rabbit cat dog duck frog bird fish monkey tiger lion elephant bear polar bear panda horse cow pig sheep chicken mouse',
        'plate': 'apple banana orange rice noodles bread cake pizza burger ice cream candy fruit egg milk juice water chicken fish soup dumplings',
        'wheel': 'sunny cloudy rainy windy snowy',
        'doll': 'dress skirt trousers shorts jeans socks sock shoes shoe jacket coat hat scarf t-shirt shirt glasses',
        'cover': 'red blue yellow green pink purple orange brown black white',
        'count': 'cake cakes', 'frog': 'frog', 'invite': 'party cake balloon'}
VAT = {'matque': 'giấy bìa A4, que kem, bút sáp, kéo đầu tròn, keo khô', 'mask': 'giấy bìa A4, dây chun hoặc dải giấy kẹp ghim, bút sáp, kéo đầu tròn',
       'wheel': 'giấy bìa A4 hoặc đĩa giấy, đinh ghim mũ (cô bấm sẵn), bút sáp, kéo đầu tròn', 'frog': 'giấy bìa A4 (cô gấp nếp sẵn), bút sáp, kéo đầu tròn, keo khô',
       'invite': 'giấy A4 (in 2 mặt, lật cạnh ngắn), bút sáp, bút chì'}
for L_, d_ in THU.items():
    for uk_, (shape, ten, con, en, zh, pieces) in d_.items():
        CFG[L_][uk_] = dict(photo=(en, zh), craft=dict(kind='mau', shape=shape, name=ten + ' · ' + en, en=en, zh=zh, pick=pieces,
            mat=VAT.get(shape, 'giấy bìa A4 (mẫu in các trang sau), bút sáp, kéo đầu tròn, keo khô'),
            steps=['Trước buổi: cô in các trang mẫu, cắt sẵn (hoặc bế sẵn) theo sĩ số; mỗi rổ nhóm một bộ.', con,
                   f'Vừa làm vừa nói câu: "{en} {zh}"', 'Bạn lớn chỉ cách một lần, không làm hộ. Phần trang trí thêm làm ở nhà.',
                   'Dùng sản phẩm: đôi bạn hỏi – đáp bằng câu của unit; 1′ cuối đứng cất đồ vào rổ.']))
# Truyện ôn có big book in: buổi của từng lớp (truyen-on-py.json)
ON = {'LS': ['48'], 'SD': ['12', '29', '30', '47', '48']}

# ---------- phiếu tô tương tác (chị chốt 15/12): tranh AI vẽ mới nhiều phong cách (ve_to_mau.py), khuôn trang ở hoc-lieu.js/toMau ----------
# Thay mục Colour của phiếu LS; thêm 1 trang tô mỗi buổi SD. Câu lệnh chỉ tiếng Anh, chỉ dùng từ của unit + từ chỉ màu.
TM = {'LS': 'little-seed/day/to-moi', 'SD': 'seedling/day/hoc-lieu/to-moi'}
TO = {
    'LS': {
        12: dict(kind='doc-to', img='ls-u4/robot', lines=[dict(en='head', col='yellow'), dict(en='eyes', col='blue'), dict(en='mouth', col='red'), dict(en='hands', col='green'), dict(en='feet', col='orange')]),
        13: dict(kind='ma', img='ls-u4/ban-nho', lines=[dict(en='head', col='yellow'), dict(en='ears', col='pink'), dict(en='hands', col='green'), dict(en='feet', col='red')]),
        14: dict(kind='vehinh', steps='face'),
        15: dict(kind='xucxac', items=[dict(en=w, img='ls-u4/' + w) for w in ('head', 'eyes', 'nose', 'mouth', 'ears', 'hand')]),
        # U8 The Animal Games (lưới ls-u8, vẽ 15/12)
        28: dict(kind='doc-to', img='ls-u8/cong-vien', lines=[dict(en='the duck', col='yellow'), dict(en='the frog', col='green'), dict(en='the bird', col='blue'), dict(en='the fish', col='orange'), dict(en='the horse', col='brown')]),
        29: dict(kind='ma', img='ls-u8/ao-ho', lines=[dict(en='duck', col='yellow'), dict(en='frog', col='green'), dict(en='fish', col='orange'), dict(en='rabbit', col='pink')]),
        30: dict(kind='xucxac', items=[dict(en=w, img='ls-u8/' + w) for w in ('duck', 'frog', 'bird', 'fish', 'rabbit', 'horse')]),
        31: dict(kind='ispy', seed=31, key=[dict(img='ls-u8/duck', en='duck', col='yellow', n=3), dict(img='ls-u8/frog', en='frog', col='green', n=4), dict(img='ls-u8/fish', en='fish', col='orange', n=2), dict(img='ls-u8/rabbit', en='rabbit', col='pink', n=5)], nhieu=4),
    },
    'SD': {
        13: dict(kind='banhxe', say='I feel excited!', items=[dict(en=w, img='sd-u5/' + w) for w in ('happy', 'sad', 'excited', 'sleepy', 'hungry', 'thirsty')]),
        14: dict(kind='ispy', seed=14, key=[dict(img='sd-u5/xe', en='toy car', col='red', n=5), dict(img='sd-u5/gau', en='teddy', col='brown', n=4), dict(img='sd-u5/qua', en='gift', col='blue', n=3), dict(img='sd-u5/cup', en='water', col='green', n=6)], nhieu=6),
        15: dict(kind='vemat', items=[dict(en="I'm hungry."), dict(en="I'm thirsty."), dict(en="I'm sleepy."), dict(en="I'm excited.")]),
        16: dict(kind='doc-to', img='sd-u5/ban-tiec', lines=[dict(en='the cake', col='pink'), dict(en='the toy car', col='red'), dict(en='the teddy', col='brown'), dict(en='the gift', col='purple'), dict(en='the water', col='blue')]),
    },
}
sys.path.insert(0, HERE); import lo_to_mau as LO_TO   # lô tranh tô các unit còn lại (chị duyệt 15/12)
def to_cua(L, k):
    t = TO[L].get(k); tu_lo = False
    if not t: t = LO_TO.to_cua_lo(L, k); tu_lo = True
    if not t: return None
    t = json.loads(json.dumps(t))
    def f(rel):   # ảnh đã cắt từ lưới; chưa vẽ thì để trống (trang in hiện khung "chờ vẽ")
        p = f'{TM[L]}/{rel}.png'
        return p if os.path.exists(p) else None
    if 'img' in t: t['img'] = f(t['img'])
    for x in t.get('items', []) + t.get('key', []):
        if 'img' in x: x['img'] = f(x['img']); x['line'] = x['img']
    if tu_lo and (('img' in t and not t['img']) or any(not x.get('img') for x in t.get('items', []) + t.get('key', []))): return None   # chưa vẽ: dùng phiếu tô thẻ từ
    return t
LV = {'LS': ('ls', LEVELS['LS']), 'SD': ('sd', LEVELS['SD'])}

def read_hl(p):
    s = open(p, encoding='utf-8').read()
    return json.loads(s[s.index('=') + 1:s.rindex(';')])

def bb_unit(L, k):   # big book đã duyệt của unit k (bìa khung + trang pN)
    base = f'{BBDIR[L]}/u{k}/'
    P = BB[LV[L][0]][str(k)]
    pages = [{'en': p['en'], 'zh': p['zh'], 'py': p.get('py') or PY(p['zh']), 'img': base + f'p{i}.webp', 'line': ''} for i, p in enumerate(P) if i]
    miss = [p['img'] for p in pages if not os.path.exists(p['img'])]
    if miss: raise SystemExit(f'{L} U{k}: thiếu tranh big book {miss}')
    for i, p in enumerate(pages, 1):   # giọng từng trang (web dạy dùng; trang in bỏ qua)
        for l in ('en', 'zh'):
            if os.path.exists(base + f'am/{l}_p{i}.mp3'): p['a_' + l] = base + f'am/{l}_p{i}.mp3'
    b = {'title': P[0]['en'], 'title_zh': P[0]['zh'], 'pages': pages}
    if os.path.exists(base + 'bia_khung.webp'): b['cover'] = base + 'bia_khung.webp'
    return b

def bb_on(L, b):    # big book truyện ôn (bìa = khung dán ảnh làm bằng trang in)
    S = TON[LV[L][0]][b]; d = f'buoi/tranh-on/{LV[L][0]}{b}/'
    pages = [{'en': p['en'], 'zh': p['zh'], 'py': p.get('py') or PY(p['zh']), 'img': d + f'p{i}.webp', 'line': ''} for i, p in enumerate(S['pages']) if i]
    miss = [p['img'] for p in pages if not os.path.exists(p['img'])]
    if miss: raise SystemExit(f'{L} truyện ôn buổi {b}: thiếu tranh {miss}')
    return {'title': S['pages'][0]['en'], 'title_zh': S['pages'][0]['zh'], 'pages': pages, 'frame': d + 'bia.webp', 'buoi': int(b)}

for L, (lv, C) in LV.items():
    SD = load_js(C['data']); D = SD['days']; out = C['out']; web = C['web']
    hl_path = f'{out}/hoc-lieu-data.js'; HLD = read_hl(hl_path)
    def R(img):
        if not img: return ''
        return os.path.normpath(os.path.join(web, img)).replace('\\', '/')
    def has_pic(p): return p and '/the/' not in p and os.path.exists(p)
    def LA(p): return lineart(p, out, '') if has_pic(p) else ''
    # (15/12) thẻ trên web đang dùng tranh SAI nghĩa: LS U8 "mouse 老鼠" (con chuột) đang là tranh chuột máy tính; "dog", "cat" dùng chung tranh
    # cả đàn con vật. Chưa vẽ lại thì in thẻ chữ (không đưa tranh sai vào thẻ, mê cung, thủ công).
    TRANH_SAI = {'LS': set(), 'SD': set()}   # (15/12 chiều) đã vẽ lại mouse (con chuột), dog, cat – web dùng tranh mới
    def card(c):
        img = R(c.get('img', ''))
        if c['en'].lower() in TRANH_SAI[L] and re.search(r'/(mouse|animal)\.webp$', img): img = ''
        moi = 'buoi/tranh-on/the/' + re.sub(r'\s+', '-', c['en'].lower().strip()) + '/p1.webp'   # thẻ đã vẽ tranh cho web dạy (thay thẻ chữ)
        if (not img or not os.path.exists(img)) and os.path.exists(moi): img = moi
        if not img or not os.path.exists(img):
            slug = re.sub(r'[^a-z0-9]+', '_', c['en'].lower()).strip('_')[:30]
            img = f"{web}/{'tai-nguyen-ls' if L == 'LS' else 'tai-nguyen'}/the/{slug}.webp"
            if not os.path.exists(img): the_chu(c['en'], c.get('zh', ''), img)
        return {'en': c['en'], 'zh': c.get('zh', ''), 'py': c.get('py') or PY(c.get('zh', '')), 'img': img, 'line': LA(img)}
    def uniq(ws):
        seen_i, o = set(), []
        for w in ws:
            if w['img'] in seen_i: continue
            seen_i.add(w['img']); o.append(w)
        return o
    UNITS = {u['key']: u for u in HLD['units']}
    for uk, cf in CFG[L].items():
        days = sorted(int(k) for k, d in D.items() if str(d.get('unit')) == uk)
        words, seen = [], set()
        for n in days:
            for s in D[str(n)]['steps']:
                if s['type'] == 'the':
                    for c in s['cards']:
                        if c.get('on') or c['en'] in seen: continue
                        seen.add(c['en']); words.append(card(c))
        parts = []
        for n in days:
            if D[str(n)].get('kind') not in ('Phần', 'phan'): continue
            tr = next((s for s in D[str(n)]['steps'] if s['type'] == 'truyen' and not s.get('lab')), None)
            if not tr: continue
            sc = tr.get('scenes') or tr.get('scenes_en')
            parts.append({'day': n, 'title': tr.get('title', ''), 'scenes': [{'who': x['who'], 'img': R(x['img']), 'en': x['en'], 'zh': x.get('zh', ''), 'py': x.get('py') or PY(x.get('zh', ''))} for x in sc]})
        # vè của unit trên web (bỏ vè chào đầu buổi)
        ves, vseen = [], set()
        for n in days:
            for s in D[str(n)]['steps']:
                if s['type'] == 've' and not re.search(r'chào', s.get('title', ''), re.I):
                    key = tuple(x['en'] for x in s['lines'])
                    if key in vseen: continue
                    vseen.add(key); ves.append({'lines': [{'en': x.get('raw') or x['en'], 'zh': x['zh'], 'py': x.get('py') or PY(x['zh']), 'van': ''} for x in s['lines']]})
        bbs = [bb_unit(L, uk)]
        who = []
        for p in parts:
            for x in p['scenes']:
                if x['who'] not in who and x['who'] in SD['who'] and x['who'] != 'narr': who.append(x['who'])
        chars = [{'key': k, 'name': SD['who'][k][0], 'img': R(SD['who'][k][1]), 'line': LA(R(SD['who'][k][1]))} for k in who if os.path.exists(R(SD['who'][k][1]))]
        strips, st_seen = [], set()
        for p in parts:
            for x in p['scenes']:
                e = x['en'].strip()
                if x['who'] == 'narr' or '___' in e or len(e.split()) < (2 if L == 'LS' else 3) or e in st_seen: continue
                st_seen.add(e); strips.append({'en': e, 'zh': x['zh'], 'py': x['py']})
        pics = uniq([w for w in words if has_pic(w['img'])])
        check = []
        for i, w in enumerate(pics[:6]):
            others = [x for x in pics if x is not w]
            o = [others[(i * 3 + 1) % len(others)], others[(i * 3 + 2) % len(others)]] if len(others) >= 2 else others
            opts = [w] + [x for x in o if x is not w][:2]
            r = i % 3; opts = opts[r:] + opts[:r]
            check.append({'say': w['en'] if i < 3 else w['zh'], 'l': 'en' if i < 3 else 'zh', 'opts': [x['img'] for x in opts], 'ans': opts.index(w)})
        readers = []
        rd = SD['reader'].get(uk)
        if rd:
            url = PAGES + web + f'/#/reader/{uk}/1'
            readers.append({'u': int(uk), 't': rd['t'], 'zh': rd['zh'], 'url': url, 'qr': qr_svg(url),
                            'pages': [{'img': R(x['img']), 'en': x['en'], 'zh': x.get('zh', ''), 'py': x.get('py') or PY(x.get('zh', '')), 'part': x.get('part')} for x in rd['pages']]})
        cr = dict(cf['craft'])
        if cr['kind'] == 'robot':   # chi tiết Robo: nhãn lấy đúng thẻ từ của unit
            W = {w['en']: w for w in words}
            cr['parts'] = [{'en': k, 'zh': W[k]['zh'], 'py': W[k]['py']} for k in cr['parts']]
        if cr['kind'] == 'card': cr['line'] = LA(R(SD['who'][cr['who']][1]))
        if cr['kind'] == 'mau':   # thẻ cắt dán: tranh nét của thẻ từ unit (tranh nền trắng), không trùng tranh
            ws = [w for w in uniq(words) if has_pic(w['img']) and w['line'] and w['en'].lower() not in STOP]
            if cr.get('pick'): ws = [w for k_ in cr['pick'] for w in ws if w['en'].lower() == k_][:len(cr['pick'])] or ws
            elif cr['shape'] in LOAI:
                lo = LOAI[cr['shape']]; ws = [w for w in ws if any(re.search(r'\b' + re.escape(x) + r'\b', lo) for x in [w['en'].lower()])] or ws[:0]
                giau = {'house': ('book' if L == 'LS' else 'ball')}.get(cr['shape'])   # đồ để giấu theo câu của thủ công
                if giau and giau not in {w['en'].lower() for w in ws}:
                    for n_ in sorted(D, key=int):
                        c_ = next((c_ for s_ in D[n_]['steps'] if s_['type'] in ('the', 'nen') for c_ in (s_.get('cards') or []) if c_['en'].lower() == giau), None)
                        if c_:
                            w_ = card(c_)
                            if has_pic(w_['img']) and w_['line']: ws.append(w_); break
                if len(ws) < 4 and cr['shape'] in ('wheel', 'doll', 'plate', 'house', 'mask', 'box', 'bag', 'cover'):   # unit ít thẻ đúng loại: lấy thẻ đã học ở cả khoá (kể cả thẻ ôn)
                    co = {w['en'].lower() for w in ws}
                    for n_ in sorted(D, key=int):
                        for s_ in D[n_]['steps']:
                            for c_ in (s_.get('cards') or []) if s_['type'] in ('the', 'nen') else []:
                                e_ = c_['en'].lower()
                                if e_ in co or not re.search(r'\b' + re.escape(e_) + r'\b', lo) or len(ws) >= 6: continue
                                w_ = card(c_)
                                if has_pic(w_['img']) and w_['line']: ws.append(w_); co.add(e_)
            cr['pieces'] = [{'en': w['en'], 'zh': w['zh'], 'py': w['py'], 'line': w['line'], 'img': w['img']} for w in ws][:12]
            kid = next((c for c in chars if c['key'] in ('anna', 'bong', 'xiaomei', 'leo')), chars[0] if chars else None)
            cr['kid'] = kid['line'] if kid else ''
        tr0 = next(s for n in days for s in D[str(n)]['steps'] if s['type'] == 'truyen')
        t_en, t_zh = tr0['title'].split(' · ')[0], (tr0.get('title_zh') or '').split(' · ')[0].strip()
        UNITS[uk] = {'key': uk, 'name': f'Unit {uk} · {t_en}', 'name_zh': t_zh, 'days': days, 'words': words, 'pics': [w['img'] for w in uniq(words)],
                     'chars': chars, 'bb': bbs, 've': ves, 'parts': parts, 'strips': strips[:12], 'check': check, 'readers': readers, 'craft': cr, 'photo': list(cf['photo'])}
    # Seedling U1: big book thân thể "Touch Your…" đã duyệt thay "This Is My Body" cũ
    if L == 'SD' and '1' in UNITS:
        u1 = UNITS['1']; t4 = bb_unit('SD', 4)
        u1['bb'] = [b for b in u1['bb'] if b['title'] not in ('This Is My Body', t4['title'])] + [t4]
    # truyện ôn: một mục riêng, chỉ có big book in
    UNITS['on'] = {'key': 'on', 'name': 'Review Stories', 'name_zh': '', 'only': ['bigbook'], 'days': [], 'words': [], 'pics': [], 'chars': [],
                   'bb': [bb_on(L, b) for b in ON[L]], 've': [], 'parts': [], 'strips': [], 'check': [], 'readers': [], 'craft': None, 'photo': None}
    order = lambda k: (k == 'on', int(k) if k.isdigit() else 99)
    HLD['units'] = [UNITS[k] for k in sorted(UNITS, key=order)]
    # sách bài tập / phiếu tô – dán theo buổi của các unit vừa thêm
    UK = HLD['units']; sess = {s['n']: s for s in HLD['sessions']}; HZD = HLD.setdefault('hz', {})
    # (15/12) tranh nét LUÔN tách từ đúng tranh màu của thẻ: bản U1–3 cũ có 6 từ one→six dùng chung tranh nét Xiaomei, young/little sister lệch
    for U in HLD['units']:
        for w in U['words'] + (U.get('chars') or []): w['line'] = LA(w['img'])
    for x in sess.values():
        for w in x.get('words') or []: w['line'] = LA(w['img'])
    _thu = {}
    CUNG_Y = [r'cake|birthday|v2_n1[01]_tu_']   # nhóm tranh cùng một hình chính (đều là bánh kem: cake, birthday, one→six)
    def giong(a, b):   # hai tranh nhìn gần như nhau khi in nhỏ (vd. bánh 1 nến / 2 nến, các cảnh cả lớp)
        if any(re.search(g, a) and re.search(g, b) for g in CUNG_Y): return True
        def t(p):
            if p not in _thu:
                im = Image.open(p).convert('RGBA'); bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im)
                _thu[p] = np.asarray(bg.convert('L').resize((24, 24), Image.LANCZOS)).astype(float)
            return _thu[p]
        return abs(t(a) - t(b)).mean() < 14
    _canh = {}
    def la_canh(p):   # tranh cảnh có nền (phòng, phố) – khác thẻ đồ vật nền trắng; tách nét ra rất rối
        if p not in _canh:
            a = np.asarray(Image.open(p).convert('RGB').resize((48, 48)))
            vien = np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]])
            _canh[p] = (vien.min(axis=1) > 235).mean() < 0.6
        return _canh[p]
    def khac_nhau(ws, n=3, da_dung=()):   # chọn n tranh không giống nhau, tối đa 1 tranh cảnh, không lặp tranh buổi trước; thiếu thì nới dần
        o = []
        for w in ws:
            if len(o) == n: break
            if w['img'] in da_dung: continue
            if not any(giong(w['img'], x['img']) for x in o) and not (la_canh(w['img']) and any(la_canh(x['img']) for x in o)): o.append(w)
        for w in ws:
            if len(o) == n: break
            if w not in o and not any(giong(w['img'], x['img']) for x in o): o.append(w)
        return o + [w for w in ws if w not in o][:n - len(o)]
    def chon(S, U, k, uk, sw, lines, Lp):
        # (15/12, chị góp ý phiếu buổi 13 "quanh quẩn mỗi hình touch your nose") tranh nối: 3 TỪ KHÁC NGHĨA, tranh khác nhau;
        # bỏ từ chức năng / động từ có tranh trùng ý (touch = tranh chạm mũi); buổi ôn không lặp từ của các buổi trước trong unit.
        used = [w['en'] for x in sess.values() if x['unit'] == uk and x['n'] < k for w in (x['wb'].get('match') or x['wb'].get('zh', {}).get('match') or []) if 'en' in w]
        used_img = {w['img'] for x in sess.values() if x['unit'] == uk and x['n'] < k for w in (x['wb'].get('match') or x['wb'].get('zh', {}).get('match') or [])}
        ok = lambda w: has_pic(w['img']) and w['en'].lower() not in STOP
        own = [w for w in sw if ok(w)]
        rest = [w for w in U['words'] if ok(w) and w['img'] not in used_img and w['en'] not in used]
        pics = uniq(own + rest)
        if True:   # thêm từ của unit làm dự phòng (từ ít dùng trước) để còn chọn được tranh không giống nhau
            from collections import Counter
            cnt = Counter(w['img'] for x in sess.values() if x['unit'] == uk and x['n'] < k for w in (x['wb'].get('match') or x['wb'].get('zh', {}).get('match') or []))
            pics = uniq(pics + sorted([w for w in U['words'] if ok(w)], key=lambda w: (cnt[w['img']], -U['words'].index(w))))   # cùng số lần: từ học sau trước (buổi ôn trộn từ cả unit)
        if L == 'LS':
            m3 = khac_nhau(pics, da_dung=used_img)
            # tranh tô: câu có nhân vật nói, KHÔNG nhắc lại từ của phần nối; buổi ôn lấy cảnh của phần khác
            pool = lines or [x for p in U['parts'][::-1] for x in p['scenes']]
            used_sc = {x['wb']['scene']['en'] for x in sess.values() if x['unit'] == uk and x['n'] < k}
            hit = lambda x: any(re.search(r'\b' + re.escape(w['en'].lower().rstrip('s')), x['en'].lower()) for w in m3)
            good = lambda x: x['who'] != 'narr' and len(re.findall(r"[A-Za-z']+", x['en'])) >= 3 and '___' not in x['en']
            sc = (next((x for x in pool if good(x) and x['en'] not in used_sc and not hit(x)), None)
                  or next((x for x in pool if good(x) and x['en'] not in used_sc), None)
                  or next((x for x in pool if x['who'] != 'narr' and x['en'] not in used_sc), None) or (pool[0] if pool else None))
            S['wb'] = {'scene': {'line': LA(sc['img']), 'en': sc['en'], 'zh': sc['zh']}, 'match': [{'img': w['img'], 'line': w['line'], 'en': w['en'], 'zh': w['zh']} for w in m3],
                       'order': [(i + 2) % len(m3) for i in range(len(m3))] if len(m3) > 1 else [0], 'photo': S.get('wb', {}).get('photo') or U['photo']}
            # mê cung (15/12): 2 tranh nhiễu ở ngõ cụt = từ khác của unit, không giống tranh trên đường đúng
            nhieu = [w for w in U['words'] if ok(w) and w['img'] not in [x['img'] for x in m3] and not any(giong(w['img'], x['img']) for x in m3)]
            S['wb']['decoy'] = [{'img': w['img'], 'en': w['en']} for w in khac_nhau(nhieu, 2)][:2]
        else:
            if S.get('wb', {}).get('en'):   # buổi U1–3 đã có: giữ từ tô, chữ Hán đã duyệt
                ew = [w['w'] for w in S['wb']['en']['words']]; zc = S['wb']['zh']['chars']
            else:
                wb = Lp.get('wb', ['', ''])
                ew = [x.split('=')[0].strip() for x in re.split(r'[,;]', re.sub(r'\([^)]*\)', '', wb[0])) if x.split('=')[0].strip()]   # "candy = sweets" → candy
                zc = HAN.findall(wb[1] if len(wb) > 1 and not wb[1].startswith('(') else '')
            if not ew or not zc:   # buổi ôn trong unit: lấy lại từ, chữ của các buổi trước
                prev = [x for x in sorted(sess.values(), key=lambda s: s['n']) if x['unit'] == uk and x['n'] < k]
                ew = ew or [w['w'] for x in prev for w in x['wb']['en']['words']][-3:]
                zc = zc or [c for x in prev for c in x['wb']['zh']['chars']][-2:]
            def pic_of(w):
                for c in sw + U['words']:
                    if re.search(r'\b' + re.escape(w.lower()), c['en'].lower()) and has_pic(c['img']): return c['img']
                return ''
            ewords = S['wb']['en']['words'] if S.get('wb', {}).get('en') else [{'w': w, 'img': pic_of(w)} for w in ew[:3]]
            if '(ôn' in (Lp.get('wb') or [''])[0]:   # buổi ôn (15/12): lấy từ, chữ của các buổi TRƯỚC NỮA trong unit, không chép y buổi liền trước
                prev = sorted([x for x in sess.values() if x['unit'] == uk and x['n'] < k], key=lambda x: x['n'])
                if prev:
                    gan = prev[-1]['wb']; xa = prev[:-1]
                    def tron(ds, key):   # lấy xen kẽ từ các buổi, bỏ mục trùng
                        o, i = [], 0
                        while any(i < len(d) for d in ds):
                            for d in ds:
                                if i < len(d) and key(d[i]) not in [key(x) for x in o]: o.append(d[i])
                            i += 1
                        return o
                    ew_ = tron([x['wb']['en']['words'] for x in xa], lambda w: w['w'])
                    ew_ = [w for w in ew_ if w['w'] not in [v['w'] for v in gan['en']['words']]] + [w for w in gan['en']['words']]
                    ewords = ew_[:3]
                    zc_ = tron([x['wb']['zh']['chars'] for x in xa], lambda c: c)
                    zc = ([c for c in zc_ if c not in gan['zh']['chars']] + gan['zh']['chars'])[:2]
            cand, _seen = [], set()
            for x in (lines or [s for p in U['parts'] for s in p['scenes']]):
                if x['who'] != 'narr' and 3 <= len(x['en'].split()) <= 9 and '___' not in x['en'] and x['en'] not in _seen: _seen.add(x['en']); cand.append(x)
            # (15/12, chị góp ý "Ha ha, my cat wants water, too!" dễ hiểu lầm) câu đứng một mình phải tự đủ nghĩa: bỏ câu dựa vào câu trước
            # (too, Me too, Ha ha, also, again) và câu hỏi; ưu tiên câu có từ của unit nhìn thấy được trong tranh
            noi = [w['en'].lower() for w in U['words'] if w['en'].lower() not in STOP]
            # (15/12) câu đáp lời / câu hỏi / mở đầu bằng lời chào cũng không đứng một mình được: "Yes, it can! Look at its wings!",
            # "Are they under the clothes? No!", "Good morning, door!", "Saturday, at eight o'clock?"
            tu_du = lambda e: (not re.search(r"\b(too|also|again|ha ha|ha|me too|that's right|really)\b", e, re.I) and '?' not in e
                               and not re.match(r"\W*(yes|no|but|and|hmm+|great|oh|ok|okay|so|wow, yes|good morning|good afternoon|hello|hi|goodbye|bye)\b", e, re.I)
                               and not re.search(r"\b(it'?s|it is|they'?re|they are)( right)? (under|on|in|behind|next to)\b", e, re.I)   # "It's right under the bed!": "it" là gì phải đọc câu trước
                               and not re.search(r"\b(o'clock|monday|tuesday|wednesday|thursday|friday|saturday|sunday|hooray|a lot of|great)\b", e, re.I))
            co_tu = lambda e: any(re.search(r'\b' + re.escape(w), e.lower()) for w in noi)
            tot = [x for x in cand if tu_du(x['en']) and co_tu(x['en'])]
            vua = [x for x in cand if tu_du(x['en']) and x not in tot]
            cand = tot + vua if len(tot + vua) >= 3 else tot + vua + [x for x in cand if x not in tot and x not in vua]
            if not lines and cand:   # buổi ôn: bỏ câu đã dùng ở các buổi trước của unit (còn đủ thì thôi)
                old_t = {t['goc'] for x in sess.values() if x['unit'] == uk and x['n'] < k for t in x['wb']['en']['tick']}
                new_c = [x for x in cand if x['en'] not in old_t]; cand = new_c if len(new_c) >= 3 else new_c + [x for x in cand if x not in new_c]
            # câu ✗ (chị chốt 15/12): giữ câu đúng của tranh, đổi MỘT từ nhìn tranh là thấy sai: đồ vật (từ của unit) hoặc tên nhân vật.
            # Đổi đồ vật thì giữ số ít/số nhiều và mạo từ a/an; không đổi được thì lấy câu khác trong buổi.
            # cặp đổi nhìn tranh là thấy sai (cùng loại, cùng số, không sai ngữ pháp); tên bạn nhỏ KHÔNG đổi vì tranh hay có cả hai bạn
            P = {'Mummy': 'Daddy', 'Daddy': 'Mummy', 'mother': 'father', 'father': 'mother', 'Grandpa': 'Grandma', 'Grandma': 'Grandpa',
                 'water': 'milk', 'milk': 'water', 'juice': 'milk', 'cake': 'pizza', 'pizza': 'cake', 'apple': 'banana', 'banana': 'apple',
                 'door': 'window', 'window': 'door', 'bed': 'sofa', 'sofa': 'bed', 'table': 'chair', 'chair': 'table',
                 'dog': 'cat', 'cat': 'dog', 'duck': 'frog', 'frog': 'duck', 'fish': 'bird', 'bird': 'fish', 'ball': 'kite',
                 'book': 'pen', 'pen': 'book', 'bag': 'box', 'happy': 'sad', 'sad': 'happy', 'sleepy': 'hungry', 'hungry': 'sleepy',
                 'thirsty': 'sleepy', 'excited': 'sad', 'big': 'small', 'small': 'big', 'tall': 'small', 'hot': 'cold', 'cold': 'hot',
                 'sunny': 'rainy', 'rainy': 'sunny', 'red': 'blue', 'blue': 'red', 'yellow': 'green', 'green': 'yellow',
                 'one': 'three', 'two': 'three', 'three': 'two', 'four': 'two', 'five': 'two', 'eyes': 'ears', 'ears': 'eyes', 
                 'nose': 'mouth', 'mouth': 'nose', 'head': 'foot', 'cake.': 'pizza.', 'run': 'swim', 'swim': 'run', 'jump': 'fly', 'fly': 'jump',
                     'brother': 'sister', 'sister': 'brother', 'grandfather': 'grandmother', 'grandmother': 'grandfather', 'long': 'short', 'short': 'long',
                     'arms': 'ears', 'legs': 'ears', 'knees': 'ears', 'cake!': 'pizza!'}
            GIOI = {'Mummy', 'Daddy', 'mother', 'father', 'Grandpa', 'Grandma', 'grandfather', 'grandmother', 'brother', 'sister'}
            HE = {'He': 'She', 'She': 'He', 'he': 'she', 'she': 'he', 'his': 'her', 'her': 'his'}
            P.update({'sleepy': 'happy', 'thirsty': 'happy', 'hungry': 'happy'})   # cảm xúc đổi sang mặt khác hẳn
            for k_ in ('door', 'window', 'bed', 'sofa', 'table', 'chair', 'long', 'short', 'tall', 'arms', 'legs', 'knees', 'eyes', 'ears', 'nose', 'mouth', 'head', 'run', 'swim', 'jump', 'fly', 'bag', 'one', 'two', 'three', 'four', 'five', 'big', 'small', 'hot', 'cold'):
                P.pop(k_, None)   # (15/12) bỏ cặp khó thấy trên tranh hoặc đổi xong sai cách nói ("Go to sofa")
            def doi(e):
                # (15/12, chị góp ý "I feel sleepy, Daddy." vẫn khó hiểu) đổi ĐIỀU TRANH THỂ HIỆN trước (cảm xúc, đồ vật, số, bộ phận);
                # chỉ đổi người khi là chủ ngữ/đối tượng, KHÔNG đổi người được gọi (", Daddy." / "Hello, Grandma!")
                CAMXUC = {'happy', 'sad', 'sleepy', 'hungry', 'thirsty', 'excited'}
                if e in KHONG_X: return None   # đã soi bằng mắt: tranh có nhiều bong bóng / ý mơ hồ, không làm câu ✗
                for w, r in sorted(P.items(), key=lambda kv: (kv[0] in GIOI) * 2 + (kv[0] in CAMXUC)):   # đồ vật/con vật → cảm xúc → người
                    m = re.search(r'\b' + re.escape(w) + r'\b', e)
                    if m and w in GIOI and re.search(r'(^|[,!?.]\s*)(Hello,?\s*|Hi,?\s*|Good morning,?\s*)?$', e[:m.start()]) and re.match(r'\s*[,!?.]', e[m.end():]): continue
                    if m and w in GIOI and re.search(r',\s*$', e[:m.start()]) and re.match(r'\s*[!?.]', e[m.end():]): continue
                    if m and w in GIOI and re.search(r'\bbaby\b', e, re.I): continue   # em bé không rõ trai hay gái
                    if m and w in GIOI and not re.search(r"\b(is|are) my\b|\bthis is\b|^\W*my\b", e, re.I): continue   # đổi người chỉ trong câu giới thiệu ai là ai
                    if m and r not in e:
                        e2 = e[:m.start()] + r + e[m.end():]
                        if w in GIOI:   # đổi giới thì đổi MỌI từ chỉ giới trong câu cho khớp ("She is my mother! Hello, Mummy!" → "He is my father! Hello, Daddy!")
                            G = {**HE, **{a: P[a] for a in GIOI}}
                            e2 = re.sub(r'\b(' + '|'.join(G) + r')\b', lambda t: G[t.group(1)], e)
                        return e2, w, r
                return None
            # (15/12) CÔNG THỨC kiểm câu "Look and read" – một cặp tranh–câu chỉ được dùng khi đủ 3 điều:
            #  1. Thấy được: mọi ý trong câu vẽ ra được (loại câu có ý không vẽ được: thích nhất, cảm ơn, tên, tuổi, muốn…)
            #     + AI nhìn tranh xác nhận "trẻ 6 tuổi chỉ nhìn tranh biết câu đúng hay sai" (kiem_look_read.py, lưu kiem-look-read.json)
            #  2. Ba câu dùng ba tranh khác nhau.  3. Câu ✗ đổi đúng một điều nhìn thấy, AI xác nhận câu ✗ sai rõ so với tranh.
            def hop(img, e, ok):
                if KHONG_THAY.search(e) or not tu_du(e): return False   # điều 1: câu tự đủ nghĩa, ý vẽ ra được
                v = KL.get(img + '|' + e)
                if v is None: CHO.append({'img': img, 'en': e, 'ok': ok}); return None   # chưa kiểm: tạm dùng, báo số chưa kiểm
                return bool(v['ro']) and bool(v['dung']) == ok
            ung = []   # (thứ tự ưu tiên, mục)
            # nguồn câu: câu của buổi trước, rồi câu khác trong unit chưa dùng ở buổi trước (15/12: câu của buổi hay là lời chào, không vẽ ra)
            da_dung = {t['goc'] for x in sess.values() if x['unit'] == uk and x['n'] < k for t in x['wb']['en']['tick']}
            ca_unit = [x for p in U['parts'] for x in p['scenes'] if x['who'] != 'narr' and 3 <= len(x['en'].split()) <= 9 and '___' not in x['en']]
            cand = cand + [x for x in ca_unit if x['en'] not in [c['en'] for c in cand] and tu_du(x['en'])]   # câu đã dùng ở buổi trước xếp sau (ung.sort)
            for x in cand:
                h = hop(x['img'], x['en'], True)
                if h is not False: ung.append(('dung', x, x['en'], h))
                d = doi(x['en'])
                if d:
                    h2 = hop(x['img'], d[0], False)
                    if h2 is not False: ung.append(('sai', x, d[0], h2))
            # (15/12) truyện của unit ít câu nhìn tranh là biết đúng sai (phần lớn là lời chào, tên, cảm ơn) → thêm câu từ THẺ TỪ:
            # tranh thẻ từ nền trắng chỉ vẽ đúng một từ, ghép vào khung câu đơn giản; câu ✗ thay bằng từ cùng loại có tranh khác hẳn.
            # Cặp thẻ từ cũng qua công thức 3 điều (hop) như câu truyện.
            FEEL = {'happy': 'sad', 'sad': 'happy', 'excited': 'sleepy', 'sleepy': 'happy', 'hungry': 'thirsty', 'thirsty': 'hungry', 'angry': 'happy', 'scared': 'happy', 'tired': 'happy'}
            NGUOI = ['mother', 'father', 'uncle', 'aunt', 'grandfather', 'grandmother', 'brother', 'sister']
            NGUOI_X = {'mother': 'father', 'father': 'mother', 'uncle': 'aunt', 'aunt': 'uncle', 'grandfather': 'grandmother', 'grandmother': 'grandfather', 'brother': 'sister', 'sister': 'brother'}
            TRUU = {'meet', 'nice', 'wow', 'year', 'number', 'again', 'really', 'fun', 'love', 'learn', 'down', 'them', 'close', 'right', 'want',
                    'favourite', 'feel', 'older', 'younger', 'family', 'photo', 'body', 'town', 'long', 'short', 'tall', 'write', 'sorry', 'toy', 'hair', 'water',
                    'milk', 'juice', 'big', 'small', 'hot', 'cold', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'chinese', 'vietnamese'}
            SO = ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
            TROI = ['sunny', 'cloudy', 'rainy', 'windy', 'snowy']
            NHIEU = {'trousers', 'shorts', 'jeans', 'glasses', 'socks', 'shoes', 'scissors'}
            DONG = {'pick', 'take', 'bounce', 'go', 'open', 'clap', 'stamp', 'touch', 'tell', 'look', 'come', 'sit', 'stand', 'table', 'play', 'make', 'put'}
            KHONG_DEM = {'table tennis', 'bread', 'glue', 'food', 'fruit', 'rice', 'noodles', 'candy', 'water', 'milk', 'juice'}
            # từ không phải danh từ đếm được vẽ ra được (động từ, tính từ, thán từ, thứ, bộ phận con vật dễ lẫn với cả con) – không ghép khung "It's a …"
            TRUU |= {'count', 'drop', 'flat', 'gold', 'silver', 'hooray', 'hop', 'people', 'person', 'smile', 'wear', 'tail', 'wing', 'board', 'letter',
                     'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday', 'jump', 'run', 'swim', 'fly', 'eat', 'drink',
                     'sing', 'dance', 'draw', 'play', 'like', 'can', 'now', 'here', 'there', 'yes', 'no', 'oops', 'yay', 'red', 'blue', 'yellow', 'green',
                     'pink', 'purple', 'orange', 'brown', 'black', 'white', 'colour', 'today', 'weather', 'time', 'clock', 'o', "o'clock"}
            def khung(w):
                w = w.strip(); lw = w.lower()
                if re.fullmatch(r"[a-z]+ your [a-z]+", lw): return 'act', w[0].upper() + w[1:] + '.'
                if lw in FEEL: return 'feel', 'I feel ' + lw + '.'
                if lw in NGUOI: return 'nguoi', 'This is my ' + lw + '.'
                if lw in SO: return 'so', "It's " + lw + '.'   # thẻ số: tranh là chữ số to
                if lw in TROI: return 'troi', "It's " + lw + '.'   # thẻ thời tiết
                if lw in KHONG_DEM: return 'kd', "It's " + lw + '.'   # danh từ không đếm được: không có a/an
                if lw in NHIEU: return 'nhieu', "They're " + lw + '.'   # đồ đi theo đôi / số nhiều: "They're jeans."
                if re.fullmatch(r'[a-z]+ [a-z]+', lw) and lw.split()[0] not in DONG and not set(lw.split()) & (TRUU | STOP | {'the', 'a', 'my', 'your'}):
                    return 'vat', "It's " + ('an ' if lw[0] in 'aeiou' else 'a ') + lw + '.'   # cụm danh từ 2 chữ: polar bear, tennis racket
                if re.fullmatch(r'[a-z]+', lw) and lw not in TRUU and lw not in KHONG_DEM and lw not in TROI and lw not in STOP and not KHONG_THAY.search(lw) and not (lw.endswith('s') and not lw.endswith('ss')):
                    return 'vat', "It's " + ('an ' if lw[0] in 'aeiou' else 'a ') + lw + '.'
                return None
            the = []
            for w in list(S.get('words', [])) + list(U['words']):
                kq = khung(w['en'])
                if kq and w.get('img') and not la_canh(w['img']) and w['en'] not in [t[0]['en'] for t in the]: the.append((w, kq[0], kq[1]))
            for w, loai_, e in the:
                h = hop(w['img'], e, True)
                if h is False: continue   # tranh không rõ cho câu đúng thì câu ✗ cũng không dùng
                ung.append(('dung', {'img': w['img'], 'en': e, 'the': 1}, e, h))
                if loai_ == 'feel': e2 = 'I feel ' + FEEL[w['en'].lower()] + '.'
                elif loai_ == 'nguoi': e2 = 'This is my ' + NGUOI_X[w['en'].lower()] + '.'
                else:
                    khac = [t[2] for t in the if t[1] == loai_ and t[0]['img'] != w['img'] and not giong(t[0]['img'], w['img'])]
                    xn = [x for x in khac if KL.get(w['img'] + '|' + x, {}).get('ro')]   # câu ✗ đã kiểm rõ lên trước
                    khac = [x for x in xn + khac if KL.get(w['img'] + '|' + x, {'ro': 1})['ro']]
                    if not khac: continue
                    e2 = khac[0]
                h2 = hop(w['img'], e2, False)
                if h2 is not False: ung.append(('sai', {'img': w['img'], 'en': e, 'the': 1}, e2, h2))
            # cặp đã kiểm lên trước; câu chưa dùng ở buổi trước lên trước (thiếu mới lấy lại câu cũ của unit); câu truyện trước câu thẻ từ
            ung.sort(key=lambda t: (t[3] is None, t[1]['en'] in da_dung, 'the' in t[1]))
            tick, dung_img = [], set()
            dau = lambda e: ' '.join(re.findall(r"[a-z']+", e.lower())[:4])
            def lay(loai):
                for t in ung:
                    if t[0] == loai and t[1]['img'] not in dung_img and t[1]['en'] not in [q['goc'] for q in tick] and t[2] not in [q['en'] for q in tick] + [q['goc'] for q in tick] and (loai == 'dung' or t[1]['en'] not in [q['en'] for q in tick]) and dau(t[2]) not in [dau(q['en']) for q in tick]:   # không lặp lời câu (kể cả câu gần giống) trong một phiếu
                        dung_img.add(t[1]['img']); tick.append({'img': t[1]['img'], 'en': t[2], 'ok': loai == 'dung', 'goc': t[1]['en']}); return True
                return False
            # (15/12, chị hỏi "sao câu đầu tiên luôn là đáp án đúng") vị trí và số câu ✗ đổi theo buổi (1 hoặc 2 câu ✗, ở vị trí 1/2/3)
            # để con phải nhìn tranh từng câu, không đoán theo thứ tự; thiếu câu ✗ thì lấy câu ✓
            for loai in ['sdd', 'dsd', 'sds', 'dds', 'ssd', 'dss'][S['n'] % 6]:
                lay('sai' if loai == 's' else 'dung') or lay('dung' if loai == 's' else 'sai')
            if len(tick) < 3:   # thiếu tranh khác nhau: chấp nhận câu ✓ còn lại (vẫn đủ điều 1)
                for t in ung:
                    if len(tick) == 3: break
                    if t[0] == 'dung' and t[1]['en'] not in [q['goc'] for q in tick]: tick.append({'img': t[1]['img'], 'en': t[2], 'ok': True, 'goc': t[1]['en']})
            for c in zc:
                if c not in HZD: HZD[c] = hz_data(c)
            zm = khac_nhau([w for w in pics if w['zh'] and len(HAN.findall(w['zh'])) <= 4], da_dung=used_img)
            S['wb'] = {'en': {'words': ewords, 'tick': tick}, 'zh': {'chars': zc[:2], 'match': [{'img': w['img'], 'zh': w['zh'], 'py': w['py']} for w in zm], 'order': [(i + 1) % len(zm) for i in range(len(zm))] if len(zm) > 1 else [0]}}
    for k in range(1, 49):
        Lp = SD['lop'].get(str(k))
        if not Lp: continue
        uk = next((str(D[str(n)].get('unit')) for n in Lp['days'] if str(D[str(n)].get('unit')) in CFG[L]), None)
        if not uk and k in sess:   # buổi U1–3 (dữ liệu đã vá chữ Trung): chỉ chọn lại tranh nối, tranh tô, Look and read theo quy tắc 15/12
            S = sess[k]; U = UNITS[S['unit']]
            chon(S, U, k, S['unit'], S['words'], [x for p in U['parts'] if p['day'] in S['days'] for x in p['scenes']], Lp); continue
        if not uk or k in sess and sess[k]['unit'] != uk: continue
        U = UNITS[uk]; ds = Lp['days']
        sw, seen = [], set()
        for n in ds:
            for s in D[str(n)]['steps']:
                if s['type'] == 'the':
                    for c in s['cards']:
                        if not c.get('on') and c['en'] not in seen: seen.add(c['en']); sw.append(card(c))
        lines = [x for p in U['parts'] if p['day'] in ds for x in p['scenes']]
        S = {'n': k, 't': Lp['t'], 'about': Lp.get('about', ''), 'days': ds, 'unit': uk, 'words': sw}
        chon(S, U, k, uk, sw, lines, Lp)
        sess[k] = S
    # (15/12) buổi chưa có phiếu tô riêng: tô theo lệnh màu bằng tranh thẻ từ của buổi (thay mục Colour tranh cảnh cũ – chị chê "khó hiểu,
    # chưa có key màu"). Buổi lẻ: đọc và tô (tên + ô màu dưới tranh); buổi chẵn: tô theo mã (bảng mã ở trên, tranh không ghi tên).
    TU_NHIEN = {'frog': 'green', 'duck': 'yellow', 'banana': 'yellow', 'apple': 'red', 'sun': 'yellow', 'sunny': 'yellow', 'tree': 'green', 'grass': 'green',
                'fish': 'orange', 'orange': 'orange', 'cloudy': 'blue', 'rainy': 'blue', 'snowy': 'blue', 'bread': 'brown', 'horse': 'brown', 'bear': 'brown',
                'red': 'red', 'yellow': 'yellow', 'blue': 'blue', 'green': 'green', 'pink': 'pink', 'purple': 'purple', 'brown': 'brown', 'black': 'black'}
    DONG_TU = {'run', 'jump', 'swim', 'fly', 'walk', 'eat', 'drink', 'sing', 'dance', 'read', 'write', 'draw', 'play', 'clap', 'stamp', 'touch', 'open',
               'close', 'go', 'come', 'sit', 'stand', 'cross', 'wear', 'hop', 'meet', 'wave', 'count', 'use', 'pick up', 'listen', 'look', 'say', 'sleep', 'cry', 'smile'}   # tô màu cho đồ vật, con vật, người – không tô "swim" màu hồng
    MAU_TU = {'red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'brown', 'black', 'white', 'grey', 'gray', 'rainbow', 'colour', 'gold', 'silver'}
    BO_TO = {'wow', 'love', 'number', 'family', 'how old', 'like', 'long', 'short', 'tall', 'big', 'small', 'fun', "it's fun", 'make a line', 'flat', 'board',
             'hooray', 'people', 'person', 'person / people', 'ten people', 'drop', 'tail', 'wing', 'hot', 'cold', 'go home', 'birthday', 'toy', 'letter',
             'body', 'hair', 'food', 'feel', 'excited', 'angry', 'tired', 'class', 'kids', 'year', 'nice', 'again', 'number', 'park', 'town', 'the first of june'}
    def ve_duoc(e):   # đồ vật, con vật, người, số – tô màu được; bỏ từ trừu tượng, hành động, câu, tên màu (tô "white" màu hồng gây rối)
        l = e.lower().strip()
        return (re.fullmatch(r"[a-z]+( [a-z]+)?", l) is not None and not re.match(r'(a|an|the|i|my|your) ', l) and l not in DONG_TU and l not in BO_TO and l not in MAU_TU and l not in STOP
                and not re.search(r'\b(sunday|monday|tuesday|wednesday|thursday|friday|saturday|take|pick|bounce|make|go|come)\b', l))
    VONG = ['red', 'blue', 'green', 'yellow', 'orange', 'purple', 'pink', 'brown']
    def to_the(x):
        U = next(u for u in HLD['units'] if u['key'] == x['unit'])
        ws = [w for w in (x.get('words') or []) + U['words'] if has_pic(w['img']) and w.get('line') and not la_canh(w['img']) and w['en'].lower() not in STOP and ve_duoc(w['en'])]
        k = 6 if L == 'SD' else 4
        if len(uniq(ws)) < k:   # unit ít đồ vật vẽ được (gia đình, màu sắc…): lấy thêm tranh đồ vật của unit khác (unit trước ưu tiên)
            khac_u = sorted([u for u in HLD['units'] if u['key'] not in (x['unit'], 'on')], key=lambda u: (int(u['key']) > int(x['unit']), abs(int(u['key']) - int(x['unit']))))
            ws = ws + [w for u in khac_u for w in u['words'] if has_pic(w['img']) and w.get('line') and not la_canh(w['img']) and ve_duoc(w['en'])]
        chon_ = khac_nhau(uniq(ws), k)[:k]
        if len(chon_) < 3: return None
        dung, out = set(), []
        for i, w in enumerate(chon_):
            c = TU_NHIEN.get(w['en'].lower())
            if not c or c in dung: c = next(v for v in VONG[(x['n'] + i) % len(VONG):] + VONG if v not in dung)
            dung.add(c); out.append({'en': w['en'], 'line': w['line'], 'col': c})
        return {'kind': 'the-to' if x['n'] % 2 else 'the-ma', 'items': out}
    for n, x in sess.items():
        t = to_cua(L, n) or to_the(x)
        if t: x['wb']['to'] = t
        else: x['wb'].pop('to', None)
    # (16/12, chị duyệt) QR "nghe truyện": video mỗi unit trên Drive của chị (thư mục chỉ xem); Reader đã gỡ khỏi web từ 12/11.
    VD = json.load(open(os.path.join(HERE, 'video-drive.json')))[L]
    link = lambda k: f'https://drive.google.com/file/d/{VD[k]}/view' if k in VD else None
    for U_ in HLD['units']:
        for r in U_.get('readers', []):
            v = link(str(r['u']))
            if v: r['url'] = v; r['qr'] = qr_svg(v)
            else: r.pop('qr', None)
    for n, x in sess.items():
        U_ = next((u for u in HLD['units'] if u['key'] == x['unit']), None)
        r = next((r for r in (U_ or {}).get('readers', []) if r.get('qr')), None)
        if r: x['wb']['qr'] = {'url': r['url'], 'svg': r['qr']}
        else: x['wb'].pop('qr', None)
    HLD['sessions'] = [sess[n] for n in sorted(sess)]
    # phiếu cuối unit (mọi unit): lựa chọn nhiễu không được giống tranh đáp án / giống nhau khi in nhỏ
    for U in HLD['units']:
        pool = [p for p in (U.get('pics') or []) if has_pic(p)]
        for q in U.get('check') or []:
            for i in range(len(q['opts'])):
                if i == q['ans']: continue
                if any(giong(q['opts'][i], q['opts'][j]) for j in range(len(q['opts'])) if j != i):
                    thay = next((p for p in pool if p not in q['opts'] and not any(giong(p, x) for x in q['opts'])), None)
                    if thay: q['opts'][i] = thay
    open(hl_path, 'w', encoding='utf-8').write('window.HL=' + json.dumps(HLD, ensure_ascii=False) + ';\n')
    for fn in ('hoc-lieu.js', 'hoc-lieu.css'): open(f'{out}/{fn}', 'w', encoding='utf-8').write(open(os.path.join(HERE, fn), encoding='utf-8').read())
    VER = hashlib.md5(b''.join(open(f'{out}/{fn}', 'rb').read() for fn in ('hoc-lieu-data.js', 'hoc-lieu.js', 'hoc-lieu.css'))).hexdigest()[:8]
    idx = open(f'{out}/index.html', encoding='utf-8').read()
    open(f'{out}/index.html', 'w', encoding='utf-8').write(re.sub(r'\?v=[0-9a-f]+', '?v=' + VER, idx))
    json.dump(CHO, open('chuong-trinh/cong-cu/hoc-lieu/tranh-tho/cho-kiem.json', 'w', encoding='utf-8'), ensure_ascii=False)
    if CHO: print(L, 'cặp tranh–câu chưa kiểm:', len(CHO), '→ chạy kiem_look_read.py rồi dựng lại')
    print(L, 'unit', [(u['key'], len(u['words']), len(u['parts']), len(u['strips']), len(u['bb'])) for u in HLD['units']], 'buổi', [s['n'] for s in HLD['sessions']],
          'thiếu nét', [c for c, v in HZD.items() if not v])
