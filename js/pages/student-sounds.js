/* Sinh viên: Luyện nói, tab Phát âm IPA. Bảng âm ở js/sounds.js, hình miệng ở js/mouth.js. Gọi TL.showSounds() khi mở tab */
(function () {
  var current = null, mouth = null;
  function $(id) { return document.getElementById(id); }

  function pick(s) {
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
    mouth.show(s);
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

  $('sn-again').addEventListener('click', function () { mouth.show(current); });

  TL.showSounds = function () {
    if (!mouth) {
      mouth = TL.mouth($('sn-mouth'), function (text) { $('sn-state').textContent = text; });
      chart();
    }
    pick(current || 'iː');
  };
})();
