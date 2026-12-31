# 03. Dữ liệu nội dung

Trang không có cơ sở dữ liệu. Nội dung nằm trong các tệp JSON dưới đây.

## `src/noi-dung/tap-chi.json`

Sinh bởi `cong-cu/dung-noi-dung.py` từ chữ trích trong `nguon/chu/pNN.txt`. **Không sửa tay**: sửa ở tệp Python rồi chạy lại.

| Khóa | Ý nghĩa |
|---|---|
| `thu` | Thư chúc Tết và phần ký |
| `muc` | 5 chuyên mục: `dinh-huong`, `dau-an`, `tieng-vong`, `ky-su`, `van-hoa` |
| `bai` | 22 bài |
| `qc` | 6 quảng cáo: `ava-ban-hang`, `oneai`, `amis`, `ihos`, `igov-edu`, `he-sinh-thai` |

Mỗi bài có: `id` (cũng là địa chỉ), `muc`, trang in, tiêu đề chia theo cụm chính và phụ, `ten`, `tg` (tác giả), `anh`, `alt`, `mau`, và `noi`, tức danh sách khối nội dung. Loại khối nằm ở `src/trang/khoi.js`: đoạn văn, tiêu đề nhỏ, ảnh, bảng so sánh, thẻ, số liệu, trích dẫn, tin, chân dung và 4 sơ đồ động.

## `src/noi-dung/giong.json`

`{ "<id bài>": { "s": số giây, "d": [[số thứ tự khối, giây bắt đầu], …] } }`. Sinh bởi `cong-cu/khop-nhanh.py`. Dùng để hiện nút nghe và tô sáng đoạn đang đọc.

## `src/media/anh.json`

Danh sách tệp đã nén, sinh bởi `nen-media.mjs`. Tên tệp có mã băm nên trình duyệt được phép lưu lâu dài.
