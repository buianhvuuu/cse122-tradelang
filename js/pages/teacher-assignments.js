/* Giảng viên: Soạn đề và chấm bài tập
   Khung giao diện, biểu mẫu và hộp thoại câu hỏi nằm trong pages/teacher/assignments.html.
   File này: chọn bài tập, sửa thông tin đề, thêm/sửa/xóa câu hỏi, chấm điểm bài nộp. */
(function () {
  var db = TL.db;
  var S = { aid: null, page: 1, onlyPending: false, q: '', gid: null }; // aid: bài đang soạn, gid: bài nộp đang chấm
  var editingQ;     // câu hỏi đang sửa trong hộp thoại (trống = thêm mới). Giữ chính nó, không giữ số thứ tự: tab khác xóa bớt là số lệch
  var dirty = false; // thông tin đề đã sửa mà chưa lưu
  var SUB_SIZE = 8; // số bài nộp mỗi trang
  var KIND = { mcq: 'Trắc nghiệm', fill: 'Điền từ', manual: 'Tự luận · chấm tay' };

  function $(id) { return document.getElementById(id); }
  function current() { return TL.assignment(S.aid); }
  var freshGrade = TL.guardClose($('dlg-grade'));
  var isPending = TL.isPending;
  function subsOf(a) {
    return db.submissions.filter(function (s) { return s.assignmentId === a.id; })
      .sort(function (x, y) { return x.at < y.at ? 1 : -1; });
  }

  // Trên màn hình hẹp phần soạn đề nằm dưới danh sách, nên cuộn xuống cho người dùng thấy
  // Đề đang có bài chờ chấm thì cuộn thẳng tới bảng chấm
  function scrollToWork() {
    if (window.innerWidth <= 1100) $(TL.pendingCount(S.aid) ? 'h-grade' : 'h-editor').scrollIntoView({ block: 'start' });
  }

  var NEW_TITLE = 'Bài tập mới';
  function newAssignment() {
    // Bấm "Tạo bài tập mới" nhiều lần thì dùng lại bản nháp còn trống, khỏi đẻ ra một loạt bản giống nhau
    var blank = TL.myWorks().filter(function (x) {
      return x.title === NEW_TITLE && !x.questions.length && !Object.keys(x.classes).length;
    })[0];
    if (blank) return openNew(blank, 'Bạn còn một bản nháp trống, dùng luôn bản này');
    var a = { id: TL.nextId('a-'), title: NEW_TITLE, topic: db.topics[0].id, type: 'vocab', level: 1,
      owner: TL.me.id, classes: {}, questions: [], updated: TL.today() };
    db.assignments.push(a);
    TL.commit().then(function (ok) { if (ok) openNew(a); });
  }
  function openNew(a, msg) {
    S.aid = a.id; S.gid = null; S.page = 1; S.q = '';
    TL.showState('success');
    draw();
    TL.toast(msg || 'Đã tạo bài tập mới. Thêm câu hỏi rồi bấm Giao bài', 'ok');
    $('a-title').focus();
    $('a-title').select(); // gõ là thay luôn chữ "Bài tập mới"
  }

  // ---------- Cột trái: danh sách bài tập ----------
  // Đang xem một lớp thì tách hai nhóm: bài của lớp này, và các đề chưa giao cho lớp
  function item(a) {
    var all = TL.students().filter(function (u) { return TL.dueOf(a, u.id); }).length, given = Object.keys(a.classes).length;
    var li = TL.fromTemplate('tpl-assign', { title: a.title, count: TL.givenClasses(a).length ? TL.whoSubmitted(a.id).yes.length + '/' + all + ' nộp' : '' });
    var btn = li.querySelector('button');
    btn.dataset.id = a.id;
    if (a.id === S.aid) btn.setAttribute('aria-current', 'true');
    li.querySelector('[data-f="draft"]').hidden = given > 0;
    var pend = TL.pendingCount(a.id), tag = li.querySelector('[data-f="pend"]');
    tag.hidden = !pend;
    tag.textContent = pend + ' chờ chấm';
    return li;
  }
  function drawList() {
    var one = TL.classById(TL.classPicked()), works = TL.myWorks();
    var here = one ? works.filter(function (a) { return a.classes[one.id]; }) : works, other = one ? works.filter(function (a) { return !a.classes[one.id]; }) : [];
    $('h-list').textContent = one ? 'Bài của ' + one.name : 'Bài tập của bạn';
    TL.fillList($('assign-list'), here.map(item));
    TL.fillList($('other-list'), other.map(item));
    $('other-box').hidden = !other.length;
    $('pending-total').textContent = TL.pendingCount() + ' bài đang chờ chấm';
    $('pending-total').hidden = !TL.pendingCount();
  }

  // ---------- Soạn đề ----------
  function drawEditor() {
    var a = current();
    $('ed-title').textContent = a.title;
    drawGiven();
    $('a-title').value = a.title;
    $('a-type').value = a.type;
    $('a-topic').value = a.topic;
    $('a-level').value = a.level;
    $('meta-err').textContent = '';
    dirty = false;
    drawQuestions();
  }

  // Đề đang giao cho lớp nào, hạn từng lớp
  function drawGiven() {
    var a = current(), classes = TL.myClasses().filter(function (c) { return a.classes[c.id]; }), n = Object.keys(a.classes).length;
    TL.setBadge($('ed-status'), n ? 'Đã giao' : 'Bản nháp', n ? 'ok' : 'warn');
    $('btn-give').textContent = classes.length ? 'Lớp và hạn nộp' : 'Giao bài';
    $('btn-give').classList.toggle('primary', !classes.length);
    $('ed-given').hidden = !classes.length;
    TL.fillList($('ed-given'), classes.map(function (c) {
      var li = document.createElement('li'), b = document.createElement('strong'), past = a.classes[c.id] < TL.today();
      b.textContent = c.name;
      li.append(b, (past ? ' hết hạn ' : ' hạn ') + TL.fmtDate(a.classes[c.id]));
      if (c.id === TL.classPicked()) li.className = 'on';
      return li;
    }));
  }

  // Tách riêng khỏi drawEditor: thêm/sửa/xóa câu hỏi không được ghi đè tên đề đang gõ dở
  function drawQuestions() {
    var a = current();
    var rows = a.questions.map(function (q, i) {
      var li = TL.fromTemplate('tpl-question', { no: (i + 1) + '.', text: q.text, kind: KIND[q.kind], points: q.points + ' điểm' });
      li.dataset.index = i;
      return li;
    });
    TL.fillList($('q-list'), rows);
    $('q-count').textContent = rows.length;
    $('q-empty').hidden = rows.length > 0;
    var manual = a.questions.filter(function (q) { return q.kind === 'manual'; }).length;
    $('q-total').textContent = 'Tổng ' + TL.totalPoints(a) + ' điểm' + (manual
      ? ' · câu trắc nghiệm và điền từ chấm tự động, ' + manual + ' câu giảng viên chấm tay'
      : ' · tất cả câu chấm tự động');
  }

  // Đọc ô nhập thông tin đề vào đối tượng bài tập. Trả về chuỗi lỗi nếu dữ liệu sai.
  function readMeta(a) {
    var title = $('a-title').value.trim();
    if (!title) return 'Nhập tên bài tập.';
    a.title = title; a.type = $('a-type').value;
    dirty = false;
    a.topic = $('a-topic').value; a.level = Number($('a-level').value); a.updated = TL.today();
    return '';
  }

  // ---------- Chấm bài ----------
  function drawGrading() {
    var a = current(), all = subsOf(a).filter(function (s) { return TL.inClass(s.userId); });
    var list = all.filter(function (s) { return (!S.onlyPending || isPending(s)) && (!S.q || TL.matches(s.studentName, S.q)); });
    var pend = all.filter(isPending).length, total = TL.totalPoints(a);
    var pages = Math.max(1, Math.ceil(list.length / SUB_SIZE));
    if (S.page > pages) S.page = pages;

    $('gr-title').textContent = a.title;
    TL.setBadge($('gr-pending'), pend + ' bài chờ chấm', pend ? 'warn' : 'ok');
    $('only-pending').checked = S.onlyPending;
    $('gr-q').value = S.q;
    drawMissing(a);

    var rows = list.slice((S.page - 1) * SUB_SIZE, S.page * SUB_SIZE).map(function (s) {
      var p = isPending(s), part = TL.autoPart(a, s);
      var wait = !s.answers ? 'Chưa chấm' : part.wait.length ? TL.waitText(s.auto, part.max, part.wait.length, 'bạn') : 'Máy chấm ' + TL.point(s.auto) + '/' + TL.point(part.max) + ' · chờ bạn duyệt';
      var tr = TL.fromTemplate('tpl-sub', { student: s.studentName, group: TL.classPicked() ? '' : TL.className(s.userId), at: TL.fmtDM(s.at) + (TL.isLate(s, TL.dueOf(a, s.userId)) ? ' · muộn' : ''), score: p ? wait : TL.point(s.score) + '/' + total, action: !p ? 'Xem bài' : s.answers && !part.wait.length ? 'Duyệt' : 'Chấm' });
      tr.dataset.id = s.id;
      tr.querySelector('time').dateTime = s.at;
      if (s.id === S.gid) tr.classList.add('sel');
      return tr;
    });
    TL.fillList($('sub-body'), rows);
    $('sub-pager').outerHTML = TL.pager(list.length, S.page, SUB_SIZE, 'bài nộp').replace('class="pager"', 'class="pager" id="sub-pager"');
    $('gr-table').hidden = !list.length;
    $('gr-none').hidden = list.length > 0;
    $('gr-none-title').textContent = S.q ? 'Không tìm thấy sinh viên nào' : !all.length ? 'Chưa có ai nộp bài' : 'Không có bài nào cần chấm';
    $('gr-none-text').textContent = S.q ? 'Người này có thể chưa nộp: xem danh sách "Chưa nộp" bên dưới.' : !all.length ? 'Bài nộp của sinh viên sẽ hiện ở đây.' : 'Tất cả bài nộp của bài tập này đã được chấm.';
  }

  // Ai chưa nộp: chỉ có nghĩa khi đề đã giao
  function drawMissing(a) {
    var no = TL.whoSubmitted(a.id).no;
    $('missing').hidden = !no.length;
    $('missing-count').textContent = no.length;
    TL.fillList($('missing-list'), no.map(function (u) {
      var due = TL.dueOf(a, u.id), li = TL.fromTemplate('tpl-missing', { name: u.name, email: u.email, due: TL.className(u.id) + (due < TL.today() ? ', quá hạn ' : ', hạn ') + TL.fmtDate(due) });
      li.querySelector('a').href = 'analytics.html?student=' + encodeURIComponent(u.id);
      li.querySelector('.badge').hidden = u.status !== 'locked';
      return li;
    }));
  }

  function drawGradeForm() {
    var a = current(), g = db.submissions.filter(function (s) { return s.id === S.gid; })[0];
    var total = TL.totalPoints(a);
    $('h-work').textContent = g.studentName + (TL.className(g.userId) ? ', ' + TL.className(g.userId) : '');
    $('g-sub').textContent = a.title + ', nộp ' + TL.fmtDM(g.at) + (TL.isLate(g, TL.dueOf(a, g.userId)) ? ' (muộn)' : '') + (isPending(g) ? '.' : '. Đã chấm ' + TL.point(g.score) + '/' + total + ' điểm.');
    $('g-max').textContent = total;
    $('g-score').max = total;
    // Không có câu tự luận nào cần đọc: điền sẵn điểm máy chấm, giảng viên chỉ cần bấm Lưu
    var part = TL.autoPart(a, g);
    $('g-score').value = !isPending(g) ? g.score : g.answers && !part.wait.length ? g.auto : '';
    $('g-tip').textContent = !g.answers ? '' : part.wait.length ? 'Tự cộng: máy chấm ' + TL.point(g.auto) + ' + điểm bạn cho từng câu ở trên. Bạn sửa lại được.' : 'Máy đã chấm hết. Xem lại rồi bấm lưu để sinh viên thấy điểm.';
    $('g-feedback').value = g.feedback || '';
    $('g-err').textContent = '';

    // Bài làm của sinh viên (dữ liệu mẫu cũ không có chi tiết thì báo)
    var lines;
    if (g.answers) {
      // Câu tự luận lên trước, câu máy đã chấm thu gọn ở dưới
      var copies = [], hand = [], auto = [];
      a.questions.forEach(function (q, i) {
        var same = TL.sameWork(g, q).map(function (s) { return s.studentName; });
        if (same.length) copies.push('Câu ' + (i + 1) + ' giống hệt bài của ' + same.join(', ') + '. Xem lại trước khi cho điểm.');
        var v = g.answers[q.id];
        if (q.kind === 'mcq' && v !== undefined) v = q.options[v];
        var text = v === undefined || v === '' ? '(bỏ trống)' : v;
        if (q.kind !== 'manual') { // ghi luôn đúng/sai và đáp án để khỏi phải kéo lên xem đề
          var right = q.kind === 'mcq' ? q.options[q.answer] : q.answer;
          var ok = q.kind === 'mcq' ? text === right : TL.sameAnswer(text, right);
          text += ok ? '  ✓ đúng' : '  ✗ sai (đáp án: ' + right + ')';
        }
        (q.kind === 'manual' ? hand : auto).push(TL.fromTemplate('tpl-answer', { label: 'Câu ' + (i + 1) + ' (' + q.points + ' điểm). ' + q.text, value: text }));
        if (part.wait.indexOf(q) >= 0) hand.push(giveRow(q, i, g));
      });
      lines = hand.concat(copies.map(function (c) { return TL.fromTemplate('tpl-copy', { text: c }); }));
      if (auto.length) {
        var more = TL.fromTemplate('tpl-auto', { head: 'Máy đã chấm ' + auto.length + ' câu: ' + TL.point(g.auto) + '/' + TL.point(part.max) + ' điểm' });
        more.append.apply(more, auto);
        more.open = !part.wait.length || !isPending(g); // không có câu tự luận, hoặc xem lại bài đã chấm: mở sẵn
        lines.push(more);
      }
    } else {
      lines = [TL.fromTemplate('tpl-answer', { label: '', value: 'Bài này chỉ có điểm mẫu, không có chi tiết bài làm.' })];
    }
    TL.fillList($('g-answers'), lines);
  }

  // Ô cho điểm một câu tự luận. Đủ điểm các câu thì điểm cả bài tự cộng
  function giveRow(q, i, g) {
    var row = TL.fromTemplate('tpl-give', { max: 'trên ' + TL.point(q.points) }), input = row.querySelector('input');
    input.id = 'give-' + q.id;
    input.dataset.mark = q.id;
    input.max = q.points;
    var had = g.given && g.given[q.id], rest = g.score - g.auto;
    // Bài chấm từ bản cũ chỉ lưu điểm cả bài. Đề có đúng một câu tự luận thì suy ra được điểm câu đó
    if (had === undefined && !isPending(g) && TL.autoPart(current(), g).wait.length === 1 && rest >= 0 && rest <= q.points) had = rest;
    input.value = had === undefined ? '' : had;
    row.querySelector('label').htmlFor = input.id;
    row.querySelector('label').textContent = 'Cho điểm câu ' + (i + 1);
    return row;
  }
  function gives() { return Array.prototype.slice.call(document.querySelectorAll('#g-answers [data-mark]')); }
  function badGive(i) { return i.value === '' ? i.validity.badInput : Number(i.value) < 0 || Number(i.value) > Number(i.max); }
  $('g-answers').addEventListener('input', function () {
    $('g-err').textContent = '';
    var g = db.submissions.filter(function (s) { return s.id === S.gid; })[0], list = gives();
    if (list.some(function (i) { return i.value === '' || badGive(i); })) { $('g-score').value = ''; return; }
    $('g-score').value = list.reduce(function (sum, i) { return sum + Number(i.value); }, g.auto);
  });

  function draw() { drawList(); drawEditor(); drawGrading(); }

  // Điểm cao nhất đã chấm của đề này. Tổng điểm đề không được nhỏ hơn số này (tránh ra điểm kiểu 9/7).
  function maxGiven(a) {
    return subsOf(a).reduce(function (m, s) { return isPending(s) ? m : Math.max(m, s.score); }, 0);
  }
  // Đề đổi thì tính lại các bài đã nộp, kể cả bài đã chấm. Trả về số bài đã chấm bị đổi điểm
  function rescore(a) {
    var total = TL.totalPoints(a), hand = {};
    a.questions.forEach(function (q) { if (q.kind === 'manual') hand[q.id] = q.points; });
    return subsOf(a).filter(function (s) { return s.answers && TL.remark(s, TL.autoScore(a, s.answers), total, hand); }).length;
  }
  function remarked(n) { return n ? '. Đã tính lại điểm ' + n + ' bài đã chấm' : ''; }

  // Những chỗ đang lưu câu trả lời của sinh viên cho đề này: bài đã nộp và bản nháp đang làm dở
  function answerSheets(a, qid) {
    var sheets = subsOf(a).map(function (s) { return s.answers; });
    Object.keys(db.progress).forEach(function (uid) { var w = db.progress[uid].work; if (w) sheets.push(w[a.id]); });
    return sheets.filter(function (x) { return x && x[qid] !== undefined && x[qid] !== ''; });
  }
  // Sửa câu đã có người trả lời. Trả về chuỗi lỗi nếu không thể giữ đúng bài làm cũ, '' là đã chuyển xong.
  function keepAnswers(a, old, q) {
    var sheets = answerSheets(a, old.id);
    if (!sheets.length) return '';
    if (old.kind !== q.kind) return 'Đã có ' + sheets.length + ' sinh viên trả lời câu này nên không đổi được dạng câu. Hãy thêm câu mới.';
    if (q.kind !== 'mcq') return '';
    var map = TL.remapOptions(old.options, q.options, sheets.map(function (x) { return x[old.id]; }));
    if (!map) return 'Không bỏ hay thay được đáp án sinh viên đã chọn. Bạn chỉ đảo thứ tự, sửa chính tả hoặc thêm đáp án.';
    sheets.forEach(function (x) { x[old.id] = map[x[old.id]]; });
    return '';
  }

  // ---------- Hộp thoại câu hỏi ----------
  function showKindFields(kind) {
    document.querySelectorAll('#form-question [data-kind]').forEach(function (fs) { fs.hidden = fs.dataset.kind !== kind; });
  }
  function openQuestion(i) {
    var q = i >= 0 ? current().questions[i] : { kind: 'mcq', text: '', options: [], answer: 0, points: 2 };
    editingQ = i >= 0 ? q : null;
    $('h-dlg-q').textContent = i >= 0 ? 'Sửa câu hỏi' : 'Thêm câu hỏi';
    $('q-kind').value = q.kind;
    $('q-points').value = q.points;
    $('q-text').value = q.text;
    $('q-options').value = (q.options || []).join('\n');
    $('q-answer').value = q.kind === 'mcq' ? Number(q.answer) + 1 : 1;
    $('q-fill').value = q.kind === 'fill' ? q.answer : '';
    $('q-items').value = (q.items || []).join('\n');
    $('q-hint').value = q.hint || '';
    showKindFields(q.kind);
    showRight();
    TL.openDialog('dlg-question');
  }
  $('q-kind').addEventListener('change', function () { showKindFields(this.value); });
  // Chọn đáp án bằng số dòng thì dễ nhầm, nên đọc lại luôn chữ của đáp án đang chọn
  function showRight() {
    var p = TL.pickLine($('q-options').value, $('q-answer').value);
    $('q-right').textContent = p.answer >= 0 ? 'Sinh viên chọn đúng khi chọn: ' + p.options[p.answer] : p.options.length ? 'Dòng này chưa có đáp án.' : '';
  }
  ['q-options', 'q-answer'].forEach(function (id) { $(id).addEventListener('input', showRight); });

  $('form-question').addEventListener('submit', function (e) {
    e.preventDefault();
    var dlg = $('dlg-question'), a = current(), old = editingQ;
    if (!a || (old && a.questions.indexOf(old) < 0)) return TL.dialogError(dlg, TL.GONE_SAVE);
    var q = { id: old ? old.id : 'q' + Date.now().toString(36), kind: $('q-kind').value, text: $('q-text').value.trim(), points: Number($('q-points').value) };
    if (!q.text) return TL.dialogError(dlg, 'Nhập nội dung câu hỏi.');
    if (!(q.points > 0)) return TL.dialogError(dlg, 'Điểm phải lớn hơn 0.');
    if (q.kind === 'mcq') {
      var picked = TL.pickLine($('q-options').value, $('q-answer').value);
      q.options = picked.options;
      q.answer = picked.answer;
      if (q.options.length < 2) return TL.dialogError(dlg, 'Cần ít nhất 2 đáp án.');
      if (q.answer < 0) return TL.dialogError(dlg, 'Đáp án đúng phải là số của một dòng có chữ trong ô đáp án.');
    }
    if (q.kind === 'fill') {
      q.answer = $('q-fill').value.trim();
      if (!q.answer) return TL.dialogError(dlg, 'Nhập đáp án đúng.');
    }
    if (q.kind === 'manual') {
      var items = $('q-items').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
      if (items.length) q.items = items; // để danh sách rỗng thì sinh viên chỉ được ô một dòng thay vì ô viết bài
      q.hint = $('q-hint').value.trim();
    }
    var newTotal = TL.totalPoints(a) - (old ? Number(old.points) : 0) + q.points, max = maxGiven(a);
    if (newTotal < max) return TL.dialogError(dlg, 'Đã có bài được chấm ' + max + ' điểm, tổng điểm đề không thể xuống ' + newTotal + '.');
    var lost = old ? keepAnswers(a, old, q) : '';
    if (lost) return TL.dialogError(dlg, lost);
    if (old) a.questions[a.questions.indexOf(old)] = q; else a.questions.push(q);
    var changed = rescore(a);
    a.updated = TL.today();
    TL.commit(dlg).then(function (ok) {
      if (!ok) return;
      dlg.close();
      TL.toast('Đã lưu câu hỏi' + remarked(changed), 'ok');
      drawQuestions(); drawGrading(); // tổng điểm đổi thì cột Điểm cũng đổi
    });
  });

  // ---------- Gắn sự kiện ----------
  $('btn-new').addEventListener('click', function () {
    TL.confirmDiscard(dirty).then(function (yes) { if (yes) newAssignment(); });
  });
  $('form-meta').addEventListener('input', function () { dirty = true; });
  TL.warnUnsaved(function () { return dirty; });
  document.querySelector('[data-empty-new]').addEventListener('click', newAssignment);

  $('assign-list').addEventListener('click', openItem);
  $('other-list').addEventListener('click', openItem);
  function openItem(e) {
    var b = e.target.closest('[data-id]');
    if (!b) return;
    TL.confirmDiscard(dirty).then(function (yes) {
      if (!yes) return;
      S.aid = b.dataset.id; S.page = 1; S.gid = null; S.q = '';
      draw();
      scrollToWork();
    });
  }

  // ---------- Lưu đề, giao cho lớp ----------
  function saveMeta(box, msg) {
    return TL.commit(box).then(function (ok) {
      if (!ok) { dirty = true; return false; } // chữ trong ô vẫn là bản đang sửa
      draw();
      TL.toast(msg, 'ok');
      return true;
    });
  }
  $('form-meta').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = current() ? readMeta(current()) : TL.GONE_SAVE;
    if (err) { $('meta-err').textContent = err; return; }
    saveMeta($('form-meta'), 'Đã lưu đề');
  });
  $('btn-give').addEventListener('click', function () {
    var a = current(), dlg = $('dlg-give');
    if (!a.questions.length) { $('meta-err').textContent = 'Thêm ít nhất một câu hỏi trước khi giao bài.'; return; }
    if (!$('a-title').value.trim()) { $('meta-err').textContent = 'Nhập tên bài tập.'; return; }
    $('h-give').textContent = 'Giao "' + $('a-title').value.trim() + '"';
    $('give-sub').textContent = Object.keys(a.classes).length ? 'Bỏ dấu ở lớp nào thì lớp đó không thấy bài nữa, bài đã nộp vẫn giữ.' : 'Đánh dấu lớp được giao. Mỗi lớp đặt được một hạn riêng.';
    $('give-ok').textContent = Object.keys(a.classes).length ? 'Lưu' : 'Giao bài';
    TL.drawGive(dlg.querySelector('[data-give]'), a.classes);
    $('give-ok').hidden = !TL.myClasses().length;
    TL.openDialog('dlg-give');
  });
  $('form-give').addEventListener('submit', function (e) {
    e.preventDefault();
    var a = current(), dlg = $('dlg-give'), r = TL.readGive(dlg.querySelector('[data-give]'), a.classes);
    if (r.error) return TL.dialogError(dlg, r.error);
    var live = TL.myClasses(), had = live.filter(function (c) { return a.classes[c.id]; });
    if (!Object.keys(r.classes).length && !had.length) return TL.dialogError(dlg, 'Chọn ít nhất một lớp.');
    var gone = had.filter(function (c) { return !r.classes[c.id]; });
    if (!gone.length) { give(a, r.classes); return; }
    dlg.close();
    TL.confirm({ title: 'Thôi giao cho ' + gone.map(function (c) { return c.name; }).join(', ') + '?', message: 'Sinh viên sẽ không thấy bài này nữa cho đến khi bạn giao lại. Bài đã nộp và điểm vẫn được giữ.', ok: 'Thôi giao', danger: true })
      .then(function (yes) { if (yes) give(a, r.classes); else dlg.showModal(); });
  });
  function give(a, classes) {
    var dlg = $('dlg-give'), names = Object.keys(classes);
    readMeta(a); // tên đề đang gõ dở thì lưu luôn
    Object.keys(a.classes).forEach(function (id) { var c = TL.classById(id); if (c && c.ended) classes[id] = a.classes[id]; }); // lớp đã kết thúc: giữ nguyên hồ sơ
    a.classes = classes;
    if (!dlg.open) dlg.showModal(); // vừa hỏi xong việc thôi giao
    saveMeta(dlg, names.length ? 'Đã giao cho ' + (names.length === 1 ? TL.classById(names[0]).name : names.length + ' lớp') : 'Đã đưa đề về bản nháp').then(function (ok) { if (ok) dlg.close(); });
  }

  // Xóa cả đề: xóa luôn bài nộp và bản nháp của đề đó
  $('btn-del').addEventListener('click', function () {
    var a = current();
    if (!a) return TL.gone('assignments.html');
    var n = subsOf(a).length;
    TL.confirm({ title: 'Xóa bài tập "' + a.title + '"?', message: (n ? n + ' bài nộp và điểm của đề này cũng bị xóa. ' : '') + 'Thao tác này không hoàn tác được.', ok: 'Xóa bài tập', danger: true }).then(function (yes) {
      if (!yes) return;
      if (!TL.drop(db.assignments, a)) return TL.gone('assignments.html');
      db.submissions = db.submissions.filter(function (s) { return s.assignmentId !== a.id; });
      Object.keys(db.progress).forEach(function (uid) { if (db.progress[uid].work) delete db.progress[uid].work[a.id]; });
      TL.commit().then(function (ok) {
        if (!ok) return;
        dirty = false; S.gid = null; S.page = 1; S.q = '';
        TL.toast('Đã xóa bài tập', 'ok');
        if (!TL.myWorks().length) { TL.showState('empty'); return; }
        S.aid = TL.myWorks()[0].id;
        draw();
      });
    });
  });

  $('btn-add-q').addEventListener('click', function () { openQuestion(-1); });
  $('q-list').addEventListener('click', function (e) {
    var li = e.target.closest('li');
    if (!li) return;
    var i = Number(li.dataset.index), a = current();
    if (!a) return TL.gone('assignments.html');
    if (e.target.closest('[data-edit-q]')) openQuestion(i);
    if (e.target.closest('[data-del-q]')) {
      var n = subsOf(a).length, max = maxGiven(a), q = a.questions[i];
      if (!q) return TL.gone();
      if (TL.totalPoints(a) - Number(q.points) < max) {
        TL.toast('Không xóa được: đã có bài được chấm ' + max + ' điểm, cao hơn tổng điểm còn lại của đề.', 'bad');
        return;
      }
      TL.confirm({ title: 'Xóa câu hỏi ' + (i + 1) + '?', message: 'Câu hỏi sẽ bị xóa khỏi đề.' + (n ? ' Đề đã có ' + n + ' bài nộp, tổng điểm sẽ thay đổi.' : ''), ok: 'Xóa', danger: true }).then(function (yes) {
        if (!yes) return;
        if (!TL.drop(a.questions, q)) return TL.gone();
        var changed = rescore(a);
        TL.commit().then(function (ok) {
          drawQuestions(); drawGrading();
          if (ok) TL.toast('Đã xóa câu hỏi' + remarked(changed), 'ok');
        });
      });
    }
  });

  $('only-pending').addEventListener('change', function () { S.onlyPending = this.checked; S.page = 1; drawGrading(); });
  $('gr-q').addEventListener('input', function () { S.q = this.value; S.page = 1; drawGrading(); });
  $('gr-table').addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-grade]'))) {
      openGrade(b.closest('tr').dataset.id);
    } else if ((b = e.target.closest('[data-page]')) && !b.disabled) {
      S.page = Number(b.dataset.page); drawGrading();
    }
  });

  function openGrade(id) {
    S.gid = id;
    freshGrade();
    drawGrading();
    drawGradeForm();
    if (!$('dlg-grade').open) TL.openDialog('dlg-grade');
    // Bài chờ chấm: con trỏ vào ô điểm đầu tiên. Bài đã chấm: mở ra để xem, bắt đầu từ trên cùng
    var g = db.submissions.filter(function (s) { return s.id === id; })[0];
    (isPending(g) ? gives()[0] || $('g-score') : $('h-work')).focus({ preventScroll: true });
    $('dlg-grade').scrollTop = 0;
  }

  $('form-grade').addEventListener('submit', function (e) {
    e.preventDefault();
    var g = db.submissions.filter(function (s) { return s.id === S.gid; })[0];
    var total = TL.totalPoints(current()), v = $('g-score').value, bad = gives().filter(badGive)[0];
    if (bad) {
      $('g-err').textContent = 'Cho điểm câu này từ 0 đến ' + TL.point(Number(bad.max)) + '.';
      bad.focus();
      return;
    }
    if (v === '' || isNaN(Number(v)) || Number(v) < 0 || Number(v) > total) {
      $('g-err').textContent = 'Nhập điểm từ 0 đến ' + total + '.';
      return;
    }
    var wasPending = isPending(g);
    g.score = Number(v);
    g.given = {};
    gives().forEach(function (i) { if (i.value !== '') g.given[i.dataset.mark] = Number(i.value); });
    g.feedback = $('g-feedback').value.trim();
    TL.commit($('form-grade')).then(function (ok) { if (ok) afterGrade(wasPending); });
  });
  function afterGrade(wasPending) {
    S.gid = null;
    drawList();
    // Vừa chấm một bài đang chờ: mở luôn bài chờ kế tiếp, khỏi phải quay lại bảng tìm
    var left = subsOf(current()).filter(function (s) { return isPending(s) && TL.inClass(s.userId); });
    if (wasPending && left.length) {
      TL.toast('Đã lưu điểm. Còn ' + left.length + ' bài chờ chấm', 'ok');
      openGrade(left[0].id);
    } else {
      $('dlg-grade').close();
      TL.toast(wasPending ? 'Đã chấm hết bài của đề này' : 'Đã lưu điểm và phản hồi', 'ok');
    }
  }
  $('dlg-grade').addEventListener('close', function () { S.gid = null; drawGrading(); });

  TL.page({
    isEmpty: function () { return !TL.myWorks().length && TL.query('new') !== '1'; },
    render: function () {
      db = TL.db;
      $('a-topic').innerHTML = TL.topicOptions('');
      // Lối tắt "Soạn bài tập mới" ở trang Tổng quan mở trang này với ?new=1
      if (new URLSearchParams(location.search).get('new') === '1') {
        history.replaceState(null, '', location.pathname); // tránh tạo thêm bài khi tải lại trang
        newAssignment();
        return;
      }
      // ?grade=<id bài nộp>: từ Tổng quan mở thẳng bài đó. ?pending=1: mở đề có nhiều bài chờ chấm nhất
      var params = new URLSearchParams(location.search);
      var sub = db.submissions.filter(function (s) { return s.id === params.get('grade'); })[0];
      // Mở sẵn bài đang có người chờ chấm, không có thì bài đầu tiên của lớp đang xem, lớp chưa có bài thì đề đầu tiên.
      // ?id=: từ ô tìm nhanh, trang một lớp
      var works = TL.myWorks(), cid = TL.classPicked(), asked = TL.assignment(params.get('id'));
      var here = works.filter(function (a) { return !cid || a.classes[cid]; });
      var waiting = here.filter(function (a) { return TL.pendingCount(a.id); })[0];
      var start = (asked && works.indexOf(asked) >= 0 && asked) || waiting || here[0] || works[0];
      if (sub && works.indexOf(TL.assignment(sub.assignmentId)) >= 0) start = TL.assignment(sub.assignmentId);
      else if (params.get('pending') === '1') {
        S.onlyPending = true;
        if (!asked) start = works.slice().sort(function (a, b) { return TL.pendingCount(b.id) - TL.pendingCount(a.id); })[0];
      }
      S.aid = start.id;
      draw();
      // Chờ khối nội dung hiện ra (page.js gọi showState sau render) rồi mới cuộn
      if (sub) setTimeout(function () { openGrade(sub.id); }, 0);
      else if (S.onlyPending) setTimeout(function () { $('h-grade').scrollIntoView({ block: 'start' }); }, 0);
    }
  });
})();
