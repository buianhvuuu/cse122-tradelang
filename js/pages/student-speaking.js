/* Sinh viên: Luyện nói. speaking.html?topic=<mã chủ đề>
   Câu và câu hỏi ở js/speaking.js, thu âm ở js/recorder.js.
   Không chấm điểm. Chỉ ghi câu nào đã luyện: TL.progress(uid).speak[id câu] = 1. Bản thu không lưu lại. */
(function () {
  var user, topic, data, at = 0, rec, mine = '', sample = new Audio();
  function $(id) { return document.getElementById(id); }
  function item() { return data.repeat[at]; }
  function saved() { var p = TL.progress(user.id); return p.speak = p.speak || {}; }

  // ---------- Nghe ----------
  function hush() { sample.onended = null; sample.pause(); $('sp-audio').pause(); }
  function playSample(then) {
    hush();
    sample.src = '../../audio/' + topic + '/' + item().id + '.mp3';
    sample.onended = then || null;
    sample.play().catch(function (e) {
      if (e.name === 'NotSupportedError') TL.toast('Không mở được file âm thanh. Bạn tải lại trang rồi thử lại nhé.', 'bad');
    });
  }

  // ---------- Thu ----------
  function forget() { // bỏ bản thu cũ, trả bộ nhớ cho trình duyệt
    if (mine) URL.revokeObjectURL(mine);
    mine = '';
    $('sp-audio').removeAttribute('src');
    $('sp-mine').hidden = true;
  }
  function recState(s) {
    var b = $('sp-rec');
    b.textContent = s === 'starting' ? 'Đang bật mic…' : s === 'on' ? 'Dừng' : s === 'stopping' ? 'Đang xử lý…' : mine ? 'Nói lại' : 'Bấm và nói';
    b.disabled = s === 'stopping';
    b.setAttribute('aria-pressed', s === 'on');
    b.classList.toggle('live', s === 'on');
  }
  function recorded(url) {
    mine = url;
    $('sp-audio').src = url;
    $('sp-mine').hidden = false;
    $('sp-rec').textContent = 'Nói lại';
    saved()[item().id] = 1;
    TL.markSeen(user.id);
    TL.save();
    count();
  }

  // ---------- Từng câu ----------
  function count() {
    var done = data.repeat.filter(function (x) { return saved()[x.id]; }).length;
    $('sp-no').textContent = 'Câu ' + (at + 1) + ' / ' + data.repeat.length + ' · đã luyện ' + done;
  }
  function show(i) {
    rec.cancel();
    hush();
    forget();
    at = i;
    var l = item();
    $('sp-en').textContent = l.en;
    $('sp-vi').textContent = l.vi;
    $('sp-tip').textContent = l.tip;
    $('sp-err').textContent = '';
    $('sp-rec').textContent = 'Bấm và nói';
    $('sp-prev').disabled = at === 0;
    $('sp-next').disabled = at === data.repeat.length - 1;
    count();
  }

  rec = TL.recorder({ state: recState, done: recorded, fail: function (m) { $('sp-err').textContent = m; } });
  $('sp-play').addEventListener('click', function () { rec.cancel(); playSample(); });
  $('sp-rec').addEventListener('click', function () {
    if (rec.busy()) { rec.stop(); return; }
    hush(); // không thì mic thu luôn cả giọng mẫu
    forget();
    $('sp-err').textContent = '';
    rec.start();
  });
  $('sp-compare').addEventListener('click', function () { playSample(function () { $('sp-audio').play(); }); });
  $('sp-prev').addEventListener('click', function () { show(at - 1); });
  $('sp-next').addEventListener('click', function () { show(at + 1); });
  window.addEventListener('pagehide', function () { rec.cancel(); });

  TL.page({
    isEmpty: function () { return !TL.SPEAKING[TL.query('topic') || 'nego']; },
    render: function (u) {
      user = u;
      topic = TL.query('topic') || 'nego';
      data = TL.SPEAKING[topic];
      var first = data.repeat.findIndex(function (x) { return !saved()[x.id]; });
      show(Math.max(0, first));
    }
  });
})();
