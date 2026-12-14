"""Đọc kịch bản buổi offline đã chốt (kich-ban/LS48.md, kich-ban/SD48.md – bản 13/11/2026 sau quyết định của chị)
thành JSON có cấu trúc cho web dạy buổi: buoi/cong-cu/kich-ban/ls48.json, sd48.json.

Mỗi buổi: số buổi, unit, vai I-R-P-P, ngày web, mục tiêu, lời lớp học, thứ tự bỏ màn, việc ở nhà, chấm 4 đầu ra
và các dòng bảng (khối, phút, màn, việc của con, vai cô, con dẫn, tắt chiếu, đứng, câu dùng).
Câu dùng tách thành câu Anh ↔ Trung; pinyin sinh bằng chuong-trinh/cong-cu/pinyin_chuan.py (CC-CEDICT, như mọi web).

Chạy ở gốc kho:  python3 -W ignore buoi/cong-cu/kich_ban.py   (cần: pip install jieba pycccedict pypinyin)
Sau đó:          node buoi/cong-cu/build.js
"""
import json, re, sys, os
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'chuong-trinh', 'cong-cu'))
from pinyin_chuan import py as _py

HAN = re.compile(r'[一-鿿]')


def pyin(zh):
    if not zh or not HAN.search(zh):
        return ''
    parts = re.split(r'(___)', zh)
    out = ' '.join(p if p == '___' else (_py(p, noi=True) if HAN.search(p) else p) for p in parts if p)
    for a, b in (('。', '.'), ('，', ','), ('！', '!'), ('？', '?'), ('：', ':'), ('、', ',')):
        out = out.replace(a, b)
    out = re.sub(r'\s+([,.!?:;])', r'\1', out)
    out = re.sub(r'([,.!?:;])(?=[^\s,.!?:;…])', r'\1 ', out)
    out = re.sub(r'\s{2,}', ' ', out).strip()
    # viết hoa chữ đầu câu như dữ liệu web
    return re.sub(r'(^|[.!?]\s+)([a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü])', lambda m: m.group(1) + m.group(2).upper(), out)


def split_top(s, sep=' · '):
    """Tách theo ' · ' nhưng không tách trong ngoặc."""
    out, depth, cur, i = [], 0, '', 0
    while i < len(s):
        c = s[i]
        if c in '(（':
            depth += 1
        elif c in ')）':
            depth = max(0, depth - 1)
        if depth == 0 and s.startswith(sep, i):
            out.append(cur); cur = ''; i += len(sep); continue
        cur += c; i += 1
    if cur.strip():
        out.append(cur)
    return [x.strip() for x in out if x.strip()]


WORDLIST = re.compile(r"^[A-Za-z][\w '’\-]*\s*\([^)]*[一-鿿][^)]*\)(,\s*[A-Za-z][\w '’\-]*\s*\([^)]*\))*$")


def parse_cau(s):
    """Câu dùng → danh sách {en, zh, py, note, star, kind}. kind: 'cau' câu, 'tu' từ trong danh sách từ."""
    s = (s or '').strip()
    if not s:
        return []
    out = []
    for piece in split_top(s):
        star = ''
        m = re.match(r'^(★★|★)\s*', piece)
        if m:
            star = m.group(1); piece = piece[m.end():]
        if WORDLIST.match(piece):
            for w in re.findall(r"([A-Za-z][\w '’\-]*?)\s*\(([^)]*)\)", piece):
                zh = w[1].split('/')[0].strip()
                out.append({'en': w[0].strip(), 'zh': zh, 'py': pyin(zh), 'kind': 'tu', 'star': star})
            continue
        if '↔' in piece:
            en, zh = [x.strip() for x in piece.split('↔', 1)]
            note = ''
            mz = re.search(r'\s*\(([^)]*)\)\s*$', zh)
            if mz and not HAN.search(mz.group(1)):
                note = mz.group(1); zh = zh[:mz.start()].strip()
            me = re.search(r'\s*\(([^)]*)\)\s*$', en)
            if me and not HAN.search(me.group(1)):
                note = note or me.group(1); en = en[:me.start()].strip()
            zh = zh.replace('¦', '').strip()
            out.append({'en': en, 'zh': zh, 'py': pyin(zh), 'note': note, 'star': star, 'kind': 'cau'})
            continue
        if HAN.search(piece) and not re.search(r'[A-Za-z]{3,}', re.sub(r'\([^)]*\)', '', piece)):
            for z in [x.strip() for x in re.split(r'[,，]\s*', piece) if x.strip()]:
                note = ''
                mz = re.search(r'\s*\(([^)]*)\)\s*$', z)
                if mz:
                    note = mz.group(1); z = z[:mz.start()].strip()
                out.append({'en': '', 'zh': z, 'py': pyin(z), 'note': note, 'star': star, 'kind': 'tu' if len(z) <= 4 and not re.search(r'[！？。]', z) else 'cau'})
            continue
        if re.search(r'[A-Za-z]', piece):
            out.append({'en': piece, 'zh': '', 'py': '', 'star': star, 'kind': 'cau'})
    return out


ROW = re.compile(r'^\|\s*(\d)\s*\|\s*(\d+)′\s*\|(.*)\|\s*$')
VAI = {'Mẫu': 'mau', 'Giúp': 'giup', 'Nghe': 'nghe'}


