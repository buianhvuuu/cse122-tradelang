# TradeLang

Web học và dạy tiếng Anh thương mại: sinh viên học theo tình huống mua bán, giảng viên quản lý lớp và chấm bài, quản trị viên quản lý tài khoản.

Bài tập lớn BTL-15, môn CSE122 - Phát triển ứng dụng Web cơ bản.

**[Mở bản chạy thử](https://trongngdinh-cpu.github.io/cse122-tradelang/)** (GitHub Pages, deploy từ fork của Trọng)

| Khách | Sinh viên |
|---|---|
| ![Trang chủ](docs/images/trang-chu.jpg) | ![Tổng quan của sinh viên](docs/images/sinh-vien.jpg) |
| **Giảng viên** | **Quản trị viên** |
| ![Tổng quan của giảng viên](docs/images/giang-vien.jpg) | ![Quản lý người dùng](docs/images/quan-tri.jpg) |

## Chạy thử
1. Tải mã về: `git clone https://github.com/buianhvuuu/cse122-tradelang.git`
2. Mở file `index.html` ở thư mục gốc bằng Chrome. Không cần cài gì, không cần server.

Ở trang Đăng nhập có 3 nút, bấm một lần là vào đúng vai. Muốn đăng nhập bằng tay thì dùng mật khẩu `123456`:

| Vai trò | Email |
|---|---|
| Sinh viên | an.nv@example.com |
| Giảng viên | trong.nd@example.com |
| Quản trị viên | admin@tradelang.com |

Muốn đưa dữ liệu về ban đầu: trang Đăng nhập, bấm "Đặt lại dữ liệu mẫu".

## Tính năng
**Khách (chưa đăng nhập)**
- Chơi thử một phiên bán hàng ngay ở trang chủ.
- Xem thử thuật ngữ và một đoạn hội thoại mẫu; đăng ký, đăng nhập.

**Sinh viên**
- Học theo 4 chủ đề, mỗi chủ đề 3 level, mỗi bài đi từng bước.
- Kiểm tra từ vựng: đạt từ 70% thì mở level sau (quản trị viên đổi được mức này).
- Tra thuật ngữ, ôn flashcard theo lịch lặp lại ngắt quãng, luyện hội thoại ở cả vai mua và vai bán.
- Làm bài tập được giao, tự lưu nháp.
- Tự luyện: đề tổng hợp, nghe, đọc, viết, chép chính tả (hiện có chủ đề Đàm phán hợp đồng).
- Luyện nói: nói theo câu mẫu, đáp lời khách, nghe lại giọng mình; bảng âm IPA giọng Mỹ có hình khẩu hình.
- Vào lớp bằng mã 6 ký tự.

**Giảng viên**
- Quản lý nhiều lớp, chọn lớp ở thanh trên thì mọi trang đổi theo.
- Soạn, sửa, xóa thuật ngữ, hội thoại, bài học; nhập thuật ngữ từ file CSV.
- Soạn bài tập, giao cho nhiều lớp với hạn riêng; chấm phần tự luận.
- Phân tích lớp: ai cần hỗ trợ, chủ đề nào yếu, xuất bảng điểm CSV, gửi lời khen.

**Quản trị viên**
- Tìm, lọc, thêm, sửa, duyệt, khóa tài khoản; đặt lại mật khẩu; xem nhật ký thao tác.
- Cấu hình hệ thống: điểm qua level, mở hoặc đóng đăng ký.

Mỗi vai trò đăng nhập có trang Hướng dẫn sử dụng riêng. Tìm nhanh bằng `Ctrl + K`.

## Công nghệ và giới hạn
- HTML, CSS, JavaScript thuần; không framework, không bước build. Phông Archivo để sẵn trong repo.
- Dữ liệu đi qua một mock API (`js/api.js`): bài tập và bài nộp lưu chung trên mockapi.io, các dữ liệu khác lưu trong `localStorage`. Xem [docs/api.md](docs/api.md).
- **Trừ bài tập và bài nộp, mỗi trình duyệt có dữ liệu riêng:** mã lớp chỉ dùng được trong cùng trình duyệt, ai mở DevTools vẫn xem và sửa được điểm. Mật khẩu lưu dạng chữ thường vì đây là bản demo, không dùng cho hệ thống thật.
- Số liệu lớp học trên màn hình là dữ liệu mẫu.

## Cấu trúc thư mục
```
index.html     chuyển sang pages/index.html
pages/         trang HTML: khách ở ngoài cùng, student/, teacher/, admin/
css/           style, theme, responsive, port
js/            dữ liệu mẫu, mock API, hàm dùng chung
js/pages/      mỗi trang một file
audio/         file luyện nghe
tools/         script tạo file nghe và kiểm tra nội dung
docs/          tài liệu
design/        link mockup
```

Kiểm tra nội dung sau khi sửa (cần Node.js):
```
node tools/test-guide.js      # tên nút trong trang Hướng dẫn còn khớp giao diện
node tools/test-practice.js   # đề tự luyện và cách chấm
node tools/test-questions.js  # soạn câu hỏi: nhận ra sửa chính tả
node tools/test-speaking.js   # luyện nói: câu mẫu và bảng âm
```

## Tài liệu
- [Chi tiết cách tính điểm, luồng thử, cấu trúc từng file](docs/README.md)
- [Danh sách màn hình theo vai trò](docs/screen-list.md)
- [Tự luyện](docs/exams.md), [Mock API](docs/api.md)
- [Đề xuất đề tài](docs/project-proposal.md), [Phân công nhóm](docs/team-assignment.md)
- Mockup ban đầu, vẽ trước khi code (45 trang: 22 PC, 23 mobile): https://www.canva.com/design/DAHb5nH_Dps/3aBsNhRv_cvwFh5qqYRRVQ/view
- Mockup cập nhật 26/12/2026, vẽ lại theo web: [PC (36 trang)](https://canva.link/4piqgkbxuef972l), [mobile (37 trang)](https://canva.link/ror138jfcpdlzyv)

## Nhóm thực hiện
| Thành viên | GitHub | Phụ trách |
|---|---|---|
| Bùi Anh Vũ | buianhvuuu | Khách, Sinh viên |
| Nguyễn Tiến Dũng | dungnt200907-rgb | Quản trị viên |
| Nguyễn Đình Trọng | trongngdinh-cpu | Giảng viên, trưởng nhóm |

Cách làm việc: mỗi việc một nhánh riêng tên `loại/vai-việc`, tạo từ `dev`, mở pull request vào `dev`; bản ổn định mới đưa từ `dev` sang `main`. Chi tiết ở [Phân công nhóm](docs/team-assignment.md).
