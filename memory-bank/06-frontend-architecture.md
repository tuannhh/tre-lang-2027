# 06. Kiến trúc giao diện

## Cách tổ chức

| Tệp | Vai trò |
|---|---|
| `src/trang/chu.js` | Hàm dùng chung: chống chèn mã, giữ cụm từ không bị ngắt dòng, biểu tượng, thẻ ảnh |
| `src/trang/khung.js` | Khung HTML, thẻ chia sẻ, đầu trang, mục lục, chân trang |
| `src/trang/trang-bia.js`, `trang-bai.js` | Trang bìa, trang bài |
| `src/trang/mo-trang.js` | Bìa 3D và cảnh bốn bài của ban lãnh đạo |
| `src/trang/khoi.js` | Từng loại khối nội dung và 4 sơ đồ |
| `src/main.js` | Chuyển trang, cuộn, hiện dần, hộp thoại, chia sẻ |
| `src/nghe.js` | Trình phát giọng đọc |
| `src/canh.js` | Dê ánh sáng ở thư chúc Tết |
| `src/gl/dang-tre.js` | Tọa độ 8 hình của lũy tre |
| `src/gl/luy-tre.js` | Vẽ và biến hình lũy tre theo vị trí cuộn |
| `src/gl/lang-so.js` | Bìa: sân khấu, chữ "Tre Làng" dựng khối, chuyến bay qua làng số |
| `src/gl/net-tre-lang.js` | Nét chữ của logo, sinh bằng `cong-cu/net-chu.py`, không sửa tay |
| `src/gl/b300.js` | GPU B300: xoay tay ở trang bài; ở trang bìa đứng, xoay, bung theo đúng thông số trang Dấu ấn (`veCuon`) |
| `src/canh-b300.js` | Cảnh B300 ở trang bìa: nhịp cuộn, xếp nhãn lợi ích, đường nối, số chạy |
| `src/mach.js` | Nền vi mạch: một lớp đường mạch đứng yên, một lớp xung sáng chạy |
| `src/giao-dien/mo-trang.css` | Bìa, cảnh lãnh đạo, mở chuyên mục, cảnh DGX, hành lang 15 tin |
| `src/giao-dien/khung-so.css` | Khung số cho ảnh: viền sáng chạy, dải sáng lướt, mở như màn hình bật |
| `src/giao-dien/quang-cao.css` | Banner quảng cáo |
| `src/giao-dien/ket.css` | Phần kết 2027 và chân trang |

## Nhịp trang bìa

1. **Bìa** (`bia3D()`): sân khấu `sk-lang`, chữ đỏ 3D đặt trùng khít `.bia-ten`. Không đặt ảnh hay bài của ban lãnh đạo trên bìa (yêu cầu 31/12/2026); bốn bài nằm ở cảnh 3.
2. **Làng số**: cuộn tiếp thì bay qua thành phố có tháp hình cây tre; ba nhịp Chính phủ số, Kinh tế số, Xã hội số, mỗi nhịp dẫn tới một bài in trên bìa.
3. **Định hướng phát triển** (`lanhDao()`): bốn người cùng khung hình, rồi mỗi bài một màn hình, có câu trích nguyên văn, nút đọc, nút nghe, bốn nút chuyển nhanh.
4. Thư chúc Tết, rồi từng chuyên mục (`chuyenMuc()`): tên mục, ảnh bài đinh nở ra tràn màn hình. Màn dọc hiện trọn ảnh để không xén người ở mép.
5. Dấu ấn có thêm cảnh **DGX B300** bung lớp theo cuộn, mỗi lớp nối tới một lợi ích, và **hành lang 15 tin** trôi ngang (máy tính); điện thoại vuốt ngang.
   - Mô hình `gpu-b300.js` và năm lợi ích (`LOI` trong `trang-bia.js`) lấy từ trang Dấu ấn MISA, mục 17. Đây là số NVIDIA công bố, không có trong bản in; luôn đi kèm ghi chú nguồn `GHI_NV`. Sửa số thì sửa cả hai trang.
   - Nhãn tự xếp theo thứ tự lớp, không đè nhau. Màn dọc thì nhãn nằm phải, tiêu đề ở dưới, đoạn dẫn và nguồn chuyển xuống `.sieu-them`. Không có WebGL thì hiện ảnh thật và danh sách lợi ích.
   - Lề ngang: một biến chung `--le` (`nen.css`, 9,6vw, màn rộng canh theo khung 1440px) cho logo, nút mục lục, tiêu đề lớn, đầu bài, chân trang. Muốn dịch vào hay ra thì chỉ sửa biến này. Màn hẹp hoặc dọc giữ lề 16 đến 20px. Banner quảng cáo có lề riêng.

Vị trí mặt bục trong sân khấu là biến `--buc`; CSS và `lang-so.js` cùng đọc biến này.

