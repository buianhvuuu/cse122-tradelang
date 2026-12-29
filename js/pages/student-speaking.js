/* Sinh viên: Luyện nói. speaking.html?topic=<mã chủ đề>
   Câu và câu hỏi ở js/speaking.js, thu âm ở js/recorder.js.
   Không chấm điểm. Chỉ ghi câu nào đã luyện: TL.progress(uid).speak[id câu] = 1. Bản thu không lưu lại. */
(function () {
  var el = TL.examEl, user, topic, data, at = 0, rec, mine = '', sample = new Audio();
  var HEAR_KEY = 'tl-speak-hear'; // nhớ lựa chọn bật hay tắt chép lời trên máy này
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
    $('sp-say').replaceChildren();
  }
  function recState(s) {
    var b = $('sp-rec');
    b.textContent = s === 'starting' ? 'Đang bật mic…' : s === 'on' ? 'Dừng' : s === 'stopping' ? 'Đang xử lý…' : mine ? 'Nói lại' : 'Bấm và nói';
    b.disabled = s === 'stopping';
    b.setAttribute('aria-pressed', s === 'on');
    b.classList.toggle('live', s === 'on');
  }
  // Tô đỏ từ máy không nghe ra. Đây không phải chấm phát âm: máy chỉ đoán xem bạn nói chữ gì
  function judge(heard, error) {
    if (heard === null && !error) return []; // không nhờ chép
    if (!heard) {
      return [el('p', 'muted', error && error !== 'no-speech'
        ? 'Lần này trình duyệt không chép được lời (cần có mạng, và không phải trình duyệt nào cũng hỗ trợ). Bạn vẫn nghe lại được giọng mình.'
        : 'Máy chưa nghe ra chữ nào. Nói to hơn, gần mic hơn rồi thử lại.')];
    }
    var words = TL.saidWords(item().en, heard), all = words.every(function (w) { return w.ok; }), line = el('p', 'sp-words'), said = el('p', 'muted', 'Máy nghe ra: '), q = el('span', '', heard);
    line.lang = q.lang = 'en';
    words.forEach(function (w) { line.append(el(w.ok ? 'span' : 'mark', '', w.text), ' '); });
    said.append(q);
    return [el('p', all ? 'is-right' : 'is-wrong', all ? 'Máy nghe ra đủ các từ.' : 'Từ tô đỏ là từ máy chưa nghe ra. Nghe mẫu rồi nói chậm lại những từ đó.'), line, said,
      el('p', 'muted sp-small', 'Máy chỉ đoán chữ, không nghe được từng âm hay trọng âm. So với giọng mẫu bằng tai của bạn.')];
  }
  function recorded(url, heard, error) {
    mine = url;
    $('sp-audio').src = url;
    $('sp-mine').hidden = false;
    $('sp-rec').textContent = 'Nói lại';
    $('sp-say').replaceChildren.apply($('sp-say'), judge(heard, error));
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
    rec.start($('sp-hear').checked);
  });
  $('sp-hear').addEventListener('change', function () {
    try { localStorage.setItem(HEAR_KEY, this.checked ? '1' : '0'); } catch (e) { /* bị chặn lưu thì thôi */ }
  });
  if (TL.canHear) {
    // Trên Android, chép lời và thu âm hay giành mic của nhau, nên mặc định tắt
    var choice = null;
    try { choice = localStorage.getItem(HEAR_KEY); } catch (e) { /* bị chặn lưu thì thôi */ }
    $('sp-hear').checked = choice ? choice === '1' : !/Android/i.test(navigator.userAgent);
    $('sp-hear-box').hidden = $('sp-hear-note').hidden = false;
  }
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
