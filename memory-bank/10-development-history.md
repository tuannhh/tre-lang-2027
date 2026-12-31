# 10. Lịch sử phát triển

### 1. Dựng e-magazine số Tết Đinh Mùi 2027 (30/12/2026)

**Yêu cầu:** trang e-magazine phong cách công nghệ, hình chủ đạo lấy từ bìa in, giữ nguyên chữ và ảnh, ít nhất ngang trang Dấu ấn MISA.

**Đã làm:** toàn bộ trang bìa 3D, 22 bài, sơ đồ động, giọng đọc, chia sẻ, banner quảng cáo, nén ảnh.

**Phối hợp:**
- Codex: vẽ nền bìa, 5 cảnh chuyên mục, cây tre; dựng AVA và thành phố 3D; soát chữ một phần.
- Antigravity: soát chữ các trang tin và trang cuối.
- Claude: phần còn lại, ghép và kiểm tra.

**Why:** yêu cầu trực tiếp của người phụ trách.

### 2. Dùng ảnh từ bản in chất lượng cao (30/12/2026)

**Đã làm:** đổi màu CMYK sang RGB theo hồ sơ màu trong tệp in, lệch 1 đến 3 trên thang 255 so với bản web.
**Why:** người phụ trách gửi bản in vì ảnh nét hơn.

### 3. Font Inter, vẽ lại sơ đồ có chuyển động (30/12/2026)

**Đã làm:** Inter cho tiêu đề và nội dung, giãn chữ và giãn dòng theo từng cấp; đo tương phản tự động; giữ cụm từ khi ngắt dòng.
**Why:** góp ý trực tiếp của người phụ trách.

### 4. Vẽ lại toàn bộ hình ảnh nền: "Lũy tre ánh sáng" (31/12/2026)

**Yêu cầu:** bản đầu "màu mè, sến súa". Cần công nghệ, đơn giản, sang trọng, tinh tế. Chỉ phải giữ ảnh và chữ, nền được đổi cho đồng nhất.

**Đã làm:** bỏ thành phố 3D, tre nhiều màu, AVA 3D, cúp vàng, 5 tranh chuyên mục của Codex. Thay bằng một cảnh ánh sáng duy nhất chạy suốt trang (tệp 06). Tách chân dung khỏi mảng nền màu. Dê ở thư chúc Tết đổi thành nét sáng trên nền tối.

**Why:** góp ý trực tiếp của người phụ trách. Trang Dấu ấn MISA là tham khảo về cách làm, không phải mẫu để chép.

### 5. Đưa bản demo lên Vercel (31/12/2026)

**Đã làm:** đưa lên https://tre-lang-2027.vercel.app sau khi Codex và Antigravity nhận xét ảnh chụp giao diện.
**Đã sửa theo nhận xét:** ánh sáng chỉ nằm trong khung của từng cảnh, chữ mục lục lớn hơn, các thẻ thẳng hàng, không tách từ ghép.
**Không theo:** đổi logo MISA sang bản không nền trắng, bỏ chữ viết tay trong tiêu đề. Cả hai là của bản in.
**Kiểm tra:** chữ và nền ở mọi trang đạt chuẩn ở hai cỡ màn hình. Bảy nhãn trong vòng tròn của bài "MISA tiên phong phát triển AI Agent" bị phép đo báo nhầm vì là chữ SVG; tính từ màu nền thì đạt 4,8 đến 10.

### 6. Mười bốn cải tiến sau khi xem bản demo (31/12/2026)

**Yêu cầu:** banner ra dáng quảng cáo; bài viết trình bày như e-magazine, căn đều, ảnh trong khung số; logo gốc; bỏ chữ "Trang in"; đầu trang không giật; chân trang nhỏ; tre có lá; giãn dòng tựa đề; nền vi mạch; nút dẫn về trang sản phẩm; phần kết có mascot và nhân viên áo vàng cùng thông điệp 2027; biểu tượng trang là logo MISA; ảnh chia sẻ; dê số có số năm.

**Đã làm:** đủ 14 điểm. Cách tổ chức xem tệp 06.

**Quyết định:**
- Dê ghi số **2027**, không phải 2026 như tin nhắn: Đinh Mùi là năm 2027, trùng với số báo và thông điệp.
- Nhân viên ở phần kết là nhân vật dựng, không phải người thật, để không thay đổi hình ảnh của ai.
- Nút của iGOV Giáo dục dẫn về https://emis.misa.vn/ như menu misa.vn, theo chỉ định của người phụ trách. Trang quảng cáo in ghi igov.misa.vn.

**Phối hợp:** Codex vẽ nhân vật, cảnh banner, dê, nền ảnh chia sẻ (`cong-cu/ve-moi.py`). Antigravity không vẽ được vì lệnh cần quyền bị từ chối.

**Why:** góp ý trực tiếp của người phụ trách.

### 7. Làm lại banner, phần kết, canh khuôn mặt (31/12/2026)

**Yêu cầu:** đẩy chữ đầu bài vào trong; tre bớt lá, công nghệ hơn; vẽ mới banner vì xấu và sai vật dụng; không cắt mặt người; logo Tre Làng âm bản ở đầu trang; ba thông điệp hành động là nội dung chính của phần kết, bớt mascot và người.