## Ngôn ngữ hình "Lũy tre ánh sáng"

- Cả trang một nền xanh đêm (`--dem`), một màu ánh sáng trắng xanh. Màu hổ phách (`--ho`) chỉ dùng làm điểm nhấn rất nhỏ.
- Một canvas cố định `#gl` nằm sau toàn trang. 15.000 đốt sáng (điện thoại 6.500) xếp lại thành hình của đoạn đang đọc. Đốt có bề ngang âm được vẽ thành lá tre.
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

## Bài viết kiểu e-magazine

`boCuc()` trong `khoi.js` tự gom nội dung thành các khung hình. Không phải khai báo bố cục cho từng bài.

| Lớp | Bố cục |
|---|---|
| `.mo-bai` | Đoạn mở, chữ lớn |
| `.chuong` | Tựa đề neo bên trái, chữ chạy bên phải |
| `.doi.phai`, `.doi.trai` | Chữ và ảnh song song, ảnh neo lại khi cuộn |
| `.van`, `.van.hai-cot` | Một cột, hoặc hai cột nếu dài |
| `blockquote` | Trích dẫn lớn, từng chữ sáng dần theo nhịp cuộn |
| `.v0`, `.v1`, `.v2` | Ba kiểu mở bài thay nhau |

- Chữ thân bài căn đều hai bên. Tựa đề căn trái, giãn dòng từ 1,34 trở lên.
- Hiệu ứng chỉ chạy khi phần đó nằm trong màn hình (`.song`, đặt ở `song()` trong `main.js`).

## Banner quảng cáo

- Mỗi sản phẩm có một cảnh vẽ riêng `qb-<mã>`: đúng vật dụng của sản phẩm, mascot đứng trong cảnh, nửa trái để tối cho chữ. Không dùng chung cảnh rồi đổi màu.
- Biểu tượng sản phẩm `logo-sp-<mã>` cắt từ trang quảng cáo in. Màu nhấn đặt ở `--h`. Chữ lấy nguyên từ bản in.
- Chuyển động: cảnh trôi theo cuộn, bụi sáng (`bui()` trong `main.js`), vệt sáng, thanh chạy lần lượt trên từng lợi ích.
- "Tìm hiểu thêm" dẫn tới trang sản phẩm; "Xem chi tiết" mở trang quảng cáo gốc.

## Không cắt mặt người

1. `cong-cu/do-mat.py` dò khuôn mặt trong mọi ảnh, ghi `src/media/mat.json`. Chạy lại khi thêm ảnh.
2. `canhMat()` trong `chu.js` đổi vùng mặt thành `object-position`. Khung cắt kiểu nào cũng giữ trọn vùng mặt khi còn đủ chỗ.
3. `khungAnh()`: ảnh tập thể có người sát hai mép thì khung theo đúng tỉ lệ ảnh. Bộ ảnh trong bài xếp hàng theo tỉ lệ gốc (`--tl`, bảng `HANG`), không cắt.
4. Kiểm tra: `sh thu/soi.sh <cỡ> <cổng>` báo ảnh cắt mặt và chữ tràn ngang trên mọi trang.

## Phần kết

Ba thông điệp "Tận tâm phụng sự, Làm chủ AI, Phát triển bền vững" là chủ thể. `ket()` trong `main.js` gắn lớp `.dien`: phần này cao 540svh, sân khấu đứng yên, cuộn tới đâu từng thông điệp phóng lớn tới đó rồi hội tụ cùng nhóm nhân vật `doi-ket`. Câu phụ lấy từ tựa đề trong bài của Chủ tịch. Tắt chuyển động hoặc không có JavaScript thì hiện thẳng khung cuối.

## Khuôn mẫu lặp lại

- Thanh đầu trang luôn cố định, không ẩn hiện theo chiều cuộn.
- Chuyển bài: tải HTML trang mới, thay phần `<main>`, che bằng 7 đốt tre. Trình phát vẫn chạy.
- Tiêu đề qua hàm `kt()`: giữ từ ghép tiếng Việt trên cùng một dòng. Thêm từ mới vào danh sách `GHEP`.
- Cảnh 3D tự giảm độ nét khi máy vẽ chậm và ngừng vẽ ở đoạn đọc chữ.

## Phương án dự phòng

| Tình huống | Cách hiển thị |
|---|---|
| Không có WebGL | Ảnh nền tĩnh `src/media/nen-tre.webp`; bìa dùng ảnh sân khấu và logo phẳng; cảnh DGX dùng ảnh thật. Thử bằng `node thu/yeu.mjs` |
| Người đọc bật giảm chuyển động | Lũy tre và sơ đồ đứng yên |
| Không có JavaScript | Vẫn đọc được toàn bộ bài |

## Danh sách trang

| Trang | Số lượng |
|---|---|
| `/` | 1 |
| `/bai/<id>` | 22 |
| `/404` | 1 |
