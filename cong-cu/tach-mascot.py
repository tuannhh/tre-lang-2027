"""Tách nhân vật Codex vẽ khỏi nền phẳng xanh đêm -> media-goc/ve/<mã>.png. BiRefNet cho thân người (váy, quần xanh gần màu nền), khác biệt màu cho cành hoa, ngón tay, gậy.
Chạy bằng môi trường Python của nexus-armor-video: python cong-cu/tach-mascot.py <mã...>"""
import numpy as np, cv2, importlib.util, sys, os
from PIL import Image
sp = importlib.util.spec_from_file_location('tl', 'cong-cu/tach-lop.py'); tl = importlib.util.module_from_spec(sp); sp.loader.exec_module(tl)
V = 'D:/_tre-lang-tam/ve2/tho/'; R = 'media-goc/ve/'
def lam(t):
    im = np.asarray(Image.open(V + t + '.png').convert('RGB')); H, W = im.shape[:2]; m = np.clip((tl.mask(im) - .08) / .84, 0, 1)
    vien = np.concatenate([im[:12].reshape(-1, 3), im[:, :12].reshape(-1, 3), im[:, -12:].reshape(-1, 3)]); nen = np.median(vien, 0)
    d = np.abs(cv2.GaussianBlur(im, (0, 0), .8).astype(np.float32) - nen).max(2); d = np.clip((d - 26) / 44, 0, 1)
    gan = cv2.dilate((m > .5).astype(np.uint8), np.ones((3, 3), np.uint8), iterations=int(H * .055)); a = np.maximum(m, d * gan)
    n, lab, st, _ = cv2.connectedComponentsWithStats((a > .35).astype(np.uint8)); to = st[1:, 4].max(); giu = np.isin(lab, [i for i in range(1, n) if st[i, 4] > to * .0006]); a *= cv2.dilate(giu.astype(np.uint8), np.ones((5, 5), np.uint8))
    A = a[..., None]; mau = np.where(A > .02, (im - nen * (1 - A)) / np.maximum(A, .25), im).clip(0, 255)   # bỏ ám màu nền ở viền
    y, x = np.nonzero(a > .05); o = np.dstack([mau.astype(np.uint8), (a * 255).astype(np.uint8)])[y.min():y.max() + 1, x.min():x.max() + 1]; Image.fromarray(o, 'RGBA').save(R + t + '.png'); print(t, o.shape, flush=True)
for t in sys.argv[1:]: lam(t)
