# Tự luyện (trong mục Bài tập)

Sinh viên: Bài tập, tab "Tự luyện". Giảng viên: Soạn & chấm bài tập, tab "Bài luyện". Con số trên menu của sinh viên chỉ đếm bài được giao.

Hiện có chủ đề Đàm phán hợp đồng. Thêm chủ đề khác: viết `js/exams/<chủ đề>.js` theo mẫu `nego.js` rồi nạp file đó ở 3 trang `student/practice`, `student/dictation`, `teacher/practice`.

| Bài | Gồm | Thời gian |
|---|---|---|
| Đề tổng hợp | trắc nghiệm 8, đục lỗ 6, bài đọc 5, viết lại câu 4, paraphrase 2 | 35 phút |
| Luyện nghe | câu hỏi ngắn 3, hội thoại 4, lời nhắn 3 | không giới hạn, mỗi file nghe 2 lần |
| Chép chính tả | 23 câu của bài luyện nghe | không giới hạn |
| Luyện đọc | thư trả giá 4, phụ lục hợp đồng 4 | không giới hạn |
| Luyện viết | câu hay dùng 4, một email 60 đến 80 từ | không giới hạn |

Mỗi bài thang 10 điểm, riêng chép chính tả không tính điểm.

## Giao cho lớp
Giảng viên giao một bài luyện hoặc phần chép chính tả cho một lớp hay mọi sinh viên, có hạn nộp. Bài nộp là lượt làm đầu tiên sau lúc giao, các lượt làm lại không tính vì sinh viên đã xem đáp án. Hết hạn vẫn nộp được, ghi là nộp muộn. Chép chính tả tính là nộp khi chép hết các câu, kết quả là số câu đúng ngay lần kiểm tra đầu.

## Ai chấm
- Máy chấm: trắc nghiệm, đục lỗ, bài đọc, điền thông tin, và câu viết lại khớp một đáp án có sẵn.
- Giảng viên chấm: paraphrase, email, và câu viết lại không khớp đáp án nào (có thể đúng theo cách khác). Máy chỉ gợi ý câu đó đủ ý chưa, không tự cho điểm.
- Tự luyện nhiều lượt thì giảng viên chỉ phải chấm lượt mới nhất. Bài được giao thì chấm lượt tính điểm.

- Còn câu chờ chấm thì bài chưa có điểm trên 10. Web chỉ ghi phần máy đã chấm, ví dụ "Máy chấm 3/4 · còn 2 câu chờ bạn", và không đưa bài đó vào điểm trung bình.

## Chép chính tả
Theo cách làm của Daily Dictation: nghe một câu, gõ lại, sai thì hiện phần đã đúng cùng một từ kế tiếp, phần còn lại che bằng dấu sao. Hoa thường, dấu câu, viết tắt và cách viết số không tính lỗi.

## Luyện nói
Trang `student/speaking.html`, mở từ dòng **Luyện nói** trong tab Tự luyện. Câu ở `js/speaking.js` (6 câu nói theo, 4 câu khách hỏi), file nghe cùng id ở `audio/nego/`. Không chấm điểm, không giao cho lớp; chỉ ghi câu nào đã thu âm ở `progress.speak`.

Chữ máy nghe được lấy từ Web Speech API của trình duyệt (Chrome, Edge, Safari; Firefox không có). Nó đoán chữ chứ không chấm từng âm. Không dùng câu của đề nghe hay đề viết, để trang này không thành chỗ xem trước đáp án.

Kiểm tra: `node tools/test-speaking.js`.

## File nghe
Tạo bằng mô hình Kokoro-82M (giấy phép Apache 2.0): lời ở `tools/listening.json`, lệnh ở `tools/make-listening.py`. Đổi giọng hoặc lời thì chạy lại, rồi chép mốc giây máy in ra vào `script` trong `js/exams/nego.js`.

## Kiểm tra
`node tools/test-practice.js` kiểm tra tổng điểm, đáp án, câu trùng, cách chấm và cách so câu chép chính tả. Chạy lại mỗi khi sửa nội dung đề.

## Giới hạn
Đáp án nằm trong mã nguồn nên ai mở DevTools cũng xem được. Dùng để luyện, không dùng để thi lấy điểm.
