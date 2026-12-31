# Tre Làng 2027

E-magazine bản tin nội bộ Tre Làng của Tập đoàn MISA, số Tết Đinh Mùi 2027. Trang tĩnh, không có máy chủ hay cơ sở dữ liệu.

Bản demo: https://tre-lang-2027.vercel.app

## Dựng trang

Cần Node.js 22 trở lên.

```
npm ci
GOC_WEB=https://ten-mien-that npm run build
npm test
npm run xem
```

- Kết quả nằm trong `dist/`. Xem thử tại http://127.0.0.1:4327.
- **`GOC_WEB` bắt buộc đổi khi dùng tên miền khác.** Giá trị này được ghi vào thẻ chia sẻ Facebook, Zalo. Để trống thì dùng tên miền demo.
- Ảnh nén và giọng đọc đã có sẵn trong kho, không cần tạo lại.

## Triển khai

**Vercel:** nối kho này với dự án Vercel. Lệnh dựng và thư mục kết quả đã khai báo trong `vercel.json`. Đặt biến môi trường `GOC_WEB`.

**Cloudflare Workers:** xem `trien-khai/cloudflare/README.md` (nhánh `cloudflare`, dùng wrangler).

**Máy chủ riêng:** chép `dist/` lên máy chủ và dùng `trien-khai/nginx.conf`. Tệp này có sẵn địa chỉ không đuôi `.html`, bộ nhớ đệm và các tiêu đề bảo mật.

## Trước khi phát hành chính thức

1. Trang đang chặn công cụ tìm kiếm bằng thẻ `noindex` trong `src/trang/khung.js`. Bỏ thẻ này nếu muốn Google tìm thấy.
2. Đặt `GOC_WEB` đúng tên miền rồi dựng lại.
3. Chạy HTTPS. Nút chia sẻ Zalo không tải được trên HTTP.
4. Dán địa chỉ trang vào công cụ Sharing Debugger của Facebook để cập nhật ảnh chia sẻ.

## Trong kho có gì

| Thư mục | Nội dung |
|---|---|
| `src/` | Mã giao diện và nội dung (`src/noi-dung/tap-chi.json`) |
| `cong/anh`, `cong/giong` | Ảnh đã nén, giọng đọc hoàn chỉnh dùng trên trang |
| `media-goc/` | Ảnh gốc, tranh vẽ thêm, ảnh chia sẻ |
| `giong/tho` | Giọng đọc thô trước khi ghép |
| `nguon/` | PDF bản web, chữ và ảnh tách từ PDF |
| `cong-cu/` | Mã dựng trang và xử lý ảnh, giọng đọc |
| `kiem-thu/` | Kiểm thử, có so chữ trên web với PDF |
| `trien-khai/` | Cấu hình nginx |
| `memory-bank/` | Tài liệu dự án |

Các tệp Python trong `cong-cu/` và các tệp trong `thu/` chạy trên máy làm nội dung, có đường dẫn riêng của máy đó. Dựng và triển khai trang không cần tới chúng.

Bản in gốc 169 MB không có trong kho vì GitHub chỉ nhận tệp dưới 100 MB.
