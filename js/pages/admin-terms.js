/* Quản trị viên: Kho từ vựng.
   4 trạng thái, mẫu dòng bảng và hộp thoại viết sẵn trong pages/admin/terms.html.
   Giảng viên dùng chung kho này: TL.db.terms. */
(function () {
  var S = { q: '', topic: '', level: '' };                  // bộ lọc đang chọn
  var filters = document.getElementById('filters');
  var form = document.getElementById('form-term');
  var me = {};                                              // quản trị viên đang dùng trang, để ghi nhật ký

  // ---------- Tìm và lọc ----------
  // Ô nào để trống thì bỏ qua điều kiện đó. Giá trị ô chọn là chuỗi, còn t.level là số nên phải đổi bằng Number
  function filterTerms() {
    var q = S.q.trim();
    return TL.db.terms.filter(function (t) {
      return (!S.topic || t.topic === S.topic) &&
             (!S.level || t.level === Number(S.level)) &&
             (!q || TL.matches(t.en + ' ' + t.vi, q));
    });
  }

  // ---------- Bảng thuật ngữ ----------
  function makeRow(t) {
    var row = TL.fromTemplate('tpl-term', { en: t.en, vi: t.vi, pos: t.pos, topic: TL.topic(t.topic).name, level: 'Level ' + t.level });
    row.dataset.id = t.id; // để biết dòng này là từ nào khi bấm Sửa hoặc Xóa
    return row;
  }

  function drawTerms() {
    var list = filterTerms();
    document.getElementById('term-info').textContent = list.length + ' / ' + TL.db.terms.length + ' thuật ngữ';
    TL.fillList(document.getElementById('term-body'), list.map(makeRow));
    drawTopicCounts();
    TL.showState(list.length ? 'success' : 'empty');
  }

  // ---------- Bảng phân loại: đếm trên cả kho, không theo bộ lọc ----------
  function drawTopicCounts() {
    TL.fillList(document.getElementById('topic-body'), TL.db.topics.map(function (topic) {
      var mine = TL.db.terms.filter(function (t) { return t.topic === topic.id; });
      function n(level) { return mine.filter(function (t) { return t.level === level; }).length; }
      return TL.fromTemplate('tpl-topic', { name: topic.name, l1: n(1), l2: n(2), l3: n(3), total: mine.length });
    }));
  }

  // ---------- Sự kiện của bộ lọc ----------
  filters.addEventListener('input', function () {
    var f = filters.elements;
    S.q = f.q.value; S.topic = f.topic.value; S.level = f.level.value;
    drawTerms();
  });
  filters.addEventListener('submit', function (e) { e.preventDefault(); }); // bấm Enter trong ô tìm không tải lại trang
  document.getElementById('btn-clear').addEventListener('click', function () {
    if (TL.forcedState()) history.replaceState(null, '', location.pathname); // đang xem thử ?state=empty
    filters.reset();
    S.q = S.topic = S.level = '';
    drawTerms();
    filters.elements.q.focus();
  });

  // ---------- Thêm thuật ngữ ----------
  function openTerm() {
    var f = form.elements;
    form.reset();
    f.topic.innerHTML = TL.topicOptions('');
    f.level.innerHTML = TL.levelOptions('');
    TL.openDialog('dlg-term');
  }

  // Trả về câu báo lỗi, chuỗi rỗng là hợp lệ
  function checkTerm(d) {
    if (!d.en || !d.vi) return 'Nhập cả thuật ngữ tiếng Anh và nghĩa tiếng Việt.';
    var dup = TL.db.terms.some(function (t) { return t.en.toLowerCase() === d.en.toLowerCase(); });
    return dup ? 'Thuật ngữ "' + d.en + '" đã có trong kho.' : '';
  }

  function addTerm(d) {
    d.id = TL.nextId('t-');
    TL.db.terms.unshift(d); // lên đầu bảng để thấy ngay từ vừa thêm
    TL.log(me, 'thêm thuật ngữ', d.en);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = document.getElementById('dlg-term'), f = form.elements;
    var d = { en: f.en.value.trim(), vi: f.vi.value.trim(), topic: f.topic.value, level: Number(f.level.value), pos: f.pos.value, ex: f.ex.value.trim() };
    var err = checkTerm(d);
    if (err) return TL.dialogError(dlg, err);
    addTerm(d);
    TL.commit(dlg).then(function (ok) { // lưu hỏng: TL.commit tự báo lỗi trong hộp và trả dữ liệu về như cũ
      if (!ok) return;
      dlg.close();
      TL.toast('Đã thêm thuật ngữ', 'ok');
      drawTerms();
    });
  });
  document.getElementById('btn-add').addEventListener('click', function () { openTerm(); });

  // Đổ lựa chọn cho hai ô lọc
  function fillFilters() {
    filters.elements.topic.innerHTML = TL.topicOptions('', true);
    filters.elements.level.innerHTML = TL.levelOptions('', true);
  }

  TL.page({
    isEmpty: function (user) { me = user; fillFilters(); return !TL.db.terms.length; }, // kho rỗng vẫn thêm từ được nên gán me ở đây
    render: function (user) { me = user; drawTerms(); }
  });
})();
