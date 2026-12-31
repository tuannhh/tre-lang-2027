# 01. Tổng quan dự án

## Dự án là gì?

Bản e-magazine của **Tre Làng**, bản tin nội bộ mỗi năm một số của Tập đoàn MISA. Số này là Tết Đinh Mùi 2027, 60 trang in. Trang web giữ nguyên chữ và ảnh của bản in, trình bày theo phong cách công nghệ, chủ đề "Bứt tốc trong kỷ nguyên Agentic AI".

Tính năng chính:
- Trang bìa dùng hình chủ đạo của bìa in, đặt giữa "lũy tre ánh sáng" 3D. Cuộn xuống, các đốt tre xếp lại thành hình riêng của từng chuyên mục: la bàn, vân tay, sóng vọng, cuốn sách, quả cầu.
- Thư chúc Tết và 22 bài, mỗi bài một địa chỉ riêng.
- Sơ đồ, bảng, vòng tròn số liệu được vẽ lại bằng mã, có chuyển động, chữ giữ nguyên.
- Mỗi bài có bản đọc bằng giọng AMIS OneAI, đoạn đang đọc được tô sáng.
- Nút chia sẻ Facebook, Zalo, sao chép đường dẫn.
- Trang quảng cáo được tách khỏi mạch đọc, thành banner giữa các chuyên mục và cuối một số bài, kèm nút "Xem trang in".

## Người phụ trách

- **Người yêu cầu:** cán bộ MISA phụ trách ấn phẩm. Không ghi thông tin cá nhân ở đây.
- **Lưu ý khi trao đổi:** dùng tiếng Việt, nói đơn giản. Người yêu cầu kiểm tra kỹ chi tiết thương hiệu: khuôn mặt, logo, áo đồng phục, từng dòng chữ.

## Môi trường

| Môi trường | Địa chỉ | Cơ sở dữ liệu | Ghi chú |
|---|---|---|---|
| Phát triển | http://127.0.0.1:4327 | Không có | `npm run build` rồi `npm run xem` |
| Demo | https://tre-lang-2027.vercel.app | Không có | Vercel, chưa cho máy tìm kiếm lập chỉ mục |
| Sản xuất | Chưa xác định | | |

## Đối tượng sử dụng

| Vai trò | Phạm vi | Ghi chú |
|---|---|---|
| Người đọc | Xem, nghe, chia sẻ mọi bài | Không cần đăng nhập |

## Quy trình đọc điển hình

Mở trang bìa → cuộn qua 5 chuyên mục → chọn bài hoặc mở Mục lục → đọc hoặc nghe bài → chia sẻ → sang bài kế tiếp. Trình phát giọng đọc không ngắt khi chuyển bài.
