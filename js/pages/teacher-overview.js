/* Giảng viên: Tổng quan lớp học
   Khung giao diện nằm trong pages/teacher/overview.html.
   File này chỉ tính số liệu và đổ vào các phần tử có id. */
TL.page({
  // Rỗng khi giảng viên chưa có lớp nào: chỉ ba bước để bắt đầu
  isEmpty: function () { return !TL.myClasses().length; },

  render: function () {
    var db = TL.db;
    var students = TL.students().length;
    var classes = TL.scope(), one = !!TL.classPicked();
    var avg = TL.classAverage(), topics = TL.classReport().topics;

    // 1. Các ô số liệu
    document.getElementById('st-students').textContent = students;
    document.getElementById('st-classes').textContent = one ? classes[0].name : 'Trong ' + classes.length + ' lớp';
    document.getElementById('st-pending').textContent = TL.pendingCount() + TL.waitingTries().length;
    document.getElementById('st-avg').textContent = avg === null ? '—' : avg + '%';
    document.getElementById('st-terms').textContent = db.terms.length;
    document.getElementById('st-dialogs').textContent = db.dialogs.length;
    document.getElementById('st-assign').textContent = TL.myWorks().length;
    document.getElementById('pass-score').textContent = TL.passScore();

    // 2. Tiến độ theo chủ đề: mỗi chủ đề nhân bản <template id="tpl-progress">
    var rows = topics.map(function (c) {
      var pct = students ? Math.round(c.done / students * 100) : 0;
      var li = TL.fromTemplate('tpl-progress', {
        topic: c.topic.name,
        pct: c.assignments ? c.done + ' / ' + students + ' · ' + pct + '%' : 'Chưa giao bài tập'
      });
      TL.setBar(li.querySelector('.bar'), pct, pct < 30 ? 'warn' : '', 'Tỉ lệ đạt ' + c.topic.name);
      return li;
    });
    TL.fillList(document.getElementById('progress-list'), rows);

    // 2b. Việc cần làm. Đang xem nhiều lớp: mỗi lớp một dòng, lớp nhiều bài chờ chấm lên đầu, tối đa 5 lớp.
    // Đang xem một lớp: bài chờ chấm + chủ đề có tỉ lệ đạt thấp (dưới 30%, cùng ngưỡng tô cam ở trên)
    var todos = [];
    function classTodos() {
      var FEW = 5;
      var rows = classes.map(function (c) {
        var works = TL.pendingCount('', c.id), tries = TL.waitingTries(c.id).length, href = 'class.html?class=' + encodeURIComponent(c.id);
        if (!TL.students(c.id).length) return { n: 0.5, text: c.name + ' chưa có sinh viên nào', cta: 'Lấy mã vào lớp', href: href, kind: 'warn' };
        return { n: works + tries, text: c.name + ': ' + [works ? works + ' bài nộp' : '', tries ? tries + ' bài luyện' : ''].filter(Boolean).join(' và ') + ' chờ chấm', cta: 'Mở lớp', href: href, kind: 'warn' };
      }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; });
      todos = rows.slice(0, FEW);
      if (rows.length > FEW) todos.push({ text: 'Còn ' + (rows.length - FEW) + ' lớp nữa có việc', cta: 'Xem mọi lớp', href: 'classes.html', kind: 'warn' });
    }
    if (!one) classTodos();
    var pending = one ? TL.pendingCount() : 0;
    if (one && !students) todos.push({ text: classes[0].name + ' chưa có sinh viên nào', cta: 'Lấy mã vào lớp', href: 'class.html', kind: 'warn' });
    if (pending > 0) todos.push({ text: pending + ' bài nộp đang chờ chấm', cta: 'Chấm ngay', href: 'assignments.html?pending=1', kind: 'warn' });
    var tries = one ? TL.waitingTries().length : 0;
    if (tries > 0) todos.push({ text: tries + ' bài tự luyện có phần viết chờ chấm', cta: 'Chấm ngay', href: 'practice.html?wait=1', kind: 'warn' });
    if (one && students) topics.forEach(function (c) {
      var pct = students ? Math.round(c.done / students * 100) : 0;
      if (!c.assignments) todos.push({ text: 'Chủ đề "' + c.topic.name + '" chưa giao bài tập nào', cta: 'Giao bài', href: 'assignments.html', kind: 'warn' });
      else if (pct < 30) todos.push({ text: 'Chủ đề "' + c.topic.name + '" mới có ' + pct + '% sinh viên đạt', cta: 'Xem phân tích', href: 'analytics.html', kind: 'warn' });
    });
    if (!todos.length) todos.push({ text: 'Không có bài nào chờ chấm.', kind: 'ok' });
    TL.fillList(document.getElementById('todo-list'), todos.map(function (t) {
      var li = TL.fromTemplate('tpl-todo', t);
      li.classList.add('is-' + t.kind);
      var a = li.querySelector('a');
      if (t.href) a.href = t.href; else a.remove();
      return li;
    }));

    // 3. Bốn bài nộp mới nhất
    var recent = TL.mySubs()
      .sort(function (a, b) { return a.at < b.at ? 1 : -1; })
      .slice(0, 4)
      .map(function (s) {
        var a = TL.assignment(s.assignmentId);
        var pending = s.score === null || s.score === undefined;
        var tr = TL.fromTemplate('tpl-recent', {
          student: s.studentName,
          group: one ? '' : TL.className(s.userId),
          assignment: a ? a.title : '',
          at: TL.fmtDM(s.at)
        });
        tr.querySelector('a').href = 'assignments.html?grade=' + encodeURIComponent(s.id);
        tr.querySelector('time').dateTime = s.at;
        TL.setBadge(tr.querySelector('.badge'), pending ? 'Chờ chấm' : 'Đã chấm', pending ? 'warn' : 'ok');
        return tr;
      });
    TL.fillList(document.getElementById('recent-body'), recent);
    document.getElementById('recent-none').hidden = recent.length > 0;
    document.getElementById('recent-body').closest('.table-wrap').hidden = !recent.length;
  }
});
