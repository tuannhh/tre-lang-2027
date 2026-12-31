"""Lấy đường nét chữ Tre Làng từ logo để dựng khối 3D. Ghi src/gl/net-tre-lang.js.
Chạy: D:/MISA-project/_venvs/ai-style-booth/Scripts/python.exe -X utf8 cong-cu/net-chu.py"""
import cv2, numpy as np, json
im = cv2.imdecode(np.fromfile('media-goc/ve/logo-tre-lang.png', np.uint8), cv2.IMREAD_UNCHANGED); H, W = im.shape[:2]
b, g, r, a = [im[..., i].astype(int) for i in range(4)]; tr = (a > 128) & (g > 130)
def net(mask, eps):
    m = cv2.GaussianBlur((mask * 255).astype(np.uint8), (0, 0), 1.2); m = cv2.copyMakeBorder((m > 127).astype(np.uint8), 4, 4, 4, 4, cv2.BORDER_CONSTANT)
    cs, hr = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); ra = []
    for i, c in enumerate(cs):
        if hr[0][i][3] >= 0 or cv2.contourArea(c) < 60: continue
        lo, k = [], hr[0][i][2]
        while k >= 0:
            if cv2.contourArea(cs[k]) > 40: lo.append(cs[k])
            k = hr[0][k][0]
        ra.append([[(p - 4).tolist() for p in cv2.approxPolyDP(x, eps, True)[:, 0]] for x in [c, *lo]])
    return sorted(ra, key=lambda s: min(p[0] for p in s[0]))
do = net((a > 128) & ~tr, 1.1); trang = net(tr, .9)
phang = lambda ds: [[[v for p in c for v in p] for c in s] for s in ds]
open('src/gl/net-tre-lang.js', 'w', encoding='utf8', newline='\n').write(f'// Sinh bởi cong-cu/net-chu.py từ logo Tre Làng. Mỗi hình: [viền ngoài, lỗ…], điểm x,y liền nhau.\nexport const W = {W}, H = {H}\nexport const DO = {json.dumps(phang(do), separators=(",", ":"))}\nexport const TRANG = {json.dumps(phang(trang), separators=(",", ":"))}\n')
for t, ds in (('đỏ', do), ('trắng', trang)): print(t, len(ds), [(min(p[0] for p in s[0]), max(p[0] for p in s[0]), min(p[1] for p in s[0]), max(p[1] for p in s[0]), len(s[0]), len(s) - 1) for s in ds])
