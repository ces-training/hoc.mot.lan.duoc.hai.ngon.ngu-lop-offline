#!/usr/bin/env python3
"""Tìm và cắt "tiếng rẹt" cuối câu trong các tệp giọng mp3 (Little Seed, Seedling, Phòng đổi quà).

Lỗi: Flash TTS đôi khi gắn thêm vào cuối câu một cụm nhiễu dải rộng, rất to, vỡ tiếng (khoảng 0,1–0,2 giây),
nằm SAU một khoảng lặng, tách khỏi lời. Cách nhận ra (đã đối chiếu 6.804 tệp của hai web ngày 18/12/2026): ở cuối tệp có một đoạn nhiễu trắng
(độ phẳng phổ ≥ 0,5; lời nói chỉ 0,05–0,25) to hơn mức lời, cách đoạn lời cuối ít nhất 0,10 giây lặng,
dài không quá 0,6 giây. Chỉ 23 tệp trúng: 20 câu thú cưng và 3 câu cô Hươu `common.qa1–3.vi`; không tệp nào lưng chừng.
Cách sửa: cắt từ giữa khoảng lặng đó (chừa tối đa 0,15 giây lặng), xuất lại mp3 mono 24 kHz 64 kbps như cũ.
Cùng nguồn Flash TTS còn một lỗi nữa: cụm "lách" dài khoảng 1 ms ở ĐẦU câu (xem MAU_LACH); công cụ vá bằng đường thẳng.
Phần lời giữ nguyên, không làm lại giọng nên không tốn tiền API. Mỗi tệp chỉ nén mp3 một lần, từ bản gốc.

    python3 cong-cu/cat_ret_cuoi_cau.py THU_MUC [THU_MUC ...]                  # chỉ liệt kê tệp nghi có rẹt
    python3 cong-cu/cat_ret_cuoi_cau.py THU_MUC ... --sua --sao-luu DIR_NGOAI_KHO  # cắt thật, chép bản gốc sang DIR

Tệp bị sửa giữ nguyên tên và đường dẫn nên web không phải đổi mã. Trình duyệt có thể giữ bản cũ vài phút trên
GitHub Pages; tải lại cứng (Ctrl+F5) để nghe bản mới.
"""
import argparse, os, shutil, subprocess, sys
import numpy as np

SR = 24000
FR, HOP = 480, 240          # khung 20 ms, bước 10 ms
NGUONG_LANG = 0.03          # khung "có tiếng" khi RMS > 3% mức lời (khoảng -30 dB)
GAP_TOI_THIEU_MS = 100      # khoảng lặng giữa lời và cụm nhiễu
NHIEU_DAI_TOI_DA_MS = 600
NHIEU_MUC_TOI_THIEU_DB = 0.0    # cụm cuối phải to hơn mức lời (từ cuối của câu thường nhỏ hơn mức này)
DO_PHANG_TOI_THIEU = 0.5        # nhiễu trắng; lời nói và âm /s/, /sh/ tự nhiên thấp hơn nhiều
CHUA_LANG_MS = 150


def doc(path):
    p = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                       capture_output=True)
    if p.returncode != 0 or not p.stdout:
        return None
    return np.frombuffer(p.stdout, dtype=np.float32)


def cac_doan(co_tieng, nối=3):
    idx = np.where(co_tieng)[0]
    if len(idx) == 0:
        return []
    out, s, p = [], idx[0], idx[0]
    for i in idx[1:]:
        if i - p > nối:
            out.append((s, p))
            s = i
        p = i
    out.append((s, p))
    return out


def phang(seg):
    """độ phẳng phổ 300–11.500 Hz: gần 1 là nhiễu trắng, thấp là lời nói"""
    from scipy import signal
    if len(seg) < 512:
        return 0.0
    f, p = signal.welch(seg, SR, nperseg=512)
    p = p[(f > 300) & (f < 11500)] + 1e-14
    return float(np.exp(np.log(p).mean()) / p.mean())


