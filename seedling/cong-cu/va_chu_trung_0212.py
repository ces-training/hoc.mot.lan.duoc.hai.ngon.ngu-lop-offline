#!/usr/bin/env python3
"""Điền chữ Trung + pinyin cho 47 thẻ đang trống (chị Duyên duyệt 02/12/2026, bảng claude/DeXuat_ChuTrung_TheTrong_0212.md)
và gắn hình yes/no (Little Seed ngày 4). Chỉ điền thẻ có zh rỗng; không đụng thẻ đã có chữ. Chạy lại cho cùng kết quả.
Chạy ở gốc kho:  python3 seedling/cong-cu/va_chu_trung_0212.py [--thu]"""
import json, os, sys
ZH = {
 'boy':('男孩','nánhái'),'touch':('摸','mō'),'hands':('手','shǒu'),'hand':('手','shǒu'),'small':('小','xiǎo'),
 'eye':('眼睛','yǎnjing'),'ear':('耳朵','ěrduo'),'foot':('脚','jiǎo'),'birthday':('生日','shēngrì'),'ten':('十','shí'),
 'he':('他','tā'),'mother':('妈妈','māma'),'family':('家人','jiārén'),'baby':('宝宝','bǎobao'),
 'older':('大','dà'),'younger':('比我小','bǐ wǒ xiǎo'),'young':('小','xiǎo'),'favourite':('最喜欢','zuì xǐhuan'),
 'tyre':('轮胎','lúntāi'),'pen':('钢笔','gāngbǐ'),'eraser':('橡皮','xiàngpí'),'open':('打开','dǎkāi'),'letter':('字母','zìmǔ'),
 'dog':('狗','gǒu'),'run':('跑','pǎo'),'swim':('游泳','yóuyǒng'),'rabbit':('兔子','tùzi'),'jump':('跳','tiào'),
 'cat':('猫','māo'),'animal':('动物','dòngwù'),'game':('游戏','yóuxì'),'mouse':('老鼠','lǎoshǔ'),'hop':('跳','tiào'),
 'apple':('苹果','píngguǒ'),'banana':('香蕉','xiāngjiāo'),'eat':('吃','chī'),'cross':('打叉','dǎ chā'),
 'cloudy':('多云','duōyún'),'rainy':('下雨','xiàyǔ'),'snowy':('下雪','xiàxuě'),'smile':('笑','xiào'),'rain':('雨','yǔ'),
 'jeans':('牛仔裤','niúzǎikù'),'sock':('袜子','wàzi'),'hooray':('耶','yē'),'tennis racket':('网球拍','wǎngqiúpāi'),
 'take a photo / take a picture':('拍照','pāizhào'),
}
FILES = ['little-seed/little-seed-data.js','little-seed/day/hoc-lieu-data.js','seedling/seedling-data.js','seedling/day/day-data.js',
         'seedling/day/hoc-lieu/hoc-lieu-data.js','khai-giang/buoi0-data.js','chung-ket/ck-data.js','buoi/data-u1.js','buoi/data-u2.js']
YN = {'yes':'tai-nguyen-ls/canh/u1/yn_yes.webp','no':'tai-nguyen-ls/canh/u1/yn_no.webp'}   # tính từ little-seed/
def doc_js(t):
    try:
        a = t.index('{', t.index('window.')); d, e = json.JSONDecoder().raw_decode(t, a)
    except Exception: return None
    for sep in (None, (',', ':')):
        if json.dumps(d, ensure_ascii=False, separators=sep) == t[a:e]: return t[:a], d, t[e:], sep
    return None
def walk(o, f, pre):
    if isinstance(o, dict):
        en = o.get('en')
        if isinstance(en, str): f(o, pre)
        for v in o.values(): walk(v, f, pre)
    elif isinstance(o, list):
        for v in o: walk(v, f, pre)
def main():
    thu = '--thu' in sys.argv
    for fn in FILES:
        if not os.path.exists(fn): continue
        r = doc_js(open(fn, encoding='utf-8').read())
        if not r: print('bỏ qua (không ghi lại khớp byte):', fn); continue
        dau, d, duoi, sep = r; n = {'zh':0,'yn':0}
        def f(o, pre):
            k = o['en'].strip().lower()
            if 'zh' in o and not (o.get('zh') or '').strip() and k in ZH:
                o['zh'], p = ZH[k]
                if not (o.get('py') or '').strip(): o['py'] = p
                n['zh'] += 1
            if fn == 'little-seed/little-seed-data.js' and k in YN and not o.get('img'):
                # chỉ thẻ từ có emoji ✅ ❌
                if o.get('e') in ('✅','❌'): o['img'] = YN[k]; n['yn'] += 1
        walk(d, f, '')
        print('%-48s zh %3d  yes/no %d' % (fn, n['zh'], n['yn']))
        if not thu and (n['zh'] or n['yn']):
            open(fn, 'w', encoding='utf-8').write(dau + json.dumps(d, ensure_ascii=False, separators=sep) + duoi)
main()
