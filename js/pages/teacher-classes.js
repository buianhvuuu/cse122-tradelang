/* Giảng viên: Lớp của tôi, mỗi lớp một thẻ. Khung trang ở pages/teacher/classes.html */
(function () {
  var MANY = 6; // dạy nhiều hơn chừng này lớp thì hiện ô tìm và cách xếp
  var cards = [];
  function $(id) { return document.getElementById(id); }

  // Bài có hạn gần nhất từ hôm nay trở đi của lớp
  function nextDue(c) {
    var list = TL.myWorks().filter(function (a) { return a.classes[c.id] >= TL.today(); }).map(function (a) { return { title: a.title, due: a.classes[c.id] }; })
      .concat(TL.db.examTasks.filter(function (k) { return k.classId === c.id && k.due >= TL.today(); }));
    return list.sort(function (a, b) { return a.due < b.due ? -1 : 1; })[0];
  }
  function info(c) {
    var n = TL.students(c.id).length, next = nextDue(c);
    return {
      c: c, n: n, pending: TL.pendingCount('', c.id) + TL.waitingTries(c.id).length, help: TL.classReport(c.id).help.length,
      next: !n ? 'Chưa có sinh viên. Gửi mã ' + c.code + ' cho lớp.' : next ? 'Hạn gần nhất ' + TL.fmtDate(next.due) + ': ' + next.title : 'Không có bài nào đang mở.'
    };
  }
  function draw() {
    var q = $('q').value, list = cards.filter(function (x) { return !q.trim() || TL.matches(x.c.name + ' ' + x.c.note, q); });
    // Ít lớp thì luôn xếp theo tên, thẻ nằm yên một chỗ cho dễ quen. Nhiều lớp mới xếp lớp có nhiều bài chờ chấm lên đầu
    if (cards.length > MANY && $('sort').value === 'work') list = list.slice().sort(function (a, b) { return b.pending - a.pending || b.help - a.help; });
    TL.fillList($('grid'), list.map(function (x) {
      var li = TL.fromTemplate('tpl-class', { name: x.c.name, note: x.c.note, students: x.n, pending: x.pending, help: x.help, next: x.next });
      li.querySelector('a').href = 'class.html?class=' + encodeURIComponent(x.c.id);
      li.querySelector('[data-f="note"]').hidden = !x.c.note;
      li.querySelector('[data-f="pending"]').classList.toggle('is-on', x.pending > 0);
      return li;
    }));
    $('none').hidden = list.length > 0 || !cards.length;
  }
  $('q').addEventListener('input', draw);
  $('sort').addEventListener('change', draw);
  $('tools').addEventListener('submit', function (e) { e.preventDefault(); });

  // ---------- Tạo lớp ----------
  function openNew() { $('form-new').reset(); TL.openDialog('dlg-new'); }
  document.querySelectorAll('[data-new]').forEach(function (b) { b.addEventListener('click', openNew); });
  $('form-new').addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = $('dlg-new'), name = $('c-name').value.trim().replace(/\s+/g, ' '), bad = TL.classNameError(name);
    if (bad) { TL.dialogError(dlg, bad); $('c-name').focus(); return; }
    var c = { id: TL.nextId('c-'), name: name, note: $('c-note').value.trim(), code: TL.newCode(), open: true, owner: TL.me.id, ended: false };
    TL.db.classes.push(c);
    TL.commit(dlg).then(function (ok) { if (ok) location.href = 'class.html?class=' + encodeURIComponent(c.id); }); // sang lớp mới để lấy mã
  });

  // ---------- Lớp đã kết thúc ----------
  function drawEnded() {
    var list = TL.classesOf(TL.me.id, true);
    $('ended-box').hidden = !list.length;
    $('ended-n').textContent = list.length;
    TL.fillList($('ended'), list.map(function (c) {
      var li = TL.fromTemplate('tpl-ended', { name: c.name, note: c.note, count: TL.students(c.id).length + ' sinh viên' });
      li.querySelector('button').dataset.back = c.id;
      return li;
    }));
  }
  $('ended').addEventListener('click', function (e) {
    var b = e.target.closest('[data-back]');
    if (!b) return;
    var c = TL.classById(b.dataset.back);
    // Lúc lớp này đã kết thúc, giảng viên có thể đã tạo lớp mới trùng tên. Mở lại thẳng thì không phân biệt được hai lớp
    if (TL.classNameError(c.name, c.id)) { TL.toast('Bạn đang có lớp khác tên "' + c.name + '". Đổi tên lớp đó rồi mở lại.', 'bad'); return; }
    c.ended = false;
    TL.commit().then(function (ok) { if (ok) location.reload(); });
  });

  TL.page({
    isEmpty: function () {
      if (TL.query('new')) { TL.setQuery({ new: '' }); setTimeout(openNew, 0); }
      return !TL.myClasses().length && !TL.classesOf(TL.me.id, true).length;
    },
    render: function () {
      cards = TL.myClasses().map(info);
      $('tools').hidden = cards.length <= MANY;
      $('help-hint').hidden = !cards.length;
      draw();
      drawEnded();
    }
  });
})();
