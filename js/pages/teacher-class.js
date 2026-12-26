/* Giảng viên: một lớp. Khung trang ở pages/teacher/class.html
   Lớp nào thì theo lớp đang chọn trên thanh trên (class.html?class=... chọn sẵn, xem js/page.js). */
(function () {
  var c, rep, S = { page: 1, size: 10, allWorks: false };
  var FEW = 5; // số bài hiện sẵn, còn lại bấm "Xem tất cả"
  function $(id) { return document.getElementById(id); }
  function pct(v) { return v === null ? '—' : v + '%'; }

  function drawHead() {
    $('c-title').textContent = c.name;
    $('c-sub').textContent = c.note;
    $('c-sub').hidden = !c.note;
    document.title = c.name + ' · TradeLang';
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
    $('s-none').textContent = rep.people.length ? 'Không có sinh viên nào khớp.' : 'Lớp chưa có ai. Quản trị viên xếp sinh viên vào lớp ở trang Người dùng.';
    S.page = Math.min(S.page, Math.max(1, Math.ceil(list.length / S.size)));
    TL.fillList($('s-body'), list.slice((S.page - 1) * S.size, S.page * S.size).map(function (x) {
      var locked = x.user.status !== 'active', why = locked ? 'Tài khoản đang bị khóa' : x.why.join(', ');
      var tr = TL.fromTemplate('tpl-student', { name: x.user.name, why: why, done: x.done + ' / ' + (x.done + x.missing), work: pct(x.workAvg), quiz: pct(x.quizAvg), last: TL.agoText(x.last) });
      tr.querySelector('a').href = 'analytics.html?student=' + encodeURIComponent(x.user.id);
      tr.querySelector('.why').hidden = !why;
      return tr;
    }));
    $('s-pager').innerHTML = list.length > S.size ? TL.pager(list.length, S.page, S.size, 'sinh viên') : '';
  }
  ['s-q', 's-help'].forEach(function (id) { $(id).addEventListener('input', function () { S.page = 1; drawStudents(); }); });
  $('s-table').addEventListener('click', function (e) {
    var p = e.target.closest('[data-page]');
    if (p && !p.disabled) { S.page = Number(p.dataset.page); drawStudents(); }
  });

  function draw() {
    rep = TL.classReport(c.id);
    drawHead();
    drawWorks();
    drawStudents();
  }

  TL.page({
    isEmpty: function () { c = TL.classById(TL.classPicked()); return !c; },
    render: draw
  });
  // Đổi sang "Tất cả lớp" thì về trang danh sách, vì trang này chỉ dành cho một lớp
  document.addEventListener('change', function (e) {
    if (e.target.matches('[data-class-pick]') && !e.target.value) { e.stopPropagation(); TL.pickClass(''); location.href = 'classes.html'; }
  }, true);
})();
