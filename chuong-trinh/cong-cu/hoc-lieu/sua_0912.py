"""Sửa sách bài tập theo góp ý giáo viên (09/12/2026) – bảng sửa dùng chung cho build_hoc_lieu.py, wb2.py, wb2_auto.py.
Nguồn góp ý: 2 file PDF "LITTLE_SEED_WORKBOOK – CÓ ĐỀ XUẤT" và "Seedling_Workbook_DayDu – CÓ ĐỀ XUẤT".
Chỉ đổi học liệu in (sách bài tập, thẻ in); dữ liệu web học KHÔNG đổi ở đây (danh sách câu web cùng lỗi ghi trong
project doc claude/TienDo_SuaWorkbook_GiaoVien_0912.md để chị quyết).
"""
import re, os

# 1. Tên unit tiếng Trung (giáo viên: từ Unit 4 trở đi chưa có tiếng Trung; Seedling "mất Unit 4" vì Unit 4 học gộp buổi 1–3)
UNIT_NAME = {
    'LS': {'1': ('Unit 1 · Greeting', '问好'), '2': ('Unit 2 · Name and age', '名字和年龄'), '3': ('Unit 3 · Family', '家人'),
           '4': ('Unit 4 · Body', '身体'), '5': ('Unit 5 · Feelings', '心情'), '6': ('Unit 6 · School', '学校'),
           '7': ('Unit 7 · House', '我的家'), '8': ('Unit 8 · Animals', '动物'), '9': ('Unit 9 · Food', '食物'),
           '10': ('Unit 10 · Weather', '天气'), '11': ('Unit 11 · Colours', '颜色'), '12': ('Unit 12 · Numbers', '数字')},
    'SD': {'1': ('Unit 1 + Unit 4 · Greeting and Body', '问好和身体'), '2': ('Unit 2 · Name and age', '名字和年龄'),
           '3': ('Unit 3 · Family', '家人'), '5': ('Unit 5 · Feelings', '心情'), '6': ('Unit 6 · School things', '学习用品'),
           '7': ('Unit 7 · Home', '我的家'), '8': ('Unit 8 · Animals', '动物'), '9': ('Unit 9 · Food', '食物'),
           '10': ('Unit 10 · Weather', '天气'), '11': ('Unit 11 · Clothes and colours', '衣服和颜色'),
           '12': ('Unit 12 · Party and time', '聚会和时间')},
}

# 2. Tranh thẻ từ sai nghĩa hoặc dùng chung → tranh đúng có sẵn trong kho (đường dẫn tính từ gốc repo).
#    Số 1–6 và "two dogs" là tranh dựng mới từ tranh có sẵn (tao_tranh_bo_sung.py), không vẽ AI.
T = 'seedling/tai-nguyen/'
IMG_FIX = {
    'LS': {'dog': T + 'nhan-vat/pets_cun_dung_a.webp', 'cat': T + 'nhan-vat/pets_meo_dung_a.webp',
           'dogs': T + 'tranh/two_dogs.webp', 'two dogs': T + 'tranh/two_dogs.webp',
           'mouse': T + 'tranh-moi/mouse.webp', 'little brother': T + 'nhan-vat/fam_anna_tom_a.webp',   # nhân vật tách nền, không dùng tranh khung ảnh (chị góp ý 09/12)
           'tree': T + 'tranh/forest.webp', 'mouth': T + 'tranh/open_your_mouth.webp',
           **{w: T + f'tranh/{w}.webp' for w in ('one', 'two', 'three', 'four', 'five', 'six')}},
    'SD': {'one man': T + 'tranh/one_man.webp', 'two men': T + 'tranh/two_men.webp', 'Ten people.': T + 'tranh/ten_people.webp',
           'See you tomorrow!': T + 'tranh/see_you_tomorrow.webp', 'dog': T + 'nhan-vat/pets_cun_dung_a.webp',
           'cat': T + 'nhan-vat/pets_meo_dung_a.webp', 'mouse': T + 'tranh/mouse.webp',   # Seedling U6: mouse = 鼠标 (chuột máy tính)
           'pencil': T + 'tranh-moi/pencil.webp', 'crayon': T + 'tranh-moi/crayon.webp', 'two': T + 'tranh/two.webp'},
}
# Từ không có tranh đúng nghĩa trong kho → không đưa vào bài cần tranh (chép, khoanh, nối tranh, ✓✗)
# Không đưa lên trang mở unit (tranh trùng ý với tranh khác: he = ảnh ông, she = ảnh bà, new = cặp sách mới)
DIVIDER_SKIP = {'he', 'she', 'new', 'bag', 'I', 'you'}
# Từ chỉ nhóm (animal, colour…) không làm đáp án bài khoanh tranh: tranh nhiễu nào cũng có thể "đúng"
GENERIC = {'animal', 'colour', 'weather', 'food', 'family', 'body', 'number', 'clothes', 'toy', 'people', 'fruit'}
NO_PIC = {'LS': {'he', 'she', 'game', 'how old', 'today', 'park', 'go home', 'Here it is!', 'fire', 'sun', 'desk', 'on', 'notebook', 'pencil',
                 'see you', 'tomorrow', 'How do you feel?', 'Happy birthday!'},
          'SD': {'Hello, Grandpa!'}}

