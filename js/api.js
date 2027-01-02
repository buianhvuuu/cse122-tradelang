/* ============================================================
   api.js - Mock API: cửa duy nhất giữa web và nơi cất dữ liệu.
   Bài tập (assignments) và bài nộp (submissions) nằm trên mockapi.io, mọi máy thấy chung.
   Phần còn lại nằm ở localStorage của trình duyệt. localStorage cũng giữ một bản sao của hai bảng trên để vẽ trang.
   SERVER để trống thì cả web chạy bằng localStorage, không cần mạng.

   Các hàm trả Promise giống hệt lúc gọi mạng:
     TL.api.load()        GET toàn bộ dữ liệu khi mở trang
     TL.api.send(calls)   gửi các thay đổi, mỗi thay đổi là một lệnh POST / PUT / DELETE
   Danh sách đường dẫn và ý nghĩa: docs/api.md

   Thử các tình huống mạng bằng tham số trên địa chỉ trang:
     ?slow=1      máy chủ trả lời chậm 1 giây (thấy trạng thái Đang tải, nút bị khóa lúc chờ)
     ?fail=load   không tải được dữ liệu (thấy trạng thái Lỗi)
     ?fail=save   không lưu được (chữ đang nhập vẫn còn, bấm lưu lại được)
   ============================================================ */
