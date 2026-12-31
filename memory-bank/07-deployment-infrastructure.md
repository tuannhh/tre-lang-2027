# 07. Triển khai và hạ tầng

| Môi trường | Trạng thái | Ghi chú |
|---|---|---|
| Vercel (demo) | Đang chạy từ 31/12/2026 | https://tre-lang-2027.vercel.app |
| Cloudflare Workers | Đã chạy thử trên máy bằng wrangler, chưa đưa lên | Nhánh `cloudflare`, `trien-khai/cloudflare/README.md` |

## Biến môi trường lúc dựng

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `RA` | Thư mục kết quả | `dist` |
| `GOC_WEB` | Tên miền công khai, ghi vào thẻ chia sẻ | Xem `src/trang/khung.js` |

Trên máy này nên đặt `RA` ngoài `D:\MISA-project`, vì Google Drive đồng bộ thư mục đó.

## Chạy trên máy

```
npm install
npm run media
npm run build
npm run xem
```

Kho đã có sẵn ảnh nén (`cong/anh`) và giọng đọc (`cong/giong`), nên chỉ chạy `npm run media` khi thêm hoặc đổi ảnh gốc.

## Đưa lên Vercel

1. Dựng với `GOC_WEB` đúng tên miền thật.
2. Chạy `npm test`.
3. Chép kết quả ra một thư mục riêng, bỏ `desktop.ini`.
4. Trong thư mục đó: `vercel deploy --prod --yes`.
5. Kiểm tra trang thật: `node thu/that.mjs` (ảnh, giọng đọc, thẻ chia sẻ, trường hợp không có 3D).

Quay lại bản trước: `vercel rollback`.

## Mã nguồn

Kho GitHub công khai (từ 31/12/2026, không đưa khoá hay tệp nội bộ vào): https://github.com/tuannhh/tre-lang-2027, nhánh `main`. Kho có đủ mã, ảnh, giọng đọc. Hướng dẫn cho devops: `README.md`. Cấu hình máy chủ riêng: `trien-khai/nginx.conf`.

Tệp duy nhất không có trong kho là bản in gốc `nguon/ban-in/ban-goc.pdf` (169 MB, vượt mức 100 MB mỗi tệp của GitHub). Dựng trang không cần tệp này.

## Việc còn treo

- Trang đang gắn `noindex`. Bỏ thẻ này trong `src/trang/khung.js` khi phát hành chính thức.
- Tốc độ đo trên máy có RTX 3050, màn hình 1920×1080: 60 khung hình/giây ở mọi cảnh. Chưa đo trên điện thoại thật.
