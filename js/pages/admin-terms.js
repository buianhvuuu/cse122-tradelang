/* Quản trị viên: Kho từ vựng.
   4 trạng thái, mẫu dòng bảng và hộp thoại viết sẵn trong pages/admin/terms.html.
   Giảng viên dùng chung kho này: TL.db.terms. */
(function () {
  // ---------- Bảng thuật ngữ ----------
  function makeRow(t) {
    var row = TL.fromTemplate('tpl-term', { en: t.en, vi: t.vi, pos: t.pos, topic: TL.topic(t.topic).name, level: 'Level ' + t.level });
    row.dataset.id = t.id; // để biết dòng này là từ nào khi bấm Sửa hoặc Xóa
    return row;
  }

  function drawTerms() {
    var all = TL.db.terms;
    document.getElementById('term-info').textContent = all.length + ' / ' + all.length + ' thuật ngữ';
    TL.fillList(document.getElementById('term-body'), all.map(makeRow));
  }

  TL.page({
    isEmpty: function () { return !TL.db.terms.length; },
    render: function () { drawTerms(); }
  });
})();
