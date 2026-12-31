# 05. Luồng làm nội dung

## Luồng: đưa bản in lên web

1. Trích chữ và ảnh từ PDF: `tach-chu.py`, `do-anh-goc.py`, `cat-anh.py`.
2. Ảnh lấy từ bản in chất lượng cao, đổi màu CMYK sang RGB theo hồ sơ màu của chính tệp in: `chuyen-mau.py`.
3. Ghép thành `tap-chi.json`: `dung-noi-dung.py`.
4. Tách chân dung lãnh đạo và 10 nhân vật khỏi mảng nền màu: `tach-chan-dung.py` rồi `don-chan-dung.py`. Chỉ đổi độ trong suốt, không đổi điểm ảnh khuôn mặt.
5. Nén ảnh: `npm run media`.
6. Dựng trang: `npm run build`. Kiểm tra: `npm test`.

**Quy tắc:** chữ trên web phải trùng bản in. Bài kiểm tra tự động so toàn bộ chữ của PDF với trang đã dựng.

### Những chỗ khác bản in, có chủ đích

- Bỏ đầu trang, chân trang, số trang của bản in (một số trang in còn ghi "Số Tết Ất Tỵ 2025").
- Nối lại từ bị ngắt dòng ở trang 17, 22, 44. Bỏ dấu chấm thừa ở trang 43.
- Sơ đồ kiểm toán trang 45: sửa lỗi gõ trong hình ("Quay tắc" thành "Quy tắc", "GI.V" thành "GLV", "khóa số" thành "khóa sổ", "cấu tốc" thành "cấu trúc", "phục phân công" thành "phục vụ phân công", "chậm tiện độ" thành "chậm tiến độ", "liễn kết" thành "liên kết").
- Quảng cáo trang 49 giữ nguyên cụm "trên thời gian cho học sinh" trong ảnh trang in, dù có thể là lỗi in.

## Luồng: giọng đọc

1. `loi-doc.mjs` đổi chữ viết thành lời đọc (số, ngày, viết tắt, tên tiếng Anh) và chia đoạn dưới giới hạn của OneAI.
2. `doc-giong.mjs` gọi OneAI, bỏ qua đoạn đã có.
3. `khop-nhanh.py` ghép tệp, cân âm lượng, tìm mốc bắt đầu từng đoạn theo độ dài chữ và chỗ lặng.
4. `khop-giong.py` (tùy chọn, chậm) nghe lại bằng Whisper để đối chiếu.

**Đã nghe lại bằng Whisper:** 10 trong 23 bản, tỷ lệ khớp 0,89 đến 0,99, phần lệch chủ yếu do Whisper viết khác từ mượn. 13 bản còn lại mới kiểm tra tốc độ đọc và độ dài.

## Luồng: quảng cáo

Quảng cáo không chen giữa đoạn văn. Mỗi banner luôn có nhãn "Quảng cáo". Chi tiết đầy đủ xem ở nút "Xem trang in".