def parse(path):
    lines = open(path, encoding='utf-8').read().split('\n')
    sessions, unit, cur = {}, None, None
    for i, ln in enumerate(lines):
        if ln.startswith('# ') and i > 3:
            break  # hết phần kịch bản, sang "Lời dặn chung"
        m = re.match(r'^## (U[\d +U]+|Ôn) · (.+)$', ln)
        if m:
            nums = [int(x) for x in re.findall(r'U(\d+)', ln)]
            unit = {'nhan': ln[3:].strip(), 'units': nums, 'on': m.group(1) == 'Ôn'}
            continue
        m = re.match(r'^### Buổi (\d+) · (.+?) · web ngày ([\d, ]+)$', ln)
        if m:
            b = int(m.group(1))
            vai = m.group(2)
            u_b = unit
            mo = re.match(r'^Ôn (U[\d–\-U]+)', vai)  # buổi ôn ghi rõ chặng (vd buổi 30 · Ôn U7–U8 nằm dưới tiêu đề Ôn U5–U6)
            if unit and unit.get('on') and mo:
                nums = [int(x) for x in re.findall(r'U(\d+)', mo.group(1))]
                u_b = {'nhan': 'Ôn · Ôn ' + mo.group(1), 'units': nums, 'on': True}
            cur = sessions[b] = {'b': b, 'unit': u_b,'vai_buoi': vai, 'days': [int(x) for x in re.findall(r'\d+', m.group(3))],
                                 'about': '', 'muc': [], 'loi_lop': '', 'bo': '', 'nha': '', 'cham': '', 'rows': []}
            nxt = lines[i + 1].strip() if i + 1 < len(lines) else ''
            cur['about'] = re.split(r'\.\s*Kế hoạch', nxt)[0].strip()
            continue
        if not cur:
            continue
        mb = re.match(r'^- \*\*(.+?):\*\*\s*(.*)$', ln)
        if mb:
            k, v = mb.group(1), mb.group(2).strip()
            if k.startswith('Sau buổi'):
                cur['muc'] = [x.strip() for x in re.split(r'\s·\s(?=M\d)', v) if x.strip()]
            elif k.startswith('Lời lớp học'):
                cur['loi_lop'] = v
            elif k.startswith('Thiếu giờ'):
                cur['bo'] = v
            elif k.startswith('Việc ở nhà'):
                cur['nha'] = v
            elif k.startswith('Chấm 4 đầu ra'):
                cur['cham'] = v
            continue
        mr = ROW.match(ln)
        if mr:
            cols = [c.strip() for c in mr.group(3).split('|')]
            cols += [''] * (7 - len(cols))
            ten, con, co, dan, tat, dung, cau = cols[:7]
            tags = re.findall(r'\[([^\]]*)\]', ten)
            ten_sach = re.sub(r'\s*\[[^\]]*\]\s*', ' ', ten).strip()
            sao = re.search(r'☆(\d)', ' '.join(tags))
            cham = re.search(r'chấm: ([^\]]+)', ' '.join(tags))
            cur['rows'].append({'k': int(mr.group(1)), 'p': int(mr.group(2)), 't': ten_sach, 'tags': tags,
                                'sao': int(sao.group(1)) if sao else 0, 'cham': cham.group(1).strip() if cham else '',
                                'thang': 'thang gợi ý' in ' '.join(tags),
                                'con': con, 'vai': VAI.get(co, 'giup'), 'lead': dan == 'có', 'off': tat == 'có',
                                'dung': dung, 'cau_raw': cau, 'cau': parse_cau(cau)})
    return sessions


if __name__ == '__main__':
    for lv, f in (('ls', 'LS48.md'), ('sd', 'SD48.md')):
        S = parse(os.path.join(HERE, 'kich-ban', f))
        json.dump(S, open(os.path.join(HERE, 'kich-ban', lv + '48.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
        n = sum(len(s['rows']) for s in S.values())
        print(f'{lv}: {len(S)} buổi, {n} màn')


def bigbook_py():
    """Thêm pinyin cho lời big book Unit 4–12 (kich-ban/bigbook-loi.json → kich-ban/bigbook.json)."""
    src = json.load(open(os.path.join(HERE, 'kich-ban', 'bigbook-loi.json'), encoding='utf-8'))
    out = {}
    for lv in ('ls', 'sd'):
        out[lv] = {}
        for u, pages in src[lv].items():
            out[lv][u] = [dict(zip(('en', 'zh'), p.split('|', 1)), py=pyin(p.split('|', 1)[1])) for p in pages]
    json.dump(out, open(os.path.join(HERE, 'kich-ban', 'bigbook.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('big book:', {lv: len(v) for lv, v in out.items()})


def truyen_on_py():
    """Thêm pinyin cho truyện ôn (kich-ban/truyen-on.json → kich-ban/truyen-on-py.json)."""
    src = json.load(open(os.path.join(HERE, 'kich-ban', 'truyen-on.json'), encoding='utf-8'))
    out = {'dinh': src['dinh']}
    for lv in ('ls', 'sd'):
        out[lv] = {}
        for b, st in src.get(lv, {}).items():
            e, z = st['t'].split('|', 1)
            pages = [dict(en=e, zh=z, py=pyin(z), cover=True)]
            for pg in st['pages']:
                pe, pz = pg['t'].split('|', 1)
                d = dict(en=pe, zh=pz, py=pyin(pz), ai=pg['ai'])
                if pg.get('goi'): d['goi'] = pg['goi']
                pages.append(d)
            out[lv][b] = dict(units=st['units'], pages=pages)
    json.dump(out, open(os.path.join(HERE, 'kich-ban', 'truyen-on-py.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('truyện ôn:', {lv: list(out[lv]) for lv in ('ls', 'sd')})


if __name__ == '__main__':
    bigbook_py()
    truyen_on_py()
