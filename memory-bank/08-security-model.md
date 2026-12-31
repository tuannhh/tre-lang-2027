# 08. Mô hình bảo mật

## Xác thực và phân quyền

Không áp dụng: mọi trang công khai, không có đăng nhập, không có biểu mẫu, không lưu dữ liệu người đọc.

## Biện pháp đang dùng

- Chính sách nội dung (CSP) trong `vercel.json`: chỉ chạy mã của chính trang và của Zalo. Bản Cloudflare dùng `_headers`, sinh ra từ chính tệp này lúc dựng.
- `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`.
- Mọi chữ đưa vào HTML đi qua `esc()` hoặc `kd()`.

## Quyết định có chủ đích

- Chữ ký của Tổng Giám đốc hiển thị trong thư như bản in, ở cỡ nhỏ 520 điểm ảnh. Người phụ trách có thể yêu cầu bỏ.
- Zalo là bên thứ ba duy nhất được phép tải mã, vì nút chia sẻ chính thức cần.

## Thông tin nhạy cảm

- Khóa OneAI nằm ngoài dự án. Bài kiểm tra tự động dò khóa và đường dẫn máy trong HTML.
- `vercel link` tạo `.env.local` chứa mã truy cập: xóa ngay, không đưa vào git.
