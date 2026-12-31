# 07. Triển khai và hạ tầng

| Môi trường | Trạng thái | Ghi chú |
|---|---|---|
| Vercel (demo) | Đang chạy từ 31/12/2026 | https://tre-lang-2027.vercel.app |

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

Thiếu `media-goc/anh` hoặc `cong/giong` (không có trong git) thì phải chạy lại luồng ở tệp 05.

## Đưa lên Vercel

1. Dựng với `GOC_WEB` đúng tên miền thật.
2. Chạy `npm test`.
3. Chép kết quả ra một thư mục riêng, bỏ `desktop.ini`.
4. Trong thư mục đó: `vercel deploy --prod --yes`.
5. Kiểm tra trang thật: `node thu/that.mjs` (ảnh, giọng đọc, thẻ chia sẻ, trường hợp không có 3D).

Quay lại bản trước: `vercel rollback`.

## Mã nguồn

Kho GitHub riêng tư: https://github.com/tuannhh/tre-lang-2027, nhánh `main`. Ảnh gốc đã tách và giọng đọc không có trong kho vì nặng.

## Việc còn treo

- Trang đang gắn `noindex`. Bỏ thẻ này trong `src/trang/khung.js` khi phát hành chính thức.
- Tốc độ đo trên máy có RTX 3050, màn hình 1920×1080: 60 khung hình/giây ở mọi cảnh. Chưa đo trên điện thoại thật.
