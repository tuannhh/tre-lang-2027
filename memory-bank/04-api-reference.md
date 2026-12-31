# 04. Dịch vụ ngoài

Trang không có API riêng. Các dịch vụ ngoài đang dùng:

### Chia sẻ Facebook

- Mở `https://www.facebook.com/sharer/sharer.php?u=<địa chỉ bài>` ở cửa sổ mới. Không nhúng mã của Facebook.
- Ảnh và tiêu đề lấy từ thẻ `og:*` của từng trang, ảnh 1200×630 trong `/og/`.

### Chia sẻ Zalo

- Bộ công cụ chính thức `https://sp.zalo.me/plugins/sdk.js`, chỉ tải khi cần.
- Nút dùng `data-oaid="579745863508352884"` và `data-customize="true"`.
- Chỉ chạy đúng trên HTTPS với tên miền công khai. Chạy trên máy (HTTP) bị chặn là bình thường.

### Giọng đọc AMIS OneAI

- Chỉ gọi lúc sản xuất, từ máy người làm: `cong-cu/doc-giong.mjs`. Trang web không gọi OneAI.
- Khóa truy cập nằm ngoài dự án, đọc qua `cong-cu/oneai-env.mjs`. Không ghi khóa vào mã hay tài liệu.
- "Gia sư 6" đọc thư và bài của lãnh đạo. "Trợ lý số 6" đọc các bài còn lại.
