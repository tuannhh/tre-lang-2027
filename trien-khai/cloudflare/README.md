# Chạy trên Cloudflare Workers

Trang và ảnh nằm trong kho tệp tĩnh của Cloudflare (Workers Static Assets). Một Worker nhỏ (`worker.js`) phục vụ giọng đọc để iPhone phát và tua được, đồng thời không cho trình duyệt nhớ lỗi 404 của tệp mã. Không có cơ sở dữ liệu, không cần khoá bí mật.

## Thử trên máy

Cần Node.js 22.19 trở lên.

```
npm ci
npm run build
npm run cf:xem
```

Mở http://localhost:8787.

## Đưa lên

1. Đăng nhập một lần: `npx wrangler login`. Máy chạy tự động thì đặt biến `CLOUDFLARE_API_TOKEN` và `CLOUDFLARE_ACCOUNT_ID`, không ghi vào kho.
2. Đặt `GOC_WEB` là địa chỉ thật rồi chạy `npm run cf:len`. Lệnh này dựng trang, chạy kiểm thử rồi mới đưa lên.

PowerShell:

```powershell
$env:GOC_WEB = 'https://tre-lang-2027.<tên-tài-khoản>.workers.dev'; npm run cf:len
```

Bash:

```
GOC_WEB=https://tre-lang-2027.<tên-tài-khoản>.workers.dev npm run cf:len
```

`GOC_WEB` được ghi vào thẻ chia sẻ Facebook, Zalo. Đổi tên miền thì phải chạy lại lệnh trên.

3. Kiểm tra trang thật: `node thu/that.mjs https://địa-chỉ-thật`.

## Tên miền riêng

Tên miền phải đang quản lý trong cùng tài khoản Cloudflare. Thêm vào `wrangler.jsonc`:

```
"routes": [{ "pattern": "trelang.ten-mien.vn", "custom_domain": true }]
```

## Quay lại bản trước

`npx wrangler rollback`

## Lưu ý

- Tiêu đề bảo mật và thời hạn nhớ tệp khai báo trong `vercel.json`. Lúc dựng, `cong-cu/tieu-de-cloudflare.mjs` đổi sang tệp `_headers`. Đừng sửa `_headers` bằng tay.
- Cloudflare giới hạn 25 MB mỗi tệp. Kiểm thử có dò giới hạn này; tệp lớn nhất hiện là giọng đọc 4,6 MB.
- Mã dùng chung với bản Vercel, đều ở nhánh `main`. Lúc dựng, `cong-cu/xay.mjs` ghi sẵn tệp cấu hình cho cả hai nơi.
