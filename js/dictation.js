/* Chép chính tả: so câu gõ với câu nghe được. Trang dùng: pages/student/dictation.html
   Cách làm theo Daily Dictation: nghe một câu, gõ lại, bấm Kiểm tra. Sai thì hiện phần đã đúng và thêm
   một từ kế tiếp, các từ còn lại che bằng dấu sao, rồi sửa tiếp cho tới khi đúng.

   So theo tiếng nghe được chứ không so từng ký tự, nên những cách viết này coi như nhau:
     hoa thường, dấu câu        "Thanks, bye!"      = "thanks bye"
     viết tắt                   "we'll", "isn't"    = "we will", "is not"
     số                         "eight hundred"     = "800";   "eleven fifty" = "11.50"
     tiếng đệm (um, oh, hmm)    gõ hay không đều được */
(function () {
  var NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
    sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
  var DAY = { first: '1st', second: '2nd', third: '3rd', fourth: '4th', fifth: '5th', sixth: '6th', seventh: '7th', eighth: '8th', ninth: '9th', tenth: '10th', eleventh: '11th',
    twelfth: '12th', thirteenth: '13th', fourteenth: '14th', fifteenth: '15th', sixteenth: '16th', seventeenth: '17th', eighteenth: '18th', nineteenth: '19th', twentieth: '20th' };
  var SAME = { okay: 'ok', mister: 'mr', miss: 'ms', gonna: 'going to', wanna: 'want to', harbor: 'harbour', danang: 'da nang', haiphong: 'hai phong', "can't": 'can not', cannot: 'can not', "won't": 'will not', "let's": 'let us' };
  var FILLER = ['um', 'uh', 'umm', 'erm', 'hm', 'hmm', 'oh', 'ah'];
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  // Một từ viết ra -> các từ gốc để so
  function rootsOf(word) {
    var w = word.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
    if (!w || FILLER.indexOf(w) >= 0) return [];
    if (has(SAME, w)) return SAME[w].split(' ');
    var m = /^(.+?)(n't|'ll|'re|'ve|'m|'d|'s)$/.exec(w);
    if (m) return rootsOf(m[1]).concat({ "n't": 'not', "'ll": 'will', "'re": 'are', "'ve": 'have', "'m": 'am', "'d": 'would', "'s": 'is' }[m[2]]);
    if (has(NUM, w)) return [String(NUM[w])];
    if (has(DAY, w)) return [DAY[w]];
    return [w.replace(/'/g, '')];
  }
  // Câu -> các cụm [{ text: chữ để hiện, roots: [từ gốc] }]. Số nhiều chữ gộp thành một cụm: "eight hundred" -> 800
  function split(s) {
    var words = String(s || '').replace(/[’‘`]/g, "'").replace(/\$(\d+)\.(\d\d)\b/g, '$1 $2').replace(/\$([\d,]+)(?: dollars?\b)?/gi, '$1 dollars')
      .replace(/%/g, ' percent').replace(/(\d),(?=\d{3}\b)/g, '$1').replace(/(\d)[.:](?=\d)/g, '$1 ').replace(/[-–—]/g, ' ').split(/\s+/).filter(Boolean);
    var out = [];
    words.forEach(function (w) {
      var u = { text: w, roots: rootsOf(w) }, last = out[out.length - 1], a = last && last.roots.length === 1 ? last.roots[0] : '', b = u.roots[0], big = { hundred: 100, thousand: 1000 }[b], n = '';
      if (big && (a === 'a' || /^\d{1,3}$/.test(a))) n = String((a === 'a' ? 1 : Number(a)) * big);
      else if (/^\d$/.test(b || '') && last && (last.digits || /^\d$/.test(a))) n = a + b; // đọc rời từng số: four one seven -> 417
      if (n) { last.text += ' ' + w; last.roots = [n].concat(u.roots.slice(1)); last.digits = !big && u.roots.length === 1; }
      else out.push(u);
    });
    return out;
  }
  function flat(units) {
    var out = [];
    units.forEach(function (u, i) { u.roots.forEach(function (r) { out.push({ r: r, u: i }); }); });
    return out;
  }
  // d[i][j] = độ dài dãy từ chung dài nhất của a từ vị trí i và b từ vị trí j
  function common(a, b) {
    var n = a.length, m = b.length, d = [], i, j;
    for (i = n; i >= 0; i--) { d[i] = []; for (j = m; j >= 0; j--) d[i][j] = i === n || j === m ? 0 : a[i].r === b[j].r ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]); }
    return d;
  }
  function stars(text) { return text.replace(/[A-Za-z0-9]/g, '*'); }

  /* Trả về { ok, blank, words: [{ text, kind }], extra: [từ thừa hoặc sai] }
     kind: 'right' đã đúng, 'next' từ được gợi ý, 'mask' còn che */
  TL.dictCheck = function (answer, typed) {
    var units = split(answer), mine = split(typed), a = flat(units), b = flat(mine), n = a.length, m = b.length, d = common(a, b), i, j;
    var miss = {}, stray = {};
    a.forEach(function (x) { miss[x.u] = (miss[x.u] || 0) + 1; });
    b.forEach(function (x) { stray[x.u] = true; });
    for (i = 0, j = 0; i < n && j < m;) {
      if (a[i].r === b[j].r) { miss[a[i].u]--; stray[b[j].u] = stray[b[j].u] === true ? false : stray[b[j].u]; i++; j++; }
      else if (d[i + 1][j] >= d[i][j + 1]) i++; else { stray[b[j].u] = 'bad'; j++; }
    }
    for (; j < m; j++) stray[b[j].u] = 'bad';
    var given = false;
    return {
      ok: n === m && d[0][0] === n,
      blank: !m,
      words: units.map(function (u, k) {
        if (!miss[k]) return { text: u.text, kind: 'right' };
        if (!given) { given = true; return { text: u.text, kind: 'next' }; }
        return { text: stars(u.text), kind: 'mask' };
      }),
      extra: mine.filter(function (u, k) { return u.roots.length && stray[k]; }).map(function (u) { return u.text; })
    };
  };

  // Luyện nói: từ nào trong câu mẫu có trong lời máy chép lại. Trả về [{ text, ok }] theo thứ tự câu mẫu
  TL.saidWords = function (sentence, heard) {
    var units = split(sentence), a = flat(units), b = flat(split(heard)), d = common(a, b), miss = {}, i = 0, j = 0;
    a.forEach(function (x) { miss[x.u] = (miss[x.u] || 0) + 1; });
    while (i < a.length && j < b.length) {
      if (a[i].r === b[j].r) { miss[a[i].u]--; i++; j++; }
      else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++;
    }
    return units.map(function (u, k) { return { text: u.text, ok: !miss[k] }; });
  };

  // Các bài chép của một đề nghe: [{ name, parts: chỉ số phần, lines: [{ id, who, text, file, from, to, vi, tip, names }] }]
  TL.dictClips = function (exam) {
    return exam.parts.map(function (p) {
      var lines = p.script
        ? p.script.map(function (l, i) { return line(p, i, l[0], l[1], p.audio, l[2], p.script[i + 1] ? p.script[i + 1][2] : 0, p.dict[i]); })
        : p.qs.map(function (q, i) { return line(p, i, '', q.say, q.audio, 0, 0, p.dict[i]); });
      return { name: p.dictName || p.name, part: p, lines: lines };
    });
  };
  // to = 0: nghe tới hết file
  function line(p, i, who, text, file, from, to, note) { return { id: p.id + '-' + i, who: who, text: text, file: file, from: from, to: to, vi: note[0], tip: note[1] || '', names: note[2] || '' }; }
})();
