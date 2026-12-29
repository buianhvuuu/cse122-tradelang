/* Sơ đồ khoang miệng nhìn nghiêng, môi quay sang trái. Trang dùng: pages/student/speaking.html
     var mouth = TL.mouth(svg, onState);   onState(câu) nhận dòng mô tả dây thanh và đường hơi
     mouth.show('θ');                      diễn một âm thật chậm rồi giữ nguyên thế miệng của âm đó
     mouth.play(sounds, onSound);          đọc cả từ: gọi onSound(i) khi tới âm thứ i, xong thì ngậm miệng lại
   Cách làm: mỗi âm là một "hình miệng" (một object toàn số: hàm mở bao nhiêu, đầu lưỡi ở đâu...).
   Chuyển động = lấy số ở giữa hai hình theo thời gian, rồi vẽ lại các đường SVG mỗi khung hình.
   Đây là hình minh họa để dễ hình dung, không phải ảnh giải phẫu. */
(function () {
  var TL = (window.TL = window.TL || {});
  var NS = 'http://www.w3.org/2000/svg';
  var PIVOT = [430, 180]; // khớp hàm

  // Điểm (x, y) thuộc hàm dưới khi hàm mở mức jaw (0 ngậm, 1 mở hết): xoay quanh khớp hàm
  function rot(x, y, jaw) {
    var a = -jaw * 0.2, dx = x - PIVOT[0], dy = y - PIVOT[1], c = Math.cos(a), s = Math.sin(a);
    return [PIVOT[0] + dx * c - dy * s, PIVOT[1] + dx * s + dy * c];
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(a, b, t) {
    var o = {};
    Object.keys(a).forEach(function (k) { o[k] = lerp(a[k], b[k], t); });
    return o;
  }

  // ---------- Hình miệng ----------
  // Tx,Ty đầu lưỡi · Bx,By mặt lưỡi · Dx,Dy lưng lưỡi · Kx,Ky cuống lưỡi
  // prot môi chu · close môi mím · teeth răng chạm môi dưới · vel ngạc mềm hạ · voice rung · air/nose hơi qua miệng/mũi
  function vowel(v) {
    var h = v[0], back = v[1], jaw = 0.05 + (1 - h) * 0.85, T = rot(171 + back * 8, 283, jaw), Dy = 214 + (1 - h) * 70 + back * 4;
    return {
      jaw: jaw, prot: v[2], close: 0, teeth: 0, vel: 0, Tx: T[0], Ty: T[1],
      Bx: 210 + back * 25, By: Dy + 18 + back * 30 + (1 - h) * 5, Dx: 245 + back * 110, Dy: Dy,
      Kx: 392 + back * (1 - h) * 45 - h * 8 + back * 8, Ky: 300 + (1 - h) * 15,
      voice: 1, air: 0.55, nose: 0
    };
  }
  var REST = Object.assign(vowel([0.6, 0.5, 0]), { jaw: 0.05, close: 0.75, vel: 0.7, voice: 0, air: 0, nose: 0.15 });

  // Phụ âm mượn dáng của nguyên âm đứng cạnh (next), rồi đặt lại chỗ cản hơi
  function consonant(x, next) {
    var o = Object.assign({}, next, { voice: x.voiced ? 1 : 0, air: 0, nose: 0, vel: 0 });
    function free(jaw) { var T = rot(171, 283, jaw); o.jaw = jaw; o.Tx = T[0]; o.Ty = T[1]; o.prot = Math.min(o.prot, 0.3); }
    function tongue(jaw, T, B, D, K) { o.jaw = jaw; o.Tx = T[0]; o.Ty = T[1]; o.Bx = B[0]; o.By = B[1]; o.Dx = D[0]; o.Dy = D[1]; o.Kx = K[0]; o.Ky = K[1]; }
    switch (x.at) {
      case 'lips': free(0.1); o.close = 1; break;
      case 'teethlip': free(0.12); o.teeth = 1; break;
      case 'teeth': tongue(0.18, [150, 258], [195, 250], [290, 254], [395, 305]); o.prot = 0; break;
      case 'ridge':
        if (x.how === 'friction') tongue(0.08, [183, 226], [214, 238], [290, 252], [395, 305]); // để hở một khe
        else tongue(0.12, [181, 219], [212, 234], [290, 252], [395, 305]);
        o.prot = Math.min(o.prot, 0.2);
        break;
      case 'palate': tongue(0.12, [188, 232], [212, 218], [290, 240], [395, 302]); o.prot = 0.7; break;
      case 'curl': tongue(0.15, [203, 230], [228, 252], [295, 256], [405, 300]); o.prot = 0.55; break;
      case 'velum': tongue(0.2, rot(171, 284, 0.2), [225, 266], x.how === 'nasal' ? [370, 214] : [372, 208], [405, 290]); break;
      case 'round': o = Object.assign(vowel([0.95, 0.92, 1]), { prot: 1.15 }); break;
      case 'front': o = Object.assign(vowel([1, 0, 0]), { jaw: 0.03, Dy: 208, By: 228 }); break;
    }
    if (x.how === 'nasal') { o.vel = 1; o.nose = 1; }
    if (x.how === 'friction') o.air = 1;
    if (x.how === 'glide' || x.how === 'side') o.air = 0.5;
    return o;
  }

  // ---------- Dòng thời gian ----------
  function length(x) {
    if (x.group === 'vowel') return x.s === 'ə' ? 150 : /ː/.test(x.s) ? 290 : 190;
    if (x.group === 'glide') return 360;
    return { stop: 170, affricate: 230, friction: 200, nasal: 170, side: 150, glide: 140 }[x.how];
  }
  // sounds: ['p', 'r', 'aɪ', 's']. Trả về { frames: [{t, shape}], spans: [{from, to, i}], end }
  // hold: kết thúc ở thế miệng đặc trưng của âm cuối (chỗ cản hơi), không thì về thế nghỉ
  function timeline(sounds, slow, hold) {
    var frames = [{ t: 0, shape: REST }], spans = [], t = 180, key = REST;
    function add(at, shape) { frames.push({ t: at, shape: shape }); }
    function near(i) { // nguyên âm gần nhất: tìm phía sau trước, không có thì phía trước
      var found = sounds.slice(i + 1).concat(sounds.slice(0, i).reverse()).map(TL.sound).filter(function (x) { return x && x.group !== 'cons'; })[0] || TL.sound('ə');
      return vowel(found.v || found.from);
    }
    sounds.forEach(function (s, i) {
      var x = TL.sound(s);
      if (!x) return;
      var d = length(x) * slow, move = Math.min(90 * slow, d * 0.4);
      spans.push({ from: t, to: t + d, i: i });
      if (x.group === 'vowel') { key = vowel(x.v); add(t + move, key); add(t + d, key); }
      else if (x.group === 'glide') { key = vowel(x.to); add(t + move, vowel(x.from)); add(t + d * 0.38, vowel(x.from)); add(t + d, key); }
      else {
        var next = near(i), c = consonant(x, next);
        key = c;
        if (x.how === 'stop') { // chặn rồi bật: mở nhanh về phía nguyên âm sau
          add(t + move, c);
          add(t + d * 0.72, c);
          add(t + d, Object.assign(mix(c, next, 0.45), { air: 1, voice: c.voice, close: c.close * 0.2, vel: 0, nose: 0 }));
        } else if (x.how === 'affricate') { // chặn như /t/ rồi xì như /ʃ/
          var block = Object.assign({}, c, { Tx: 184, Ty: 222, Bx: 210, By: 211, jaw: 0.1, prot: 0.6 });
          var hiss = Object.assign({}, c, { air: 1 });
          key = block;
          add(t + d * 0.25, block); add(t + d * 0.45, block); add(t + d * 0.65, hiss); add(t + d, hiss);
        } else { add(t + move, c); add(t + d, c); }
      }
      t += d;
    });
    t += 90 * slow;
    add(t, hold ? key : REST);
    return { frames: frames, spans: spans, end: t };
  }
  function ease(x) { return x * x * (3 - 2 * x); }
  function sample(frames, t) {
    for (var i = 1; i < frames.length; i++) {
      var a = frames[i - 1], b = frames[i];
      if (t <= b.t) return mix(a.shape, b.shape, ease(Math.max(0, t - a.t) / Math.max(1, b.t - a.t)));
    }
    return frames[frames.length - 1].shape;
  }

  // ---------- Vẽ ----------
  function pt(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  function smooth(pts) { // đường cong khép kín đi qua mọi điểm (Catmull-Rom)
    var n = pts.length, d = 'M' + pt(pts[0]);
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += ' C' + pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' + pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + pt(p2);
    }
    return d + 'Z';
  }
  // Nhãn bên phải: [tên, độ cao chữ, điểm trên hình mà đường kẻ chỉ tới]
  var LABELS = [
    ['Khoang mũi', 120, function () { return [300, 160]; }],
    ['Răng trên', 165, function () { return [158, 232]; }],
    ['Gờ lợi', 202, function () { return [184, 212]; }],
    ['Ngạc cứng', 238, function () { return [300, 190]; }],
    ['Ngạc mềm', 276, function (s) { return [lerp(415, 392, s.vel), lerp(205, 236, s.vel)]; }],
    ['Lưỡi', 326, function (s) { return [s.Dx, s.Dy + 14]; }],
    ['Răng dưới', 382, function (s) { return rot(162, 282, s.jaw); }],
    ['Môi', 424, function (s) { var p = rot(112, 272, s.jaw); return [p[0] - 14 * s.prot, p[1]]; }],
    ['Dây thanh', 476, function () { return [458, 471]; }]
  ];
  // Thứ tự là thứ tự chồng lên nhau: đường vẽ sau nằm trên
  var PARTS = [
    ['mo-line', 'M112 192 C130 172 160 160 200 156 L330 148 C390 146 430 156 455 190 L455 200 C420 184 380 178 330 180 L200 186 C170 189 150 194 135 200Z'], // khoang mũi
    ['mo-skin', 'M196 100 C180 120 140 158 92 178 C86 184 92 192 104 192 L132 200'], // mũi
    ['mo-skin', 'M455 150 C460 240 462 300 457 360 C452 410 450 450 452 500'], // thành họng
    ['mo-tissue', 'M166 248 C168 232 172 220 180 214 C192 206 210 200 240 197 C285 192 330 190 372 196 L372 184 C330 178 260 180 200 186 C170 189 150 196 140 206 C150 214 160 226 166 248Z'], // vòm miệng
    ['mo-tissue', '', 'velum'], ['mo-air', 'M430 470 C434 400 436 330 428 280 C420 240 380 226 320 222 C260 218 200 226 170 240 C150 250 120 254 70 252', 'air'],
    ['mo-air', 'M430 470 C434 400 438 300 446 230 C450 200 430 178 390 170 C330 164 240 164 180 170 C150 174 120 188 70 200', 'nose'],
    ['mo-tongue', '', 'tongue'], ['mo-tooth', 'M150 254 C147 240 150 226 156 214 L172 216 C172 230 170 242 164 252Z'], ['mo-tooth', '', 'lteeth'],
    ['mo-tissue', '', 'ulip'], ['mo-tissue', '', 'llip'], ['mo-skin', '', 'chin'], ['mo-fold', '', 'foldL'], ['mo-fold', '', 'foldR']
  ];

  TL.mouth = function (svg, onState) {
    var part = {}, frame = 0, still = window.matchMedia('(prefers-reduced-motion: reduce)');
    function make(tag, cls) {
      var n = document.createElementNS(NS, tag);
      n.setAttribute('class', cls);
      svg.append(n);
      return n;
    }
    PARTS.forEach(function (p) {
      var n = make('path', p[0]);
      if (p[1]) n.setAttribute('d', p[1]);
      if (p[2]) part[p[2]] = n;
    });
    var labels = LABELS.map(function (l) {
      var line = make('path', 'mo-lead'), text = make('text', 'mo-label');
      text.setAttribute('x', 500);
      text.setAttribute('y', l[1]);
      text.textContent = l[0];
      return { line: line, y: l[1], at: l[2] };
    });
    function set(name, d) { part[name].setAttribute('d', d); }

    function draw(s, now) {
      function r(x, y) { return rot(x, y, s.jaw); }
      // ngạc mềm
      var tip = [lerp(442, 398, s.vel), lerp(214, 254, s.vel)];
      set('velum', 'M372 184 Q' + pt([lerp(418, 396, s.vel), lerp(188, 215, s.vel)]) + ' ' + pt(tip) + ' Q' + pt([lerp(408, 380, s.vel), lerp(210, 232, s.vel)]) + ' 372 198Z');
      set('tongue', smooth([[405, 428], [s.Kx, s.Ky], [s.Dx, s.Dy], [s.Bx, s.By], [s.Tx, s.Ty], r(182, 302), rot(300, 392, s.jaw * 0.5)]));
      var lt = [r(154, 262), r(160, 302), r(176, 300), r(168, 264)];
      set('lteeth', 'M' + pt(lt[0]) + ' C' + pt(r(152, 276)) + ' ' + pt(r(156, 292)) + ' ' + pt(lt[1]) + ' L' + pt(lt[2]) + ' C' + pt(r(176, 288)) + ' ' + pt(r(172, 272)) + ' ' + pt(lt[3]) + 'Z');
      // môi trên
      var UF = [110 - 14 * s.prot, 228], UE = [118 - 10 * s.prot, 246];
      set('ulip', 'M132 200 C' + pt([118 - 6 * s.prot, 206]) + ' ' + pt([UF[0], UF[1] - 14]) + ' ' + pt(UF) + ' C' + pt([UF[0], UF[1] + 10]) + ' ' + pt([UE[0] - 6, UE[1]]) + ' ' + pt(UE) + ' C132 250 146 249 150 247 C150 230 146 214 132 200Z');
      // môi dưới: theo hàm, chu ra, mím lại hoặc kéo lên chạm răng trên
      var E = r(120, 256), F = r(112, 272), gap = (E[1] - 246) * (1 - 0.45 * Math.min(s.prot, 1));
      E = [E[0] - 10 * s.prot, 246 + gap];
      F = [F[0] - 14 * s.prot, F[1]];
      E = [E[0], lerp(E[1], 248, s.close)];
      F = [F[0], lerp(F[1], F[1] - gap * 0.6, s.close)];
      E = [lerp(E[0], 146, s.teeth), lerp(E[1], 251, s.teeth)];
      F = [lerp(F[0], 124, s.teeth), lerp(F[1], 264, s.teeth)];
      var LB = r(156, 300), inner = [lerp(E[0] + 22, E[0] + 18, s.teeth), E[1] + 6];
      set('llip', 'M' + pt(E) + ' C' + pt([E[0] - 8, E[1] + 2]) + ' ' + pt([F[0], F[1] - 10]) + ' ' + pt(F) + ' C' + pt([F[0] + 2, F[1] + 14]) + ' ' + pt([LB[0] - 18, LB[1] - 2]) + ' ' + pt(LB) + ' C' + pt([LB[0] - 4, LB[1] - 16]) + ' ' + pt(inner) + ' ' + pt(E) + 'Z');
      var C1 = r(126, 322), C2 = r(118, 350), C3 = r(140, 374), U = r(222, 388);
      set('chin', 'M' + pt(F) + ' C' + pt([F[0] + 4, F[1] + 16]) + ' ' + pt(C1) + ' ' + pt(C1) + ' C' + pt([C1[0] - 8, C1[1] + 12]) + ' ' + pt(C2) + ' ' + pt(C2) + ' C' + pt([C2[0], C2[1] + 18]) + ' ' + pt([C3[0] - 10, C3[1]]) + ' ' + pt(C3) + ' C' + pt([170, U[1]]) + ' ' + pt(U) + ' ' + pt(U) + ' C260 ' + (U[1] + 30).toFixed(1) + ' 262 450 258 500');
      // đường hơi
      part.air.style.opacity = Math.min(1, s.air * (1 - s.close));
      part.nose.style.opacity = Math.min(1, s.nose);
      part.air.style.strokeDashoffset = part.nose.style.strokeDashoffset = -(now * 0.12) % 16;
      // dây thanh: rung thì khép lại và lắc qua lắc lại
      var open = lerp(9, 1, s.voice) + (s.voice > 0.5 ? Math.abs(Math.sin(now / 22)) * 3 : 0);
      set('foldL', 'M412 471 L' + (431 - open / 2).toFixed(1) + ' 471');
      set('foldR', 'M450 471 L' + (431 + open / 2).toFixed(1) + ' 471');
      labels.forEach(function (l) { l.line.setAttribute('d', 'M494 ' + (l.y - 5) + ' L' + pt(l.at(s))); });
    }
    function describe(s) {
      var air = s.nose > 0.5 ? 'hơi ra đằng mũi' : s.close > 0.8 || s.air < 0.1 ? 'hơi đang bị chặn' : 'hơi ra đằng miệng';
      return 'Dây thanh ' + (s.voice > 0.5 ? 'rung' : 'không rung') + ', ' + air + '.';
    }

    function stop() { cancelAnimationFrame(frame); }
    function run(sounds, onSound, slow, hold) {
      stop();
      var line = timeline(sounds, slow, hold), start = performance.now(), at = -1;
      if (!line.spans.length) return;
      if (onState) onState('');
      // Dòng mô tả chỉ hiện khi xem một âm: nói về hình đang giữ, không đọc theo từng khung hình
      var last = line.frames[line.frames.length - 1].shape;
      (function step(now) {
        var t = Math.max(0, now - start), span = line.spans.filter(function (x) { return t >= x.from && t < x.to; })[0];
        if (span && span.i !== at) {
          at = span.i;
          if (onSound) onSound(at);
        }
        // Máy đặt "giảm chuyển động": nhảy thẳng từ hình này sang hình kia
        draw(still.matches ? sample(line.frames, span ? span.to : t) : sample(line.frames, t), now);
        if (t < line.end + 50) frame = requestAnimationFrame(step);
        else { draw(last, now); if (hold && onState) onState(describe(last)); }
      })(start);
    }
    draw(REST, 0);
    return {
      play: function (sounds, onSound) { run(sounds, onSound, 1.4, false); },
      show: function (s) { run([s], null, 3, true); }, // một âm thì diễn chậm cho kịp nhìn
      stop: stop
    };
  };
  TL.mouth.timeline = timeline; // để tools/test-speaking.js kiểm tra
})();