def core(en):
    e = re.sub(r"[^a-z ]", ' ', en.lower().split(' · ')[0]); e = re.sub(r'\b(a|an|the|it s|i)\b', ' ', e)
    e = ' '.join(w[:-1] if len(w) > 3 and w.endswith('s') else w for w in e.split())
    return e.replace('feet', 'foot').strip()

def loc_tranh(L, words):
    """Trả về {en: img} cho bài cần tranh: bỏ tranh chữ (/the/), tranh dùng chung giữa 2 từ khác nghĩa, từ trong NO_PIC."""
    by = {}
    for w in words:
        if w.get('img') and '/the/' not in w['img'] and os.path.exists(w['img']) and w['en'] not in NO_PIC[L]:
            by.setdefault(w['img'], []).append(w['en'])
    ok = {}
    for img, ens in by.items():
        stem = os.path.basename(img).rsplit('.', 1)[0].lower()
        ens = list(dict.fromkeys(ens))
        if len(ens) == 1: ok[ens[0]] = img; continue
        if set(ens) <= {'young', 'little sister'}:   # cùng tranh em gái nhỏ: "young" (小) dùng chung được
            for e in ens: ok[e] = img
            continue
        cs = [core(e) for e in ens]
        same = all(any(c == d or re.search(r'\b' + re.escape(c) + r'\b', d) or re.search(r'\b' + re.escape(d) + r'\b', c) for d in cs) for c in cs)
        if same:
            for e in ens: ok[e] = img
        else:
            for e in ens:
                if re.sub(r'[^a-z0-9]+', '_', e.lower()).strip('_') == stem: ok[e] = img
    return ok

