# Mock API (js/api.js)

Các trang không đụng tới `localStorage`. Trang sửa `TL.db`, gọi `TL.save()` hoặc `TL.commit(form)`; `js/store.js` so với lần lưu trước rồi gửi các lệnh dưới đây cho `js/api.js`.

| Lệnh | Khi nào | Ví dụ |
|---|---|---|
| `GET` (hàm `TL.api.load`) | mở một trang | hiện Đang tải, xong thì Thành công, Rỗng hoặc Lỗi |
| `POST /<danh sách>` | thêm một mục | `POST /terms`, `POST /submissions` |
| `PUT /<danh sách>/<id>` | sửa một mục | `PUT /submissions/s-12` khi chấm điểm |
| `DELETE /<danh sách>/<id>` | xóa một mục | `DELETE /dialogs/d-3` |
| `PUT /progress/<id sinh viên>` | học bài, làm kiểm tra, ôn thẻ, đang học dở bài 5 bước (`guide`), đang làm đề tự luyện (`exams`), chép chính tả (`dict`) | `PUT /progress/u-an` |
| `PUT /settings` | quản trị viên đổi cấu hình | |

Danh sách: `users`, `topics`, `terms`, `lessons`, `dialogs`, `assignments`, `submissions`, `kudos` (lời khen), `examTries` (bài luyện đã nộp), `examTasks` (bài luyện giảng viên giao), `logs`. `classes` là danh sách lớp (`name`, `note`, `code`, `open`, `owner`, `ended`); sinh viên có `classId`, bài tập có `owner` và `classes` = { id lớp: hạn nộp }, bài luyện đã giao có `classId`.

## db.json và tên trong đề
`db.json` ở thư mục gốc là một phần dữ liệu mẫu của web (lấy từ `js/data.js`), ghi theo tên và cấu trúc đề gợi ý. **Web không đọc file này khi chạy**: dữ liệu ban đầu lấy từ `js/data.js`, sau đó nằm trong `localStorage`. Sửa `db.json` thì web không đổi.

| Tên trong đề và `db.json` | Tên trong web (`TL.db`) | Khác nhau |
|---|---|---|
| `users` | `users` | `courseId` là `classId`; `db.json` không ghi mật khẩu |
| `courses` | `classes` | Nhóm không làm khóa học riêng, dùng lớp học; `teacherId` là `owner` |
| `topics` | `topics` | |
| `glossary` | `terms` | `term`, `meaning`, `phonetic`, `example`, `type` là `en`, `vi`, `ipa` (mặc định tra ở `TL.IPA`), `ex`, `pos` |
| `dialogues` | `dialogs` | `title`, `scenario`, `lines` là `name`, `situation`, `turns` |
| `vocabCards` | `progress[<id sinh viên>].terms` | Web lưu mỗi từ thành `[số lần đúng, số lần sai, lần gần nhất đúng hay không]` |
| `exercises` | `assignments` | `teacherId`, `dueDates` là `owner`, `classes`; trong câu hỏi, `glossaryId` là `term` |
| `submissions` | `submissions` | `exerciseId`, `studentId`, `createdAt` là `assignmentId`, `userId`, `at` |

`topicId` trong `db.json` là `topic` trong web. `createdAt` và `updatedAt` lấy ngày có sẵn trong dữ liệu mẫu; mục nào web không lưu ngày thì ghi ngày mẫu 2026-11-24.

## Lưu một biểu mẫu
`TL.commit(form)` khóa các nút trong lúc chờ và trả về Promise. Lưu được thì `true`. Không lưu được thì dữ liệu trở về như trước, lỗi hiện trong biểu mẫu, chữ đang nhập còn nguyên để bấm lại.

## Thử tình huống mạng
Thêm vào địa chỉ trang: `?slow=1` (chờ 1 giây), `?fail=load` (không tải được), `?fail=save` (không lưu được).

## Giới hạn
- "Máy chủ" nằm trong trình duyệt, nên mỗi máy có một bộ dữ liệu riêng, và ai mở DevTools vẫn sửa được.
- Đổi sang máy chủ thật: chỉ sửa `js/api.js` là chưa đủ, vì `peek()` đọc đồng bộ còn `fetch` thì không. Cách làm: giữ `localStorage` làm bộ đệm; `load()` tải dữ liệu về ghi vào bộ đệm, rồi `js/page.js` gọi `TL.load()` đọc lại trước khi vẽ trang; `send()` dùng `fetch`, lỗi nào cũng phải có `status` khác 0 (kể cả mất mạng), nếu không `TL.save()` coi là đã lưu. Đăng nhập và chấm điểm khi đó phải chuyển lên máy chủ.
