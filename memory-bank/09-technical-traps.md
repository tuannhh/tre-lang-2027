# 09. Bẫy kỹ thuật

## 1. Card đồ họa bị treo khi vừa chạy Whisper vừa mở nhiều Chrome 3D

**Triệu chứng:** chụp màn hình treo, `nvidia-smi` báo "GPU is lost".
**Nguyên nhân:** card RTX 3050 mất kết nối khi nhiều tác vụ cùng dùng. Nguyên nhân sâu hơn chưa xác định.
**Cách xử lý:** khởi động lại máy. Trong lúc chờ, chạy Chrome và Whisper bằng CPU.
**Bài học:** không chạy nhận dạng tiếng nói cùng lúc với kiểm tra 3D.

## 2. Làm sạch viền ảnh theo màu xóa nhầm người

**Triệu chứng:** một mảng tóc và dây đeo thẻ biến mất sau khi xóa viền cam, vàng.
**Nguyên nhân:** lọc theo màu trên cả ảnh, trong khi da và áo có màu gần giống.
**Cách xử lý:** `don-chan-dung.py` chỉ tìm ở vùng rìa có mảng nền cũ.
**Bài học:** sửa ảnh có người phải xem lại từng ảnh bằng mắt.

## 3. Chrome thử nghiệm vẽ bằng CPU làm chụp hình quá giờ

**Triệu chứng:** lệnh chụp cảnh 3D treo.
**Cách xử lý:** `thu/chrome.sh` mặc định dùng card đồ họa; chỉ đặt `VE=swiftshader` khi card không dùng được.

## 4. Google Drive chèn `desktop.ini`

**Triệu chứng:** lệnh git hỏng, tệp lạ trong bản dựng.
**Cách xử lý:** dữ liệu git để ở `D:\_git`; mọi mã quét thư mục phải lọc `desktop.ini`; bản dựng để ngoài vùng đồng bộ.

## 5. Nhãn dành cho trình đọc màn hình che mất chữ của bản in

**Triệu chứng:** bảng so sánh trang 19 mất chữ "VS".
**Nguyên nhân:** ô giữa chỉ ghi nhãn ẩn "Tiêu chí", quên hiện chữ gốc.
**Bài học:** bài kiểm tra so chữ với PDF phải soi cả cụm ngắn.

## 6. Whisper bịa câu

**Triệu chứng:** đoạn lặng ra câu "hãy đăng ký kênh".
**Nguyên nhân:** đặc tính của mô hình, không phải lỗi giọng đọc.
**Cách xử lý:** chỉ dùng mốc Whisper khi độ khớp trên 0,96, còn lại dùng `khop-nhanh.py`.

## 7. Tựa đề đè lên chữ trên điện thoại

**Triệu chứng:** tựa đề phần tụt xuống, chồng lên đoạn văn.
**Nguyên nhân:** `top: 112px` đặt cho `position: sticky` vẫn có tác dụng khi đổi sang `relative`.
**Bài học:** đổi kiểu neo ở cỡ nhỏ thì đặt lại cả `top`.

## 8. Thanh đầu trang giật khi cuộn

**Triệu chứng:** thanh ẩn hiện liên tục khi lăn chuột.
**Nguyên nhân:** ẩn hiện theo chiều cuộn, trong khi cuộn mượt đổi chiều rất nhỏ ở cuối mỗi lần lăn.
**Cách xử lý:** thanh luôn cố định; chỉ đổi nền một lần khi qua 40px.

## 9. Khối cao không hiện ra khi cuộn tới

**Triệu chứng:** bộ ảnh dài để trống một lúc lâu dù đã nằm trong màn hình.
**Nguyên nhân:** `clip-path` thu khối về một vạch ở giữa, `IntersectionObserver` tính theo phần còn thấy nên chỉ báo khi vạch đó vào màn hình.
**Bài học:** hiệu ứng mở bằng `clip-path` chỉ dùng cho khối thấp hơn một màn hình; bộ ảnh dài thì theo dõi từng ảnh.

## 10. Thành phố 3D bị trắng đục

**Triệu chứng:** cảnh làng số nhạt như phủ sữa, chữ đỏ ngả hồng.
**Nguyên nhân:** màu trong shader chọn theo mắt nhìn nhưng được hiểu là ánh sáng tuyến tính, cộng thêm sương và quầng sáng (bloom) ngưỡng thấp.
**Cách xử lý:** shader của thành phố đi qua `RB` (đổi sang tuyến tính); bloom ở bìa giữ mức rất nhẹ (0,08, ngưỡng 0,9).

## 11. Cảnh ghim để trống lúc mới cuộn tới

**Nguyên nhân:** tiến trình tính từ lúc khung chạm mép trên, nên cả đoạn trước đó chỉ có nền.
**Cách xử lý:** cảnh lãnh đạo bắt đầu tính từ khi khung lên tới 55% màn hình. Sửa công thức trong `f` thì sửa cả `toi()`.
