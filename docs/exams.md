# Luyện thi

Hiện có chủ đề Đàm phán hợp đồng. Thêm chủ đề khác: viết `js/exams/<chủ đề>.js` theo mẫu `nego.js` rồi nạp file đó ở trang `student/practice`.

| Bài | Gồm | Thời gian |
|---|---|---|
| Đề tổng hợp | trắc nghiệm 8, đục lỗ 6, bài đọc 5, viết lại câu 4, paraphrase 2 | 35 phút |
| Luyện nghe | câu hỏi ngắn 3, hội thoại 4, lời nhắn 3 | không giới hạn, mỗi file nghe 2 lần |
| Luyện đọc | thư trả giá 4, phụ lục hợp đồng 4 | không giới hạn |
| Luyện viết | câu hay dùng 4, một email 60 đến 80 từ | không giới hạn |

Mỗi bài thang 10 điểm.

## Ai chấm
- Máy chấm: trắc nghiệm, đục lỗ, bài đọc, điền thông tin, và câu viết lại khớp một đáp án có sẵn.
- Giảng viên chấm: paraphrase, email, và câu viết lại không khớp đáp án nào (có thể đúng theo cách khác). Máy chỉ gợi ý câu đó đủ ý chưa, không tự cho điểm.

## File nghe
Tạo bằng mô hình Kokoro-82M (giấy phép Apache 2.0): lời ở `tools/listening.json`, lệnh ở `tools/make-listening.py`. Đổi giọng hoặc lời thì chạy lại, rồi chép mốc giây máy in ra vào `script` trong `js/exams/nego.js`.

## Kiểm tra
`node tools/test-practice.js` kiểm tra tổng điểm, đáp án, câu trùng và cách chấm. Chạy lại mỗi khi sửa nội dung đề.

## Giới hạn
Đáp án nằm trong mã nguồn nên ai mở DevTools cũng xem được. Dùng để luyện, không dùng để thi lấy điểm.
