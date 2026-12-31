"""Bỏ mảng nền xanh lá, cam, kem sau chân dung để đặt lên nền xanh đêm chung. Chỉ thêm độ trong suốt; điểm ảnh khuôn mặt giữ nguyên.
Ảnh gốc: media-goc/anh/*.jpg -> media-goc/anh/<tên>-tach.png. Chạy bằng môi trường Python có onnxruntime, opencv, pillow."""
import numpy as np, cv2, importlib.util, sys
from PIL import Image
sp = importlib.util.spec_from_file_location('tl', 'cong-cu/tach-lop.py'); tl = importlib.util.module_from_spec(sp); sp.loader.exec_module(tl)
A = 'media-goc/anh/'
def lam(t):
    im = np.asarray(Image.open(A + t + '.jpg').convert('RGB')); k = min(1, 1600 / max(im.shape[:2])); im = cv2.resize(im, None, fx=k, fy=k, interpolation=cv2.INTER_AREA) if k < 1 else im
    m = tl.mask(im); m = np.clip((m - .06) / .88, 0, 1)
    # viền tóc, viền áo: lấy màu của phần chắc chắn thuộc về người, tránh ám màu nền cũ
    chac = (m > .97).astype(np.uint8); chac = cv2.erode(chac, np.ones((3, 3), np.uint8))
    _, nhan = cv2.distanceTransformWithLabels(1 - chac, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(chac); bang = np.zeros((nhan.max() + 1, 2), int); bang[nhan[ys, xs]] = np.stack([ys, xs], 1); g = bang[nhan]; gan = im[g[..., 0], g[..., 1]].astype(np.float32); gan = cv2.GaussianBlur(gan, (0, 0), 2)
    w = np.clip((m - .55) / .42, 0, 1)[..., None]; w[chac > 0] = 1; ra = im * w + gan * (1 - w)
    y, x = np.nonzero(m > .05); o = np.dstack([ra.astype(np.uint8), (m * 255).astype(np.uint8)])[y.min():y.max() + 1, x.min():x.max() + 1]
    Image.fromarray(o, 'RGBA').save(A + t + '-tach.png'); return o
if __name__ == '__main__':
    B = []
    for t in sys.argv[1:]:
        o = lam(t); s = min(380 / o.shape[1], 380 / o.shape[0]); q = cv2.resize(o, None, fx=s, fy=s, interpolation=cv2.INTER_AREA).astype(np.float32); n = np.zeros((390, 390, 3), np.float32); n[:] = (6, 22, 92); a = q[..., 3:] / 255; h, w = q.shape[:2]; n[:h, :w] = q[..., :3] * a + n[:h, :w] * (1 - a); B.append(n.astype(np.uint8))
    while len(B) % 5: B.append(np.zeros((390, 390, 3), np.uint8))
    Image.fromarray(np.vstack([np.hstack(B[i:i + 5]) for i in range(0, len(B), 5)])).save('D:/_tre-lang-tam/anh/S3.jpg', quality=88)
