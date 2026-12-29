/* Sinh viên: Luyện nói. speaking.html?topic=<mã chủ đề>&tab=repeat|ask|sounds
   Câu và câu hỏi ở js/speaking.js, thu âm ở js/recorder.js, phần Phát âm IPA ở student-sounds.js.
   Không chấm điểm. Chỉ ghi câu nào đã luyện: TL.progress(uid).speak[id câu] = 1. Bản thu không lưu lại. */
(function () {
  var el = TL.examEl, user, topic, data, tab = 'repeat', at = 0, rec, mine = '', sample = new Audio();
  var HEAR_KEY = 'tl-speak-hear'; // nhớ lựa chọn bật hay tắt chép lời trên máy này
  function $(id) { return document.getElementById(id); }
  var REC_LABEL = { repeat: 'Bấm và nói', ask: 'Bấm và trả lời' };
  function item() { return data[tab][at]; }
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
    b.textContent = s === 'starting' ? 'Đang bật mic…' : s === 'on' ? 'Dừng' : s === 'stopping' ? 'Đang xử lý…' : mine ? 'Nói lại' : REC_LABEL[tab];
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
    if (tab === 'ask') { // tự trả lời thì không có câu mẫu để so, chỉ cho xem máy nghe ra gì
      var p = el('p', '', heard);
      p.lang = 'en';
      return [el('p', 'muted', 'Máy nghe ra:'), p];
    }
    var words = TL.saidWords(item().en, heard), all = words.every(function (w) { return w.ok; }), line = el('p', 'sp-words'), said = el('p', 'muted', 'Máy nghe ra: '), q = el('span', '', heard);
    line.lang = q.lang = 'en';
    words.forEach(function (w) { line.append(el(w.ok ? 'span' : 'mark', '', w.text), ' '); });
    said.append(q);
    return [el('p', all ? 'is-right' : 'is-wrong', all ? 'Máy nghe ra đủ các từ.' : 'Từ tô đỏ là từ máy chưa nghe ra. Nghe mẫu rồi nói chậm lại những từ đó.'), line, said,
      el('p', 'muted sp-small', 'Máy chỉ đoán chữ, không nghe được từng âm hay trọng âm. So với giọng mẫu bằng tai của bạn.')];
  }
  // Đáp lời khách: xong mới cho xem câu khách hỏi và vài cách trả lời
  function reveal() {
    var l = item(), q = el('p', 'd-en', l.en), list = el('ul', 'plain-list');
    q.lang = 'en';
    l.answers.forEach(function (a) {
      var li = el('li', 'sp-answer'), say = el('button', 'say'), text = el('span', '', a), ico = el('span', 'ico i-sound');
      say.type = 'button';
      say.dataset.say = a;
      say.setAttribute('aria-label', 'Nghe: ' + a);
      ico.setAttribute('aria-hidden', 'true');
      say.append(ico);
      text.lang = 'en';
      li.append(say, text);
      list.append(li);
    });
    $('sp-key').replaceChildren(el('p', 'sp-label', 'Khách hỏi'), q, el('p', '', l.vi), el('p', 'sp-label', 'Bạn có thể trả lời'), list,
      el('p', 'muted sp-small', 'Đây chỉ là gợi ý. Trả lời khác mà đúng ý vẫn được.'));
    $('sp-hint').hidden = true;
  }
  function recorded(url, heard, error) {
    mine = url;
    $('sp-audio').src = url;
    $('sp-mine').hidden = false;
    $('sp-rec').textContent = 'Nói lại';
    $('sp-say').replaceChildren.apply($('sp-say'), judge(heard, error));
    if (tab === 'ask') reveal();
    saved()[item().id] = 1;
    TL.markSeen(user.id);
    TL.save();
    count();
  }

  // ---------- Từng câu ----------
  function count() {
    var done = data[tab].filter(function (x) { return saved()[x.id]; }).length;
    $('sp-no').textContent = 'Câu ' + (at + 1) + ' / ' + data[tab].length + ' · đã luyện ' + done;
  }
  function show(i) {
    rec.cancel();
    hush();
    forget();
    at = i;
    var l = item();
    var ask = tab === 'ask';
    $('sp-you').hidden = !ask;
    $('sp-en').hidden = $('sp-vi').hidden = $('sp-tip').hidden = ask;
    $('sp-you').textContent = ask ? l.you : '';
    $('sp-en').textContent = ask ? '' : l.en;
    $('sp-vi').textContent = ask ? '' : l.vi;
    $('sp-tip').textContent = ask ? '' : l.tip;
    $('sp-key').replaceChildren();
    $('sp-hint').hidden = !ask;
    $('sp-play').textContent = ask ? 'Nghe khách hỏi' : 'Nghe mẫu';
    $('sp-compare').textContent = ask ? 'Nghe câu hỏi rồi câu đáp của mình' : 'Nghe mẫu rồi giọng mình';
    $('sp-err').textContent = '';
    $('sp-rec').textContent = REC_LABEL[tab];
    $('sp-prev').disabled = at === 0;
    $('sp-next').disabled = at === data[tab].length - 1;
    count();
  }
  function open(name) { // đổi kiểu luyện, mở câu đầu tiên chưa luyện
    tab = name;
    TL.setQuery({ tab: name === 'repeat' ? '' : name });
    document.querySelectorAll('[data-tab]').forEach(function (b) {
      var on = b.dataset.tab === name;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
    var sounds = name === 'sounds';
    $('sp-card').hidden = $('sp-note').hidden = sounds;
    $('sp-sounds').hidden = !sounds;
    if (sounds) { rec.cancel(); hush(); forget(); TL.showSounds(topic); return; }
    show(Math.max(0, data[tab].findIndex(function (x) { return !saved()[x.id]; })));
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
  $('sp-hint').addEventListener('click', reveal);
  $('sp-tabs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tab]');
    if (b && b.dataset.tab !== tab) open(b.dataset.tab);
  });
  window.addEventListener('pagehide', function () { rec.cancel(); });

  TL.page({
    isEmpty: function () { return !TL.SPEAKING[TL.query('topic') || 'nego']; },
    render: function (u) {
      user = u;
      topic = TL.query('topic') || 'nego';
      data = TL.SPEAKING[topic];
      var want = TL.query('tab');
      open(want === 'ask' || want === 'sounds' ? want : 'repeat');
    }
  });
})();
