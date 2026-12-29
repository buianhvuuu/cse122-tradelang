/* Sinh viên: Luyện nói, tab Phát âm IPA. Bảng âm ở js/sounds.js, hình miệng ở js/mouth.js.
   Gọi TL.showSounds(mã chủ đề) khi mở tab: ô chọn thuật ngữ đứng sẵn ở chủ đề đó.
   Phiên âm của thuật ngữ lấy bằng TL.ipa (giảng viên nhập, không có thì bảng trong data.js). */
(function () {
  var current = null, mouth = null, sounds = [], chips = [];
  function $(id) { return document.getElementById(id); }

  // Ghi tên, cách đặt miệng và từ ví dụ của một âm
  function caption(s) {
    var x = TL.sound(s);
    if (!x) return;
    current = s;
    $('sn-sym').textContent = '/' + x.s + '/';
    $('sn-name').textContent = x.name + (x.group === 'cons' ? '' : ', dây thanh rung');
    $('sn-tip').textContent = x.tip;
    $('sn-ex').textContent = 'Nghe từ ví dụ: ' + x.ex;
    $('sn-ex').dataset.say = x.ex; // ui.js tự đọc nút có data-say
    document.querySelectorAll('.sn-key').forEach(function (b) {
      var on = b.dataset.sound === s;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on);
    });
  }
  function pick(s) {
    mark(-1);
    caption(s);
    mouth.show(s);
  }

  // ---------- Một thuật ngữ, từng âm ----------
  function mark(i) {
    chips.forEach(function (b, k) { b.classList.toggle('on', k === i); });
  }
  function spell() { // "/ˈdɪskaʊnt/" thành hàng nút, mỗi âm một nút
    sounds = [];
    chips = [];
    TL.fillList($('sn-chips'), TL.soundsOf(TL.ipa($('sn-word').value)).map(function (t) {
      if (t.gap) return TL.examEl('span', 'sn-gap');
      if (t.mark) return TL.examEl('span', 'muted', t.mark);
      var b = TL.examEl('button', 'sn-chip', t.s), i = sounds.push(t.s) - 1;
      b.type = 'button';
      b.addEventListener('click', function () { pick(t.s); mark(i); });
      chips.push(b);
      return b;
    }));
  }
  function read() {
    TL.speak($('sn-word').value);
    mouth.play(sounds, function (i) { mark(i); caption(sounds[i]); });
  }
  function words(topic) {
    TL.db.topics.forEach(function (t) {
      var group = document.createElement('optgroup');
      group.label = t.name;
      TL.db.terms.filter(function (x) { return x.topic === t.id && TL.ipa(x.en); }).forEach(function (x) { group.append(new Option(x.en, x.en)); });
      if (group.children.length) $('sn-word').append(group);
    });
    var first = TL.db.terms.filter(function (x) { return x.topic === topic && TL.ipa(x.en); })[0];
    if (first) $('sn-word').value = first.en;
    $('sn-read').disabled = !$('sn-word').value;
    spell();
  }

  function chart() {
    TL.SOUNDS.forEach(function (x) {
      var b = TL.examEl('button', 'sn-key');
      b.type = 'button';
      b.dataset.sound = x.s;
      b.append(TL.examEl('strong', '', x.s), TL.examEl('span', '', x.ex));
      b.lang = 'en';
      $('sn-' + x.group).append(b);
    });
    $('sn-chart').addEventListener('click', function (e) {
      var b = e.target.closest('.sn-key');
      if (!b) return;
      pick(b.dataset.sound);
      TL.speak(TL.sound(b.dataset.sound).ex);
    });
  }

  $('sn-again').addEventListener('click', function () { pick(current); });
  $('sn-word').addEventListener('change', spell);
  $('sn-read').addEventListener('click', read);

  TL.showSounds = function (topic) {
    if (!mouth) {
      mouth = TL.mouth($('sn-mouth'), function (text) { $('sn-state').textContent = text; });
      chart();
      words(topic);
    }
    pick(current || 'iː');
  };
})();
