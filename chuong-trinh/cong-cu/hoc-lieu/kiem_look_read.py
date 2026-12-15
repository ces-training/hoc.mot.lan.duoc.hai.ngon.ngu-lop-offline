"""Kiểm cặp tranh–câu cho mục "Look and read. Tick ✓ or cross ✗" (chị chốt 15/12/2026).
Công thức: cặp chỉ dùng được khi trẻ 6 tuổi CHỈ NHÌN TRANH là biết câu đúng hay sai (mọi ý trong câu đều vẽ ra được),
và câu ✓ phải đúng với tranh, câu ✗ phải sai rõ với tranh.
Đầu vào: tranh-tho/cho-kiem.json (them_unit_4_12.py ghi ra các cặp chưa kiểm). Kết quả cộng dồn vào kiem-look-read.json (trong kho).
Mô hình rẻ (flash-lite), ảnh thu nhỏ 512 px: cả khoá vài trăm cặp, chưa tới 1.000 đ.

  GEMINI_API_KEY=... python3 chuong-trinh/cong-cu/hoc-lieu/kiem_look_read.py
"""
import os, sys, io, json, base64
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
sys.path.insert(0, os.path.join(ROOT, 'seedling', 'cong-cu', 'gemini')); import gem
from PIL import Image
KL = os.path.join(HERE, 'kiem-look-read.json'); CHO = os.path.join(HERE, 'tranh-tho', 'cho-kiem.json')
MODEL = 'gemini-3.5-flash-lite'
HOI = ('You check a worksheet for 6-year-old English learners. The child sees ONLY this picture and this sentence, and must tick if the '
       'sentence matches the picture or cross if it does not.\nSentence: "{en}"\n'
       'Answer in JSON: {{"clear": true/false, "true_in_picture": true/false, "reason": "<10 words"}}. '
       '"clear" is true ONLY if every idea in the sentence (people, objects, feelings, actions) is shown in the picture so the child can decide '
       'by looking; false if the sentence relies on things not drawn (names the child cannot see, preferences, thanks, ages, what someone says or wants, '
       'earlier story context) or if the picture shows several people/bubbles so it is ambiguous who or what the sentence means.')

def anh(p):
    im = Image.open(os.path.join(ROOT, p)).convert('RGB'); im.thumbnail((512, 512))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=85); return base64.b64encode(b.getvalue()).decode()

def main():
    kl = json.load(open(KL, encoding='utf-8')) if os.path.exists(KL) else {}
    cho = [c for c in json.load(open(CHO, encoding='utf-8')) if c['img'] + '|' + c['en'] not in kl]
    seen = set(); cho = [c for c in cho if not (c['img'] + '|' + c['en'] in seen or seen.add(c['img'] + '|' + c['en']))]
    print('cần kiểm', len(cho))
    for i, c in enumerate(cho):
        body = {'contents': [{'parts': [{'inlineData': {'mimeType': 'image/jpeg', 'data': anh(c['img'])}}, {'text': HOI.format(en=c['en'])}]}],
                'generationConfig': {'responseMimeType': 'application/json', 'temperature': 0}}
        try:
            d = gem.call(MODEL, body, timeout=120)
            t = d['candidates'][0]['content']['parts'][0]['text']; v = json.loads(t)
            kl[c['img'] + '|' + c['en']] = {'ro': bool(v.get('clear')), 'dung': bool(v.get('true_in_picture')), 'ly_do': v.get('reason', '')}
        except Exception as e:
            print('lỗi', c['en'], str(e)[:120]); continue
        if i % 10 == 9: json.dump(kl, open(KL, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True); print(i + 1)
    json.dump(kl, open(KL, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)
    print('xong, tổng', len(kl))

if __name__ == '__main__':
    main()
