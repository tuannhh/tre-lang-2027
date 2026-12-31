# 02. Công nghệ và kiến trúc

## Kiến trúc tổng thể

```
PDF bản in ─► cong-cu/*.py ─► src/noi-dung/tap-chi.json ─┐
Ảnh gốc    ─► nen-media.mjs ─► cong/anh (AVIF, WebP)      ├─► cong-cu/xay.mjs ─► dist/ (HTML tĩnh) ─► Vercel
OneAI      ─► doc-giong.mjs ─► cong/giong (MP3)           │
Cảnh 3D: vẽ hoàn toàn bằng mã (src/gl), không có tệp mô hình ┘
```

Trang tĩnh hoàn toàn: không máy chủ ứng dụng, không cơ sở dữ liệu, không đăng nhập.

## Backend

Không áp dụng. Lý do: nội dung mỗi năm đổi một lần, không thu thập dữ liệu người đọc. Trang tĩnh nhanh nhất và ít điểm hỏng nhất.

## Frontend

| Công nghệ | Phiên bản | Vai trò |
|---|---|---|
| Three.js | 0.188.0 | Lũy tre ánh sáng ở mọi trang, máy chủ DGX B300 |
| GSAP | 3.15.1 | Chuyển trang, hiện dần khi cuộn |
| Lenis | 1.3.32 | Cuộn mượt |
| Vite | 8.4.5 | Đóng gói JS, CSS |
| sharp | 0.35.6 | Nén ảnh AVIF, WebP nhiều cỡ |
| Inter (tệp font đặt trong trang) | | Font chủ đạo cho tiêu đề và nội dung |

### Vì sao chọn công nghệ này?

- HTML viết sẵn từng trang: bài hiện ngay cả khi JavaScript lỗi, và Facebook, Zalo đọc được ảnh, tiêu đề khi chia sẻ.
- Không dùng React: trang chủ yếu là bài đọc, thêm khung sẽ nặng mà không có lợi ích tương ứng.
- Inter: yêu cầu trực tiếp của người phụ trách.

## Lưu trữ

| Thành phần | Nơi để | Vào git? |
|---|---|---|
| Nội dung bài | `src/noi-dung/` | Có |
| Ảnh gốc đã tách | `media-goc/anh/` | Không, vì nặng |
| Ảnh vẽ thêm | `media-goc/ve/` | Có |
| Ảnh, giọng đã nén | `cong/` | Không, dựng lại được |
| File in gốc | `nguon/` | Chỉ có chữ trích ra |
