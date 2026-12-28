/* Soạn câu hỏi: phần tính toán tách riêng để kiểm thử được bằng Node (tools/test-questions.js). */
(function () {
  var TL = (window.TL = window.TL || {});

  // "Sửa chính tả" = đổi ít chữ. Khoảng cách Levenshtein: số lần thêm, xoá hoặc thay một ký tự để chữ cũ thành chữ mới.
  // Cho tối đa 2 lần (chữ dài thì 1/4 độ dài), và không được thay sạch cả chữ.
  // Con số thì không có "gõ nhầm": 10% thành 15% là đáp án khác, dù chỉ đổi một ký tự.
  function isTypoFix(a, b) {
    function plain(x) { return x.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase(); }
    function numbers(x) { return (x.match(/\d+([.,]\d+)*/g) || []).join(' '); }
    a = plain(a); b = plain(b);
    if (numbers(a) !== numbers(b)) return false;
    var row = [], i, j;
    for (j = 0; j <= b.length; j++) row[j] = j;
    for (i = 1; i <= a.length; i++) {
      var diag = row[0]; row[0] = i;
      for (j = 1; j <= b.length; j++) {
        var up = row[j];
        row[j] = Math.min(up + 1, row[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
        diag = up;
      }
    }
    var max = Math.max(a.length, b.length), d = row[b.length];
    return d === 0 || (d < max && d <= Math.max(2, Math.floor(max / 4)));
  }

  // Bài nộp và bản nháp chỉ lưu SỐ THỨ TỰ đáp án sinh viên chọn, nên sửa danh sách đáp án thì phải đổi số theo.
  // picked: các số thứ tự (cũ) đã có người chọn. Trả về { số cũ: số mới }, null = không đổi được mà vẫn giữ đúng bài làm.
  TL.remapOptions = function (oldList, newList, picked) {
    var map = {};
    for (var n = 0; n < picked.length; n++) {
      var i = Number(picked[n]), to = newList.indexOf(oldList[i]);
      // Không còn chữ cũ: chỉ coi là sửa lỗi chính tả khi số đáp án giữ nguyên, chỗ đó là một chữ mới
      // và chữ mới gần giống chữ cũ. Thay hẳn chữ khác thì bài đã nộp sẽ hiện đáp án sinh viên chưa từng chọn.
      if (to < 0 && newList.length === oldList.length && i < newList.length && oldList.indexOf(newList[i]) < 0 && isTypoFix(oldList[i], newList[i])) to = i;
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

  // Đề đổi sau khi đã chấm: điểm bài = điểm cũ cộng phần máy chấm chênh lệch, nên điểm giảng viên tự cho vẫn giữ.
  // auto: điểm máy chấm theo đề mới. total: tổng điểm đề mới. hand: { mã câu tự luận: điểm tối đa } của đề mới.
  // Câu tự luận bị xóa hoặc giảm điểm thì điểm đã cho cũng bớt theo. Sửa thẳng vào sub, trả về true nếu điểm bài đổi.
  TL.remark = function (sub, auto, total, hand) {
    var diff = typeof sub.auto === 'number' ? auto - sub.auto : 0, given = sub.given || {};
    sub.auto = auto;
    Object.keys(given).forEach(function (id) {
      var keep = Math.min(given[id], hand[id] || 0);
      diff -= given[id] - keep;
      if (hand[id] === undefined) delete given[id]; else given[id] = keep;
    });
    if (sub.score === null || sub.score === undefined) return false; // còn chờ chấm
    var score = Math.round(Math.max(0, Math.min(total, sub.score + diff)) * 100) / 100;
    if (score === sub.score) return false;
    sub.score = score;
    return true;
  };
})();
