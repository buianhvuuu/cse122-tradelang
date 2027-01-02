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

## mockapi.io
Bài tập (`assignments`) và bài nộp (`submissions`) nằm trên [mockapi.io](https://mockapi.io), mọi máy thấy chung. Gói miễn phí chỉ có 1 dự án và 2 bảng nên các danh sách khác vẫn nằm trong `localStorage`.

Cài đặt: tạo một dự án, thêm hai bảng `assignments` và `submissions`, mỗi bảng chỉ giữ trường `id`, để 0 dòng dữ liệu. Rồi dán địa chỉ dự án vào biến `SERVER` ở đầu `js/api.js`. `SERVER` để trống thì cả web chạy bằng `localStorage` như cũ.

- **Dữ liệu mẫu không đẩy lên.** Chỉ bài mới và bài vừa sửa được gửi, vì riêng bài nộp mẫu đã có hơn 600 dòng.
- **Mở trang:** `TL.api.load()` gọi `GET` hai bảng, ghi phần mới vào `localStorage`, rồi `js/page.js` gọi `TL.sync()` trước khi vẽ. Trang Khách không dùng hai bảng này nên không chờ.
- **Lưu:** máy chủ nhận xong mới ghi vào `localStorage` và báo đã lưu. Mất mạng, máy chủ báo lỗi hoặc quá 10 giây không trả lời đều là chưa lưu.
- **Mất mạng lúc mở trang:** vẫn xem được bản lưu trong máy, có thông báo là dữ liệu có thể chưa mới.
- **Bảng đầy:** mỗi bảng tối đa 100 dòng (đã thử ngày 2/1/2027). Không đủ chỗ cho cả lượt lưu thì báo chưa lưu, không lưu một nửa.
- **Gọi dồn:** quá khoảng 100 lượt trong vài chục giây thì mockapi.io trả lỗi 429. Web nghỉ 5 giây rồi gửi lại, tối đa 3 lần.
- **Mã:** mockapi.io tự đặt `id` cho từng dòng, nên mã của web nằm ở trường `key`.
- **Xóa:** ghi `deleted: true`, không xóa dòng, để máy khác biết mà bỏ bài đó đi.
- **Tên sinh viên không gửi lên**, chỉ gửi mã, vì ai có địa chỉ cũng đọc được.

Muốn làm lại từ đầu: xóa hết dòng của hai bảng trên mockapi.io, rồi mỗi máy bấm "Đặt lại dữ liệu mẫu" ở trang Đăng nhập. Chỉ bấm nút đó thì bài đã gửi lên sẽ tải về lại.

## Giới hạn
- mockapi.io không có đăng nhập: ai có địa chỉ cũng đọc và sửa được hai bảng. Chỉ dùng cho dữ liệu mẫu.
- Tài khoản, lớp, tiến độ học vẫn riêng từng máy. Bài của tài khoản chỉ có ở máy khác thì không hiện.
- Hai người cùng sửa một bài ở hai máy thì lấy bản lưu sau.
- Đổi đáp án của đề đã có nhiều bài nộp thì điểm các bài đó tính lại và được gửi lên từng dòng, nên chậm hơn. Đề có gần 100 bài nộp thì bảng đầy và không lưu được.
- Đăng nhập và chấm điểm vẫn chạy trong trình duyệt. Làm thật thì phải chuyển lên máy chủ.
