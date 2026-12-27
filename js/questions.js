/* Soạn câu hỏi: phần tính toán tách riêng để kiểm thử được bằng Node (tools/test-questions.js). */
(function () {
  var TL = (window.TL = window.TL || {});

  // Bài nộp và bản nháp chỉ lưu SỐ THỨ TỰ đáp án sinh viên chọn, nên sửa danh sách đáp án thì phải đổi số theo.
  // picked: các số thứ tự (cũ) đã có người chọn. Trả về { số cũ: số mới }, null = không đổi được mà vẫn giữ đúng bài làm.
  TL.remapOptions = function (oldList, newList, picked) {
    var map = {};
    for (var n = 0; n < picked.length; n++) {
      var i = Number(picked[n]), to = newList.indexOf(oldList[i]);
      // Không còn chữ cũ: chỉ coi là sửa lỗi chính tả khi số đáp án giữ nguyên và chỗ đó là một chữ hoàn toàn mới
      if (to < 0 && newList.length === oldList.length && i < newList.length && oldList.indexOf(newList[i]) < 0) to = i;
      if (to < 0) return null;
      map[i] = to;
    }
    return map;
  };

  // Đáp án đúng được chọn bằng SỐ DÒNG đang nhìn thấy trong ô nhập (kể cả dòng trống ở giữa).
  // Trả về { options: các dòng có chữ, answer: vị trí đáp án đúng trong options, -1 nếu dòng đó trống hoặc không có }
  TL.pickLine = function (text, line) {
    var lines = String(text).split('\n').map(function (x) { return x.trim(); });
    var options = lines.filter(Boolean), at = Number(line) - 1;
    var ok = at >= 0 && Math.floor(at) === at && !!lines[at];
    return { options: options, answer: ok ? lines.slice(0, at).filter(Boolean).length : -1 };
  };
})();
