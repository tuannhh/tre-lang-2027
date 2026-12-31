"""Dọn viền màu còn sót và làm mờ dần chân ảnh sau khi chạy tach-chan-dung.py. Chỉ sửa độ trong suốt, không đổi màu điểm ảnh."""
import numpy as np, cv2, os
from PIL import Image
A = 'media-goc/anh/'; os.makedirs('D:/_tre-lang-tam/tach-tho', exist_ok=True); B = []
for t in ['chu-tich', 'tong-giam-doc', 'pho-tgd-nguyen', 'pho-tgd-minh'] + [f'nguoi-{i:02d}' for i in range(1, 11)]:
    tho = f'D:/_tre-lang-tam/tach-tho/{t}.png'
    if not os.path.exists(tho): Image.open(A + t + '-tach.png').save(tho, compress_level=1)
    im = np.asarray(Image.open(tho)).copy(); h, w = im.shape[:2]; a = im[..., 3].astype(np.float32) / 255; R, G, Bl = [im[..., i].astype(int) for i in range(3)]; yy, xx = np.mgrid[0:h, 0:w]; yy = yy / h; xx = xx / w
    xoa = np.zeros((h, w), np.uint8)
    if t.startswith('nguoi'):
        cam = ((R > 215) & (G > 85) & (G < 150) & (Bl < 95) & (yy > .8) & ((xx < .2) | (xx > .8))).astype(np.uint8)
        if t == 'nguoi-10': cam = ((R > 215) & (G > 85) & (G < 150) & (Bl < 95) & (yy > .55) & (xx > .86)).astype(np.uint8)
        n, nh, st, _ = cv2.connectedComponentsWithStats(cam)
        for i in range(1, n):
            if st[i, 4] > 250: xoa |= (nh == i).astype(np.uint8)
    if t == 'tong-giam-doc':
        v = ((R > 190) & (G > 140) & (R - Bl > 110) & (G > .74 * R) & (yy > .27) & (yy < .75)).astype(np.uint8); v = cv2.dilate(v, np.ones((3, 3), np.uint8)); n, nh, st, _ = cv2.connectedComponentsWithStats(v)
        for i in range(1, n):
            if max(st[i, 2], st[i, 3]) > h * .04 and st[i, 0] > w * .5: xoa |= (nh == i).astype(np.uint8)
    if xoa.any(): xoa = cv2.dilate(xoa, np.ones((7, 7), np.uint8)); a *= 1 - cv2.GaussianBlur(xoa.astype(np.float32), (0, 0), 1.2)
    d, c = (.56, .72) if t == 'chu-tich' else (.72, .94); k = np.clip((c - yy) / (c - d), 0, 1); a *= k * k * (3 - 2 * k); im[..., 3] = (a * 255).astype(np.uint8)
    im = im[:int(h * c)]; Image.fromarray(im, 'RGBA').save(A + t + '-tach.png'); q = Image.fromarray(im, 'RGBA'); q.thumbnail((270, 330)); n = Image.new('RGBA', (278, 330), (14, 48, 160, 255)); n.alpha_composite(q, (0, 330 - q.height)); B.append(np.asarray(n)[..., :3])
Image.fromarray(np.vstack([np.hstack(B[:7]), np.hstack(B[7:])])).save('D:/_tre-lang-tam/anh/S5.jpg', quality=88)