(function () {
  var TL = (window.TL = window.TL || {});
  var KEY = 'tradelang.db.v1';
  var params = new URLSearchParams(location.search);
  var WAIT = params.get('slow') ? 1000 : 0; // không bắt người dùng chờ giả khi không cần
  var FAIL = params.get('fail');
  var SERVER = 'https://6b39011df0e52c20ad38c602.mockapi.io'; // địa chỉ dự án trên mockapi.io, không có dấu / ở cuối. Để trống: chạy không cần mạng
  var SHARED = ['assignments', 'submissions']; // gói miễn phí chỉ có 2 bảng
  var TIMEOUT = 10000; // máy chủ không trả lời sau 10 giây thì coi là lỗi
  var AT_ONCE = 4;     // số lệnh gửi cùng lúc
  var MAX_ROWS = 100;  // gói miễn phí: mỗi bảng tối đa 100 dòng
  var REST = 5000, RETRY = 3; // gọi dồn quá thì mockapi.io trả 429: nghỉ 5 giây rồi gửi lại, tối đa 3 lần

  // ---------- Trả lời chậm, trả lời lỗi ----------
  function reply(value, error) {
    return new Promise(function (resolve, reject) {
      function done() { if (error) reject(error); else resolve(value); }
      if (WAIT) setTimeout(done, WAIT); else done();
    });
  }
  function apiError(status, message) {
    var e = new Error(message);
    e.status = status;
    return e;
  }

  // ---------- So dữ liệu trước và sau để biết cần gửi gì ----------
  // Danh sách có id (users, terms...): mỗi phần tử một lệnh. progress: mỗi sinh viên một lệnh. Còn lại: cả mục một lệnh.
  function text(x) { return JSON.stringify(x); }
  // Máy chủ có thể trả các trường theo thứ tự khác, nên so theo tên trường chứ không so nguyên chuỗi
  function sorted(k, v) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return v;
    return Object.keys(v).sort().reduce(function (o, key) { o[key] = v[key]; return o; }, {});
  }
  function same(a, b) { return text(a) === text(b) || JSON.stringify(a, sorted) === JSON.stringify(b, sorted); }
  function isRecords(list) { return Array.isArray(list) && list.every(function (x) { return x && x.id !== undefined; }); }
  function diffList(name, old, now, calls) {
    var before = {}, after = {};
    old.forEach(function (x) { before[x.id] = x; });
    now.forEach(function (x, i) {
      after[x.id] = true;
      if (!before[x.id]) calls.push({ method: 'POST', path: '/' + name, body: x, at: i }); // at: vị trí trong danh sách
      else if (!same(before[x.id], x)) calls.push({ method: 'PUT', path: '/' + name + '/' + x.id, body: x });
    });
    old.forEach(function (x) { if (!after[x.id]) calls.push({ method: 'DELETE', path: '/' + name + '/' + x.id }); });
  }
  function diffMap(name, old, now, calls) {
    Object.keys(now).forEach(function (id) {
      if (text(old[id]) !== text(now[id])) calls.push({ method: 'PUT', path: '/' + name + '/' + id, body: now[id] });
    });
    Object.keys(old).forEach(function (id) { if (!(id in now)) calls.push({ method: 'DELETE', path: '/' + name + '/' + id }); });
  }
  function diff(old, now) {
    var calls = [];
    Object.keys(now).forEach(function (name) {
      if (isRecords(now[name])) diffList(name, old[name] || [], now[name], calls);
      else if (name === 'progress') diffMap(name, old[name] || {}, now[name], calls);
      else if (text(old[name]) !== text(now[name])) calls.push({ method: 'PUT', path: '/' + name, body: now[name] });
    });
    return calls;
  }

  // ---------- "Máy chủ": nhận từng lệnh và sửa bản lưu của nó ----------
  function run(db, call) {
    var parts = call.path.slice(1).split('/'), name = parts[0], id = parts.slice(1).join('/'), box = db[name];
    if (call.method === 'POST') {
      if (!box) box = db[name] = [];
      box.splice(call.at, 0, call.body);
    } else if (!id) {
      db[name] = call.body;
    } else if (!Array.isArray(box)) {
      if (call.method === 'DELETE') delete box[id]; else box[id] = call.body;
    } else {
      var i = box.findIndex(function (x) { return x.id === id; });
      if (i < 0) throw apiError(404, 'Không tìm thấy ' + call.path);
      if (call.method === 'DELETE') box.splice(i, 1); else box[i] = call.body;
    }
  }

  function apply(calls) {
    var db = JSON.parse(window.localStorage.getItem(KEY)) || {};
    calls.forEach(function (c) { run(db, c); });
    window.localStorage.setItem(KEY, JSON.stringify(db));
  }

  // ---------- Máy chủ mockapi.io ----------
  // Lỗi nào cũng có status khác 0, kể cả mất mạng, để TL.save() không coi là đã lưu.
  function http(method, path, body, tries) {
    var stop = new AbortController(), timer = setTimeout(function () { stop.abort(); }, TIMEOUT);
    var opt = { method: method, signal: stop.signal, cache: 'no-store' };
    if (body) { opt.headers = { 'Content-Type': 'application/json' }; opt.body = JSON.stringify(body); }
    return fetch(SERVER + path, opt).then(function (res) {
      if (!res.ok) throw apiError(res.status, 'Máy chủ báo lỗi ' + res.status);
      return res.json();
    }).then(function (data) { clearTimeout(timer); return data; }, function (e) {
      clearTimeout(timer);
      if (e.status === 429 && (tries || 0) < RETRY) {
        return new Promise(function (go) { setTimeout(go, REST); }).then(function () { return http(method, path, body, (tries || 0) + 1); });
      }
      throw e.status ? e : apiError(503, 'Không kết nối được máy chủ');
    });
  }
  // mockapi.io tự đặt id cho từng dòng, nên mã của web nằm ở trường key.
  // Ai có địa chỉ cũng đọc được, nên không gửi tên sinh viên, chỉ gửi mã.
  function toRow(x) {
    var row = Object.assign({}, x, { key: x.id, deleted: false });
    delete row.id; delete row.studentName;
    return row;
  }
  function toRecord(row) {
    var x = Object.assign({ id: row.key }, row, { id: row.key });
    delete x.key; delete x.deleted; delete x.createdAt; // createdAt: mockapi.io tự thêm
    return x;
  }
  // Cả bảng, xếp theo key. Lỡ có hai dòng cùng key thì lấy dòng mới hơn.
  function rows(name) {
    return http('GET', '/' + name).then(function (list) {
      var map = {};
      list.forEach(function (r) { if (r.key && (!map[r.key] || Number(r.id) > Number(map[r.key].id))) map[r.key] = r; });
      return map;
    });
  }
  function table(call) { return call.path.split('/')[1]; }
  function key(call) { return call.method === 'POST' ? call.body.id : call.path.split('/').slice(2).join('/'); }

  // Chép phần mới trên máy chủ vào bản sao trong trình duyệt
  function mergeIn(assignments, submissions) {
    var db = JSON.parse(window.localStorage.getItem(KEY)), users = {}, works = {}, changed = false;
    if (!db || !db.assignments || !db.submissions || !db.users) return;
    function put(list, x, front) {
      var i = list.findIndex(function (y) { return y.id === x.id; });
      if (i >= 0 && same(list[i], x)) return;
      if (i >= 0) list[i] = x; else if (front) list.unshift(x); else list.push(x);
      changed = true;
    }
    function keep(list, ok) { var left = list.filter(ok); if (left.length !== list.length) changed = true; return left; }
    db.users.forEach(function (u) { users[u.id] = u; });
    Object.keys(assignments).forEach(function (k) {
      var r = assignments[k];
      if (!r.deleted && users[r.owner]) put(db.assignments, toRecord(r)); // tài khoản chỉ có ở máy khác thì bỏ qua
    });
    db.assignments = keep(db.assignments, function (a) { return !(assignments[a.id] && assignments[a.id].deleted); });
    db.assignments.forEach(function (a) { works[a.id] = true; });
    Object.keys(submissions).forEach(function (k) {
      var r = submissions[k], u = users[r.userId];
      if (!r.deleted && u && works[r.assignmentId]) put(db.submissions, Object.assign(toRecord(r), { studentName: u.name }), true);
    });
    db.submissions = keep(db.submissions, function (s) { // xóa đề là xóa luôn bài nộp của đề đó
      return !(submissions[s.id] && submissions[s.id].deleted) && !(assignments[s.assignmentId] && assignments[s.assignmentId].deleted);
    });
    if (changed) window.localStorage.setItem(KEY, JSON.stringify(db));
  }

  // Gửi các lệnh của hai bảng chung. Chưa có dòng thì POST, có rồi thì PUT, nên bấm lưu lại nhiều lần không sinh dòng trùng.
  // Xóa thì ghi deleted: true chứ không xóa dòng, để máy khác biết mà bỏ khỏi bản sao.
  function push(calls) {
    var db = JSON.parse(window.localStorage.getItem(KEY)) || {}, gone = {}, owner = {};
    calls.forEach(function (c) { if (c.method === 'DELETE' && table(c) === 'assignments') gone[key(c)] = true; });
    (db.submissions || []).forEach(function (s) { owner[s.id] = s.assignmentId; });
    calls = calls.filter(function (c) { return !(c.method === 'DELETE' && table(c) === 'submissions' && gone[owner[key(c)]]); });
    var names = SHARED.filter(function (n) { return calls.some(function (c) { return table(c) === n; }); });
    return Promise.all(names.map(rows)).then(function (maps) {
      // Không đủ chỗ thì từ chối ngay từ đầu, không để lưu được một nửa
      names.forEach(function (n, k) {
        var more = calls.filter(function (c) { return table(c) === n && !maps[k][key(c)]; }).length;
        if (more && Object.keys(maps[k]).length + more > MAX_ROWS) throw apiError(507, 'Bảng ' + n + ' trên mockapi.io đã đầy');
      });
      var i = 0;
      function next() {
        if (i >= calls.length) return null;
        var c = calls[i++], name = table(c), id = key(c), old = maps[names.indexOf(name)][id];
        var body = c.method === 'DELETE' ? { key: id, deleted: true } : toRow(c.body);
        return http(old ? 'PUT' : 'POST', '/' + name + (old ? '/' + old.id : ''), body).then(next);
      }
      var lines = [];
      while (lines.length < AT_ONCE) lines.push(next());
      return Promise.all(lines);
    });
  }

  TL.api = {
    KEY: KEY,
    online: !!SERVER,
    diff: diff,
    // Bản đang có sẵn trong máy, đọc ngay không chờ: page.js cần nó để biết ai đang đăng nhập
    peek: function () { return window.localStorage.getItem(KEY); },
    // Mất mạng thì báo lỗi có cached = true: vẫn xem được bản sao trong máy, page.js hiện lời nhắc.
    load: function () {
      if (FAIL === 'load') return reply(null, apiError(500, 'Không tải được dữ liệu'));
      if (!SERVER) return reply(true);
      return Promise.all(SHARED.map(rows)).then(function (maps) {
        mergeIn(maps[0], maps[1]);
        return reply(true);
      }).catch(function (e) { e.cached = true; throw e; });
    },
    // localStorage xử lý ngay khi nhận lệnh, chỉ câu trả lời là về sau. Nhờ vậy bấm lưu rồi chuyển trang luôn vẫn không mất dữ liệu.
    // Một lệnh hỏng thì bỏ cả nhóm, không để dữ liệu lưu dở dang.
    send: function (calls) {
      if (FAIL === 'save' && calls.some(function (c) { return c.path !== '/session'; })) return reply(null, apiError(500, 'Không lưu được'));
      // Có bài tập hoặc bài nộp: mockapi.io nhận xong mới ghi vào trình duyệt. remote: store.js chờ xong mới gửi lượt sau
      var shared = SERVER ? calls.filter(function (c) { return SHARED.indexOf(table(c)) >= 0; }) : [];
      if (shared.length) {
        var sent = push(shared).then(function () { apply(calls); return reply(true); });
        sent.remote = true;
        return sent;
      }
      try { apply(calls); } catch (e) { return reply(null, e); }
      return reply(true);
    },
    // Lần đầu mở web hoặc bấm "Đặt lại dữ liệu mẫu": ghi cả bộ dữ liệu mẫu
    seed: function (db) { window.localStorage.setItem(KEY, JSON.stringify(db)); },
    clear: function () { window.localStorage.removeItem(KEY); }
  };
})();
