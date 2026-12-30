/* ============================================================
   guide-data.js - Chữ của trang Hướng dẫn sử dụng, chia theo vai trò. js/pages/guide.js vẽ ra trang.
   Mỗi phần: { id: tên trên địa chỉ trang, icon, title, intro: 1 câu, steps: các bước, tips: mẹo, go: [chữ trên nút, trang] }
   Phần hỏi đáp dùng faq: [[câu hỏi, trả lời]] thay cho steps.
   - **chữ**: tên nút, tab hoặc mục có thật trên web. Đổi tên nút thì chạy node tools/test-guide.js để biết chỗ nào phải sửa theo.
   - {pass}: điểm đạt đang đặt ở Cấu hình. {email}: email hỗ trợ.
   ============================================================ */
(function () {
  var TL = window.TL;
  TL.GUIDE = {};

  // ==================== Sinh viên ====================
  TL.GUIDE.student = [
    {
      id: 'bat-dau', icon: 'home', title: 'Bắt đầu từ đâu',
      intro: 'Lần đầu vào web, bạn chỉ cần làm ba việc này.',
      steps: [
        'Có mã lớp thì vào lớp trước: bấm vào tên mình ở góc phải, chọn **Lớp của tôi**. Chưa có mã vẫn học được bình thường.',
        'Ở trang **Tổng quan**, bấm nút **Học tiếp**. Web tự mở đúng bài bạn nên học.',
        'Học xong thì xem khung **Cần làm** ngay bên dưới: bài tập sắp hết hạn và số thẻ cần ôn hôm nay.'
      ],
      tips: ['Mỗi ngày làm đúng thứ tự này là đủ: ôn flashcard, học một bài, rồi làm bài tập đến hạn.', 'Số màu vàng cạnh menu là số việc đang chờ bạn.'],
      go: ['Mở Tổng quan', 'overview.html']
    },
    {
      id: 'vao-lop', icon: 'users', title: 'Vào lớp bằng mã',
      intro: 'Vào lớp rồi bạn mới nhận được bài tập, và giảng viên mới thấy bạn học tới đâu.',
      steps: [
        'Hỏi giảng viên mã lớp. Mã gồm 6 chữ và số.',
        'Bấm vào tên mình ở góc phải, chọn **Lớp của tôi**.',
        'Nhập mã rồi bấm **Vào lớp**. Web báo tên lớp, tên giảng viên và số bài đang chờ bạn.'
      ],
      tips: ['Gõ chữ hoa hay chữ thường đều được.', 'Bạn ở một lớp tại một thời điểm. Nhập mã lớp khác là chuyển lớp, điểm và bài đã nộp vẫn giữ.', 'Bài hết hạn trước ngày bạn vào lớp không bị tính là nợ.'],
      go: ['Mở Bài tập', 'assignments.html']
    },
    {
      id: 'ho-so', icon: 'work', title: 'Hồ sơ thương vụ',
      intro: 'Bốn chủ đề mẫu đi theo các chặng của một thương vụ, xong mỗi chủ đề bạn có một giấy tờ.',
      steps: [
        'Mở một bài mẫu, đọc dòng **Trong thương vụ** dưới tên bài để biết bài này ở chặng nào và bạn đóng vai bên nào.',
        'Học hết bài của chủ đề và đạt từ {pass}% bài kiểm tra Level 3.',
        'Về **Tổng quan**, kéo xuống khung **Hồ sơ thương vụ**. Giấy tờ của chủ đề đó đổi từ **Chưa có** sang **Đã có**.'
      ],
      tips: ['Mỗi bài có khách và món hàng riêng, không phải một đơn hàng kéo dài từ đầu đến cuối.', 'Giảng viên thêm bài mới vào chủ đề thì giấy tờ quay về **Chưa có** cho tới khi bạn học xong bài đó.'],
      go: ['Mở Tổng quan', 'overview.html']
    },
    {
      id: 'hoc-bai', icon: 'lesson', title: 'Học một bài',
      intro: 'Mỗi bài đi qua tối đa 5 bước, từ hiểu tình huống đến tự nói được.',
      steps: [
        'Vào **Bài học**, chọn chủ đề rồi chọn bài. Bấm **Học tiếp** để vào thẳng bài nên học.',
        '**Vào việc**: đọc tình huống và chọn câu bạn sẽ nói.',
        '**Nghe hiểu**: nghe hoặc đọc cả bài, rồi đoán nghĩa của các từ tô vàng. Đoán trước giúp nhớ lâu hơn xem nghĩa ngay.',
        '**Lấy mẫu câu**: điền thông tin của bạn vào câu mẫu.',
        '**Nhớ lại**: nói lại mà không nhìn mẫu. Câu nào sai sẽ quay lại ở cuối.',
        '**Tự nói**: trả lời khách bằng lời của bạn. Đủ ý là đạt, không cần giống câu mẫu.'
      ],
      tips: ['Bài nào không có nội dung cho một bước thì bước đó được bỏ qua.', 'Đã biết bài rồi thì bấm **Đã biết rồi? Kiểm tra nhanh** ở đầu bài. Đúng hết là bài được tính đã học.'],
      go: ['Mở Bài học', 'lessons.html']
    },
    {
      id: 'kiem-tra', icon: 'quiz', title: 'Kiểm tra để mở level tiếp theo',
      intro: 'Mỗi chủ đề có 3 level. Đạt từ {pass}% bài kiểm tra thì mở level sau.',
      steps: [
        'Học hết các bài của level đang mở.',
        'Vào **Kiểm tra từ vựng** và chọn level.',
        'Chọn đáp án cho từng câu. Câu khó thì bấm **Để sau** rồi quay lại bằng dãy số câu.',
        'Bấm **Nộp bài kiểm tra**. Lúc này web mới cho biết đúng sai.',
        'Xem lại từng câu với đáp án đúng, lời giải thích và câu ví dụ. Tick **Chỉ xem câu sai** để xem riêng câu cần ôn.'
      ],
      tips: ['Dùng phím 1 đến 4 để chọn, Enter để sang câu.', 'Chưa đạt thì ôn hết các từ sai bằng flashcard, sau đó mới làm lại được.', 'Thoát giữa chừng vẫn tính một lượt.'],
      go: ['Mở Kiểm tra từ vựng', 'quiz.html']
    },
    {
      id: 'flashcard', icon: 'card', title: 'Ôn từ bằng flashcard',
      intro: 'Từ hay quên quay lại sớm, từ đã nhớ thì ôn thưa dần.',
      steps: [
        'Vào **Flashcard**. Trang ghi sẵn hôm nay cần ôn bao nhiêu thẻ, bấm **Bắt đầu ôn**.',
        'Nhìn nghĩa tiếng Việt, gõ từ tiếng Anh rồi bấm Enter. Không nhớ thì để trống và bấm Enter.',
        'Chọn mức nhớ thật của bạn: **Quên**, **Nhớ một phần**, **Nhớ nhưng khó** hoặc **Nhớ dễ dàng**. Trên mỗi nút ghi sẵn bao lâu nữa thẻ quay lại.',
        'Muốn học từ riêng của mình thì kéo xuống mục **Thẻ của tôi**, nhập từ và nghĩa rồi bấm **Thêm thẻ**.'
      ],
      tips: ['Muốn học theo chủ đề, đổi sang lật thẻ hoặc đổi số thẻ mới mỗi ngày thì mở **Tùy chọn**.', 'Trong **Tùy chọn**, ô **Bộ thẻ** cho học riêng **Thẻ của tôi**, riêng **Thẻ của hệ thống** hoặc **Trộn cả hai**. Khi chọn chủ đề hoặc level, lượt trộn không có thẻ tự tạo.', 'Từ quên từ 3 lần tự gom vào mục **Từ khó** để bạn luyện riêng.', 'Từ trả lời sai trong bài kiểm tra tự vào lượt ôn hôm nay.'],
      go: ['Mở Flashcard', 'flashcards.html']
    },
    {
      id: 'hoi-thoai', icon: 'chat', title: 'Luyện hội thoại',
      intro: 'Bạn đóng một vai và chọn câu trả lời hợp với điều người kia vừa nói.',
      steps: [
        'Vào **Hội thoại**, chọn cuộc trò chuyện ở ô phía trên.',
        'Chọn vai **Người mua** hoặc **Người bán**.',
        'Chọn một trong ba câu rồi bấm **Gửi câu trả lời**. Câu chưa hợp sẽ có lời giải thích để bạn chọn lại.',
        'Xong một vai thì đổi sang vai kia. Cùng tình huống nhưng câu bạn phải nói khác hẳn.'
      ],
      tips: ['Bí thì bấm **Xem gợi ý** để biết nghĩa của câu đúng.', 'Bấm hình cái loa để nghe từng câu.'],
      go: ['Mở Hội thoại', 'dialog.html']
    },
    {
      id: 'bai-tap', icon: 'work', title: 'Làm bài tập được giao',
      intro: 'Bài giảng viên giao nằm ở tab **Được giao**, mỗi bài có hạn nộp riêng.',
      steps: [
        'Vào **Bài tập**. Tab **Được giao** ghi hạn nộp, trạng thái và điểm của từng bài.',
        'Bấm **Làm bài**. Bài làm tự lưu nháp, đóng web rồi mở lại vẫn còn.',
        'Đọc lại, rồi bấm **Nộp bài tập**. Bài tập chỉ nộp được một lần.',
        'Khi trạng thái là **Đã chấm**, bấm **Xem bài** để đọc điểm và phản hồi.'
      ],
      tips: ['Quá hạn vẫn nộp được, nhưng bài bị ghi là nộp muộn.', 'Trong danh sách này có cả bài luyện. Bài luyện làm lại được, nhưng điểm chỉ lấy lượt đầu tiên sau khi giao.', 'Bài đang khóa là bài thuộc level bạn chưa mở. Đạt bài kiểm tra level trước thì làm được.'],
      go: ['Mở Bài tập được giao', 'assignments.html']
    },
    {
      id: 'tu-luyen', icon: 'exam', title: 'Tự luyện: đề tổng hợp, nghe, đọc, viết',
      intro: 'Tab **Tự luyện** có đề giống bài kiểm tra thật. Làm lại bao nhiêu lần cũng được.',
      steps: [
        'Vào **Bài tập**, chọn tab **Tự luyện**.',
        'Chọn đề tổng hợp nếu muốn thử sức có tính giờ, hoặc chọn bài luyện nghe, đọc, viết để luyện một kỹ năng.',
        'Làm từng phần, bấm **Phần tiếp theo** để đi tiếp. Mỗi bài nghe có số lần nghe giới hạn, ghi ngay cạnh nút nghe.',
        'Bấm **Nộp bài**. Web chấm ngay phần có đáp án, kèm lời giải từng câu.',
        'Xem mục **Nên ôn trước** để biết bài học nào cần đọc lại.'
      ],
      tips: ['Đề tổng hợp: đồng hồ chạy cả khi bạn rời trang, hết giờ thì bài tự nộp.', 'Làm sai không bị trừ điểm, nên đừng bỏ trống câu nào.', 'Câu tự viết do giảng viên chấm, nên lúc mới nộp chỉ thấy phần máy đã chấm. Chấm xong mới có điểm trên 10.'],
      go: ['Mở Tự luyện', 'practice.html']
    },
    {
      id: 'chep-chinh-ta', icon: 'listen', title: 'Chép chính tả',
      intro: 'Nghe từng câu rồi gõ lại, cách nhanh nhất để nhận ra chỗ mình nghe sót.',
      steps: [
        'Vào **Bài tập**, tab **Tự luyện**, tìm dòng **Chép chính tả** rồi bấm **Bắt đầu**.',
        'Bấm **Nghe câu này**, nghe bao nhiêu lần cũng được. Nói nhanh quá thì chọn **Chậm hơn**.',
        'Gõ lại câu rồi bấm **Kiểm tra**. Web giữ phần đúng, gợi ý từ tiếp theo, phần còn lại che bằng dấu sao.',
        'Sửa đến khi đúng, hoặc bấm **Bỏ qua, xem đáp án**.'
      ],
      tips: ['Phím Ctrl để nghe lại, Enter để kiểm tra và sang câu sau.', 'Viết hoa, dấu câu và viết tắt không tính lỗi.', 'Nên làm bài luyện nghe trước, vì chép xong là đã biết hết lời.'],
      go: ['Mở Tự luyện', 'practice.html']
    },
    {
      id: 'luyen-noi', icon: 'mic', title: 'Luyện nói và phát âm IPA',
      intro: 'Nói thành tiếng rồi nghe lại giọng mình. Phần này không chấm điểm.',
      steps: [
        'Vào **Bài tập**, tab **Tự luyện**, tìm dòng **Luyện nói** rồi bấm **Bắt đầu**.',
        'Ở **Nói theo**: bấm **Nghe mẫu**, rồi bấm **Bấm và nói**, nói xong bấm **Dừng**.',
        'Bấm **Nghe mẫu rồi giọng mình** để so hai giọng. Từ tô đỏ là từ máy chưa nghe ra.',
        'Ở **Đáp lời khách**: nghe khách hỏi, tự trả lời thành tiếng, rồi xem câu gợi ý.',
        'Ở **Phát âm IPA**: bấm vào một âm để xem cách đặt miệng, hoặc chọn một thuật ngữ rồi bấm **Đọc từng âm**.'
      ],
      tips: ['Cần cho phép trang dùng micrô. Bản thu không được lưu lại.', 'Chép lại lời nói cần mạng và chạy tốt nhất trên Chrome hoặc Edge. Trình duyệt có thể gửi giọng nói lên máy chủ của hãng, không muốn thì tắt ô chép lời.', 'Máy chỉ đoán bạn nói chữ gì, không chấm được từng âm.'],
      go: ['Mở Tự luyện', 'practice.html']
    },
    {
      id: 'tra-tu', icon: 'term', title: 'Tra từ và tìm nhanh',
      intro: 'Tìm một từ, một bài học hay một bài tập mà không cần nhớ nó nằm ở đâu.',
      steps: [
        'Vào **Thuật ngữ**, gõ tiếng Anh hoặc tiếng Việt vào ô tìm. Gõ không dấu cũng ra.',
        'Lọc theo chủ đề, level hoặc **Mức nhớ**. Chọn **Cần ôn** để thấy những từ sắp quên.',
        'Bấm **Xem chi tiết** để xem câu ví dụ và nghe phát âm.'
      ],
      tips: ['Ở bất kỳ trang nào, bấm Ctrl + K để mở ô **Tìm nhanh**.', 'Chỉ có từ ở level bạn đã mở. Mở thêm level thì có thêm từ.'],
      go: ['Mở Thuật ngữ', 'terms.html']
    },
    {
      id: 'hoi-dap', icon: 'doc', title: 'Câu hỏi thường gặp',
      intro: 'Bấm vào câu hỏi để xem trả lời.',
      faq: [
        ['Tôi nhập mã lớp mà web báo không có lớp nào?', 'Kiểm tra lại từng ký tự với giảng viên, có thể mã vừa được đổi. Mã không có số 0, số 1, chữ O, chữ I và chữ L. Bản dùng thử này chưa có máy chủ, nên mã chỉ dùng được trên cùng trình duyệt với giảng viên đã tạo lớp.'],
        ['Vì sao level sau vẫn khóa?', 'Bạn cần học hết bài của level hiện tại, rồi đạt từ {pass}% bài kiểm tra của level đó.'],
        ['Đọc hết bài rồi mà chưa tính là đã học?', 'Bài được tính khi bạn đi hết các bước, hoặc trả lời đúng hết phần **Kiểm tra nhanh**.'],
        ['Lỡ nộp bài tập rồi có sửa được không?', 'Không. Mỗi bài tập chỉ nộp một lần. Bạn báo giảng viên nếu có nhầm lẫn.'],
        ['Tôi học trên máy này, sang máy khác có còn không?', 'Chưa. Dữ liệu đang lưu trong trình duyệt của máy bạn dùng. Xóa dữ liệu trình duyệt thì tiến độ cũng mất.'],
        ['Bấm loa mà không nghe thấy gì?', 'Kiểm tra âm lượng, rồi thử Chrome hoặc Edge. Loa đọc từ dùng giọng có sẵn trong máy, máy không có giọng tiếng Anh thì web sẽ báo.'],
        ['Đổi tên hoặc mật khẩu ở đâu?', 'Bấm vào tên mình ở góc phải, chọn **Hồ sơ cá nhân**. Quên mật khẩu thì viết cho {email} để được đặt lại.']
      ]
    }
  ];

  // ==================== Giảng viên ====================
  TL.GUIDE.teacher = [
    {
      id: 'bat-dau', icon: 'home', title: 'Bắt đầu trong ba bước',
      intro: 'Từ lúc đăng nhập đến khi cả lớp có bài để làm.',
      steps: [
        'Vào **Lớp của tôi**, bấm **+ Tạo lớp**, đặt tên lớp. Ghi thêm lịch học hoặc phòng để khỏi nhầm lớp.',
        'Trong lớp vừa tạo, bấm **Chép lời mời** rồi dán vào nhóm chat của lớp. Sinh viên tự nhập mã để vào.',
        'Bấm **Giao bài**, chọn một đề đã soạn hoặc một bài luyện có sẵn, đặt hạn nộp.'
      ],
      tips: ['Mỗi ngày chỉ cần mở **Tổng quan**. Khung **Việc cần làm** cho biết lớp nào đang có bài chờ chấm.', 'Bài học, thuật ngữ, hội thoại và bài luyện đã có sẵn, bạn không phải soạn gì vẫn dạy được ngay.'],
      go: ['Mở Lớp của tôi', 'classes.html']
    },
    {
      id: 'nhieu-lop', icon: 'users', title: 'Dạy nhiều lớp mà không nhầm',
      intro: 'Chọn một lớp là cả web chỉ còn lớp đó: sinh viên, bài nộp, điểm và báo cáo.',
      steps: [
        'Vào **Lớp của tôi**. Mỗi thẻ là một lớp, ghi sĩ số, số bài chờ chấm và số bạn cần để ý.',
        'Bấm vào một thẻ để vào lớp. Tên lớp hiện trên nền xanh ở thanh trên cùng, cuộn tới đâu hay sang trang nào cũng vẫn thấy.',
        'Muốn sang lớp khác, bấm vào chính tên lớp đó rồi chọn lớp mới.',
        'Muốn xem gộp, chọn dòng "Tất cả lớp" ở đầu danh sách.'
      ],
      tips: ['Dạy trên 6 lớp thì trang này có thêm ô tìm, và lớp nhiều bài chờ chấm tự lên đầu.', 'Mở hai tab trình duyệt để xem hai lớp cùng lúc, mỗi tab nhớ lớp riêng.', 'Bấm Ctrl + K rồi gõ tên lớp để nhảy thẳng vào lớp.', 'Bạn chỉ thấy lớp của mình. Lớp của giảng viên khác không lẫn vào.'],
      go: ['Mở Lớp của tôi', 'classes.html']
    },
    {
      id: 'moi-sinh-vien', icon: 'card', title: 'Đưa sinh viên vào lớp',
      intro: 'Mỗi lớp có một mã 6 ký tự. Gửi mã là cả lớp tự vào, bạn không phải nhập từng người.',
      steps: [
        'Mở lớp, tìm khung **Mã vào lớp**, bấm **Chép lời mời** rồi dán cho lớp. Lời mời có sẵn cách nhập mã.',
        'Bạn nào đã có tài khoản mà chưa vào lớp, bấm **Thêm sinh viên** rồi đánh dấu tên.',
        'Có bạn vào nhầm lớp thì bấm **Đổi lớp** ở dòng của bạn đó. Điểm và bài đã nộp đi theo.'
      ],
      tips: ['Lớp đủ người thì vào **Sửa lớp**, bỏ dấu **Cho sinh viên vào lớp bằng mã**.', 'Mã bị lộ ra ngoài thì bấm **Đổi mã mới** trong **Sửa lớp**. Người đã ở trong lớp không bị ảnh hưởng.'],
      go: ['Mở Lớp của tôi', 'classes.html']
    },
    {
      id: 'giao-bai-tap', icon: 'write', title: 'Soạn một đề, giao cho nhiều lớp',
      intro: 'Soạn một lần, mỗi lớp một hạn nộp riêng.',
      steps: [
        'Vào **Soạn & chấm bài tập**, bấm **+ Tạo bài tập mới**, đặt tên, chọn chủ đề và level.',
        'Bấm **+ Thêm câu hỏi**. Có ba dạng: **Trắc nghiệm**, **Điền từ** và **Tự luận (chấm tay)**.',
        'Bấm **Giao bài**, đánh dấu các lớp và đặt hạn cho từng lớp. Các lớp cùng hạn thì điền ô **Đặt cùng một hạn**.',
        'Cần sửa hạn hoặc giao thêm lớp thì bấm **Lớp và hạn nộp**.'
      ],
      tips: ['Bỏ dấu một lớp thì lớp đó không thấy bài nữa, nhưng bài đã nộp vẫn giữ.', 'Đề dùng chung cho mọi lớp, nên sửa câu hỏi là sửa cho tất cả. Nhớ bấm **Lưu đề** khi đổi tên hoặc chủ đề.', 'Đang ở trong một lớp thì bấm **Giao bài** ngay trên trang lớp là nhanh nhất.'],
      go: ['Mở Soạn & chấm bài tập', 'assignments.html']
    },
    {
      id: 'cham-bai', icon: 'grade', title: 'Chấm bài tập',
      intro: 'Máy chấm trắc nghiệm và điền từ. Bạn chỉ chấm câu tự luận.',
      steps: [
        'Chọn lớp ở thanh trên, vào **Soạn & chấm bài tập** và chọn bài có nhãn chờ chấm.',
        'Đánh dấu **Chỉ bài chờ chấm**, rồi bấm vào tên hoặc bất kỳ chỗ nào trên dòng của sinh viên để mở bài làm.',
        'Câu tự luận nằm trên cùng. Cho điểm từng câu, web tự cộng với phần máy chấm. Viết phản hồi rồi bấm **Lưu điểm & phản hồi**, web mở luôn bài chờ kế tiếp.',
        'Cuối danh sách có mục **Chưa nộp** để biết cần nhắc ai.'
      ],
      tips: ['Hai bài tự luận giống hệt nhau thì web cảnh báo lúc chấm. Web không tự trừ điểm.', 'Dòng ghi "Máy chấm 2/5 · còn 1 câu chờ bạn" nghĩa là 2 điểm mới chỉ là phần của máy, chưa phải điểm cả bài.', 'Đề không có câu tự luận thì nút ghi **Duyệt**: xem lại điểm máy chấm rồi lưu.', 'Bài đã chấm cũng bấm vào dòng để xem lại bài làm và sửa điểm.', 'Số màu vàng cạnh menu là số bài chờ chấm của lớp đang chọn, gồm cả bài luyện.'],
      go: ['Mở Soạn & chấm bài tập', 'assignments.html']
    },
    {
      id: 'bai-luyen', icon: 'exam', title: 'Giao và chấm bài luyện',
      intro: 'Bài luyện là đề có sẵn: đề tổng hợp, nghe, đọc, viết và chép chính tả.',
      steps: [
        'Vào **Soạn & chấm bài tập**, chọn tab **Bài luyện**.',
        'Bấm **+ Giao bài luyện**, chọn bài, đánh dấu lớp và đặt hạn.',
        'Ở khung **Đang giao**, bấm **Xem** để biết ai đã nộp, ai chưa.',
        'Ở khung **Bài đã nộp**, bấm **Chấm** cho các câu tự viết. Web gợi ý điểm theo việc câu đó đủ ý hay chưa, bạn quyết định.',
        'Xem khung **Lớp yếu chỗ nào** để biết phần nào và câu nào nhiều người sai nhất.'
      ],
      tips: ['Điểm lấy từ lượt làm đầu tiên sau khi giao, vì làm lại là đã xem đáp án.', 'Không giao thì sinh viên vẫn tự luyện được. Giao bài thì có thêm hạn nộp và danh sách ai chưa làm.'],
      go: ['Mở Bài luyện', 'practice.html']
    },
    {
      id: 'theo-doi', icon: 'chart', title: 'Xem lớp yếu ở đâu, ai cần giúp',
      intro: 'Số liệu tính từ bài kiểm tra, bài tập đã chấm và hội thoại của lớp đang chọn.',
      steps: [
        'Chọn lớp ở thanh trên rồi vào **Phân tích lớp**.',
        'Xem **Điểm trung bình theo chủ đề** và **Từ vựng hay sai nhất** để biết buổi tới nên ôn gì.',
        'Bảng sinh viên cần hỗ trợ ghi rõ lý do của từng bạn: điểm thấp, quá hạn hay lâu chưa vào học.',
        'Bấm vào tên một bạn để xem chi tiết. Bạn nào tiến bộ thì bấm **Khen sinh viên này**.',
        'Cần nộp điểm thì bấm **Xuất bảng điểm (CSV)**, mở được bằng Excel.'
      ],
      tips: ['"Cần để ý" nghĩa là: điểm dưới 60%, quá hạn từ 2 bài, từ 14 ngày chưa vào học, hoặc điểm có dấu hiệu bất thường.', 'Mỗi lời khen chỉ gửi được một lần một ngày cho một bạn, để lời khen còn giá trị.'],
      go: ['Mở Phân tích lớp', 'analytics.html']
    },
    {
      id: 'soan-bai-hoc', icon: 'doc', title: 'Soạn bài học',
      intro: 'Bài học dùng chung cho mọi lớp. Đã có sẵn bài mẫu, bạn chỉ soạn thêm khi cần.',
      steps: [
        'Vào **Quản lý lý thuyết**, bấm **+ Thêm bài học**, chọn chủ đề và level, dán văn bản mẫu.',
        'Từ nào đã có trong glossary sẽ tự được tô vàng. Muốn giải thích thêm từ khác thì bấm **+ Thêm chú thích**.',
        'Bấm **Soạn phần luyện tập** để đặt tình huống và câu hỏi. Nhóm nào để trống thì bài dùng phần có sẵn.',
        'Bấm **Xuất bản**. Trước đó bài là bản nháp, sinh viên chưa thấy.'
      ],
      tips: ['Văn bản cần ít nhất 2 thuật ngữ trong glossary thì bài mới có phần luyện tập.', 'Cần sửa lớn thì bấm **Gỡ về nháp**, sửa xong xuất bản lại.'],
      go: ['Mở Quản lý lý thuyết', 'theory.html']
    },
    {
      id: 'thuat-ngu', icon: 'term', title: 'Thêm thuật ngữ và hội thoại',
      intro: 'Từ bạn thêm sẽ có trong flashcard và bài kiểm tra của sinh viên.',
      steps: [
        'Vào **Glossary & hội thoại**, bấm **+ Thêm thuật ngữ**, điền từ, nghĩa, câu ví dụ, chủ đề và level.',
        'Có sẵn danh sách trong Excel thì bấm **Nhập từ file CSV**. Web cho xem trước và chỉ ra dòng nào sai.',
        'Sang tab **Hội thoại mẫu** để soạn cuộc trò chuyện. Bấm **+ Thêm lượt** cho từng câu của người bán và người mua.'
      ],
      tips: ['Glossary, bài học và hội thoại dùng chung cho mọi lớp và mọi giảng viên, nên cân nhắc trước khi xóa.', 'Lưu Excel dạng "CSV UTF-8" để không lỗi dấu tiếng Việt.'],
      go: ['Mở Glossary & hội thoại', 'glossary.html']
    },
    {
      id: 'het-ky', icon: 'cog', title: 'Hết kỳ: kết thúc lớp',
      intro: 'Kết thúc lớp cũ để danh sách chỉ còn các lớp đang dạy.',
      steps: [
        'Tải bảng điểm trước: chọn lớp, vào **Phân tích lớp**, bấm **Xuất bảng điểm (CSV)**.',
        'Mở lớp, bấm **Sửa lớp**, rồi bấm **Kết thúc lớp**.',
        'Lớp chuyển xuống mục **Lớp đã kết thúc** ở cuối trang **Lớp của tôi**. Bấm **Mở lại** khi cần.'
      ],
      tips: ['Kết thúc lớp không xóa điểm hay bài đã nộp.', 'Lớp chưa có sinh viên nào thì nút đổi thành **Xóa lớp**, và lớp bị xóa hẳn.'],
      go: ['Mở Lớp của tôi', 'classes.html']
    },
    {
      id: 'hoi-dap', icon: 'lesson', title: 'Câu hỏi thường gặp',
      intro: 'Bấm vào câu hỏi để xem trả lời.',
      faq: [
        ['Sinh viên nhập mã mà không vào được lớp?', 'Mở lớp và xem khung **Mã vào lớp**: mã có thể đang tắt hoặc vừa được đổi. Bản dùng thử này chưa có máy chủ, nên mã chỉ dùng được trên cùng trình duyệt với máy đã tạo lớp.'],
        ['Tôi giao bài rồi mà sinh viên không làm được?', 'Bài thuộc level mà bạn đó chưa mở thì hiện là đang khóa. Bạn đó cần đạt bài kiểm tra của level trước. Muốn cả lớp làm được ngay thì chọn đề Level 1.'],
        ['Một sinh viên học hai lớp của tôi được không?', 'Không. Mỗi sinh viên ở một lớp tại một thời điểm, để điểm và hạn nộp không bị lẫn.'],
        ['Sinh viên chuyển lớp thì bài cũ đi đâu?', 'Bài đã nộp và điểm đi theo bạn đó sang lớp mới. Bài chưa nộp của lớp cũ thì không còn thấy.'],
        ['Hai lớp trùng tên có sao không?', 'Web không cho bạn đặt hai lớp trùng tên. Lớp của giảng viên khác trùng tên thì không sao, vì mỗi lớp có mã riêng.'],
        ['Nghỉ dạy một lớp thì giao lại cho ai?', 'Nhờ quản trị viên đổi giảng viên của lớp. Sinh viên, bài đang giao và bài chờ chấm chuyển sang người mới.'],
        ['Dữ liệu lưu ở đâu?', 'Trong trình duyệt của máy đang dùng. Xóa dữ liệu trình duyệt thì mất, nên hãy tải bảng điểm về trước. Cần giúp thêm thì viết cho {email}.']
      ]
    }
  ];

  // ==================== Quản trị viên ====================
  TL.GUIDE.admin = [
    {
      id: 'bat-dau', icon: 'home', title: 'Bắt đầu từ đâu',
      intro: 'Việc hằng ngày của quản trị viên là duyệt tài khoản mới, phần còn lại chỉ làm khi cần.',
      steps: [
        'Mở **Tổng quan**. Có người chờ duyệt thì khung **Việc cần làm** hiện ra.',
        'Bấm **Duyệt ngay** để tới đúng danh sách chờ.',
        'Lần đầu dùng web, vào **Cấu hình hệ thống** kiểm tra email hỗ trợ và điểm đạt.'
      ],
      tips: ['Số màu vàng cạnh **Người dùng** là số tài khoản đang chờ duyệt.', 'Bấm Ctrl + K rồi gõ tên để mở nhanh một người.'],
      go: ['Mở Tổng quan', 'overview.html']
    },
    {
      id: 'duyet', icon: 'check', title: 'Duyệt tài khoản mới',
      intro: 'Giảng viên tự đăng ký phải được duyệt mới đăng nhập được. Sinh viên thì vào luôn.',
      steps: [
        'Vào **Người dùng**, chọn trạng thái **Chờ duyệt**.',
        'Kiểm tra tên và email, rồi bấm **Duyệt** ở dòng đó.',
        'Duyệt nhiều người cùng lúc: đánh dấu từng dòng hoặc **Chọn cả trang này**, rồi bấm **Duyệt** ở thanh vừa hiện.'
      ],
      tips: ['Không muốn duyệt giảng viên nữa thì tắt **Tài khoản giảng viên cần quản trị viên duyệt** trong **Cấu hình hệ thống**.'],
      go: ['Xem người chờ duyệt', 'users.html?status=pending']
    },
    {
      id: 'nguoi-dung', icon: 'users', title: 'Thêm, sửa, đặt lại mật khẩu',
      intro: 'Mọi thay đổi trên một tài khoản đều ở trang Người dùng.',
      steps: [
        'Bấm **+ Thêm người dùng**, điền tên, email, vai trò và mật khẩu ban đầu.',
        'Cần sửa thì tìm theo tên, email hoặc lớp, rồi bấm **Sửa**.',
        'Có người quên mật khẩu: bấm **Sửa**, nhập vào ô **Đặt lại mật khẩu**, rồi bấm **Lưu thay đổi**.'
      ],
      tips: ['Để trống ô mật khẩu nếu không muốn đổi.', 'Bạn không tự đổi vai trò hay tự khóa tài khoản của mình được.'],
      go: ['Mở Người dùng', 'users.html']
    },
    {
      id: 'lop', icon: 'card', title: 'Xếp lớp và đổi giảng viên',
      intro: 'Giảng viên tự tạo lớp và mời sinh viên. Bạn chỉ can thiệp khi cần.',
      steps: [
        'Xếp nhiều sinh viên vào một lớp: đánh dấu các bạn ở **Người dùng**, bấm **Xếp lớp** rồi chọn lớp.',
        'Xem mọi lớp đang mở: kéo xuống mục **Lớp học** ở cuối trang.',
        'Giảng viên nghỉ hoặc đổi người dạy: bấm **Đổi giảng viên** ở dòng của lớp. Người mới nhận sinh viên, bài đang giao và bài chờ chấm.'
      ],
      tips: ['Lớp nào có giảng viên đã bị khóa sẽ được đánh dấu để bạn giao cho người khác.', 'Xếp sinh viên sang lớp mới thì điểm và bài đã nộp đi theo.'],
      go: ['Mở Người dùng', 'users.html']
    },
    {
      id: 'khoa', icon: 'lock', title: 'Khóa và mở khóa tài khoản',
      intro: 'Tài khoản bị khóa không đăng nhập được, nhưng dữ liệu vẫn còn nguyên.',
      steps: [
        'Tìm người cần khóa ở **Người dùng**, bấm **Khóa**.',
        'Ghi **Lý do khóa**. Người đó sẽ đọc được lý do này khi đăng nhập.',
        'Muốn mở lại thì chọn trạng thái **Bị khóa**, rồi bấm **Mở khóa**.'
      ],
      tips: ['Web không cho khóa quản trị viên cuối cùng đang hoạt động, để luôn có người mở lại được.', 'Ai khóa, khóa lúc nào đều ghi trong **Nhật ký thao tác**.'],
      go: ['Xem tài khoản bị khóa', 'users.html?status=locked']
    },
    {
      id: 'cau-hinh', icon: 'cog', title: 'Cấu hình hệ thống',
      intro: 'Đổi ở đây là đổi cho cả web, nên đọc kỹ trước khi lưu.',
      steps: [
        'Vào **Cấu hình hệ thống**, sửa **Tên hệ thống** hoặc **Email hỗ trợ**.',
        'Muốn ngừng nhận tài khoản mới thì tắt **Cho phép đăng ký tài khoản mới**.',
        'Đổi **Điểm tối thiểu để mở level tiếp theo (%)** nếu cần. Hiện là {pass}%.',
        'Bấm **Lưu thay đổi**. Góc trên chuyển từ "Chưa lưu" sang "Đã lưu".'
      ],
      tips: ['Đổi điểm đạt không khóa lại level mà sinh viên đã mở. Mức mới chỉ áp dụng cho bài kiểm tra sau đó.'],
      go: ['Mở Cấu hình hệ thống', 'settings.html']
    },
    {
      id: 'hoi-dap', icon: 'lesson', title: 'Câu hỏi thường gặp',
      intro: 'Bấm vào câu hỏi để xem trả lời.',
      faq: [
        ['Tôi tạo lớp ở đâu?', 'Quản trị viên không tạo lớp. Giảng viên tạo ở trang **Lớp của tôi**, sau đó bạn mới xếp sinh viên vào được.'],
        ['Có xóa hẳn một tài khoản được không?', 'Không. Hãy khóa tài khoản. Điểm và bài làm vẫn cần cho bảng điểm của lớp.'],
        ['Đang mở web mà bị khóa thì sao?', 'Người đó bị đưa về trang đăng nhập và thấy lý do. Bản dùng thử này chưa có máy chủ, nên việc khóa chỉ có tác dụng trên cùng trình duyệt.'],
        ['Muốn đưa dữ liệu mẫu về như ban đầu?', 'Đăng xuất, rồi bấm **Đặt lại dữ liệu mẫu** ở cuối trang đăng nhập. Mọi thay đổi trên máy này sẽ mất.']
      ]
    }
  ];
})();
