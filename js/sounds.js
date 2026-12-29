/* Bảng âm IPA giọng Anh-Mỹ, cùng kiểu phiên âm với TL.IPA trong data.js. Trang dùng: pages/student/speaking.html
   Mỗi âm: s ký hiệu, ex từ ví dụ, name tên âm, tip cách đặt miệng.
   Phần còn lại để js/mouth.js vẽ khẩu hình:
     v: [độ cao lưỡi, lưỡi lùi về sau, tròn môi], mỗi số từ 0 đến 1       (nguyên âm đơn)
     from, to: hai hình như v, miệng trượt từ from sang to                (nguyên âm đôi)
     at: chỗ cản hơi, how: kiểu cản, voiced: dây thanh có rung không      (phụ âm) */
(function () {
  var TL = (window.TL = window.TL || {});

  function vowel(s, ex, v, name, tip) { return { s: s, group: 'vowel', ex: ex, v: v, name: name, tip: tip, voiced: true }; }
  function glide(s, ex, from, to, tip) { return { s: s, group: 'glide', ex: ex, from: from, to: to, name: 'Nguyên âm đôi', tip: tip, voiced: true }; }
  function cons(s, ex, at, how, voiced, name, tip) { return { s: s, group: 'cons', ex: ex, at: at, how: how, voiced: voiced, name: name, tip: tip }; }

  TL.SOUNDS = [
    vowel('iː', 'deal', [1, 0, 0], 'Nguyên âm dài', 'Lưỡi nâng cao ra trước, môi kéo sang hai bên như đang cười, giữ dài.'),
    vowel('ɪ', 'discount', [0.78, 0.15, 0], 'Nguyên âm ngắn', 'Như /iː/ nhưng lưỡi thấp và lỏng hơn, đọc ngắn.'),
    vowel('e', 'penalty', [0.55, 0.06, 0], 'Nguyên âm ngắn', 'Miệng mở vừa, lưỡi ở phía trước, gần "e" tiếng Việt nhưng ngắn.'),
    vowel('æ', 'sample', [0.12, 0.1, 0], 'Nguyên âm ngắn, miệng mở rộng', 'Hạ hàm nhiều, lưỡi nằm phẳng, âm nằm giữa "a" và "e".'),
    vowel('ɑː', 'contract', [0, 0.95, 0], 'Nguyên âm dài', 'Mở rộng miệng, lưỡi hạ thấp và lùi về sau, giữ dài.'),
    vowel('ɔː', 'offer', [0.45, 1, 0.7], 'Nguyên âm dài, tròn môi', 'Môi hơi tròn, lưỡi lùi về sau, giữ dài.'),
    vowel('ʊ', 'full', [0.78, 0.8, 0.55], 'Nguyên âm ngắn, tròn môi', 'Môi tròn nhẹ, lưỡi lùi và nâng lên, đọc ngắn và lỏng.'),
    vowel('uː', 'due', [0.95, 0.92, 1], 'Nguyên âm dài, tròn môi', 'Chu môi tròn, phần sau lưỡi nâng cao, giữ dài như "u".'),
    vowel('ʌ', 'bulk', [0.25, 0.55, 0], 'Nguyên âm ngắn', 'Miệng mở vừa, lưỡi thả lỏng ở giữa, gần "â" tiếng Việt.'),
    vowel('ə', 'agree', [0.45, 0.5, 0], 'Âm nhẹ nhất (schwa)', 'Thả lỏng hết, đọc thật nhẹ và ngắn. Chỉ có ở âm tiết không nhấn.'),
    vowel('ɜː', 'term', [0.5, 0.5, 0.2], 'Nguyên âm dài', 'Lưỡi ở giữa miệng, giữ dài. Trong tiếng Mỹ thường cuộn lưỡi ngay sau đó (/ɜːr/).'),

    glide('eɪ', 'payment', [0.55, 0.06, 0], [0.78, 0.15, 0], 'Bắt đầu ở /e/ rồi nâng lưỡi lên /ɪ/, gần "ây".'),
    glide('aɪ', 'price', [0.02, 0.4, 0], [0.78, 0.15, 0], 'Mở rộng miệng rồi nâng lưỡi lên /ɪ/, gần "ai".'),
    glide('ɔɪ', 'invoice', [0.45, 1, 0.7], [0.78, 0.15, 0], 'Môi tròn rồi kéo sang hai bên, gần "oi".'),
    glide('aʊ', 'amount', [0.02, 0.4, 0], [0.78, 0.8, 0.55], 'Mở rộng miệng rồi tròn môi lại, gần "ao".'),
    glide('oʊ', 'quotation', [0.5, 0.85, 0.5], [0.78, 0.8, 0.7], 'Bắt đầu hơi tròn môi rồi tròn thêm, gần "âu". Đừng đọc thành "ô".'),

    cons('p', 'price', 'lips', 'stop', false, 'Âm bật, vô thanh', 'Mím hai môi, giữ hơi rồi bật mạnh.'),
    cons('b', 'balance', 'lips', 'stop', true, 'Âm bật, hữu thanh', 'Như /p/ nhưng dây thanh rung, bật nhẹ hơn.'),
    cons('t', 'tender', 'ridge', 'stop', false, 'Âm bật, vô thanh', 'Đầu lưỡi chạm gờ lợi sau răng trên, giữ hơi rồi bật ra.'),
    cons('d', 'deal', 'ridge', 'stop', true, 'Âm bật, hữu thanh', 'Như /t/ nhưng dây thanh rung.'),
    cons('k', 'contract', 'velum', 'stop', false, 'Âm bật, vô thanh', 'Cuống lưỡi chạm ngạc mềm, giữ hơi rồi bật ra.'),
    cons('ɡ', 'agree', 'velum', 'stop', true, 'Âm bật, hữu thanh', 'Như /k/ nhưng dây thanh rung.'),
    cons('tʃ', 'purchase', 'palate', 'affricate', false, 'Âm tắc xát, vô thanh', 'Mặt lưỡi chặn sau gờ lợi, môi hơi chu, rồi nhả ra thành /ʃ/.'),
    cons('dʒ', 'agenda', 'palate', 'affricate', true, 'Âm tắc xát, hữu thanh', 'Như /tʃ/ nhưng dây thanh rung.'),
    cons('f', 'offer', 'teethlip', 'friction', false, 'Âm xát, vô thanh', 'Răng trên chạm nhẹ môi dưới, thổi hơi qua khe.'),
    cons('v', 'invoice', 'teethlip', 'friction', true, 'Âm xát, hữu thanh', 'Như /f/ nhưng dây thanh rung.'),
    cons('θ', 'thank', 'teeth', 'friction', false, 'Âm xát, vô thanh', 'Đặt đầu lưỡi giữa hai hàm răng rồi thổi hơi. Đừng đọc thành "th" tiếng Việt.'),
    cons('ð', 'this', 'teeth', 'friction', true, 'Âm xát, hữu thanh', 'Như /θ/ nhưng dây thanh rung. Đừng đọc thành "d".'),
    cons('s', 'sample', 'ridge', 'friction', false, 'Âm xát, vô thanh', 'Đầu lưỡi sát gờ lợi nhưng không chạm, hơi đi qua khe hẹp.'),
    cons('z', 'customs', 'ridge', 'friction', true, 'Âm xát, hữu thanh', 'Như /s/ nhưng dây thanh rung.'),
    cons('ʃ', 'shipment', 'palate', 'friction', false, 'Âm xát, vô thanh', 'Mặt lưỡi nâng sau gờ lợi, môi chu tròn.'),
    cons('ʒ', 'decision', 'palate', 'friction', true, 'Âm xát, hữu thanh', 'Như /ʃ/ nhưng dây thanh rung.'),
    cons('h', 'how', 'throat', 'friction', false, 'Âm xát ở họng, vô thanh', 'Mở miệng sẵn theo nguyên âm đứng sau, đẩy hơi nhẹ từ họng.'),
    cons('m', 'amend', 'lips', 'nasal', true, 'Âm mũi', 'Mím môi, hơi đi ra đằng mũi.'),
    cons('n', 'negotiate', 'ridge', 'nasal', true, 'Âm mũi', 'Đầu lưỡi chạm gờ lợi, hơi đi ra đằng mũi.'),
    cons('ŋ', 'networking', 'velum', 'nasal', true, 'Âm mũi', 'Cuống lưỡi chạm ngạc mềm, hơi ra đằng mũi. Không bật /ɡ/ ở cuối.'),
    cons('l', 'lead', 'ridge', 'side', true, 'Âm bên', 'Đầu lưỡi chạm gờ lợi, hơi đi ra hai bên lưỡi.'),
    cons('r', 'receipt', 'curl', 'glide', true, 'Âm /r/ tiếng Mỹ', 'Cuộn đầu lưỡi lên nhưng không chạm, môi hơi tròn. Đọc cả khi đứng cuối từ.'),
    cons('w', 'wire', 'round', 'glide', true, 'Bán nguyên âm', 'Chu môi tròn như /uː/ rồi mở nhanh sang âm sau.'),
    cons('j', 'unit', 'front', 'glide', true, 'Bán nguyên âm', 'Lưỡi nâng cao như /iː/ rồi lướt nhanh sang âm sau.')
  ];

  var BY = Object.create(null);
  TL.SOUNDS.forEach(function (x) { BY[x.s] = x; });
  TL.sound = function (s) { return BY[s] || null; };

  // Ký hiệu viết bằng hai chữ phải thử trước ký hiệu một chữ
  var PAIRS = TL.SOUNDS.map(function (x) { return x.s; }).filter(function (s) { return s.length > 1; }).concat('əʊ');
  // Cách viết khác của cùng một âm (từ điển khác, hoặc giảng viên tự gõ)
  var SAME = { i: 'iː', u: 'uː', g: 'ɡ', ɛ: 'e', ɑ: 'ɑː', ɔ: 'ɔː', ɒ: 'ɑː', ɹ: 'r', ɝ: 'ɜː', ɚ: 'ə', 'əʊ': 'oʊ' };

  /* "/ˈpraɪs lɪst/" -> [{mark:'ˈ'}, {s:'p'}, {s:'r'}, {s:'aɪ'}, {s:'s'}, {gap:true}, {s:'l'}, ...]
     unknown (không bắt buộc): mảng để nhận các ký tự không hiểu */
  TL.soundsOf = function (ipa, unknown) {
    var text = String(ipa || '').replace(/^\/+|\/+$/g, ''), out = [], i = 0;
    function pair() { return PAIRS.filter(function (p) { return text.startsWith(p, i); })[0]; }
    while (i < text.length) {
      var c = text[i], two = pair();
      if (c === ' ') out.push({ gap: true });
      else if (c === 'ˈ' || c === 'ˌ') out.push({ mark: c });
      else {
        var s = two || c;
        s = BY[s] ? s : SAME[s];
        if (s) out.push({ s: s });
        else if (unknown && c !== 'ː' && c !== '-' && c !== '.') unknown.push(c);
      }
      i += two ? two.length : 1;
    }
    return out;
  };
})();
