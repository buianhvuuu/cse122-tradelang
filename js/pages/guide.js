/* Trang Hướng dẫn sử dụng, dùng chung cho 3 vai trò (pages/<vai>/guide.html).
   Chữ nằm ở js/guide-data.js. File này vẽ mục lục, các phần, ô tìm và mở đúng phần theo địa chỉ (guide.html#cham-bai). */
(function () {
  var TL = window.TL, secs, box = document.getElementById('g-list'), toc = document.getElementById('g-toc'), find = document.getElementById('g-find');
  var words = [];      // những gì đang tìm: cả cụm, hoặc từng từ nếu không chỗ nào có nguyên cụm
  var accent = false;  // gõ có dấu thì tìm đúng dấu, gõ không dấu thì tìm mọi dấu

  function fill(s) {
    return s.replace(/\{pass\}/g, TL.passScore()).replace(/\{email\}/g, TL.db.settings.email);
  }
  function plain(s) { return (accent ? s : TL.noAccent(s)).toLowerCase(); }
  function isLetter(c) { return !!c && c.toLowerCase() !== c.toUpperCase(); }
  // Vị trí của w tính từ at. Chỉ nhận chỗ bắt đầu một từ, và từ ngắn phải khớp trọn ("ma" không ra "máy", "màu")
  function seek(low, w, at) {
    for (var p = low.indexOf(w, at); p >= 0; p = low.indexOf(w, p + 1)) {
      if (!isLetter(low[p - 1]) && (w.length > 3 || !isLetter(low[p + w.length]))) return p;
    }
    return -1;
  }

  // Đổ chữ vào phần tử: **tên nút** thành chữ đậm, từ đang tìm thì tô vàng
  function put(el, text) {
    el.replaceChildren();
    fill(text).split('**').forEach(function (part, i) {
      if (!part) return;
      var to = i % 2 ? el.appendChild(document.createElement('strong')) : el;
      paint(to, part);
    });
    return el;
  }
  function paint(el, text) {
    var low = plain(text), at = 0;
    if (!words.length || low.length !== text.length) { el.append(text); return; }
    while (at < text.length) {
      var hit = null;
      words.forEach(function (w) {
        var p = seek(low, w, at);
        if (p >= 0 && (!hit || p < hit.p || (p === hit.p && w.length > hit.n))) hit = { p: p, n: w.length };
      });
      if (!hit) break;
      var m = document.createElement('mark');
      m.textContent = text.slice(hit.p, hit.p + hit.n);
      el.append(text.slice(at, hit.p), m);
      at = hit.p + hit.n;
    }
    el.append(text.slice(at));
  }
  function item(text) { return put(document.createElement('li'), text); }

  function lines(s) {
    return [s.title, s.intro].concat(s.steps || [], s.tips || [], (s.faq || []).map(function (f) { return f.join(' '); }));
  }
  // Một phần khớp khi có đủ mọi từ đang tìm, nằm ở đâu trong phần đó cũng được
  function hits(text) {
    var t = plain(fill(text).replace(/\*\*/g, ''));
    return words.every(function (w) { return seek(t, w, 0) >= 0; });
  }

  function drawSec(s) {
    var el = TL.fromTemplate('tpl-sec', {}), q = words.length > 0;
    el.id = s.id;
    el.querySelector('.ico').classList.add('i-' + s.icon);
    put(el.querySelector('[data-f="title"]'), s.title);
    put(el.querySelector('[data-f="intro"]'), s.intro);
    var ol = el.querySelector('ol'), tips = el.querySelector('.help-tips'), go = el.querySelector('.btn'), faq = el.querySelector('[data-faq]');
    if (s.steps) TL.fillList(ol, s.steps.map(item)); else ol.remove();
    if (s.tips) TL.fillList(tips.querySelector('ul'), s.tips.map(item)); else tips.remove();
    if (s.go) { go.textContent = s.go[0]; go.href = s.go[1]; } else go.remove();
    TL.fillList(faq, (s.faq || []).filter(function (f) { return !q || hits(f.join(' ')) || hits(s.title); }).map(function (f) {
      var d = document.createElement('details');
      d.open = q;
      put(d.appendChild(document.createElement('summary')), f[0]);
      put(d.appendChild(document.createElement('p')), f[1]);
      return d;
    }));
    return el;
  }

  // Phần hỏi đáp gồm nhiều câu rời nhau: phải có một câu khớp đủ, không gom chữ của các câu lại
  function matching() {
    return secs.filter(function (s) {
      return s.faq ? hits(s.title) || s.faq.some(function (f) { return hits(f.join(' ')); }) : hits(lines(s).join(' '));
    });
  }
  function draw() {
    var q = find.value.trim().replace(/\s+/g, ' ').normalize('NFC');
    accent = TL.noAccent(q) !== q;
    words = q ? [plain(q)] : [];
    var list = matching();
    if (!list.length && q.indexOf(' ') > 0) { words = plain(q).split(' '); list = matching(); }
    TL.fillList(box, list.map(drawSec));
    TL.fillList(toc, list.map(function (s) {
      var a = TL.fromTemplate('tpl-toc', { title: s.title });
      a.href = '#' + s.id;
      a.querySelector('.ico').classList.add('i-' + s.icon);
      return a;
    }));
    document.getElementById('g-none').hidden = list.length > 0;
    document.getElementById('g-found').textContent = words.length && list.length ? list.length + ' phần có nội dung này' : '';
    watch();
  }

  // ---------- Mục lục sáng ở phần đang đọc ----------
  function watch() {
    var links = Array.from(toc.children), all = Array.from(box.children);
    if (!all.length) return;
    var line = window.innerHeight * .35, now = all[0];
    all.forEach(function (s) { if (s.getBoundingClientRect().top < line) now = s; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) now = all[all.length - 1]; // phần cuối ngắn, không lên tới vạch được
    if (picked && Date.now() - picked.at < 700) now = document.getElementById(picked.id) || now;
    links.forEach(function (a) {
      var on = a.hash === '#' + now.id;
      if (on && a.getAttribute('aria-current') === null) {
        a.setAttribute('aria-current', 'true');
        // Mục lục dài hơn màn hình thì cuộn theo, chỉ cuộn khung mục lục chứ không cuộn trang
        var side = a.closest('.help-side'), r = a.getBoundingClientRect(), f = side.getBoundingClientRect();
        if (r.bottom > f.bottom) side.scrollTop += r.bottom - f.bottom + 12;
        else if (r.top < f.top + 60) side.scrollTop -= f.top + 60 - r.top;
      } else if (!on) a.removeAttribute('aria-current');
    });
  }
  var picked = null; // vừa bấm mục nào thì sáng mục đó, kể cả khi trang không cuộn được tới nơi
  toc.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (a) { picked = { id: a.hash.slice(1), at: Date.now() }; setTimeout(watch, 0); }
  });
  window.addEventListener('scroll', watch, { passive: true });
  window.addEventListener('resize', watch);

  find.addEventListener('input', function () { draw(); window.scrollTo(0, 0); });
  document.getElementById('g-clear').addEventListener('click', function () { find.value = ''; draw(); find.focus(); });

  TL.page({
    render: function (user) {
      secs = TL.GUIDE[document.body.dataset.area] || [];
      document.getElementById('g-sub').textContent = 'Dành cho ' + TL.roleLabel(user.role).toLowerCase() + '. Chọn một mục, hoặc gõ điều bạn cần tìm.';
      draw();
      requestAnimationFrame(watch); // lúc này khung còn ẩn, hiện ra rồi mới đo được
      var to = location.hash && document.getElementById(location.hash.slice(1));
      if (to) requestAnimationFrame(function () { picked = { id: to.id, at: Date.now() }; to.scrollIntoView({ behavior: 'instant' }); watch(); }); // các phần vừa vẽ xong nên phải tự cuộn tới
    }
  });
})();
