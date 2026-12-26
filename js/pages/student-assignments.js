/* Sinh viên: danh sách bài tập. Khung bảng ở pages/student/assignments.html */
(function () {
  var LABEL = { todo: ['Chưa nộp', 'warn'], draft: ['Bản nháp', 'warn'], submitted: ['Đã nộp · chờ chấm', 'info'], graded: ['Đã chấm', 'ok'] };
  var ACTION = { todo: 'Làm bài', draft: 'Làm tiếp', submitted: 'Xem bài', graded: 'Xem bài' };
  function lockedFor(u, a) { return !TL.submissionOf(u.id, a.id) && a.level > TL.unlockedLevel(u.id, a.topic); }
  function mine(u) { // bài đang giao + bài đã nộp (đề gỡ về nháp thì vẫn xem lại được điểm)
    return TL.db.assignments.filter(function (a) { return TL.isGivenTo(a, u.id) || TL.submissionOf(u.id, a.id); });
  }
  // Bài tập và bài luyện được giao đưa về cùng một dạng để xếp chung một bảng
  function workRow(u, a) {
    var s = TL.submissionOf(u.id, a.id), hasScore = s && !TL.isPending(s);
    return { title: a.title, sub: 'Level ' + a.level, due: TL.dueOf(a, u.id), ws: TL.workStatus(u.id, a), done: s, locked: lockedFor(u, a), lockText: 'Mở khi qua Level ' + (a.level - 1),
      score: hasScore ? TL.point(s.score) + ' / ' + TL.totalPoints(a) : '—', href: 'assignment.html?id=' + encodeURIComponent(a.id) };
  }
  function taskRow(u, k) {
    var r = TL.taskDone(u.id, k), exam = TL.exam(k.examId), m = r && !k.dict && exam ? TL.markExam(exam, r) : null;
    return { title: k.title, sub: 'Bài luyện, chỉ tính lượt làm đầu tiên', due: k.due, ws: TL.taskStatus(u.id, k), done: r, locked: false,
      score: !r ? '—' : k.dict ? r.right + ' / ' + k.lines + ' câu' : m && !m.open ? TL.point(m.got) + ' / ' + TL.point(m.total) : '—', href: TL.taskLink(u.id, k) };
  }
  // Việc phải làm lên đầu, rồi bài đã nộp, bài chưa mở khóa xuống cuối. Trong mỗi nhóm hạn gần nhất đứng trước.
  function rank(x) { return x.locked ? 2 : x.done ? 1 : 0; }

  // Dòng dưới tiêu đề: đang ở lớp nào, chưa có lớp thì chỉ chỗ nhập mã
  function showClass(u) {
    var c = TL.classOf(u.id), gv = c && TL.user(c.owner);
    document.getElementById('no-class').hidden = !!c;
    document.getElementById('class-line').textContent = c ? 'Lớp ' + c.name + (gv ? ', giảng viên ' + gv.name : '') + '. Mỗi bài chỉ tính lần nộp đầu tiên.' : 'Bài giảng viên giao, có hạn nộp. Mỗi bài chỉ tính lần nộp đầu tiên.';
  }

  TL.page({
    isEmpty: function (u) { showClass(u); return !mine(u).length && !TL.tasksOf(u.id).length; },
    render: function (user) {
      showClass(user);
      var list = mine(user).map(function (a) { return workRow(user, a); })
        .concat(TL.tasksOf(user.id).map(function (k) { return taskRow(user, k); }))
        .sort(function (a, b) { return rank(a) - rank(b) || (a.due < b.due ? -1 : 1); });
      TL.fillList(document.getElementById('rows'), list.map(function (x) {
        var tr = TL.fromTemplate('tpl-row', { title: x.title, level: x.sub, due: TL.fmtDate(x.due), score: x.score }), todo = !x.done;
        tr.querySelector('time').dateTime = x.due;
        var late = tr.querySelector('[data-late]'), before = todo && TL.beforeJoin(user.id, x.due);
        late.hidden = !(x.due < TL.today() && todo);
        if (before) TL.setBadge(late, 'Hết hạn trước khi bạn vào lớp', '');
        if (x.locked) TL.setBadge(tr.querySelector('[data-f="status"]'), 'Đang khóa', 'muted');
        else TL.setBadge(tr.querySelector('[data-f="status"]'), LABEL[x.ws][0] + (x.done && TL.isLate(x.done, x.due) ? ' · nộp muộn' : ''), LABEL[x.ws][1]);

        var open = tr.querySelector('[data-open]'), lockText = tr.querySelector('[data-lock-text]');
        if (x.locked) {
          open.remove();
          lockText.hidden = false;
          lockText.textContent = x.lockText;
        } else {
          open.href = x.href;
          open.textContent = ACTION[x.ws];
          if (todo) open.classList.add('primary');
        }
        return tr;
      }));
    }
  });
})();