# 3. Sửa chữ Trung (giáo viên góp ý, đã tra từ điển – căn cứ ghi bên phải). Áp vào mọi chuỗi 'zh' của học liệu in, pinyin sinh lại.
ZH_FIX = [
    ('老师，你好！', '老师，您好！'),                 # kính ngữ với thầy cô: 您好 (Từ điển 现代汉语词典: 您 – kính xưng)
    ('老师老师，早上好！', '老师您好，上课真好玩！'),   # vè "Hello, teacher! Class is fun!" – câu cũ không có ý "Class is fun"
    ('老师老师，再见！', '我们走吧，老师再见！'),       # vè "Goodbye, teacher! Let's go!" – thiếu "Let's go", giữ vần -jiàn
    ('一二三，放学啦！', '一二三，下课啦！'),           # "school is done" ở lớp: 下课 (hết giờ học) – con quen hơn 放学 (tan trường)
    ('不，妈妈！六！', '不是，妈妈！是六！'),           # sửa số: 不是…是… (giáo viên đề xuất)
    ('不！你叫什么名字？', '不是！你叫什么名字？'),     # 不！ nghe nghiêm, 不是 mềm hơn
    ('大家大家，转圈跑！', '大家好，转圈圈！'),          # giữ nghĩa "Hello"; spin and twirl = 转圈圈 (chuyên gia thẩm định)           # spin and twirl = 转圈圈
    ('你来了吗？', '你在吗？'),                       # Are you here? – 你在吗 tự nhiên hơn 你在这儿吗 (chuyên gia)                   # Are you here? (chơi ú oà)
    ('来了！来了！哈哈哈！', '在这儿！在这儿！哈哈哈！'),
    ('小狗晚安，别哭啦！', '小狗晚安，别难过！'),       # Don't be sad = 别难过 (哭 = khóc)
    ('他是我爷爷！对，对，对！', '他是我爷爷！他爱我！'), # He loves me = 他爱我
    ('我饿了，饭好香！', '我饿了，吃饭啦！'),           # Time for a meal = 吃饭啦
    ('打开新书包，看一看！', '打开书包，看一看！'),     # câu gốc không có "new"
    ('那是包！我的包！', '那是书包！我的书包！'),       # tranh là cặp sách: 书包 (包 = túi)
    ('看看我的家庭照片！', '看看我的全家福！'),         # family photo = 全家福 (dịch từng chữ nghe cứng)
    ('那些是字母，两排呢！', '那些是字母，有两行呢！'),   # chữ viết theo dòng: 行 háng
    ('能！请坐下。', '可以！请坐下。'),                 # trả lời xin phép: 可以 (能 = có khả năng)
    ('我能和Anna去公园吗？', '我可以和Anna去公园吗？'),
    ('能。孩子们，玩得开心！', '可以。孩子们，玩得开心！'),
    ('妈妈，我能出去吗？', '妈妈，我可以出去吗？'),      # cùng loại xin phép → 可以 (đồng bộ với các câu trên)
    ('妈妈，我能___吗？', '妈妈，我可以___吗？'),
    ('看，一只船！我们能坐船吗？', '看，一条船！我们可以坐船吗？'),   # lượng từ của 船 là 条
    ('不喜欢！', '我不喜欢！'),                         # thêm 我 cho mềm (giáo viên đề xuất)
    ('拍，拍！我的银色球能跳！', '跳，跳！我的银色小球会跳！'),   # bounce = 跳; khả năng vốn có của đồ vật dùng 会; thêm 小 cho tự nhiên   # bounce = 跳 (拍 = vỗ)
    ('拍，拍！我的金色球真好玩！', '跳，跳！我的金色小球真好玩！'),
    ('拍，拍！我的___球能跳！', '跳，跳！我的___小球会跳！'),
    ('拍，拍！我的___球真好玩！', '跳，跳！我的___小球真好玩！'),
    ('拍，拍！我的', '跳，跳！我的'),                    # câu điền chỗ trống cắt từ hai câu trên
]
# Câu điền từ (选一选，填一填) có đáp án đổi theo bảng trên: (câu, đáp án cũ) → đáp án mới
ZFILL_FIX = {('___！请坐下。', '能'): '可以'}
# Thẻ từ: chữ Trung in trên thẻ
CARD_ZH = {'LS': {'bag': '书包'}, 'SD': {}}

def sua_zh(z):
    if not z: return z
    for a, b in ZH_FIX:
        if z == a or z.strip() == a: return b
    for a, b in ZH_FIX:
        if len(a) >= 5 and a in z: z = z.replace(a, b)
    return z

PY_FIX = [('两行', 'liǎng xíng', 'liǎng háng')]   # bộ sinh pinyin đọc 行 thành xíng; "hàng (dòng chữ)" là háng

def ap_dung(obj, PY0):
    """Đi qua dữ liệu học liệu, sửa mọi 'zh' theo ZH_FIX, sinh lại 'py' đi kèm. Trả về số chỗ đã sửa."""
    def PY(z):
        p = PY0(z)
        for c, a, b in PY_FIX:
            if c in z: p = p.replace(a, b)
        return p
    n = 0
    if isinstance(obj, dict):
        if isinstance(obj.get('zh'), str):
            z2 = sua_zh(obj['zh'])
            if z2 != obj['zh']:
                obj['zh'] = z2; n += 1
                if 'py' in obj: obj['py'] = PY(z2)
        if isinstance(obj.get('zh'), list) and isinstance(obj.get('py'), list):   # trang vè: zh, py là danh sách dòng
            for i, z in enumerate(obj['zh']):
                z2 = sua_zh(z)
                if z2 != z: obj['zh'][i] = z2; obj['py'][i] = PY(z2); n += 1
        if isinstance(obj.get('bank'), list) and (obj.get('zh'), obj.get('ans')) in ZFILL_FIX:
            old = obj['ans']; obj['ans'] = ZFILL_FIX[(obj['zh'], old)]; n += 1
            for x in obj['bank']:
                if isinstance(x, dict) and x.get('zh') == old: x['zh'] = obj['ans']; x['py'] = PY(obj['ans'])
                elif x == old: obj['bank'][obj['bank'].index(x)] = obj['ans']
        for v in obj.values(): n += ap_dung(v, PY0)
    elif isinstance(obj, list):
        for v in obj: n += ap_dung(v, PY0)
    return n
