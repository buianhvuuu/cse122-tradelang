# Luyện thi

Hiện có chủ đề Đàm phán hợp đồng. Thêm chủ đề khác: viết `js/exams/<chủ đề>.js` theo mẫu `nego.js` rồi nạp file đó ở trang `student/practice`.

| Bài | Gồm | Thời gian |
|---|---|---|
| Đề tổng hợp | trắc nghiệm 8, đục lỗ 6, bài đọc 5, viết lại câu 4, paraphrase 2 | 35 phút |

Mỗi bài thang 10 điểm.

## Ai chấm
- Máy chấm: trắc nghiệm, đục lỗ, bài đọc, và câu viết lại khớp một đáp án có sẵn.
- Giảng viên chấm: paraphrase, và câu viết lại không khớp đáp án nào (có thể đúng theo cách khác). Máy chỉ gợi ý câu đó đủ ý chưa, không tự cho điểm.

## Kiểm tra
`node tools/test-practice.js` kiểm tra tổng điểm, đáp án, câu trùng và cách chấm. Chạy lại mỗi khi sửa nội dung đề.

## Giới hạn
Đáp án nằm trong mã nguồn nên ai mở DevTools cũng xem được. Dùng để luyện, không dùng để thi lấy điểm.
