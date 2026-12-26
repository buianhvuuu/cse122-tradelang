/* Giảng viên: chấm phần tự viết của bài luyện thi, xem lớp yếu phần nào, xem đề và đáp án.
   Khung trang ở pages/teacher/practice.html, cách chấm ở js/exams.js */
(function () {
  var el = TL.examEl, S = { page: 1, size: 8, wait: TL.query('wait') === '1', id: null };
  function $(id) { return document.getElementById(id); }
  function mine() { return TL.db.examTries.filter(function (t) { return TL.exam(t.examId) && TL.inClass(t.userId); }); }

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
        student: t.studentName, exam: (e.skill === 'full' ? TL.SKILLS.full : 'Luyện ' + TL.SKILLS[e.skill].toLowerCase()) + ' · ' + TL.topic(e.topic).short,
        at: TL.fmtDM(t.at), score: TL.point(m.got) + ' / ' + TL.point(m.total) + (waits ? ' · chờ chấm' : ''), action: waits ? 'Chấm' : 'Xem bài'
      });
      tr.querySelector('time').dateTime = t.at;
      tr.querySelector('button').dataset.id = t.id;
      return tr;
    }));
    $('subs-pager').innerHTML = TL.pager(list.length, S.page, S.size, 'bài');
    $('subs').hidden = !list.length;
    $('subs-none').hidden = list.length > 0;
    $('subs-none').textContent = S.wait && all.length ? 'Không còn bài nào chờ chấm.' : 'Lớp chưa có ai nộp bài luyện thi.';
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
  function openGrade(id) {
    S.id = id;
    var t = current(), exam = TL.exam(t.examId), m = TL.markExam(exam, t), hand = m.items.filter(byHand);
    $('h-grade').textContent = t.studentName;
    $('g-sub').textContent = exam.name + '. ' + (hand.length ? 'Máy đã chấm ' + (m.items.length - hand.length) + ' câu, còn ' + hand.length + ' câu cần bạn cho điểm.' : 'Bài này máy chấm hết.');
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
    var rest = m.items.filter(function (x) { return !byHand(x) && !x.ok; });
    if (rest.length) {
      var more = el('details', 'ex-more');
      more.append(el('summary', '', 'Xem ' + rest.length + ' câu sai hoặc bỏ trống khác'));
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
      drawWeak();
      var next = was && mine().filter(TL.tryWaits)[0]; // vừa chấm xong một bài chờ thì mở luôn bài kế tiếp
      TL.toast(next ? 'Đã lưu điểm, mở bài kế tiếp' : 'Đã lưu điểm', 'ok');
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
      drawSubs();
      drawWeak();
    }
  });
})();
