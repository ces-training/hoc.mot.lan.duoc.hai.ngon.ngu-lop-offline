"""Thu giọng truyện ôn theo vai (bộ giọng nhân vật cố định của chương trình).
Chỉ thu các câu truyện ôn chưa có giọng (danh sách lấy từ giong-thieu.json sau khi chạy build.js).
Khoá Gemini chỉ qua biến môi trường GEMINI_API_KEY, không ghi vào kho.

  GEMINI_API_KEY=... python3 buoi/cong-cu/giong_truyen_on.py [danh_sach.json]

- Bông Leda · Leo Fenrir · Anna Laomedeia (nâng ×1,15) · Xiaomei Aoede (nâng) · Vũ Zubenelgenubi (nâng)
  Lan老师 Callirrhoe · ông Rasalgethi (bộ giọng chị Duyên chọn 13/11 trên trang chọn giọng) · người kể và tên truyện: cô Hươu Sulafat
- "cả lớp": chồng 3 bản Bông + Leo + Anna, lệch nhau 30 ms.
- Ghi buoi/giong/<l>_<md5>.mp3 và bảng buoi/cong-cu/giong-map-truyen.json (build.js đọc cả bảng này).
"""
import json, os, re, sys, hashlib, subprocess, tempfile
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'seedling', 'cong-cu', 'gemini'))
import ia

OUT = os.path.join(ROOT, 'buoi', 'giong'); MAP = os.path.join(HERE, 'giong-map-truyen.json')
NANG = 1.15
VOI = {'Bông': ('leda', 1), 'Leo': ('fenrir', 1), 'Anna': ('laomedeia', NANG), 'Xiaomei': ('aoede', NANG), 'Vũ': ('zubenelgenubi', NANG),
       'Mrs Lan': ('callirrhoe', 1), 'Grandpa': ('rasalgethi', 1), 'kể': ('sulafat', 1), 'bìa': ('sulafat', 1)}
LOP = [('leda', 1, 0), ('fenrir', 1, 30), ('laomedeia', NANG, 60)]
TRE = {'Bông', 'Leo', 'Anna', 'Xiaomei', 'Vũ', 'cả lớp'}
STYLE = {('en', 'tre'): 'in English only, a cheerful young child speaking slowly and clearly, natural and expressive',
         ('zh', 'tre'): '只说中文，小朋友的声音，标准普通话，语速慢，清楚，自然有感情',
         ('en', 'lon'): 'in English only, slow, clear and warm, like a kind storyteller reading to six-year-old learners',
         ('zh', 'lon'): '只说中文，标准普通话，语速慢，清楚，温柔亲切，像给六岁小朋友讲故事'}

def fname(l, t): return f"{l}_{hashlib.md5((l + ':' + t).encode()).hexdigest()[:10]}.mp3"
def speak(l, t):
    s = t.replace('……', '，').replace('…', ', ')
    if l == 'en': s = s.replace('L, E, O!', 'L! E! O!')
    if l == 'zh': s = s.replace('Xiaomei', '小美')
    return s

def raw(l, t, voice, kind):
    d = ia.tts(speak(l, t), STYLE[(l, kind)], voice)
    return ia.audio(d), d['usage']['total_output_tokens']

def ff(args, data=None):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y'] + args, input=data, capture_output=True)
    if p.returncode: raise RuntimeError(p.stderr.decode()[:300])
    return p.stdout

TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.15,areverse'
def to_wav(wav_bytes, pitch, delay_ms, path):
    af = TRIM + (f',rubberband=pitch={pitch}:pitchq=quality' if pitch != 1 else '') + (f',adelay={delay_ms}' if delay_ms else '')
    ff(['-i', 'pipe:0', '-af', af, '-ac', '1', '-ar', '24000', path], wav_bytes)

def make(item):
    l, t, ai = item
    out = os.path.join(OUT, fname(l, t)); toks = 0
    with tempfile.TemporaryDirectory() as td:
        if ai == 'cả lớp':
            parts = []
            for i, (v, pt, dl) in enumerate(LOP):
                b, k = raw(l, t, v, 'tre'); toks += k
                p = os.path.join(td, f'{i}.wav'); to_wav(b, pt, dl, p); parts.append(p)
            ff(sum([['-i', p] for p in parts], []) + ['-filter_complex', f'amix=inputs={len(parts)}:normalize=0,volume=0.55,alimiter=limit=0.95',
               '-ac', '1', '-ar', '24000', '-b:a', '48k', out])
        else:
            v, pt = VOI.get(ai, VOI['kể'])
            b, k = raw(l, t, v, 'tre' if ai in TRE else 'lon'); toks += k
            p = os.path.join(td, 'a.wav'); to_wav(b, pt, 0, p)
            ff(['-i', p, '-ac', '1', '-ar', '24000', '-b:a', '48k', out])
    return l, t, os.path.basename(out), toks

if __name__ == '__main__':
    T = json.load(open(os.path.join(HERE, 'kich-ban', 'truyen-on.json'), encoding='utf-8'))
    who = {}
    for lv in ('sd', 'ls'):
        for b, s in T[lv].items():
            for p in [{'t': s['t'], 'ai': 'bìa'}] + s['pages']:
                e, z = p['t'].split('|', 1)
                for k in (('en', e), ('zh', z)): who.setdefault(k, p['ai'])
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'giong-thieu.json')
    need = [tuple(x) for x in json.load(open(src, encoding='utf-8')) if tuple(x) in who]
    mp = json.load(open(MAP, encoding='utf-8')) if os.path.exists(MAP) else {}
    todo = [(l, t, who[(l, t)]) for l, t in need if f'{l}:{t}' not in mp]
    print('cần thu', len(todo), flush=True)
    os.makedirs(OUT, exist_ok=True); tok = 0; errs = []
    def run(it):
        try: return make(it)
        except Exception as e: errs.append((it, str(e)[:200])); return None
    with ThreadPoolExecutor(4) as ex:
        for r in ex.map(run, todo):
            if r: l, t, f, k = r; mp[f'{l}:{t}'] = f; tok += k
    json.dump(mp, open(MAP, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('xong', len(todo) - len(errs), 'token', tok, 'lỗi', len(errs))
    for e in errs[:10]: print('LỖI', e)
