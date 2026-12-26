/* ============================================================
   exams.js - Luyện thi (đề tổng hợp, nghe, đọc, viết): thẻ ngữ pháp và cách chấm.
   Nội dung từng đề nằm ở js/exams/<chủ đề>.js, nạp ngay sau file này.

   Bốn kiểu câu:
     mcq      trắc nghiệm, máy chấm
     fill     điền thông tin nghe được, máy so với danh sách đáp án
     rewrite  viết lại câu: máy so với các cách viết được chấp nhận. Không khớp thì tạm 0 điểm và chuyển giảng viên xem lại,
              vì câu có thể đúng mà nằm ngoài danh sách
     para     paraphrase hoặc viết email: máy chỉ gợi ý (dò ý, báo chép nguyên câu, vài lỗi hay gặp), giảng viên cho điểm

   Bài nộp (TL.db.examTries) chỉ lưu câu trả lời và điểm giảng viên cho. Điểm máy chấm tính lại mỗi lần xem,
   nên sửa đáp án của đề thì bài cũ cũng được chấm theo đáp án mới.
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});
  TL.EXAMS = [];
  TL.SKILLS = { full: 'Đề tổng hợp', listen: 'Nghe', read: 'Đọc', write: 'Viết' };

  TL.GRAMMAR = {
    cond: { name: 'Câu điều kiện để ra giá', form: 'If + hiện tại đơn, ... will + động từ',
      ex: 'If you order today, we will give you a discount.', trap: 'Hay viết sai: "If you will order". Tiếng Việt nói "nếu bạn sẽ đặt" được, tiếng Anh thì vế "if" không có "will".' },
    passive: { name: 'Câu bị động trong hợp đồng', form: 'must + be + quá khứ phân từ',
      ex: 'The deposit must be paid before shipment.', trap: 'Hay quên chữ "be": "must paid". Tiếng Việt bỏ được chữ "được" ("tiền cọc phải trả trước"), tiếng Anh thì không.' },
    request: { name: 'Lời đề nghị lịch sự', form: 'Could you + động từ nguyên mẫu ...?',
      ex: 'Could you send us your price list?', trap: 'Hay thêm "to": "Could you to send". Và "Send me the price" đúng ngữ pháp nhưng nghe như ra lệnh.' },
    compare: { name: 'So sánh giá', form: 'từ ngắn + -er + than', ex: 'Your price is higher than their price.',
      trap: 'Hay viết "more high". Từ một âm tiết thì thêm "-er". Giá đi với "high" và "low", hàng đi với "expensive" và "cheap".' },
    ing: { name: 'look forward to + V-ing', form: 'look forward to + động từ thêm -ing', ex: 'We look forward to hearing from you.',
      trap: 'Thấy "to" là viết động từ nguyên mẫu. Ở đây "to" là giới từ, giống "for" trong "thank you for helping".' }
  };

  TL.exam = function (id) { return TL.EXAMS.filter(function (x) { return x.id === id; })[0] || null; };
  // Danh sách phẳng, đánh số liên tục qua các phần
  TL.examItems = function (exam) {
    var out = [];
    exam.parts.forEach(function (part) { part.qs.forEach(function (q) { out.push({ no: out.length + 1, q: q, part: part }); }); });
    return out;
  };
  TL.examTotal = function (exam) { return exam.parts.reduce(function (s, p) { return s + p.points * p.qs.length; }, 0); };
  TL.examRight = function (q) { return q.a || 0; };
  // Thứ tự hiện đáp án của một lượt làm: trả về các số thứ tự gốc
  TL.examOrder = function (q, seed) {
    var list = q.o.map(function (o, i) { return i; });
    if (q.fixed) return list;
    var n = seed;
    q.id.split('').forEach(function (c) { n = (n * 31 + c.charCodeAt(0)) >>> 0; });
    var r = TL.rng(n);
    for (var k = list.length - 1; k > 0; k--) { var j = Math.floor(r() * (k + 1)), t = list[k]; list[k] = list[j]; list[j] = t; }
    return list;
  };

  // ---------- Viết lại câu ----------
  // Đưa về một dạng: bỏ hoa thường, dấu câu, viết tắt, dấu phẩy ngăn hàng nghìn
  function plain(s) {
    return String(s || '').toLowerCase().replace(/[’‘`]/g, "'").replace(/(\d)[.,](?=\d{3}\b)/g, '$1')
      .replace(/\bcan't\b|\bcan not\b/g, 'cannot').replace(/\bwon't\b/g, 'will not').replace(/n't\b/g, ' not')
      .replace(/'ll\b/g, ' will').replace(/'re\b/g, ' are').replace(/\b(it|that|price|there)'s\b/g, '$1 is')
      .replace(/\b(one|a) thousand\b/g, '1000').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  // 'you (order|buy) [now]' -> mọi cách viết
  function expand(s) {
    var m = /\(([^()[\]]*)\)|\[([^()[\]]*)\]/.exec(s);
    if (!m) return [plain(s)];
    var out = [];
    (m[1] !== undefined ? m[1].split('|') : m[2].split('|').concat('')).forEach(function (x) {
      out = out.concat(expand(s.slice(0, m.index) + x + s.slice(m.index + m[0].length)));
    });
    return out;
  }
  function keysOf(q) { return q.key.reduce(function (all, k) { return all.concat(expand(k)); }, []); }
  // Chữ cho sẵn đã in trước ô nhập, người học gõ lại nó hay không đều được
  function whole(q, v) {
    var a = plain(v), s = plain(q.start);
    if (!s) return a; // câu điền thông tin: không có chữ cho sẵn
    return a === s || a.indexOf(s + ' ') === 0 ? a : s + ' ' + a;
  }
  TL.keyOk = function (q, v) { return keysOf(q).indexOf(whole(q, v)) >= 0; };
  // Câu đầy đủ của người học, để hiện lại lúc xem bài
  TL.rewriteText = function (q, v) {
    v = String(v || '').trim();
    var a = plain(v), s = plain(q.start);
    return a === s || a.indexOf(s + ' ') === 0 ? v : q.start + ' ' + v;
  };
  // Tách câu của người học thành từng từ, đánh dấu từ không có trong đáp án gần nhất: [[từ, true nếu lạc]]
  TL.rewriteDiff = function (q, v) {
    var text = TL.rewriteText(q, v), words = text.split(/\s+/), mine = words.map(plain), best = null;
    keysOf(q).forEach(function (k) {
      var b = k.split(' '), n = mine.length, m = b.length, d = [], i, j, keep = {}, count = 0;
      for (i = n; i >= 0; i--) { d[i] = []; for (j = m; j >= 0; j--) d[i][j] = i === n || j === m ? 0 : mine[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]); }
      for (i = 0, j = 0; i < n && j < m;) { if (mine[i] === b[j]) { keep[i] = 1; count++; i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; }
      var score = count * 2 - m;
      if (!best || score > best.score) best = { score: score, keep: keep };
    });
    return words.map(function (w, i) { return [w, !best.keep[i] && mine[i] !== '']; });
  };

  // ---------- Câu tự viết: máy chỉ gợi ý ----------
  // Vài lỗi người Việt hay mắc, bắt chắc chắn được bằng mẫu. Không bắt hết lỗi ngữ pháp.
  var SLIPS = [
    [/\bif (you|we|they|i) will\b/, 'Vế "if" không có "will": viết "if you order", không viết "if you will order".'],
    [/\b(could|can|would) you to\b/, 'Sau "could you" không có "to".'],
    [/\bmore (high|low|cheap|big|small|fast)\b/, 'Từ ngắn thì so sánh bằng "-er": "higher", không viết "more high".'],
    [/\bmust (paid|signed|delivered|sent|made)\b/, 'Bị động cần chữ "be": "must be paid".'],
    [/\blook(ing)? forward to (hear|receive|see|meet|work|sign|get)\b/, 'Sau "look forward to" động từ thêm "-ing": "hearing from you".'],
    [/\bdiscuss about\b/, '"Discuss" đi thẳng với điều cần bàn, không có "about".'],
    [/\bvery (like|want|need)\b/, 'Không nói "very like". Viết "we like it very much".'],
    [/\bprice (is|was|of [a-z ]+ is) (too |very |a little |quite )?(expensive|cheap)\b/, 'Giá thì "high" hoặc "low". "Expensive" và "cheap" dùng cho món hàng.']];
  TL.countWords = function (v) { var s = String(v || '').trim(); return s ? s.split(/\s+/).length : 0; };
  // copied: từ 80% số từ của câu trả lời lấy y nguyên, đúng thứ tự, từ câu gốc
  TL.paraHints = function (q, v) {
    var s = plain(v), a = s.split(' '), b = plain(q.t).split(' '), row = b.map(function () { return 0; });
    a.forEach(function (w) {
      var diag = 0;
      b.forEach(function (x, j) { var old = row[j]; row[j] = w === x ? diag + 1 : Math.max(old, j ? row[j - 1] : 0); diag = old; });
    });
    var ideas = q.ideas.map(function (d) { return { label: d[0], ok: d[1].test(s) }; });
    var copied = !q.email && s !== '' && row[b.length - 1] / Math.max(a.length, b.length) >= 0.8;
    var n = ideas.filter(function (x) { return x.ok; }).length;
    return { ideas: ideas, copied: copied, suggest: copied ? 0 : n / ideas.length,
      words: TL.countWords(v), slips: SLIPS.filter(function (x) { return x[0].test(s); }).map(function (x) { return x[1]; }) };
  };

  // ---------- Chấm cả bài ----------
  function blank(v) { return v === undefined || v === null || String(v).trim() === ''; }
  TL.examBlank = blank;
  /* t = { answers: { mã câu: số thứ tự đáp án hoặc chữ }, given: { mã câu: điểm giảng viên cho }, graded }
     Mỗi câu: ok = trọn điểm; open = còn chờ giảng viên */
  TL.markExam = function (exam, t) {
    var items = TL.examItems(exam).map(function (x) {
      var q = x.q, v = t.answers[q.id], max = x.part.points, got = 0, open = false;
      if (!blank(v)) {
        if (x.part.kind === 'mcq') got = Number(v) === TL.examRight(q) ? max : 0;
        else if ((x.part.kind === 'rewrite' || x.part.kind === 'fill') && TL.keyOk(q, v)) got = max;
        else if (x.part.kind === 'fill') got = 0;
        else if (t.given && t.given[q.id] !== undefined) got = t.given[q.id];
        else open = !t.graded;
      }
      return { no: x.no, q: q, part: x.part, v: v, blank: blank(v), got: got, max: max, ok: got === max, open: open };
    });
    function sum(list, f) { return list.reduce(function (s, x) { return s + x[f]; }, 0); }
    return {
      items: items, got: sum(items, 'got'), total: sum(items, 'max'), open: items.some(function (x) { return x.open; }),
      parts: exam.parts.map(function (p) {
        var mine = items.filter(function (x) { return x.part === p; });
        return { part: p, got: sum(mine, 'got'), max: sum(mine, 'max'), open: mine.some(function (x) { return x.open; }) };
      })
    };
  };

  TL.markText = function (m, who) {
    var wait = m.items.filter(function (x) { return x.open; });
    return wait.length ? TL.waitText(m.got, m.total - wait.reduce(function (s, x) { return s + x.max; }, 0), wait.length, who) : TL.point(m.got) + ' / ' + TL.point(m.total);
  };

  // ---------- Hiện đề: dùng chung cho trang của sinh viên và giảng viên ----------
  function el(tag, cls, text) {
    var x = document.createElement(tag);
    if (cls) x.className = cls;
    if (text !== undefined) x.textContent = text;
    return x;
  }
  TL.examEl = el;
  // Bài đọc, thư, hợp đồng: mỗi dòng một đoạn. gap(số thứ tự): phần tử đặt vào chỗ trống {1}, {2}...
  TL.examText = function (part, gap) {
    var box = el('div', 'card ex-text');
    box.lang = 'en';
    part.text.split('\n').forEach(function (line) {
      var p = el('p');
      line.split(/\{(\d+)\}/).forEach(function (x, i) { p.append(i % 2 ? gap(Number(x) - 1) : x); });
      box.append(p);
    });
    return box;
  };
  // Trình phát bài nghe. script: bấm vào câu nào thì nghe từ câu đó (chỉ có khi xem lại bài)
  TL.examAudio = function (exam, file, lines, script) {
    var box = el('div'), row = el('div', 'ex-audio'), audio = el('audio'), speed = el('select');
    audio.controls = true;
    audio.preload = 'metadata';
    audio.src = '../../audio/' + exam.topic + '/' + file;
    [['1', 'Tốc độ thường'], ['0.85', 'Chậm hơn']].forEach(function (o) { speed.add(new Option(o[1], o[0])); });
    speed.setAttribute('aria-label', 'Tốc độ nghe');
    speed.addEventListener('change', function () { audio.playbackRate = Number(speed.value); });
    row.append(audio, speed);
    // Đang nghe bài này mà bấm bài khác thì bài này dừng
    audio.addEventListener('play', function () { document.querySelectorAll('audio').forEach(function (a) { if (a !== audio) a.pause(); }); });
    audio.addEventListener('error', function () { // thiếu file âm thanh: đọc tạm bằng giọng của trình duyệt
      var b = el('button', 'btn', 'Nghe bằng giọng của máy');
      b.type = 'button';
      b.addEventListener('click', function () {
        TL.speakTalk(lines, { line: function () {}, end: function () {}, stop: function () {}, fail: function () { TL.toast('Máy này chưa có giọng đọc tiếng Anh', 'bad'); } });
      });
      TL.fillList(row, [b]);
    });
    box.append(row);
    if (script) {
      var list = el('ol', 'ex-script');
      list.lang = 'en';
      script.forEach(function (l) {
        var li = el('li'), b = el('button');
        b.type = 'button';
        b.append(el('strong', '', l[0]), l[1]);
        b.addEventListener('click', function () { audio.currentTime = l[2]; audio.play(); });
        li.append(b);
        list.append(li);
      });
      audio.addEventListener('timeupdate', function () {
        Array.from(list.children).forEach(function (li, i) {
          li.classList.toggle('on', !audio.paused && audio.currentTime >= script[i][2] - 0.05 && (!script[i + 1] || audio.currentTime < script[i + 1][2] - 0.05));
        });
      });
      box.append(list);
    }
    return box;
  };
  TL.examLines = function (part, q) { return q && q.say ? [{ who: '', en: q.say }] : part.script.map(function (l) { return { who: l[0], en: l[1] }; }); };

  // Đề bài của một câu, dạng một dòng chữ. Câu đục lỗ lấy câu chứa chỗ trống đó trong bài
  TL.examAsk = function (part, q) {
    if (q.t) return (q.note ? q.note + ' ' : '') + q.t;
    if (q.say) return q.say;
    var at = part.qs.indexOf(q) + 1;
    var hit = part.text.split(/\n|(?<=[.?!]) /).filter(function (x) { return x.indexOf('{' + at + '}') >= 0; })[0];
    return hit.replace(/\{(\d+)\}/g, function (all, n) { return Number(n) === at ? '___' : part.qs[n - 1].o[0]; });
  };
  function line(label, value, cls) {
    var p = el('p');
    p.append(label + ' ');
    p.append(typeof value === 'string' ? el('span', cls || '', value) : value);
    return p;
  }
  // Lời giải một câu. x: một phần tử của markExam().items. key = true: chỉ xem đáp án, không có bài làm
  TL.examAnswer = function (x, key) {
    var q = x.q, kind = x.part.kind, li = el('div', 'ex-q'), head = el('p', 'ex-q-text'), box = el('div', 'ex-ans');
    if (!key) head.append(el('span', 'ex-mark ' + (x.open ? '' : x.ok ? 'is-right' : 'is-wrong'), x.open ? 'Chờ chấm' : TL.point(x.got) + ' / ' + TL.point(x.max)));
    head.append(el('b', '', x.no + '.'), TL.examAsk(x.part, q));
    if (q.start) head.append(' → ' + q.start + ' ...');
    li.append(head, box);
    if (!key) {
      if (x.blank) box.append(line('Trả lời:', '(bỏ trống)', 'is-wrong'));
      else if (kind === 'mcq') box.append(line('Trả lời:', q.o[x.v], x.ok ? 'is-right' : 'is-wrong'));
      else if (kind === 'rewrite' && !x.ok) {
        var mine = el('span');
        TL.rewriteDiff(q, x.v).forEach(function (w) { mine.append(w[1] ? el('mark', '', w[0]) : w[0], ' '); });
        box.append(line('Trả lời:', mine));
      } else box.append(line('Trả lời:', kind === 'rewrite' ? TL.rewriteText(q, x.v) : String(x.v), (kind === 'para' ? 'pre' : x.ok ? 'is-right' : 'is-wrong')));
    }
    if (kind === 'para') {
      if (!key && !x.blank) {
        var h = TL.paraHints(q, x.v), miss = h.ideas.filter(function (d) { return !d.ok; }).map(function (d) { return d.label.toLowerCase(); });
        var note = h.copied ? 'Câu này gần như chép lại câu gốc.' : miss.length ? 'Máy chưa thấy ý: ' + miss.join('; ') + '.' : 'Máy thấy đủ các ý.';
        if (q.email) note += ' Dài ' + h.words + ' từ, đề yêu cầu ' + q.min + ' đến ' + q.max + '.';
        box.append(line('Gợi ý của máy:', note));
        h.slips.forEach(function (s) { box.append(line('Lỗi hay gặp:', s)); });
      }
      box.append(line(q.email ? 'Thư mẫu:' : 'Câu mẫu:', q.email ? '' : q.model.join(' Hoặc: ')));
      if (q.email) { var m = el('p', 'pre', q.model[0]); m.lang = 'en'; box.append(m); }
    } else if (key || !x.ok) box.append(line('Đáp án:', kind === 'mcq' ? q.o[TL.examRight(q)] : q.model, 'is-right'));
    box.append(el('p', 'muted', q.why));
    return li;
  };
  // Cả đề kèm lời giải. show(x): câu nào được hiện
  TL.examReview = function (exam, mark, show, key) {
    var out = [];
    exam.parts.forEach(function (part) {
      var items = mark.items.filter(function (x) { return x.part === part && show(x); });
      if (!items.length) return;
      out.push(el('h3', 'ex-part-h', part.name));
      if (part.script) out.push(TL.examAudio(exam, part.audio, TL.examLines(part), part.script));
      if (part.text) {
        var more = el('details', 'ex-more');
        more.append(el('summary', '', 'Xem lại bài đọc'), TL.examText(part, function (i) { return el('strong', '', part.qs[i].o[0]); }));
        out.push(more);
      }
      items.forEach(function (x) {
        var li = TL.examAnswer(x, key);
        if (x.q.audio) li.insertBefore(TL.examAudio(exam, x.q.audio, TL.examLines(part, x.q)), li.lastChild);
        out.push(li);
      });
    });
    return out;
  };
})();
