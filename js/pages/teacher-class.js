/* Giảng viên: một lớp. Khung trang ở pages/teacher/class.html
   Lớp nào thì theo lớp đang chọn trên thanh trên (class.html?class=... chọn sẵn, xem js/page.js). */
(function () {
  var c, rep, S = { page: 1, size: 10, allWorks: false, move: null };
  var FEW = 5; // số bài hiện sẵn, còn lại bấm "Xem tất cả"
  function $(id) { return document.getElementById(id); }
  function pct(v) { return v === null ? '—' : v + '%'; }

  function drawHead() {
    $('c-actions').hidden = false; // chỉ hiện khi đã có lớp: không tìm thấy lớp thì 3 nút không có gì để làm
    $('c-title').textContent = c.name;
    $('c-sub').textContent = c.note;
    $('c-sub').hidden = !c.note;
    document.title = c.name + ' · TradeLang';
    $('code').textContent = c.code;
    $('code').hidden = $('btn-copy').hidden = !c.open;
    $('code-note').textContent = c.open ? 'Sinh viên đăng nhập, bấm vào tên mình ở góc phải, chọn "Lớp của tôi" rồi nhập mã này.'
      : 'Đang tắt, sinh viên không tự vào được. Bật lại trong "Sửa lớp".';
  }

  // ---------- Bài đã giao ----------
  // Bài tập thường và bài luyện xếp chung: còn bài chờ chấm lên đầu, rồi hạn gần nhất
  function works() {
    var n = rep.people.length;
    return TL.myWorks().filter(function (a) { return a.classes[c.id]; }).map(function (a) {
      return { title: a.title, kind: 'Bài tập', due: a.classes[c.id], wait: TL.pendingCount(a.id, c.id), done: TL.whoSubmitted(a.id, c.id).yes.length, of: n, href: 'assignments.html?id=' + encodeURIComponent(a.id) + (TL.pendingCount(a.id, c.id) ? '&pending=1' : '') };
    }).concat(TL.db.examTasks.filter(function (k) { return k.classId === c.id; }).map(function (k) {
      var got = TL.students(c.id).map(function (u) { return TL.taskDone(u.id, k); }).filter(Boolean);
      return { title: k.title, kind: 'Bài luyện', due: k.due, wait: got.filter(function (t) { return t.wait && !t.graded; }).length, done: got.length, of: n, href: 'practice.html?task=' + encodeURIComponent(k.id) };
    })).sort(function (a, b) {
      var today = TL.today(), pa = a.due < today, pb = b.due < today;
      return (b.wait > 0) - (a.wait > 0) || pa - pb || (a.due < b.due ? -1 : 1) * (pa ? -1 : 1);
    });
  }
  function drawWorks() {
    var list = works();
    $('works-none').hidden = list.length > 0;
    $('works-all').hidden = list.length <= FEW;
    $('works-all').textContent = S.allWorks ? 'Thu gọn' : 'Xem cả ' + list.length + ' bài';
    TL.fillList($('works'), list.slice(0, S.allWorks ? list.length : FEW).map(function (x) {
      var li = TL.fromTemplate('tpl-work', { title: x.title, info: x.kind + ', hạn ' + TL.fmtDate(x.due) + (x.due < TL.today() ? ' (đã hết hạn)' : ''), count: x.done + ' / ' + x.of + ' đã nộp', cta: x.wait ? 'Chấm ' + x.wait + ' bài' : 'Xem' });
      var a = li.querySelector('a');
      a.href = x.href;
      a.classList.toggle('primary', x.wait > 0);
      a.setAttribute('aria-label', a.textContent + ', ' + x.title);
      return li;
    }));
  }
  $('works-all').addEventListener('click', function () { S.allWorks = !S.allWorks; drawWorks(); });

  // ---------- Sinh viên ----------
  function lastName(u) { return u.name.trim().split(/\s+/).pop(); }
  function drawStudents() {
    var q = $('s-q').value.trim(), only = $('s-help').checked, helpIds = rep.help.map(function (h) { return h.user.id; });
    var list = rep.people.filter(function (x) { return (!q || TL.matches(x.user.name, q)) && (!only || helpIds.indexOf(x.user.id) >= 0); })
      .sort(function (a, b) { return lastName(a.user).localeCompare(lastName(b.user), 'vi') || a.user.name.localeCompare(b.user.name, 'vi'); }); // theo tên như danh sách lớp
    $('s-n').textContent = rep.people.length;
    $('s-help-n').textContent = helpIds.length;
    $('s-tools').hidden = !rep.people.length;
    $('s-table').hidden = !list.length;
    $('s-none').hidden = list.length > 0;
    $('s-none').textContent = rep.people.length ? 'Không có sinh viên nào khớp.' : 'Lớp chưa có ai. Gửi mã ' + c.code + ' cho cả lớp, hoặc bấm "Thêm sinh viên".';
    S.page = Math.min(S.page, Math.max(1, Math.ceil(list.length / S.size)));
    TL.fillList($('s-body'), list.slice((S.page - 1) * S.size, S.page * S.size).map(function (x) {
      var locked = x.user.status !== 'active', why = locked ? 'Tài khoản đang bị khóa' : x.why.join(', ');
      var tr = TL.fromTemplate('tpl-student', { name: x.user.name, why: why, done: x.done + ' / ' + (x.done + x.missing), work: pct(x.workAvg), quiz: pct(x.quizAvg), last: TL.agoText(x.last) });
      tr.querySelector('a').href = 'analytics.html?student=' + encodeURIComponent(x.user.id);
      tr.querySelector('.why').hidden = !why;
      var b = tr.querySelector('[data-move]');
      b.dataset.move = x.user.id;
      b.setAttribute('aria-label', 'Đổi lớp cho ' + x.user.name);
      return tr;
    }));
    $('s-pager').innerHTML = list.length > S.size ? TL.pager(list.length, S.page, S.size, 'sinh viên') : '';
  }
  ['s-q', 's-help'].forEach(function (id) { $(id).addEventListener('input', function () { S.page = 1; drawStudents(); }); });
  $('s-table').addEventListener('click', function (e) {
    var p = e.target.closest('[data-page]'), m = e.target.closest('[data-move]');
    if (p && !p.disabled) { S.page = Number(p.dataset.page); drawStudents(); }
    if (m) openMove(m.dataset.move);
  });

  function draw() {
    rep = TL.classReport(c.id);
    drawHead();
    drawWorks();
    drawStudents();
  }
  function saved(dlg, msg) {
    return TL.commit(dlg).then(function (ok) {
      if (!ok) return;
      dlg.close();
      draw();
      TL.toast(msg, 'ok');
    });
  }

  // ---------- Lời mời ----------
  $('btn-copy').addEventListener('click', function () {
    var text = 'Vào lớp ' + c.name + ' trên ' + TL.db.settings.name + ': đăng nhập, bấm vào tên mình ở góc phải, chọn "Lớp của tôi", nhập mã ' + c.code + '. Chưa có tài khoản thì điền mã này ngay lúc đăng ký.';
    function done() { TL.toast('Đã chép. Dán vào nhóm chat của lớp là xong', 'ok'); }
    function byHand() { // trình duyệt không cho chép tự động thì bôi đen sẵn mã
      window.getSelection().selectAllChildren($('code'));
      TL.toast('Trình duyệt chặn chép tự động. Bấm Ctrl + C để chép mã', 'bad');
    }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, byHand); else byHand();
  });

  // ---------- Giao bài cho lớp này ----------
  $('btn-give').addEventListener('click', function () {
    var works = TL.myWorks().filter(function (a) { return a.questions.length && !a.classes[c.id]; });
    var tasks = TL.taskChoices().filter(function (x) { return !TL.taskOpen(x, c.id); });
    function group(label, list) {
      var g = document.createElement('optgroup');
      g.label = label;
      list.forEach(function (o) { g.append(new Option(o[1], o[0])); });
      return list.length ? [g] : [];
    }
    TL.fillList($('w-pick'), group('Bài tập bạn đã soạn', works.map(function (a) { return ['a:' + a.id, a.title + ' (Level ' + a.level + ')']; }))
      .concat(group('Bài luyện có sẵn', tasks.map(function (x) { return ['k:' + x.value, x.name]; }))));
    $('h-give').textContent = 'Giao bài cho ' + c.name;
    $('w-due').value = TL.nextWeek();
    TL.openDialog('dlg-give');
  });
  $('form-give').addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = $('dlg-give'), v = $('w-pick').value, due = $('w-due').value;
    if (!v) return TL.dialogError(dlg, 'Lớp đã được giao mọi bài đang có. Soạn thêm bài mới nhé.');
    if (!due || due < TL.today()) return TL.dialogError(dlg, 'Chọn hạn nộp từ hôm nay trở đi.');
    if (v.slice(0, 2) === 'a:') TL.assignment(v.slice(2)).classes[c.id] = due;
    else TL.giveTask(TL.taskChoices().filter(function (x) { return x.value === v.slice(2); })[0], c.id, due);
    saved(dlg, 'Đã giao cho ' + c.name);
  });

  // ---------- Sửa lớp ----------
  $('btn-edit').addEventListener('click', function () {
    $('c-name').value = c.name;
    $('c-note').value = c.note;
    $('c-open').checked = c.open;
    $('btn-end').textContent = rep.people.length ? 'Kết thúc lớp' : 'Xóa lớp';
    TL.openDialog('dlg-edit');
  });
  $('form-edit').addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = $('dlg-edit'), name = $('c-name').value.trim().replace(/\s+/g, ' '), bad = TL.classById(c.id) ? TL.classNameError(name, c.id) : TL.GONE_SAVE;
    if (bad) { TL.dialogError(dlg, bad); $('c-name').focus(); return; }
    c.name = name;
    c.note = $('c-note').value.trim();
    c.open = $('c-open').checked;
    saved(dlg, 'Đã lưu').then(function () { document.querySelector('[data-class-pick]').selectedOptions[0].textContent = c.name; });
  });
  $('btn-code').addEventListener('click', function () {
    $('dlg-edit').close();
    TL.confirm({ title: 'Đổi mã vào lớp?', message: 'Mã ' + c.code + ' sẽ hết dùng được ngay. Sinh viên đã ở trong lớp không bị ảnh hưởng.', ok: 'Đổi mã' }).then(function (yes) {
      if (!yes) return;
      c.code = TL.newCode();
      TL.commit().then(function (ok) { drawHead(); if (ok) TL.toast('Mã mới là ' + c.code, 'ok'); });
    });
  });
  // Lớp còn sinh viên thì chỉ kết thúc (mở lại được). Lớp trống, chưa giao gì thì xóa hẳn.
  $('btn-end').addEventListener('click', function () {
    var empty = !rep.people.length;
    $('dlg-edit').close();
    TL.confirm({ title: (empty ? 'Xóa lớp ' : 'Kết thúc lớp ') + c.name + '?', ok: empty ? 'Xóa lớp' : 'Kết thúc lớp', danger: true,
      message: empty ? 'Lớp chưa có sinh viên nào nên sẽ bị xóa hẳn.' : 'Lớp không còn hiện trong danh sách và số liệu, sinh viên không phải nộp bài của lớp nữa. Điểm vẫn giữ, bạn mở lại lúc nào cũng được ở cuối trang "Lớp của tôi".' }).then(function (yes) {
      if (!yes) return;
      if (empty) {
        if (!TL.drop(TL.db.classes, c)) return TL.gone('classes.html');
        TL.db.assignments.forEach(function (a) { delete a.classes[c.id]; });
        TL.db.examTasks = TL.db.examTasks.filter(function (k) { return k.classId !== c.id; });
      } else c.ended = true;
      TL.commit().then(function (ok) { if (ok) { TL.pickClass(''); location.href = 'classes.html'; } });
    });
  });

  // ---------- Thêm sinh viên chưa có lớp ----------
  var adding = {};
  function drawAdd() {
    var all = TL.noClass(), q = $('add-q').value, list = all.filter(function (u) { return !q.trim() || TL.matches(u.name + ' ' + u.email, q); });
    var n = Object.keys(adding).length;
    $('add-q').hidden = all.length < 8;
    $('add-ok').disabled = !n;
    $('add-ok').textContent = n ? 'Thêm ' + n + ' bạn vào lớp' : 'Thêm vào lớp';
    if (!list.length) {
      var p = document.createElement('p');
      p.className = 'muted';
      p.textContent = all.length ? 'Không có ai khớp.' : 'Không còn bạn nào chưa có lớp.';
      TL.fillList($('add-list'), [p]);
      return;
    }
    TL.fillList($('add-list'), list.map(function (u) {
      var label = document.createElement('label'), box = document.createElement('input'), who = document.createElement('span'), name = document.createElement('strong'), mail = document.createElement('small');
      label.className = 'give-row';
      box.type = 'checkbox';
      box.value = u.id;
      box.checked = !!adding[u.id];
      name.textContent = u.name;
      mail.textContent = u.email;
      who.className = 'cell-user';
      who.append(name, mail);
      label.append(box, who);
      return label;
    }));
  }
  $('btn-add').addEventListener('click', function () {
    adding = {};
    $('add-q').value = '';
    $('add-code').textContent = c.code;
    drawAdd();
    TL.openDialog('dlg-add');
  });
  $('add-q').addEventListener('input', drawAdd);
  $('add-list').addEventListener('change', function (e) {
    if (e.target.checked) adding[e.target.value] = 1; else delete adding[e.target.value];
    var id = e.target.value;
    drawAdd();
    var again = $('add-list').querySelector('[value="' + id + '"]'); // vẽ lại danh sách thì trả con trỏ về đúng ô
    if (again) again.focus();
  });
  $('form-add').addEventListener('submit', function (e) {
    e.preventDefault();
    var ids = Object.keys(adding);
    ids.forEach(function (id) { TL.setClass(TL.user(id), c.id); });
    saved($('dlg-add'), 'Đã thêm ' + ids.length + ' sinh viên vào ' + c.name);
  });

  // ---------- Chuyển lớp, đưa ra khỏi lớp ----------
  function openMove(id) {
    var u = TL.user(id);
    S.move = u;
    $('h-move').textContent = u.name;
    TL.fillList($('m-to'), TL.myClasses().filter(function (x) { return x !== c; }).map(function (x) { return new Option(x.name, x.id); }).concat(new Option('Không thuộc lớp nào', '')));
    var wait = TL.mySubs(c.id).filter(function (s) { return s.userId === id && TL.isPending(s); }).length;
    $('m-hint').textContent = 'Điểm và bài đã nộp đi theo sinh viên, không mất.' + (wait ? ' Bạn này còn ' + wait + ' bài chờ chấm, nên chấm trước khi đưa ra khỏi lớp.' : '');
    TL.openDialog('dlg-move');
  }
  $('form-move').addEventListener('submit', function (e) {
    e.preventDefault();
    var to = $('m-to').value;
    TL.setClass(S.move, to);
    saved($('dlg-move'), to ? 'Đã chuyển ' + S.move.name + ' sang ' + TL.classById(to).name : 'Đã đưa ' + S.move.name + ' ra khỏi lớp');
  });

  TL.page({
    isEmpty: function () { c = TL.classById(TL.classPicked()); return !c; },
    render: draw
  });
  // Đổi sang "Tất cả lớp" thì về trang danh sách, vì trang này chỉ dành cho một lớp
  document.addEventListener('change', function (e) {
    if (e.target.matches('[data-class-pick]') && !e.target.value) { e.stopPropagation(); TL.pickClass(''); location.href = 'classes.html'; }
  }, true);
})();
