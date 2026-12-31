# 06. Kiến trúc giao diện

## Cách tổ chức

| Tệp | Vai trò |
|---|---|
| `src/trang/chu.js` | Hàm dùng chung: chống chèn mã, giữ cụm từ không bị ngắt dòng, biểu tượng, thẻ ảnh |
| `src/trang/khung.js` | Khung HTML, thẻ chia sẻ, đầu trang, mục lục, chân trang |
| `src/trang/trang-bia.js`, `trang-bai.js` | Trang bìa, trang bài |
| `src/trang/khoi.js` | Từng loại khối nội dung và 4 sơ đồ |
| `src/main.js` | Chuyển trang, cuộn, hiện dần, hộp thoại, chia sẻ |
| `src/nghe.js` | Trình phát giọng đọc |
| `src/canh.js` | Dê ánh sáng ở thư chúc Tết |
| `src/gl/dang-tre.js` | Tọa độ 8 hình của lũy tre |
| `src/gl/luy-tre.js` | Vẽ và biến hình lũy tre theo vị trí cuộn |
| `src/gl/b300.js` | Xem máy chủ DGX B300 bằng 3D |

## Ngôn ngữ hình "Lũy tre ánh sáng"

- Cả trang một nền xanh đêm (`--dem`), một màu ánh sáng trắng xanh. Màu hổ phách (`--ho`) chỉ dùng làm điểm nhấn rất nhỏ.
- Một canvas cố định `#gl` nằm sau toàn trang. 7.000 đốt sáng (điện thoại 4.200) xếp lại thành hình của đoạn đang đọc.
- Gắn hình cho một đoạn bằng `data-dang`, độ sáng bằng `data-sang`:

| `data-dang` | Hình | Dùng ở |
|---|---|---|
| 0 | Lũy tre | Bìa, thư, đầu bài |
| 1 | Năm cây tre | Mục lục |
| 2 | La bàn | Định hướng phát triển |
| 3 | Vân tay | Dấu ấn MISA |
| 4 | Sóng vọng | Tiếng vọng MISA |
| 5 | Cuốn sách | MISA Ký sự |
| 6 | Quả cầu | Văn hoá thể thao |
| 7 | Hàng tre chạy tới chân trời | Cuối trang, bài tiếp theo |

- Ảnh và chữ của bản in giữ nguyên. Chỉ nền được thay cho đồng nhất.
- Sơ đồ dùng một dải xanh duy nhất (`BAC` trong `khoi.js`).

## Khuôn mẫu lặp lại

- Chuyển bài: tải HTML trang mới, thay phần `<main>`, che bằng 7 đốt tre. Trình phát vẫn chạy.
- Tiêu đề qua hàm `kt()`: giữ từ ghép tiếng Việt trên cùng một dòng. Thêm từ mới vào danh sách `GHEP`.
- Cảnh 3D tự giảm độ nét khi máy vẽ chậm và ngừng vẽ ở đoạn đọc chữ.

## Phương án dự phòng

| Tình huống | Cách hiển thị |
|---|---|
| Không có WebGL | Ảnh nền tĩnh `src/media/nen-tre.webp` chụp từ chính cảnh 3D |
| Người đọc bật giảm chuyển động | Lũy tre và sơ đồ đứng yên |
| Không có JavaScript | Vẫn đọc được toàn bộ bài |

## Danh sách trang

| Trang | Số lượng |
|---|---|
| `/` | 1 |
| `/bai/<id>` | 22 |
| `/404` | 1 |
