"""Dê số Tết 2027: tranh Codex vẽ trên nền đen -> PNG trong suốt (độ sáng thành độ trong) + hạt sáng cho hiệu ứng tụ hình.
python cong-cu/de-so.py <tranh.png>  ->  media-goc/ve/de-so.png, src/media/de.json"""
import sys, json, numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); a = np.asarray(im).astype(np.float32) / 255
nen = np.median(np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)]), 0)
b = np.clip((a - nen) / (1 - nen), 0, 1); al = b.max(2); mau = np.where(al[..., None] > 1e-3, b / np.maximum(al, 1e-3)[..., None], 0)
al = np.clip((al - .035) / .75, 0, 1) ** .82                       # phần tối của dê vẫn đặc, nền sạch hẳn
ys, xs = np.where(al > .12); y0, y1, x0, x1 = max(0, ys.min() - 10), ys.max() + 10, max(0, xs.min() - 10), xs.max() + 10
o = Image.fromarray((np.dstack([mau, al])[y0:y1, x0:x1] * 255).astype(np.uint8), 'RGBA'); o.save('media-goc/ve/de-so.png'); print('nền', nen, 'cỡ', o.size)
H = 230; W = round(o.width * H / o.height); s = np.asarray(o.resize((W, H), Image.LANCZOS)).astype(np.float32); p = (s[..., 3] / 255) ** 1.3; rng = np.random.default_rng(2027)
n = min(7000, int((p > .1).sum())); k = rng.choice(W * H, n, replace=False, p=(p / p.sum()).ravel()); y, x = np.divmod(k, W); c = s[y, x, :3] * np.maximum(.45, s[y, x, 3:4] / 255)
json.dump({'w': W, 'h': H, 'x': x.tolist(), 'y': y.tolist(), 'c': ['%02x%02x%02x' % tuple(int(v) for v in q) for q in c]}, open('src/media/de.json', 'w'), separators=(',', ':')); print(n, 'hạt')
