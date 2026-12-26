/* ============================================================
   give.js - Giao bài cho lớp, dùng chung cho Bài giao cho lớp, Bài luyện và trang một lớp.
   Khung trống trong HTML: <div data-give></div>. File này vẽ danh sách lớp vào đó:
   đánh dấu lớp nào thì giao lớp đó, mỗi lớp một hạn nộp.
   ============================================================ */
(function () {
  var TL = window.TL;

  // Hạn nộp mặc định: 7 ngày sau hôm nay
  TL.nextWeek = function () {
    var d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toLocaleDateString('sv'); // dạng 2026-12-31
  };

  function el(tag, cls, text) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    if (text) x.textContent = text;
    return x;
  }
  function dateBox(value, label) {
    var i = el('input');
    i.type = 'date';
    i.value = value;
    i.setAttribute('aria-label', label);
    return i;
  }

  // given = { mã lớp: hạn } những lớp đang được giao. only: chỉ cho sửa hạn các lớp đang giao, không thêm lớp
  TL.drawGive = function (box, given, only) {
    var classes = TL.myClasses().filter(function (c) { return !only || given[c.id]; });
    var picked = Object.keys(given).length ? '' : TL.classPicked();
    if (!classes.length) {
      var p = el('p', 'notice info', 'Bạn chưa có lớp nào để giao. '), a = el('a', '', 'Tạo lớp trước');
      a.href = 'classes.html?new=1';
      p.append(a);
      box.replaceChildren(p);
      return;
    }
    var list = el('div', 'give-list');
    classes.forEach(function (c) {
      var on = !!given[c.id] || c.id === picked, row = el('div', 'give-row'), label = el('label'), check = el('input'), name = el('span', 'cell-user');
      check.type = 'checkbox';
      check.checked = on;
      name.append(el('strong', '', c.name), el('small', '', TL.students(c.id).length + ' sinh viên' + (c.note ? ', ' + c.note : '')));
      label.append(check, name);
      var due = dateBox(given[c.id] || TL.nextWeek(), 'Hạn nộp của ' + c.name);
      due.disabled = !on;
      check.disabled = !!only;
      row.dataset.id = c.id;
      row.append(label, due);
      list.append(row);
    });
    var nodes = [list];
    if (classes.length > 1) { // nhiều lớp thì có dòng chọn nhanh ở trên
      var top = el('div', 'give-top'), allLabel = el('label'), all = el('input'), same = el('label', 'give-same', 'Đặt cùng một hạn '), date = dateBox('', 'Hạn chung cho các lớp đang chọn');
      all.type = 'checkbox';
      allLabel.append(all, el('span', '', 'Chọn cả ' + classes.length + ' lớp'));
      same.append(date);
      if (!only) top.append(allLabel);
      top.append(same);
      nodes.unshift(top);
      all.addEventListener('change', function () {
        rows(list).forEach(function (r) { r.check.checked = all.checked; r.due.disabled = !all.checked; if (all.checked && date.value) r.due.value = date.value; });
      });
      date.addEventListener('change', function () {
        if (date.value) rows(list).forEach(function (r) { if (r.check.checked) r.due.value = date.value; });
      });
      var sync = function () {
        var n = rows(list).filter(function (r) { return r.check.checked; }).length;
        all.checked = n === classes.length;
        all.indeterminate = n > 0 && n < classes.length;
      };
      list.addEventListener('change', sync);
      sync();
    }
    list.addEventListener('change', function (e) {
      if (e.target.type !== 'checkbox') return;
      var due = e.target.closest('.give-row').querySelector('[type=date]');
      due.disabled = !e.target.checked;
      if (e.target.checked && date && date.value) due.value = date.value;
    });
    box.replaceChildren.apply(box, nodes);
  };
  function rows(box) {
    return Array.from(box.querySelectorAll('.give-row')).map(function (r) {
      return { id: r.dataset.id, check: r.querySelector('[type=checkbox]'), due: r.querySelector('[type=date]') };
    });
  }

  // Đọc lại các lớp đã chọn. Trả về { classes: { mã lớp: hạn } } hoặc { error }
  TL.readGive = function (box, given) {
    var out = {}, bad = null;
    rows(box).forEach(function (r) {
      if (!r.check.checked) return;
      out[r.id] = r.due.value;
      if (!r.due.value || (r.due.value < TL.today() && given[r.id] !== r.due.value)) bad = bad || r; // hạn cũ đã qua mà không sửa thì để yên
    });
    if (bad) { bad.due.focus(); return { error: 'Hạn nộp của ' + TL.classById(bad.id).name + ' phải từ hôm nay trở đi.' }; }
    return { classes: out };
  };

  // ---------- Bài luyện ----------
  // Các bài luyện giao được: mỗi đề một dòng, đề nghe có thêm bản chép chính tả
  TL.taskChoices = function () {
    var out = [];
    TL.EXAMS.forEach(function (e) {
      out.push({ value: e.id, name: e.name, exam: e, dict: false });
      if (e.skill === 'listen') out.push({ value: e.id + '|dict', name: 'Chép chính tả: ' + TL.topic(e.topic).name, exam: e, dict: true });
    });
    return out;
  };
  // Bài này đang giao cho lớp đó và chưa hết hạn: giao thêm lần nữa thì một lần nộp tính cho cả hai, dễ rối
  TL.taskOpen = function (x, cid) {
    return TL.db.examTasks.filter(function (k) { return k.examId === x.exam.id && !!k.dict === x.dict && k.classId === cid && k.due >= TL.today(); })[0];
  };
  TL.giveTask = function (x, cid, due) {
    var lines = x.dict ? TL.dictClips(x.exam).reduce(function (n, c) { return n + c.lines.length; }, 0) : 0;
    TL.db.examTasks.push({ id: TL.nextId('k-'), examId: x.exam.id, dict: x.dict, lines: lines, title: x.name, classId: cid, due: due, at: TL.nowIso() });
  };
})();