**Đã làm:**
- Đầu bài nằm trong khung 1440px ở giữa; màn hình từ 1700px chữ lớn hơn 12,5%.
- Bỏ các chùm lá lớn ở góc, giảm khoảng 80% số lá, lá chỉ còn nét viền sáng.
- Sáu cảnh banner mới, mỗi sản phẩm một cảnh (`cong-cu/ve-moi.py`, mã `qb-*`).
- Dò khuôn mặt tự động và phép kiểm tra trên mọi trang; làm lại cả ảnh chia sẻ.
- Phần kết chạy theo cuộn quanh ba thông điệp, còn một nhóm năm nhân vật (`doi-ket`).
- Dê số có số 2027 và ảnh chia sẻ trang bìa (`og-nen`) do Codex vẽ. Bỏ các ảnh `qc-canh-*`, `qc-nv-*`, `ao-*`, `nv-*` không còn dùng.

**Bài học:** không đưa hình tạm (cảnh đổi màu dùng chung) lên bản người dùng xem.

**Why:** góp ý trực tiếp của người phụ trách.

### 8. Bìa 3D, đưa bài của ban lãnh đạo ra đầu trang (31/12/2026)
**Yêu cầu:** đưa các bài định hướng của ban lãnh đạo ra ngoài; làm ấn tượng và công nghệ hơn hẳn, vì cấp trên thấy chưa bằng trang Dấu ấn.

**Đã làm:**
- Bìa mới dựng 3D, có ngay bốn bài của ban lãnh đạo; cuộn tiếp là chuyến bay qua làng số.
- Cảnh "Định hướng phát triển" nằm liền sau bìa, mỗi bài một màn hình. Bỏ mục lục hình cây tre và các thẻ lãnh đạo nhỏ.
- Mở chuyên mục bằng ảnh thật nở tràn màn hình, cảnh DGX B300 bung lớp, hành lang 15 tin.
- Nền toàn trang sáng và xanh hơn. Nền sân khấu và bốn nền chân dung (`sk-lang`, `nl-1..4`) do Codex vẽ; ảnh chân dung giữ nguyên, chỉ xóa mảng nền thừa còn sót khi tách.

**Why:** trang cũ là các mảng phẳng, bài quan trọng nhất phải cuộn sáu màn hình mới thấy.

### 9. Bỏ ảnh lãnh đạo khỏi banner chính (31/12/2026)
**Yêu cầu:** banner chính chưa đưa hình ảnh các bài của ban lãnh đạo vào.
**Đã làm:** bỏ bốn tấm ở hai bên bìa, phóng lớn chữ và nhóm nhân vật; điện thoại hiện thêm ba thông điệp. Bản có bốn tấm nằm ở commit 9da3253 nếu sau này cần dùng lại.

### 10. Dời tiêu đề khỏi mép trái, đưa cảnh GPU B300 của trang Dấu ấn sang (31/12/2026)
**Yêu cầu:** tiêu đề các phần dịch sang phải, không sát mép; cảnh B300 lấy lại từ trang Dấu ấn, kèm thông tin lợi ích.
**Đã làm:**
- Lề nội dung trang bìa tăng lên 8vw, áp dụng cho mọi phần nên các tiêu đề thẳng một hàng.
- Cảnh B300 dùng lại góc nhìn, ánh sáng và năm nhãn lợi ích của trang Dấu ấn; tiêu đề và đoạn dẫn vẫn là của bài trong tạp chí.
- Sửa lỗi có sẵn: máy tắt chuyển động thì ảnh mở mục đè lên tiêu đề phần dưới (`.mm` bị khóa `100svh` trong `bia.css`).

### 11. Một lề chung cho logo và tiêu đề (31/12/2026)
**Yêu cầu:** logo trên thanh đầu trang và các tiêu đề lớn còn sát mép, dịch sang phải nữa.
**Đã làm:** thêm biến `--le`, dùng cho thanh đầu trang, mục lục, các phần trang bìa, đầu bài, chân trang. Tiêu đề lớn nhỏ lại một chút để không chạm hình hạt bên phải.

### 12. Nhánh `cloudflare`: chạy trên Cloudflare Workers (31/12/2026)
**Yêu cầu:** tạo nhánh cloudflare, chuyển sang chạy trên Cloudflare serverless bằng wrangler.
**Đã làm:** `wrangler.jsonc`, Worker cho giọng đọc (Range), `_headers` sinh từ `vercel.json`, kiểm thử riêng. Mã trang không đổi, nên nhánh này chỉ thêm tệp và gộp từ `main` sang được dễ dàng.
**Why Worker chỉ lo `/giong/` và `/assets/`:** trang và ảnh trả thẳng từ kho tệp tĩnh thì nhanh hơn và không tính lượt gọi. Tài liệu Cloudflare không nói rõ kho tệp tĩnh có hỗ trợ Range, mà Safari cần Range để phát âm thanh.

### 13. Gộp nhánh `cloudflare` vào `main` (31/12/2026)
**Yêu cầu:** không chia nhánh nữa. Cùng ngày kho GitHub được chuyển sang công khai.
**Đã làm:** `main` dựng ra một thư mục dùng được cho cả Vercel lẫn Cloudflare; bỏ nhánh `cloudflare`.
