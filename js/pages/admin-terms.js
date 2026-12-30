/* Quản trị viên: Kho từ vựng.
   4 trạng thái, mẫu dòng bảng và hộp thoại viết sẵn trong pages/admin/terms.html.
   Giảng viên dùng chung kho này: TL.db.terms. */
(function () {
  var S = { q: '', topic: '', level: '' };                  // bộ lọc đang chọn
  var filters = document.getElementById('filters');
  var form = document.getElementById('form-term');
  var me = {};                                              // quản trị viên đang dùng trang, để ghi nhật ký
  var editing = null;                                       // từ đang sửa (null = thêm mới)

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
  function clearFilters() {
    filters.reset();
    S.q = S.topic = S.level = '';
  }
  filters.addEventListener('input', function () {
    var f = filters.elements;
    S.q = f.q.value; S.topic = f.topic.value; S.level = f.level.value;
    drawTerms();
  });
  filters.addEventListener('submit', function (e) { e.preventDefault(); }); // bấm Enter trong ô tìm không tải lại trang
  document.getElementById('btn-clear').addEventListener('click', function () {
    if (TL.forcedState()) history.replaceState(null, '', location.pathname); // đang xem thử ?state=empty
    clearFilters();
    drawTerms();
    filters.elements.q.focus();
  });

  // ---------- Thêm / Sửa thuật ngữ ----------
  function openTerm(t) { // có t là sửa từ đó, không có là thêm mới
    var f = form.elements, title = t ? 'Sửa thuật ngữ' : 'Thêm thuật ngữ';
    editing = t || null;
    form.reset();
    f.topic.innerHTML = TL.topicOptions(t ? t.topic : '');
    f.level.innerHTML = TL.levelOptions(t ? t.level : '');
    if (t) { f.en.value = t.en; f.vi.value = t.vi; f.pos.value = t.pos; f.ex.value = t.ex || ''; }
    document.getElementById('h-dlg-term').textContent = title;
    document.getElementById('t-submit').textContent = t ? 'Lưu thay đổi' : title;
    TL.openDialog('dlg-term');
  }

  // Trả về câu báo lỗi, chuỗi rỗng là hợp lệ
  function checkTerm(d) {
    if (editing && TL.db.terms.indexOf(editing) < 0) return 'Từ này vừa bị xóa ở nơi khác nên không sửa được nữa.';
    if (!d.en || !d.vi) return 'Nhập cả thuật ngữ tiếng Anh và nghĩa tiếng Việt.';
    var dup = TL.db.terms.some(function (t) { return t !== editing && t.en.toLowerCase() === d.en.toLowerCase(); });
    return dup ? 'Thuật ngữ "' + d.en + '" đã có trong kho.' : '';
  }

  function addTerm(d) {
    d.id = TL.nextId('t-');
    TL.db.terms.unshift(d); // lên đầu bảng để thấy ngay từ vừa thêm
    TL.log(me, 'thêm thuật ngữ', d.en);
  }

  function editTerm(d) {
    if (editing.en.toLowerCase() !== d.en.toLowerCase()) delete editing.ipa; // đổi sang từ khác thì phiên âm cũ không còn đúng
    Object.assign(editing, d); // chép đè giá trị mới lên từ cũ, id giữ nguyên
    TL.log(me, 'sửa thuật ngữ', d.en);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = document.getElementById('dlg-term'), f = form.elements;
    var d = { en: f.en.value.trim(), vi: f.vi.value.trim(), topic: f.topic.value, level: Number(f.level.value), pos: f.pos.value, ex: f.ex.value.trim() };
    var err = checkTerm(d);
    if (err) return TL.dialogError(dlg, err);
    if (editing) editTerm(d); else addTerm(d);
    TL.commit(dlg).then(function (ok) { // lưu hỏng: TL.commit tự báo lỗi trong hộp và trả dữ liệu về như cũ
      if (!ok) return;
      dlg.close();
      TL.toast(editing ? 'Đã lưu thay đổi' : 'Đã thêm thuật ngữ', 'ok');
      if (filterTerms().indexOf(editing || d) < 0) clearFilters(); // bộ lọc đang giấu từ vừa lưu thì bỏ lọc để thấy nó
      drawTerms();
    });
  });
  document.getElementById('btn-add').addEventListener('click', function () { openTerm(); });

  // ---------- Xóa thuật ngữ ----------
  function removeTerm(t) {
    var used = TL.db.lessons.filter(function (l) { return l.termIds.indexOf(t.id) >= 0; }); // bài học đang dùng từ này
    TL.confirm({
      title: 'Xóa "' + t.en + '"?',
      message: used.length ? 'Từ này đang nằm trong ' + used.length + ' bài học và sẽ được gỡ khỏi các bài đó.' : 'Từ này chưa nằm trong bài học nào.',
      ok: 'Xóa', danger: true
    }).then(function (yes) {
      if (!yes) return;
      var at = TL.db.terms.indexOf(t);
      if (at < 0) { // trong lúc hỏi, tab khác đã xóa từ này. splice(-1, 1) sẽ xóa nhầm từ cuối kho
        TL.toast('Từ "' + t.en + '" đã được xóa ở nơi khác');
        drawTerms();
        return;
      }
      TL.db.terms.splice(at, 1);
      used.forEach(function (l) { l.termIds = l.termIds.filter(function (id) { return id !== t.id; }); });
      TL.log(me, 'xóa thuật ngữ', t.en);
      TL.commit().then(function (ok) {
        if (ok) TL.toast('Đã xóa "' + t.en + '"', 'ok');
        drawTerms(); // lưu hỏng thì TL.commit đã trả từ về kho, vẽ lại để thấy
      });
    });
  }

  // Nút trong bảng: gắn một sự kiện cho cả thân bảng, bấm vào đâu thì tìm nút ở đó
  document.getElementById('term-body').addEventListener('click', function (e) {
    var btn = e.target.closest('[data-do]');
    if (!btn) return;
    var t = TL.term(btn.closest('tr').dataset.id);
    if (btn.dataset.do === 'edit') openTerm(t); else removeTerm(t);
  });

  // Đổ lựa chọn cho hai ô lọc
  function fillFilters() {
    filters.elements.topic.innerHTML = TL.topicOptions('', true);
    filters.elements.level.innerHTML = TL.levelOptions('', true);
  }

  // Tab khác vừa thêm, sửa hoặc xóa từ: store.js đã gộp dữ liệu mới vào TL.db, ở đây chỉ vẽ lại bảng
  window.addEventListener('storage', function () {
    if (me.id && !TL.forcedState()) drawTerms(); // trang chưa tải xong hoặc đang xem thử ?state= thì thôi
  });

  TL.page({
    isEmpty: function (user) { me = user; fillFilters(); return !TL.db.terms.length; }, // kho rỗng vẫn thêm từ được nên gán me ở đây
    render: function (user) { me = user; drawTerms(); }
  });
})();