def phat_hien(x):
    """Trả về (mẫu cắt, mô tả) nếu cuối tệp có cụm rẹt; ngược lại None."""
    if x is None or len(x) < SR * 0.3:
        return None
    nf = 1 + (len(x) - FR) // HOP
    idx = np.arange(FR)[None, :] + HOP * np.arange(nf)[:, None]
    rms = np.sqrt((x[idx] ** 2).mean(1) + 1e-12)
    ref = float(np.percentile(rms, 90))
    runs = cac_doan(rms > ref * NGUONG_LANG)
    if len(runs) < 2:
        return None
    (_, truoc_e), (cuoi_s, cuoi_e) = runs[-2], runs[-1]
    gap_ms = (cuoi_s - truoc_e) * 10
    dai_ms = (len(x) - cuoi_s * HOP) / SR * 1000
    muc_db = 20 * np.log10(float(rms[cuoi_s:cuoi_e + 1].max()) / ref)
    if gap_ms < GAP_TOI_THIEU_MS or dai_ms > NHIEU_DAI_TOI_DA_MS or muc_db < NHIEU_MUC_TOI_THIEU_DB:
        return None
    do_phang = phang(x[cuoi_s * HOP:])
    if do_phang < DO_PHANG_TOI_THIEU:
        return None
    het_loi = truoc_e * HOP + FR                      # mẫu cuối của đoạn lời
    bat_dau_nhieu = cuoi_s * HOP
    giu_lang = min(int(CHUA_LANG_MS / 1000 * SR), (bat_dau_nhieu - het_loi) // 2)
    cat = het_loi + max(giu_lang, 0)
    mo_ta = (f'lặng {gap_ms} ms, nhiễu {dai_ms:.0f} ms, {muc_db:+.1f} dB so với lời, '
             f'độ phẳng phổ {do_phang:.2f}, đỉnh {np.abs(x[bat_dau_nhieu:]).max():.2f}')
    return cat, mo_ta


# Cụm lách ~1 ms ở ĐẦU câu của Flash TTS (20 câu thú cưng ở 120 ms; common.qa1–3.vi, qua_hd_01–02 ngay mẫu đầu):
# vài mẫu to ±0,5–0,8 nhảy rời rạc giữa vùng gần im lặng, giống hệt nhau giữa các tệp. Mẫu = cụm của pet_en_lets_play.
MAU_LACH = np.array([0.48, 0.59, 0.23, 0.07, 0.41, 0.59, 0.74, 0.31, -0.06, 0.06, -0.06, 0.05, 0.65, 0.04, -0.54,
                     0.03, -0.02, 0.02, 0.71, 0.73, 0.08, 0.0], dtype=np.float32)


def lach_dau(x):
    """(mẫu đầu, mẫu cuối) của cụm lách ở đầu tệp, hoặc None. Chỉ nhận khi sát đầu tệp (≤3 mẫu) hoặc ở 110–130 ms
    sau ≥100 ms lặng, VÀ khớp mẫu (cosin ≥ 0,75): âm bật /s/, /sh/, /t/ tự nhiên của lời không khớp."""
    a = np.abs(x[:int(0.5 * SR)])
    big = np.where(a > 0.30)[0]
    if len(big) == 0:
        return None
    s = int(big[0])
    if not (s <= 3 or 110 <= s / SR * 1000 <= 130):
        return None
    if s > 3:
        pre = x[max(0, s - int(0.1 * SR)):s]
        if len(pre) < 0.9 * 0.1 * SR or float(np.sqrt((pre ** 2).mean())) > 0.02:
            return None
    n = len(MAU_LACH)
    best = 0.0
    for d in range(-4, 5):
        if s + d < 0 or s + d + n > len(x):
            continue
        w = x[s + d:s + d + n]
        c = float(np.dot(w, MAU_LACH) / (np.linalg.norm(w) * np.linalg.norm(MAU_LACH) + 1e-9))
        best = max(best, c)
    if best < 0.75:
        return None
    return s, s + int(np.where(a[s:s + 48] > 0.30)[0][-1])


def bo_lach(x, s, e):
    """thay đoạn lách (cộng 3 mẫu hai bên) bằng đường thẳng nối hai đầu; ~1 ms nên tai không nhận ra chỗ vá"""
    y = x.copy()
    a, b = max(0, s - 3), min(len(x) - 1, e + 3)
    v0 = y[a - 1] if a > 0 else 0.0
    v1 = y[b + 1] if b + 1 < len(y) else 0.0
    y[a:b + 1] = np.linspace(v0, v1, b - a + 3, dtype=np.float32)[1:-1]
    return y


def ghi_mp3(x, dst, lam_mo_cuoi=True):
    y = x.copy()
    if lam_mo_cuoi:
        fade = min(int(0.02 * SR), len(y))
        y[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)
    y = np.clip(y, -1.0, 1.0)
    p = subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                        '-ar', str(SR), '-ac', '1', '-b:a', '64k', dst], input=y.tobytes(), capture_output=True)
    if p.returncode != 0:
        raise RuntimeError(p.stderr.decode()[:200])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('thu_muc', nargs='+')
    ap.add_argument('--sua', action='store_true', help='cắt và ghi đè tệp (mặc định chỉ liệt kê)')
    ap.add_argument('--sao-luu', help='thư mục NGOÀI kho để chép bản gốc trước khi sửa (bắt buộc với --sua)')
    a = ap.parse_args()
    if a.sua and not a.sao_luu:
        sys.exit('Thiếu --sao-luu: cần nơi chép bản gốc trước khi sửa.')
    tong = co = 0
    for root in a.thu_muc:
        for dp, _, fn in os.walk(root):
            if '/.git' in dp:
                continue
            for f in sorted(fn):
                if not f.lower().endswith('.mp3'):
                    continue
                path = os.path.join(dp, f)
                tong += 1
                x = doc(path)
                r = phat_hien(x)
                d = lach_dau(x)
                if not r and not d:
                    continue
                co += 1
                ghi = []
                if d:
                    ghi.append(f'lách đầu tệp ở {d[0] / SR * 1000:.1f} ms (vá {d[1] - d[0] + 7} mẫu)')
                if r:
                    ghi.append(f'rẹt cuối câu: {len(x)/SR:.2f}s -> {r[0]/SR:.2f}s | {r[1]}')
                print(f'{path}  | ' + ' | '.join(ghi))
                if a.sua:
                    rel = os.path.relpath(path, os.path.commonpath([os.path.abspath(r_) for r_ in a.thu_muc]) if len(a.thu_muc) > 1 else os.path.abspath(root))
                    bak = os.path.join(a.sao_luu, rel)
                    os.makedirs(os.path.dirname(bak), exist_ok=True)
                    if not os.path.exists(bak):
                        shutil.copy2(path, bak)
                    y = bo_lach(x, *d) if d else x
                    if r:
                        y = y[:r[0]]
                    ghi_mp3(y, path, lam_mo_cuoi=bool(r))     # chỉ nén một lần, từ bản gốc
    print(f'Đã xét {tong} tệp, {co} tệp có lách đầu hoặc rẹt cuối câu' + (' (đã sửa)' if a.sua else ' (chưa sửa gì)'))


if __name__ == '__main__':
    main()
