/* Sinh viên: Bài tập, phần Tự luyện. Khung trang ở pages/student/practice.html, cách chấm ở js/exams.js
     practice.html               danh sách đề và bài luyện
     practice.html?start=<mã đề> mở từ bài được giao: làm tiếp nếu đang dở, chưa thì hỏi bắt đầu
     practice.html?do=<mã đề>    đang làm. Câu trả lời tự lưu, tải lại trang vẫn làm tiếp được, đồng hồ không dừng
     practice.html?try=<mã bài>  kết quả một lượt đã nộp */
(function () {
  var el = TL.examEl, user, exam, items, part = 0, timer = null, saveSoon = null, ending = false, playing = null;
  var ICON = { full: 'i-exam', listen: 'i-listen', read: 'i-doc', write: 'i-write' };
  function $(id) { return document.getElementById(id); }
  // Luôn đọc lại từ TL.db: lưu hỏng hoặc tab khác vừa lưu thì đối tượng cũ không còn đúng
  function drafts() { var p = TL.progress(user.id); return p.exams = p.exams || {}; }
  function draft() { return drafts()[exam.id]; }
  function show(id) { ['list', 'run', 'result'].forEach(function (x) { $(x).hidden = x !== id; }); }
  function go(params) { location.href = 'practice.html' + (params ? '?' + new URLSearchParams(params) : ''); }

  // ---------- a) Danh sách ----------
  function sizeOf(e) { return TL.examItems(e).length + ' câu'; }
  function start(e) {
    var now = Date.now();
    drafts()[e.id] = { at: now, end: e.minutes ? now + e.minutes * 60000 : 0, seed: TL.newSeed() % 1000000, answers: {} };
    TL.commit().then(function (ok) { if (ok) go({ do: e.id }); });
  }
  function askStart(e) {
    if (!e.minutes) { start(e); return; }
    TL.confirm({ title: 'Bắt đầu làm đề?', message: 'Bạn có ' + e.minutes + ' phút cho ' + sizeOf(e) + '. Đồng hồ chạy cả khi bạn rời trang, hết giờ thì bài tự nộp.', ok: 'Bắt đầu', cancel: 'Để sau' })
      .then(function (yes) { if (yes) start(e); });
  }
  // Bài này đang được giao mà chưa nộp thì nhắc hạn ngay ở dòng đó
  function dueText(e, dict) {
    var k = TL.todoTasks(user.id).filter(function (x) { return x.examId === e.id && !!x.dict === dict; })[0];
    return k ? 'Giảng viên giao, hạn nộp ' + TL.fmtDate(k.due) + '. ' : '';
  }
  function row(e) {
    var tries = TL.triesOf(user.id, e.id), doing = drafts()[e.id], past = '';
    if (tries.length) {
      var m = TL.markExam(e, tries[0]);
      past = 'Đã làm ' + tries.length + ' lượt. Lượt gần nhất: ' + TL.markText(m, 'giảng viên') + '.';
    }
    var info = e.skill === 'full'
      ? sizeOf(e) + ', ' + e.minutes + ' phút: ' + e.parts.map(function (p) { return p.name.toLowerCase(); }).join(', ') + '.'
      : sizeOf(e) + ', không tính giờ: ' + e.parts.map(function (p) { return p.name.charAt(0).toLowerCase() + p.name.slice(1); }).join('; ') + '.';
    var li = TL.fromTemplate('tpl-set', { name: e.skill === 'full' ? TL.SKILLS.full : 'Luyện ' + TL.SKILLS[e.skill].toLowerCase(), info: info, past: dueText(e, false) + (doing ? 'Đang làm dở. ' : '') + past });
    li.querySelector('.ico').classList.add(ICON[e.skill]);
    if (e.skill === 'full') li.classList.add('ex-full');
    var old = li.querySelector('[data-old]'), b = li.querySelector('.btn');
    old.hidden = !tries.length;
    if (tries.length) old.href = 'practice.html?try=' + encodeURIComponent(tries[0].id);
    b.textContent = doing ? 'Làm tiếp' : tries.length ? 'Làm lại' : 'Bắt đầu';
    b.setAttribute('aria-label', b.textContent + ': ' + e.name);
    if (doing || e.skill === 'full') b.classList.add('primary');
    b.addEventListener('click', function () { if (doing) go({ do: e.id }); else askStart(e); });
    return li;
  }
  // Chép chính tả đi sau bài nghe của cùng đoạn: chép trước là biết hết đáp án
  function dictRow(e) {
    var all = TL.dictClips(e).reduce(function (n, c) { return n + c.lines.length; }, 0), saved = (TL.progress(user.id).dict || {})[e.id] || {}, n = Object.keys(saved).length;
    var li = TL.fromTemplate('tpl-set', { name: 'Chép chính tả', info: all + ' câu lấy từ bài nghe ở trên: nghe từng câu, gõ lại, sai đâu sửa đó.', past: dueText(e, true) + (n ? 'Đã chép ' + n + ' / ' + all + ' câu.' : '') });
    var b = li.querySelector('.btn');
    li.querySelector('.ico').classList.add('i-write');
    b.textContent = n >= all ? 'Xem kết quả' : n ? 'Làm tiếp' : 'Bắt đầu';
    b.setAttribute('aria-label', b.textContent + ': chép chính tả');
    function open() { location.href = 'dictation.html?id=' + encodeURIComponent(e.id); }
    b.addEventListener('click', function () {
      if (n || TL.triesOf(user.id, e.id).length) { open(); return; }
      TL.confirm({ title: 'Làm bài luyện nghe trước?', message: 'Chép chính tả cho bạn đọc hết lời của bài nghe, nên làm trước thì bài nghe không còn đo được gì.', ok: 'Làm bài nghe', cancel: 'Cứ chép luôn' })
        .then(function (yes) { if (!yes) open(); else if (drafts()[e.id]) go({ do: e.id }); else start(e); });
    });
    return li;
  }
  // Luyện nói không chấm điểm, chỉ đếm câu đã thu âm
  function speakRow(topic) {
    var all = TL.SPEAKING[topic].repeat.concat(TL.SPEAKING[topic].ask);
    var saved = TL.progress(user.id).speak || {}, n = all.filter(function (x) { return saved[x.id]; }).length;
    var li = TL.fromTemplate('tpl-set', { name: 'Luyện nói', info: all.length + ' câu, không chấm điểm: nói theo câu mẫu; nghe khách hỏi rồi tự trả lời.', past: n ? 'Đã luyện ' + n + ' / ' + all.length + ' câu.' : '' });
    var b = li.querySelector('.btn');
    li.querySelector('.ico').classList.add('i-mic');
    b.textContent = n >= all.length ? 'Luyện lại' : n ? 'Làm tiếp' : 'Bắt đầu';
    b.setAttribute('aria-label', b.textContent + ': luyện nói');
    b.addEventListener('click', function () { location.href = 'speaking.html?topic=' + encodeURIComponent(topic); });
    return li;
  }
  function drawList() {
    show('list');
    TL.fillList($('list'), TL.db.topics.filter(function (t) { return TL.EXAMS.some(function (e) { return e.topic === t.id; }); }).map(function (t) {
      var card = el('section', 'card'), ul = el('ul', 'plain-list'), left = TL.lessonsOf(t.id).length - TL.learnedIn(user.id, t.id).length;
      card.append(el('h2', '', t.name));
      if (left) card.append(el('p', 'muted', 'Đề dùng từ của cả 3 level. Bạn còn ' + left + ' bài chưa học ở chủ đề này, vẫn làm thử được để biết mình thiếu gì.'));
      TL.EXAMS.filter(function (e) { return e.topic === t.id; }).forEach(function (e) {
        ul.append(row(e));
        if (e.skill === 'listen') { ul.append(dictRow(e)); if (TL.SPEAKING[t.id]) ul.append(speakRow(t.id)); }
      });
      card.append(ul);
      return card;
    }));
  }

  // ---------- b) Đang làm ----------
  function answers() { return draft().answers; }
  function done(p) { return p.qs.filter(function (q) { return !TL.examBlank(answers()[q.id]); }).length; }
  function counts() {
    var all = exam.parts.reduce(function (s, p) { return s + done(p); }, 0);
    $('x-done').textContent = 'Đã làm ' + all + ' / ' + items.length + ' câu';
    TL.fillList($('x-steps'), exam.parts.map(function (p, i) {
      var li = el('li'), b = el('button', i === part ? 'now' : done(p) === p.qs.length ? 'done' : '', p.name);
      b.type = 'button';
      b.dataset.part = i;
      if (i === part) b.setAttribute('aria-current', 'step');
      b.append(el('span', '', done(p) + ' / ' + p.qs.length + ' câu'));
      li.append(b);
      return li;
    }));
  }
  function mcq(q) {
    var set = el('fieldset', 'plain-fieldset'), box = el('div', 'opts' + (q.o.every(function (o) { return o.length < 24; }) ? ' two' : ''));
    set.append(el('legend', 'sr', 'Chọn đáp án'), box);
    TL.examOrder(q, draft().seed).forEach(function (k, i) {
      var label = el('label', 'opt'), input = el('input', 'sr'), key = el('span', 'key', 'ABCD'[i]);
      input.type = 'radio';
      input.name = q.id;
      input.value = k;
      input.checked = answers()[q.id] === k;
      key.setAttribute('aria-hidden', 'true');
      label.classList.toggle('sel', input.checked);
      label.append(input, key, el('span', '', q.o[k]));
      box.append(label);
    });
    return set;
  }
  function field(q, kind) {
    var box = el('div'), input = el(kind === 'para' ? 'textarea' : 'input', q.email ? 'tall' : '');
    input.id = 'f-' + q.id;
    input.name = q.id;
    input.lang = 'en';
    input.autocomplete = 'off';
    input.setAttribute('autocapitalize', 'off');
    input.spellcheck = false; // đi thi thật không có gạch đỏ báo lỗi
    input.value = answers()[q.id] || '';
    if (kind !== 'para') input.type = 'text';
    if (kind === 'para') {
      input.setAttribute('aria-label', q.email ? 'Email của bạn' : 'Câu của bạn');
      if (q.email) {
        var ul = el('ul', 'ex-todo'), n = el('p', 'ex-count');
        q.ideas.forEach(function (d) { ul.append(el('li', '', d[0])); });
        n.dataset.words = q.id;
        n.textContent = TL.countWords(input.value) + ' từ, cần ' + q.min + ' đến ' + q.max;
        box.append(ul, input, n);
      } else box.append(input);
    } else {
      var row = el('div', 'ex-line'), label = el('label', '', q.start || 'Điền:');
      label.htmlFor = input.id;
      row.append(label, input);
      box.append(row);
    }
    return box;
  }
  function gapText(i) { var q = exam.parts[part].qs[i], v = answers()[q.id]; return v === undefined ? '(' + noOf(q) + ')' : q.o[v]; }
  // Đang làm đề: mỗi file nghe được exam.plays lần, không tua. Bấm nghe là tính một lần, giống phòng thi
  function player(file) {
    var row = el('div', 'ex-audio'), b = el('button', 'btn'), bar = el('div', 'bar'), fill = el('i'), say = el('span', 'muted'), audio = new Audio('../../audio/' + exam.topic + '/' + file);
    function left() { return exam.plays - ((draft().plays || {})[file] || 0); }
    function draw(on) {
      b.disabled = on || left() < 1;
      b.textContent = on ? 'Đang phát' : left() === exam.plays ? 'Bấm để nghe' : left() ? 'Nghe lại' : 'Hết lượt nghe';
      say.textContent = 'Còn ' + left() + ' lần nghe';
    }
    b.type = 'button';
    bar.setAttribute('aria-hidden', 'true');
    fill.style.width = '0';
    bar.append(fill);
    row.append(b, bar, say);
    b.addEventListener('click', function () {
      if (playing) playing.stop();
      b.disabled = true;
      audio.currentTime = 0;
      audio.play().then(function () {
        if (!draft()) return;
        var p = draft().plays = draft().plays || {};
        p[file] = (p[file] || 0) + 1;
        TL.save();
        draw(true);
      }, function (e) { // không phát được thì không trừ lượt
        draw(false);
        if (e.name !== 'AbortError') TL.toast('Không mở được file âm thanh. Bạn tải lại trang rồi thử lại nhé.', 'bad');
      });
      playing = { stop: function () { audio.pause(); fill.style.width = '0'; draw(false); playing = null; } };
    });
    audio.addEventListener('timeupdate', function () { if (audio.duration) fill.style.width = audio.currentTime / audio.duration * 100 + '%'; });
    audio.addEventListener('ended', function () { if (playing) playing.stop(); });
    draw(false);
    return row;
  }
  function noOf(q) { return items.filter(function (x) { return x.q === q; })[0].no; }
  function drawPart() {
    if (playing) playing.stop();
    var p = exam.parts[part], box = el('div', 'card'), foot = $('x-prev').parentNode;
    var head = el('p', 'muted', p.guide + ' Mỗi câu ' + TL.point(p.points) + ' điểm.' + (p.audio || p.qs[0].audio ? ' Mỗi bài nghe được ' + exam.plays + ' lần.' : ''));
    if (p.audio) box.append(player(p.audio));
    p.qs.forEach(function (q, i) {
      var div = el('div', 'ex-q'), t = el('p', 'ex-q-text');
      div.id = 'q-' + q.id;
      t.append(el('b', '', noOf(q) + '.'), q.t ? TL.examAsk(p, q) : q.say ? 'Câu nghe số ' + (i + 1) : 'Chỗ trống (' + noOf(q) + ')');
      div.append(t);
      if (q.audio) div.append(player(q.audio));
      div.append(p.kind === 'mcq' ? mcq(q) : field(q, p.kind));
      box.append(div);
    });
    if (p.text) {
      // Bài đọc và câu hỏi là hai khung cuộn riêng (css: .ex-split). Hướng dẫn và nút chuyển phần nằm trong khung câu hỏi cho đỡ tốn chỗ
      var cols = el('div', 'ex-cols'), text = TL.examText(p, function (i) {
        var b = el('button', 'ex-gap', gapText(i));
        b.type = 'button';
        b.dataset.gap = i;
        b.setAttribute('aria-label', 'Chỗ trống ' + noOf(p.qs[i]));
        return b;
      });
      text.tabIndex = 0; // để cuộn được bằng phím mũi tên
      text.setAttribute('role', 'region');
      text.setAttribute('aria-label', 'Bài đọc');
      box.prepend(head);
      box.append(foot);
      cols.append(text, box);
      TL.fillList($('x-part'), [cols]);
    } else {
      TL.fillList($('x-part'), [head, box]);
      $('run').append(foot);
    }
    $('run').classList.toggle('ex-split', !!p.text);
    $('x-prev').disabled = part === 0;
    $('x-next').hidden = part === exam.parts.length - 1;
    counts();
  }
  function open(i, id) {
    part = i;
    drawPart();
    var q = id && $('q-' + id);
    if (q) q.scrollIntoView({ block: 'center' }); else window.scrollTo(0, 0);
    var first = q ? q.querySelector('input:checked, input, textarea') : $('x-steps').querySelector('[aria-current]');
    if (first) first.focus({ preventScroll: true });
  }

  function flush() {
    clearTimeout(saveSoon);
    if (saveSoon && !ending) TL.save();
    saveSoon = null;
  }
  $('x-part').addEventListener('input', function (e) {
    var x = e.target;
    if (!x.name || !draft()) return;
    if (x.type === 'radio') {
      answers()[x.name] = Number(x.value);
      x.closest('.opts').querySelectorAll('.opt').forEach(function (l) { l.classList.toggle('sel', l.contains(x)); });
      document.querySelectorAll('[data-gap]').forEach(function (b) { b.textContent = gapText(Number(b.dataset.gap)); });
    } else {
      answers()[x.name] = x.value;
      var n = document.querySelector('[data-words="' + x.name + '"]');
      if (n) n.textContent = TL.countWords(x.value) + n.textContent.replace(/^\d+/, '');
    }
    counts();
    clearTimeout(saveSoon);
    saveSoon = setTimeout(flush, 400);
  });
  window.addEventListener('pagehide', flush);
  $('x-part').addEventListener('click', function (e) {
    var b = e.target.closest('[data-gap]');
    if (b) open(part, exam.parts[part].qs[b.dataset.gap].id);
  });
  $('x-steps').addEventListener('click', function (e) { var b = e.target.closest('[data-part]'); if (b) open(Number(b.dataset.part)); });
  $('x-prev').addEventListener('click', function () { open(part - 1); });
  $('x-next').addEventListener('click', function () { open(part + 1); });

  function tick() {
    var d = draft();
    if (!d) { go(); return; } // tab khác đã nộp bài này
    var left = Math.max(0, Math.ceil((d.end - Date.now()) / 1000)), s = left % 60;
    $('x-clock').textContent = Math.floor(left / 60) + ':' + (s < 10 ? '0' : '') + s;
    $('x-clock').classList.toggle('low', left <= 300);
    if (left === 300) $('x-say').textContent = 'Còn 5 phút.';
    if (left === 0) { clearInterval(timer); submit(true); }
  }
  function submit(late) {
    var d = draft();
    if (ending) return;
    if (!d) { go(); return; }
    if (playing) playing.stop();
    ending = true;
    clearInterval(timer); // đồng hồ chạy tiếp sẽ tưởng tab khác đã nộp, đưa về danh sách trước khi kịp mở trang kết quả
    clearTimeout(saveSoon);
    var stop = d.end ? Math.min(Date.now(), d.end) : Date.now();
    var t = { id: TL.nextId('x-'), examId: exam.id, userId: user.id, studentName: user.name, at: TL.nowIso(), used: d.end ? Math.max(1, Math.round((stop - d.at) / 60000)) : 0,
      answers: d.answers, wait: false, graded: false, given: {}, feedback: '' };
    t.wait = TL.markExam(exam, t).open;
    TL.db.examTries.unshift(t);
    delete drafts()[exam.id];
    TL.markSeen(user.id);
    TL.commit($('run')).then(function (ok) {
      if (ok) { location.replace('practice.html?' + new URLSearchParams(late ? { try: t.id, late: 1 } : { try: t.id })); return; }
      ending = false; // bài làm còn nguyên, bấm Nộp bài lại được
      if (d.end && Date.now() < d.end) timer = setInterval(tick, 1000); // còn giờ thì đồng hồ chạy tiếp
    });
  }
  $('x-submit').addEventListener('click', function () {
    var left = items.filter(function (x) { return TL.examBlank(answers()[x.q.id]); });
    TL.confirm({
      title: left.length ? 'Nộp khi còn ' + left.length + ' câu trống?' : 'Nộp bài?',
      message: left.length ? 'Câu trống không có điểm. Làm sai không bị trừ, nên cứ thử trả lời.' : 'Nộp rồi thì không sửa được nữa.',
      ok: left.length ? 'Vẫn nộp' : 'Nộp bài', cancel: 'Làm tiếp'
    }).then(function (yes) {
      if (yes) submit();
      else if (left.length && !ending) open(exam.parts.indexOf(left[0].part), left[0].q.id);
    });
  });
  function drawRun() {
    items = TL.examItems(exam);
    if (draft().end && Date.now() >= draft().end) { submit(true); return; } // hết giờ lúc đang đóng trang
    show('run');
    $('head').hidden = $('tabs').hidden = true;
    TL.busyExam = true; // đang làm bài: tắt ô tìm nhanh (js/search.js)
    document.body.classList.add('exam');
    document.title = exam.name + ' · TradeLang';
    $('x-name').textContent = exam.name;
    $('x-steps').style.setProperty('--steps', exam.parts.length);
    drawPart();
    if (draft().end) { $('x-clock').hidden = false; tick(); timer = setInterval(tick, 1000); }
  }

  // ---------- c) Kết quả ----------
  function drawFix(mark) {
    var grammar = {}, lessons = {};
    mark.items.forEach(function (x) {
      if (x.ok || x.open) return;
      if (x.q.grammar) grammar[x.q.grammar] = (grammar[x.q.grammar] || 0) + 1;
      if (x.q.lesson && TL.lesson(x.q.lesson)) lessons[x.q.lesson] = (lessons[x.q.lesson] || 0) + 1;
    });
    function top(map) { return Object.keys(map).sort(function (a, b) { return map[b] - map[a]; }).slice(0, 3); }
    TL.fillList($('r-grammar'), top(grammar).map(function (k) { return TL.fromTemplate('tpl-grammar', TL.GRAMMAR[k]); }));
    TL.fillList($('r-lessons'), top(lessons).map(function (id) {
      var l = TL.lesson(id), li = el('li', 'g-pattern'), a = el('a', 'link', l.title), open = l.level <= TL.unlockedLevel(user.id, l.topic);
      a.href = open ? 'lesson.html?id=' + encodeURIComponent(id) : 'lessons.html?topic=' + encodeURIComponent(l.topic);
      li.append('Bài học: ', a, el('span', 'muted', ' · sai ' + lessons[id] + ' câu' + (open ? '' : ' · Level ' + l.level + ', bạn chưa mở')));
      return li;
    }));
    $('r-fix').hidden = !Object.keys(grammar).length && !Object.keys(lessons).length;
  }
  function drawResult(t) {
    var mark = TL.markExam(exam, t), wait = mark.items.filter(function (x) { return x.open; }), tries = TL.triesOf(user.id, exam.id), no = tries.length - tries.indexOf(t), task = TL.taskOfTry(t);
    show('result');
    $('p-title').textContent = 'Kết quả';
    $('p-sub').textContent = exam.name;
    $('p-back').hidden = false;
    document.title = 'Kết quả ' + exam.name + ' · TradeLang';
    $('r-score').textContent = wait.length ? 'Chưa có điểm cuối' : TL.markText(mark) + ' điểm';
    $('r-sub').textContent = 'Lượt ' + no + ', nộp ' + TL.fmtDM(t.at) + (t.used ? ', làm trong ' + t.used + ' phút' : '') + '.' + (task ? ' Bài giảng viên giao, hạn ' + TL.fmtDate(task.due) + (TL.isLate(t, task.due) ? ', nộp muộn.' : '.') : '') + (TL.query('late') ? ' Hết giờ nên bài tự nộp.' : '');
    $('r-wait').hidden = !wait.length;
    $('r-wait').textContent = TL.tryWaits(t) ? TL.markText(mark, 'giảng viên') + '. Chấm xong sẽ có điểm trên ' + TL.point(mark.total) + '. Câu mẫu có sẵn ở dưới để bạn tự so trước.'
      : 'Lượt này còn câu chưa chấm. Bạn đã làm lại, nên giảng viên chỉ chấm lượt mới nhất.';
    $('r-feedback').hidden = !t.feedback;
    $('r-feedback').textContent = 'Nhận xét của giảng viên: ' + t.feedback;
    TL.fillList($('r-parts'), mark.parts.map(function (p) {
      var li = TL.fromTemplate('tpl-hbar', { label: p.part.name, value: p.open ? 'Chờ' : TL.point(p.got) + '/' + TL.point(p.max) }), pct = p.open ? 0 : p.got / p.max * 100;
      TL.setBar(li.querySelector('.bar'), pct, p.open ? '' : pct < 50 ? 'bad' : pct < 80 ? 'warn' : 'ok', p.part.name);
      return li;
    }));
    drawFix(mark);
    var any = mark.items.some(function (x) { return !x.ok; });
    $('r-only').checked = any;
    $('r-only-box').hidden = !any;
    function review() { TL.fillList($('r-review'), TL.examReview(exam, mark, function (x) { return !$('r-only').checked || !x.ok; })); }
    $('r-only').addEventListener('change', review);
    review();
    $('r-again').textContent = drafts()[exam.id] ? 'Làm tiếp lượt đang dở' : 'Làm lại';
    $('r-again').addEventListener('click', function () { if (drafts()[exam.id]) go({ do: exam.id }); else askStart(exam); });
  }

  TL.page({
    isEmpty: function () { return !TL.EXAMS.length; },
    render: function (u) {
      user = u;
      var id = TL.query('try'), t = id && TL.triesOf(user.id).filter(function (x) { return x.id === id; })[0];
      exam = TL.exam(t ? t.examId : TL.query('do'));
      if (t && exam) drawResult(t);
      else if (exam && draft()) drawRun();
      else {
        drawList();
        var want = TL.exam(TL.query('start'));
        if (!want) return;
        TL.setQuery({ start: '' }); // tải lại trang thì không hỏi lại
        if (drafts()[want.id]) go({ do: want.id }); else askStart(want);
      }
    }
  });
})();
