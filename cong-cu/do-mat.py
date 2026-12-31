"""Dò khuôn mặt trong mọi ảnh gốc để khung ảnh không bao giờ cắt mặt. Ghi src/media/mat.json: {mã: [trái, trên, phải, dưới]} theo tỉ lệ 0..1,
đã nới thêm phần tóc và cằm. Cần opencv-python và mô hình YuNet (đường dẫn ở biến YUNET). python cong-cu/do-mat.py"""
import cv2, glob, json, os, numpy as np
from concurrent.futures import ThreadPoolExecutor
M = os.environ.get('YUNET', 'D:/MISA-project/thu-moi-gau-vang/models/yunet.onnx')
def mot(f):
    ma = os.path.splitext(os.path.basename(f))[0]
    if ma.startswith(('qc-', 'ao-', 'nv-', 'logo', 'og-', 'chu-', 'cm-', 'nen')): return None
    a = cv2.imdecode(np.fromfile(f, np.uint8), cv2.IMREAD_UNCHANGED)
    if a is None: return None
    if a.ndim == 2: a = cv2.cvtColor(a, cv2.COLOR_GRAY2BGR)
    if a.shape[2] == 4: k = a[..., 3:] / 255.; a = (a[..., :3] * k + 128 * (1 - k)).astype(np.uint8)
    H, W = a.shape[:2]; ds = []
    for canh in (640, 1600):
        t = min(1.5, canh / max(H, W)); b = cv2.resize(a, None, fx=t, fy=t); h, w = b.shape[:2]
        n = cv2.FaceDetectorYN.create(M, '', (w, h), .8, .3, 5000).detect(b)[1]
        if n is not None: ds += [(x / w, y / h, (x + r) / w, (y + c) / h) for x, y, r, c in n[:, :4]]
    if not ds: return None
    cao = max(d[3] - d[1] for d in ds); ds = [d for d in ds if d[3] - d[1] > cao * .35]          # bỏ mặt li ti ở hậu cảnh
    o = [min(d[0] - .25 * (d[2] - d[0]) for d in ds), min(d[1] - .45 * (d[3] - d[1]) for d in ds), max(d[2] + .25 * (d[2] - d[0]) for d in ds), max(d[3] + .2 * (d[3] - d[1]) for d in ds)]
    return ma, [round(float(min(1, max(0, v))), 3) for v in o], len(ds)
F = [f for f in glob.glob('media-goc/anh/*') + glob.glob('media-goc/ve/*') if f.lower().endswith(('.jpg', '.png'))]
with ThreadPoolExecutor(4) as ex: K = [k for k in ex.map(mot, F) if k]
json.dump({k[0]: k[1] for k in sorted(K)}, open('src/media/mat.json', 'w'), separators=(',', ':')); print(len(F), 'ảnh,', len(K), 'ảnh có mặt'); print({k[0]: k[1:] for k in K if k[0] in ('p46-2', 'p48-1', 'p22-0', 'chu-tich-tach', 'p40-0', 'ho-tuong-dau')})
