/* Giảng viên: giao bài luyện cho lớp, xem ai đã nộp, chấm phần tự viết của bài tự luyện, xem lớp yếu phần nào, xem đề và đáp án.
   Khung trang ở pages/teacher/practice.html, cách chấm ở js/exams.js */
(function () {
  var el = TL.examEl, S = { page: 1, size: 8, wait: TL.query('wait') === '1', id: null };
  function $(id) { return document.getElementById(id); }
  function mine() { return TL.db.examTries.filter(function (t) { return TL.exam(t.examId) && TL.inClass(t.userId); }); }

  // ---------- Giao bài luyện ----------
  function tasks() { // bài của các lớp đang xem
    var ids = TL.scope().map(function (c) { return c.id; });
    return TL.db.examTasks.filter(function (k) { return ids.indexOf(k.classId) >= 0; }).sort(function (a, b) { return a.due < b.due ? 1 : -1; });
  }
  function task(id) { return TL.db.examTasks.filter(function (k) { return k.id === id; })[0]; }
  function people(k) { return TL.students(k.classId); }
  function groupName(k) { return TL.classById(k.classId).name; }
  function drawTasks() {
    var list = tasks();
    $('tasks-none').hidden = list.length > 0;
    TL.fillList($('tasks'), list.map(function (k) {
      var all = people(k), n = all.filter(function (u) { return TL.taskDone(u.id, k); }).length;
      var li = TL.fromTemplate('tpl-task', { title: k.title, info: groupName(k) + ', hạn nộp ' + TL.fmtDate(k.due) + (k.due < TL.today() ? ' (đã hết hạn)' : ''), count: n + ' / ' + all.length + ' đã nộp' });
      var b = li.querySelector('button');
      b.dataset.task = k.id;
      b.setAttribute('aria-label', 'Xem ai đã nộp ' + k.title);
      return li;
    }));
  }
  $('tasks').addEventListener('click', function (e) { var b = e.target.closest('[data-task]'); if (b) openTask(b.dataset.task); });
  // Tên sinh viên trong hộp thoại: có bài nộp thì mở bài, không thì mở hồ sơ học
  function opener(text, tryId, cls) {
    var b = el('button', cls || 'link', text);
    b.type = 'button';
    b.addEventListener('click', function () { $('dlg-task').close(); openGrade(tryId); });
    return b;
  }
  function person(u) {
    var a = el('a', 'link', u.name);
    a.href = 'analytics.html?student=' + encodeURIComponent(u.id);
    return a;
  }
  function openTask(id) {
    S.task = id;
    var k = task(id), exam = TL.exam(k.examId), yes = [], no = [];
    people(k).forEach(function (u) { var r = TL.taskDone(u.id, k); if (r) yes.push([u, r]); else no.push(u); });
    $('h-task').textContent = k.title;
    $('k-info').textContent = groupName(k) + ', hạn nộp ' + TL.fmtDate(k.due) + ', giao ' + TL.fmtDM(k.at);
    $('k-yes-n').textContent = 'Đã nộp: ' + yes.length;
    TL.fillList($('k-yes'), yes.map(function (x) {
      var li = el('li', 'task-row'), who = el('div'), m = k.dict ? null : TL.markExam(exam, x[1]);
      who.append(k.dict ? person(x[0]) : opener(x[0].name, x[1].id), el('p', 'muted', 'Nộp ' + TL.fmtDM(x[1].at) + (TL.isLate(x[1], k.due) ? ', muộn' : '')));
      li.append(who, el('span', '', k.dict ? 'Đúng ngay ' + x[1].right + ' / ' + k.lines + ' câu' : TL.markText(m, 'bạn')));
      if (!k.dict) {
        li.append(opener(m.open ? 'Chấm' : 'Xem bài', x[1].id, 'btn sm'));
      }
      li.dataset.row = '';
      who.firstChild.dataset.main = '';
      return li;
    }));
    $('k-no-box').hidden = !no.length;
    $('k-no-n').textContent = 'Chưa nộp: ' + no.length + ' sinh viên';
    TL.fillList($('k-no'), no.map(function (u) { var li = el('li'); li.append(person(u)); return li; }));
    TL.openDialog('dlg-task').scrollTop = 0;
  }
  // id: sửa hạn của một bài đang giao. Không có id: giao bài mới, chọn được nhiều lớp
  function given() { var k = S.task && task(S.task), g = {}; if (k) g[k.classId] = k.due; return g; }
  function openGive(id) {
    var k = id && task(id);
    S.task = id || null;
    $('h-give').textContent = k ? 'Sửa hạn nộp' : 'Giao bài luyện';
    $('t-save').textContent = k ? 'Lưu' : 'Giao bài';
    $('t-exam').value = k ? k.examId + (k.dict ? '|dict' : '') : $('t-exam').options[0].value;
    $('t-exam').disabled = !!k; // đã có người nộp theo bài này, chỉ đổi hạn
    TL.drawGive($('dlg-give').querySelector('[data-give]'), given(), !!k);
    TL.openDialog('dlg-give');
  }
  $('btn-give').addEventListener('click', function () { openGive(); });
  $('k-edit').addEventListener('click', function () { $('dlg-task').close(); openGive(S.task); });
  $('k-del').addEventListener('click', function () {
    var id = S.task;
    $('dlg-task').close();
    TL.confirm({ title: 'Gỡ bài luyện này?', message: 'Bài biến khỏi mục "Được giao" của sinh viên. Bài đã nộp và điểm vẫn còn ở bảng bên dưới.', ok: 'Gỡ bài', danger: true }).then(function (yes) {
      if (!yes) return;
      if (!TL.drop(TL.db.examTasks, task(id))) return TL.gone();
      TL.commit().then(function (ok) { if (ok) TL.toast('Đã gỡ bài luyện', 'ok'); drawTasks(); drawSubs(); });
    });
  });
  $('form-give').addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = $('dlg-give'), k = S.task && task(S.task), r = TL.readGive(dlg.querySelector('[data-give]'), given());
    if (S.task && !k) return TL.dialogError(dlg, TL.GONE_SAVE);
    if (r.error) return TL.dialogError(dlg, r.error);
    var x = TL.taskChoices().filter(function (o) { return o.value === $('t-exam').value; })[0], ids = Object.keys(r.classes);
    if (!ids.length) return TL.dialogError(dlg, 'Chọn ít nhất một lớp.');
    if (k) k.due = r.classes[k.classId];
    else {
      var again = ids.filter(function (id) { return TL.taskOpen(x, id); }).map(function (id) { return TL.classById(id).name; });
      if (again.length) return TL.dialogError(dlg, again.join(', ') + ' đang được giao bài này và chưa hết hạn. Bỏ chọn, hoặc sửa hạn ở bài đang giao.');
      ids.forEach(function (id) { TL.giveTask(x, id, r.classes[id]); });
    }
    TL.commit(dlg).then(function (ok) {
      if (!ok) return;
      dlg.close();
      drawTasks();
      TL.toast(k ? 'Đã đổi hạn nộp' : 'Đã giao cho ' + (ids.length === 1 ? TL.classById(ids[0]).name : ids.length + ' lớp'), 'ok');
    });
  });

  // ---------- Bài đã nộp ----------
  function drawSubs() {
    var all = mine(), n = all.filter(TL.tryWaits).length;
    var list = all.filter(function (t) { return !S.wait || TL.tryWaits(t); })
      .sort(function (a, b) { return TL.tryWaits(b) - TL.tryWaits(a) || (a.at < b.at ? 1 : -1); }); // chờ chấm lên đầu
    TL.setBadge($('wait-n'), n + ' bài chờ chấm', n ? 'warn' : 'ok');
    $('only-wait').checked = S.wait;
    S.page = Math.min(S.page, Math.max(1, Math.ceil(list.length / S.size)));
    TL.fillList($('subs-body'), list.slice((S.page - 1) * S.size, S.page * S.size).map(function (t) {
      var e = TL.exam(t.examId), m = TL.markExam(e, t), waits = TL.tryWaits(t);
      var tr = TL.fromTemplate('tpl-row', {
        student: t.studentName, group: TL.classPicked() ? '' : TL.className(t.userId), exam: (e.skill === 'full' ? TL.SKILLS.full : 'Luyện ' + TL.SKILLS[e.skill].toLowerCase()) + ' · ' + TL.topic(e.topic).short,
        at: TL.fmtDM(t.at), score: waits || !m.open ? TL.markText(m, 'bạn') : 'Không cần chấm, đã có lượt mới hơn', action: waits ? 'Chấm' : 'Xem bài'
      });
      tr.querySelector('time').dateTime = t.at;
      tr.querySelectorAll('button').forEach(function (b) { b.dataset.id = t.id; });
      return tr;
    }));
    $('subs-pager').innerHTML = TL.pager(list.length, S.page, S.size, 'bài');
    $('subs').hidden = !list.length;
    $('subs-none').hidden = list.length > 0;
    $('subs-none').textContent = S.wait && all.length ? 'Không còn bài nào chờ chấm.' : 'Chưa có ai nộp bài tự luyện.';
  }
  $('only-wait').addEventListener('change', function () { S.wait = this.checked; S.page = 1; drawSubs(); });
  $('subs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-id]'), p = e.target.closest('[data-page]');
    if (b) openGrade(b.dataset.id);
    if (p && !p.disabled) { S.page = Number(p.dataset.page); drawSubs(); }
  });

  // ---------- Chấm ----------
  // Câu giảng viên cho điểm: câu tự viết, và câu viết lại không khớp đáp án nào (có thể đúng mà ngoài danh sách)
  function byHand(x) { return !x.blank && (x.part.kind === 'para' || (x.part.kind === 'rewrite' && !TL.keyOk(x.q, x.v))); }
  function current() { return TL.db.examTries.filter(function (t) { return t.id === S.id; })[0]; }
  var freshGrade = TL.guardClose($('dlg-grade'));
  function openGrade(id) {
    S.id = id;
    freshGrade();
    var t = current(), exam = TL.exam(t.examId), m = TL.markExam(exam, t), hand = m.items.filter(byHand);
    $('h-grade').textContent = t.studentName + ', ' + TL.className(t.userId);
    $('g-sub').textContent = exam.name + '. ' + (!hand.length ? 'Máy đã chấm hết: ' + TL.markText(m) + ' điểm.' : m.open ? 'Còn ' + hand.length + ' câu cần bạn cho điểm. Sinh viên thấy điểm trên ' + TL.point(m.total) + ' sau khi bạn lưu.' : 'Đã chấm xong: ' + TL.markText(m) + ' điểm. Bạn đã cho điểm ' + hand.length + ' câu.');
    $('g-save').textContent = hand.length ? 'Lưu điểm' : 'Lưu nhận xét';
    var nodes = hand.map(function (x) {
      var box = TL.examAnswer(x), row = el('div', 'ex-give'), input = el('input'), label = el('label', '', 'Cho điểm');
      input.type = 'number';
      input.min = 0; input.max = x.max; input.step = 0.25;
      input.id = 'g-' + x.q.id;
      input.dataset.q = x.q.id;
      input.value = t.given[x.q.id] === undefined ? '' : t.given[x.q.id];
      label.htmlFor = input.id;
      var tip = 'trên ' + TL.point(x.max);
      if (x.part.kind === 'para') tip += '. Máy gợi ý ' + TL.point(Math.round(TL.paraHints(x.q, x.v).suggest * x.max * 4) / 4) + ', chỉ dựa trên việc có đủ ý hay không';
      else tip += '. Không khớp đáp án có sẵn, xem có đúng theo cách khác không';
      row.append(label, input, el('span', 'muted', tip));
      box.append(row);
      return box;
    });
    // Câu máy đã chấm: để dưới cùng và thu gọn, cần đối chiếu mới mở
    var rest = m.items.filter(function (x) { return !byHand(x); });
    if (rest.length) {
      var more = el('details', 'ex-more'), right = rest.filter(function (x) { return x.ok; }).length;
      more.append(el('summary', '', 'Máy đã chấm ' + rest.length + ' câu: ' + right + ' câu đúng, ' + (rest.length - right) + ' câu sai hoặc bỏ trống'));
      rest.forEach(function (x) { more.append(TL.examAnswer(x)); });
      nodes.push(more);
    }
    TL.fillList($('g-items'), nodes);
    $('g-feedback').value = t.feedback || '';
    TL.openDialog('dlg-grade').scrollTop = 0;
  }
  $('form-grade').addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = $('dlg-grade'), t = current(), given = {}, bad = null;
    dlg.querySelectorAll('[data-q]').forEach(function (i) {
      var v = Number(i.value);
      if (i.value === '' || !(v >= 0 && v <= Number(i.max))) bad = bad || i;
      given[i.dataset.q] = v;
    });
    if (bad) { TL.dialogError(dlg, 'Cho điểm mỗi câu từ 0 đến mức tối đa của câu đó.'); bad.focus(); return; }
    var was = TL.tryWaits(t);
    t.given = given;
    t.graded = true;
    t.feedback = $('g-feedback').value.trim();
    TL.commit(dlg).then(function (ok) {
      if (!ok) return;
      dlg.close();
      drawSubs();
      drawTasks();
      drawWeak();
      var next = was && mine().filter(TL.tryWaits)[0]; // vừa chấm xong một bài chờ thì mở luôn bài kế tiếp
      TL.toast(next ? 'Đã lưu điểm, mở bài kế tiếp' : Object.keys(given).length ? 'Đã lưu điểm' : 'Đã lưu nhận xét', 'ok');
      if (next) openGrade(next.id);
    });
  });

  // ---------- Lớp yếu chỗ nào ----------
  function drawWeak() {
    var exam = TL.exam($('pick-exam').value), first = {};
    mine().forEach(function (t) { if (t.examId === exam.id && (!first[t.userId] || t.at < first[t.userId].at)) first[t.userId] = t; });
    var marks = Object.keys(first).map(function (u) { return TL.markExam(exam, first[u]); });
    $('weak').hidden = !marks.length;
    $('weak-none').hidden = marks.length > 0;
    TL.fillList($('weak-parts'), exam.parts.map(function (p, i) {
      var done = marks.map(function (m) { return m.parts[i]; }).filter(function (x) { return !x.open; }); // phần chưa chấm xong thì chưa tính
      var pct = done.length ? Math.round(done.reduce(function (s, x) { return s + x.got / x.max; }, 0) / done.length * 100) : null;
      var li = TL.fromTemplate('tpl-hbar', { label: p.name, value: pct === null ? '—' : pct + '%' });
      TL.setBar(li.querySelector('.bar'), pct || 0, pct === null ? '' : pct < 50 ? 'bad' : pct < 70 ? 'warn' : '', p.name);
      return li;
    }));
    var qs = TL.examItems(exam).map(function (x, i) {
      var seen = marks.map(function (m) { return m.items[i]; }).filter(function (y) { return !y.open; });
      return { x: x, n: seen.length, wrong: seen.filter(function (y) { return !y.ok; }).length };
    }).filter(function (o) { return o.wrong; }).sort(function (a, b) { return b.wrong / b.n - a.wrong / a.n || a.x.no - b.x.no; }).slice(0, 5);
    TL.fillList($('weak-qs'), qs.length ? qs.map(function (o) {
      var li = el('li', 'review-item');
      li.append(el('strong', '', 'Câu ' + o.x.no + ': ' + o.wrong + ' / ' + o.n + ' người chưa trọn điểm'), el('span', '', TL.examAsk(o.x.part, o.x.q)));
      return li;
    }) : [el('li', 'muted', 'Chưa có câu nào bị sai.')]);
    TL.fillList($('exam-key'), TL.examReview(exam, TL.markExam(exam, { answers: {} }), function () { return true; }, true));
  }
  $('pick-exam').addEventListener('change', drawWeak);

  TL.page({
    isEmpty: function () { return !TL.EXAMS.length; },
    render: function () {
      TL.EXAMS.forEach(function (e) { $('pick-exam').add(new Option(e.name, e.id)); });
      TL.taskChoices().forEach(function (x) { $('t-exam').add(new Option(x.name, x.value)); });
      drawTasks();
      drawSubs();
      drawWeak();
      if (task(TL.query('task'))) { var id = TL.query('task'); TL.setQuery({ task: '' }); setTimeout(function () { openTask(id); }, 0); } // từ trang một lớp
      if (TL.query('give')) { TL.setQuery({ give: '' }); openGive(); }
    }
  });
})();
