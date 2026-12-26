/* Sinh viên: chép chính tả từng câu. dictation.html?id=<mã bài luyện nghe>
   Cách so câu ở js/dictation.js. Kết quả lưu ở TL.progress(uid).dict[mã bài][mã câu]:
     1 đúng ngay lần kiểm tra đầu, 2 đúng sau khi sửa, 3 bỏ qua */
(function () {
  var el = TL.examEl, user, exam, clips, lines, queue, at = 0, tried = false, open = false, frame = 0, ctrl = false;
  var audio = new Audio();
  function $(id) { return document.getElementById(id); }
  function saved() { var p = TL.progress(user.id); p.dict = p.dict || {}; return p.dict[exam.id] = p.dict[exam.id] || {}; }
  function now() { return queue[at]; }

  // ---------- Nghe một câu: phát đúng đoạn của câu đó trong file ----------
  function stop() { cancelAnimationFrame(frame); audio.pause(); $('d-play').textContent = 'Nghe lại câu này'; }
  function play() {
    var l = now(), src = '../../audio/' + exam.topic + '/' + l.file;
    cancelAnimationFrame(frame);
    if (audio.getAttribute('src') !== src) audio.src = src;
    audio.currentTime = l.from;
    audio.playbackRate = Number($('d-speed').value);
    audio.play().then(function () {
      $('d-play').textContent = 'Đang phát';
      (function watch() { // timeupdate chỉ báo 4 lần mỗi giây, dễ lẹm sang câu sau
        if (l.to && audio.currentTime >= l.to - 0.04) stop();
        else if (!audio.paused) frame = requestAnimationFrame(watch);
      })();
    }, function (e) {
      if (e.name === 'NotSupportedError') TL.toast('Không mở được file âm thanh. Bạn tải lại trang rồi thử lại nhé.', 'bad');
    });
  }
  audio.addEventListener('ended', stop);
  $('d-play').addEventListener('click', function () { play(); $('d-text').focus(); });
  $('d-speed').addEventListener('change', function () { audio.playbackRate = Number(this.value); });
  // Nhấn rồi thả riêng phím Ctrl thì nghe lại. Ctrl+C, Ctrl+V thì không
  document.addEventListener('keydown', function (e) { ctrl = e.key === 'Control'; });
  document.addEventListener('keyup', function (e) {
    if (e.key === 'Control' && ctrl && !$('run').hidden && !document.querySelector('dialog[open], .modal')) play();
    ctrl = false;
  });

  // ---------- Từng câu ----------
  function steps() {
    TL.fillList($('d-steps'), clips.map(function (c) {
      var n = c.lines.filter(function (l) { return saved()[l.id]; }).length, on = c.lines.indexOf(now()) >= 0;
      var li = el('li'), b = el('button', on ? 'now' : n === c.lines.length ? 'done' : '', c.name);
      b.type = 'button';
      if (on) b.setAttribute('aria-current', 'step');
      b.append(el('span', '', n + ' / ' + c.lines.length + ' câu'));
      b.addEventListener('click', function () {
        queue = lines;
        var left = c.lines.filter(function (l) { return !saved()[l.id]; })[0];
        show(lines.indexOf(left || c.lines[0]));
      });
      li.append(b);
      return li;
    }));
  }
  function show(i, auto) {
    stop();
    at = i;
    tried = open = false;
    var l = now();
    $('d-no').textContent = 'Câu ' + (at + 1) + ' / ' + queue.length + (l.who ? ' · ' + l.who : '');
    $('d-play').textContent = 'Nghe câu này';
    $('d-text').value = '';
    $('d-text').readOnly = false;
    $('d-names').hidden = !l.names;
    $('d-names').textContent = 'Tên riêng trong câu: ' + l.names;
    $('d-check').textContent = 'Kiểm tra';
    $('d-skip').hidden = false;
    $('d-back').disabled = at === 0;
    $('d-say').replaceChildren();
    steps();
    $('d-text').focus({ preventScroll: true });
    if (auto) play(); // vừa bấm Câu tiếp theo: phát luôn, đỡ một lần bấm
  }
  // Đúng hoặc bỏ qua: hiện cả câu, nghĩa và chỗ khó nghe
  function finish(kind) {
    var l = now(), box = el('div', 'd-done');
    open = true;
    var first = !saved()[l.id];
    if (first || queue !== lines) saved()[l.id] = kind; // chép lại câu cũ thì giữ kết quả lần đầu, trừ khi đang luyện lại câu yếu
    if (first && lines.every(function (x) { return saved()[x.id]; })) { // vừa chép hết: ghi một lần hoàn thành, để tính cho bài được giao
      var p = TL.progress(user.id), all = p.dictDone = p.dictDone || {};
      (all[exam.id] = all[exam.id] || []).push({ at: TL.nowIso(), right: lines.filter(function (x) { return saved()[x.id] === 1; }).length });
    }
    TL.markSeen(user.id);
    TL.save();
    box.append(el('p', kind === 3 ? 'muted' : 'is-right', kind === 1 ? 'Đúng ngay lần đầu.' : kind === 2 ? 'Đúng rồi.' : 'Đáp án:'));
    var en = el('p', 'd-en', l.text);
    en.lang = 'en';
    box.append(en, el('p', '', l.vi));
    if (l.tip) box.append(el('p', 'muted', 'Chỗ khó nghe: ' + l.tip));
    box.append(el('p', 'muted', 'Nghe lại một lần rồi đọc to theo trước khi sang câu sau.'));
    $('d-say').replaceChildren(box);
    $('d-text').readOnly = true;
    $('d-skip').hidden = true;
    $('d-check').textContent = at < queue.length - 1 ? 'Câu tiếp theo' : 'Xem kết quả';
    $('d-check').focus({ preventScroll: true });
    steps();
  }
  function check() {
    var r = TL.dictCheck(now().text, $('d-text').value), box = el('div'), p = el('p', 'd-hint');
    if (r.blank) { $('d-say').replaceChildren(el('p', 'muted', 'Bạn chưa gõ gì. Nghe được từ nào thì gõ từ đó trước.')); $('d-text').focus(); return; }
    if (r.ok) { finish(tried ? 2 : 1); return; }
    tried = true;
    p.lang = 'en';
    r.words.forEach(function (w) { p.append(el('span', w.kind, w.text), ' '); });
    box.append(el('p', 'is-wrong', 'Chưa đúng.'), p);
    if (r.extra.length) {
      var x = el('p', '', 'Sai hoặc thừa: ');
      r.extra.forEach(function (w) { x.append(el('mark', '', w), ' '); });
      box.append(x);
    }
    $('d-say').replaceChildren(box);
    $('d-text').focus();
  }
  function next() {
    // Luyện hết danh sách thì xem kết quả. Còn câu bỏ sót ở phần khác thì quay lại câu đó
    if (at < queue.length - 1) { show(at + 1, true); return; }
    var left = lines.filter(function (l) { return !saved()[l.id]; })[0];
    if (left) { queue = lines; show(lines.indexOf(left), true); } else drawResult();
  }
  $('d-form').addEventListener('submit', function (e) { e.preventDefault(); if (open) next(); else check(); });
  $('d-text').addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.isComposing) return; // đang gõ dở bằng bộ gõ tiếng Việt thì để bộ gõ xử lý
    e.preventDefault();
    if (!e.repeat) $('d-form').requestSubmit();
  });
  $('d-skip').addEventListener('click', function () { finish(3); });
  $('d-back').addEventListener('click', function () { show(at - 1); });

  // ---------- Chép xong ----------
  function drawResult() {
    stop();
    var weak = lines.filter(function (l) { return saved()[l.id] !== 1; }), skip = lines.filter(function (l) { return saved()[l.id] === 3; }).length;
    $('run').hidden = true;
    $('result').hidden = false;
    $('d-score').textContent = 'Đúng ngay lần đầu ' + (lines.length - weak.length) + ' / ' + lines.length + ' câu';
    $('d-sub').textContent = weak.length ? (weak.length - skip) + ' câu phải sửa mới đúng, ' + skip + ' câu bỏ qua. Luyện lại những câu này là đỡ tốn thời gian nhất.' : 'Bạn nghe được hết rồi. Thử nghe cả bài mà không nhìn lời thoại nhé.';
    var task = TL.todoTasks(user.id).filter(function (k) { return k.dict && k.examId === exam.id; })[0];
    if (task) $('d-sub').textContent = 'Đây là kết quả trước khi giảng viên giao bài này. Bấm "Chép lại từ đầu" để nộp, hạn ' + TL.fmtDate(task.due) + '.';
    $('d-again').classList.toggle('primary', !!task);
    $('d-weak').classList.toggle('primary', !task);
    $('d-weak').hidden = !weak.length;
    $('d-weak').textContent = 'Luyện lại ' + weak.length + ' câu';
    $('d-weak').onclick = function () { queue = weak; begin(0); };
    var out = [];
    clips.forEach(function (c) {
      out.push(el('h3', 'ex-part-h', c.name));
      if (c.part.script) out.push(TL.examAudio(exam, c.part.audio, TL.examLines(c.part), c.part.script));
      else c.part.qs.forEach(function (q) { var p = el('p', '', q.say); p.lang = 'en'; out.push(p, TL.examAudio(exam, q.audio, TL.examLines(c.part, q))); });
    });
    TL.fillList($('d-script'), out);
    $('d-score').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  function begin(i) {
    document.querySelectorAll('audio').forEach(function (a) { a.pause(); });
    $('result').hidden = true;
    $('run').hidden = false;
    show(i);
  }
  $('d-again').addEventListener('click', function () {
    TL.confirm({ title: 'Chép lại từ đầu?', message: 'Kết quả của ' + lines.length + ' câu lần này sẽ bị xóa.', ok: 'Chép lại', cancel: 'Giữ lại' }).then(function (yes) {
      if (!yes) return;
      delete TL.progress(user.id).dict[exam.id];
      TL.save();
      queue = lines;
      begin(0);
    });
  });

  TL.page({
    isEmpty: function () { var e = TL.exam(TL.query('id')); return !e || e.skill !== 'listen'; },
    render: function (u) {
      user = u;
      exam = TL.exam(TL.query('id'));
      clips = TL.dictClips(exam);
      lines = queue = clips.reduce(function (all, c) { return all.concat(c.lines); }, []);
      $('d-steps').style.setProperty('--steps', clips.length);
      var left = lines.filter(function (l) { return !saved()[l.id]; })[0];
      if (left) begin(lines.indexOf(left)); else drawResult();
      setTimeout(function () { (left ? $('d-text') : $('d-score')).focus({ preventScroll: true }); }, 0); // lúc này màn mới hiện, trước đó chưa đặt con trỏ được
    }
  });
})();
