/* ============================================================
   story.js - Hồ sơ thương vụ: lớp dẫn chuyện đặt lên 24 bài mẫu.
   Chữ nằm ở đây chứ không ở data.js, vì data.js chỉ được chép vào localStorage lần đầu mở web:
   sửa chữ trong data.js thì người dùng cũ không thấy, sửa ở đây thì ai cũng thấy ngay.
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});

  // Mã bài: [tên bài lúc viết lời dẫn, lời dẫn]
  var LINES = {
    'l-1': ['Giới thiệu bản thân', 'Mở đầu thương vụ: gặp một người có thể thành khách hàng. Bạn ở bên bán.'],
    'l-2': ['Đến gặp đối tác theo hẹn', 'Đã hẹn được giờ, nay bạn tới tận nơi. Bạn là khách tới thăm.'],
    'l-3': ['Gặp gỡ đối tác', 'Gặp ở hội chợ xong, giờ viết thư giữ liên lạc. Bạn ở bên bán.'],
    'l-4': ['Chuẩn bị cuộc họp', 'Sắp họp với khách, cả nhóm cần chuẩn bị. Bạn ở bên bán.'],
    'l-5': ['Dời lịch hẹn', 'Thương vụ nào cũng có lúc phải đổi lịch hẹn. Bạn là người xin đổi.'],
    'l-6': ['Đón tiếp đoàn khách', 'Khách muốn tới xem tận nơi. Bạn là bên đón khách.'],
    'l-7': ['Thư hỏi giá', 'Làm quen xong thì tới chuyện hàng. Lần này bạn sang bên mua.'],
    'l-8': ['Hỏi giá qua điện thoại', 'Cần biết giá sớm nên gọi điện. Bạn là người mua.'],
    'l-9': ['Thư báo giá', 'Đổi bên: khách đã nhận báo giá và hỏi lại. Bạn là người bán.'],
    'l-10': ['Điều khoản báo giá', 'Trước khi đặt, khách cần hiểu điều kiện đi kèm giá. Bạn là người bán.'],
    'l-11': ['So sánh báo giá', 'Có vài báo giá trong tay, phải chọn một để đi tiếp. Bạn ở bên mua.'],
    'l-12': ['Báo giá cho đơn hàng lớn', 'Một khách định đặt đơn rất lớn. Bạn là người bán.'],
    'l-13': ['Xin giảm giá', 'Đã có giá, giờ tới lượt mặc cả. Bạn là người mua.'],
    'l-14': ['Thương lượng giá', 'Ngồi sang bên kia bàn: khách xin bạn giảm giá. Bạn là người bán.'],
    'l-15': ['Trả giá lại và hẹn ngày giao', 'Hai bên chưa khớp giá. Bạn là người bán.'],
    'l-16': ['Đặt hàng và điều kiện giao hàng', 'Tới lúc đặt hàng và hẹn ngày giao. Bạn là người mua.'],
    'l-17': ['Điều khoản phạt', 'Hợp đồng đã ký nhưng hàng tới trễ. Bạn là người mua.'],
    'l-18': ['Sửa đổi hợp đồng', 'Trước khi ký, còn điều khoản phải bàn lại. Bạn là người mua.'],
    'l-19': ['Hỏi cách thanh toán', 'Tới chuyện tiền: hóa đơn đã gửi đi. Bạn là người bán.'],
    'l-20': ['Hóa đơn và chứng từ', 'Hóa đơn đã tới, sắp phải trả tiền. Bạn là người mua.'],
    'l-21': ['Đặt cọc và thanh toán còn lại', 'Đơn đầu tiên của một khách mới. Bạn là người bán.'],
    'l-22': ['Nhắc thanh toán', 'Đã qua hạn mà tiền chưa về. Bạn là người bán.'],
    'l-23': ['Thư tín dụng (L/C) và vận đơn', 'Đơn xuất khẩu này khách trả bằng L/C. Bạn là người bán.'],
    'l-24': ['Tỷ giá và phí quốc tế', 'Hàng nhập đã về tới cảng. Bạn là người mua.']
  };

  // Lời dẫn của một bài, chuỗi rỗng là không có.
  // So cả tên bài: giảng viên đổi tên thường là đổi luôn nội dung, lời dẫn cũ khi đó không còn đúng
  TL.dealLine = function (l) {
    var line = LINES[l.id];
    return line && line[0] === l.title ? line[1] : '';
  };

  // [mã chủ đề, giấy tờ nhận được, việc đã làm để có nó]
  var DOCS = [
    ['greet', 'Danh thiếp', 'Làm quen với đối tác'],
    ['quote', 'Báo giá', 'Hỏi giá và báo giá'],
    ['nego', 'Hợp đồng', 'Thương lượng và chốt điều khoản'],
    ['pay', 'Hóa đơn', 'Thanh toán']
  ];

  // Giấy tờ của một sinh viên. Không lưu gì thêm: có hay chưa tính lại từ tiến độ học mỗi lần gọi
  TL.dealDocs = function (uid) {
    return DOCS.filter(function (d) { return TL.topic(d[0]); }) // giảng viên có thể đã xóa chủ đề
      .map(function (d) { return { name: d[1], note: d[2], done: TL.topicDone(uid, d[0]) }; });
  };
})();
