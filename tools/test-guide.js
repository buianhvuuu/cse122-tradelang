// Kiểm tra trang Hướng dẫn: tên nút in đậm phải có thật trên web, đường dẫn phải mở được, đủ các mục. Chạy: node tools/test-guide.js
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..');
global.window = global; global.TL = {};
eval(fs.readFileSync(R + '/js/guide-data.js', 'utf8'));
const read = f => fs.readFileSync(path.join(R, f), 'utf8');
const files = d => fs.readdirSync(path.join(R, d)).filter(f => /\.(js|html)$/.test(f)).map(f => d + '/' + f);
const clean = s => s.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
// Chữ người dùng nhìn thấy trên trang của từng vai: HTML bỏ thẻ, cộng các chuỗi trong js của vai đó
const shared = ['js/account.js', 'js/ui.js', 'js/page.js', 'js/store.js', 'js/exams.js', 'js/give.js'], common = ['pages/login.html', 'js/pages/auth.js'];
const strings = s => s.replace(/^\s*\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
const seen = {};
['student', 'teacher', 'admin'].forEach(r => {
  const html = files('pages/' + r).concat(common[0]).filter(f => !/guide\.html$/.test(f)).map(f => { const s = read(f); return clean(s) + ' ' + (s.match(/placeholder="[^"]*"/g) || []).join(' '); });
  const js = files('js/pages').filter(f => f.includes('/' + r + '-') || (r === 'teacher' && /glossary-import/.test(f)) || (r === 'student' && /lesson-guide/.test(f))).concat(shared, common[1]).map(f => clean(strings(read(f))));
  seen[r] = html.concat(js).join('\n');
});
let bad = 0, n = 0;
const fail = m => { bad++; console.log('SAI ', m); };
for (const role in TL.GUIDE) {
  const ids = TL.GUIDE[role].map(s => s.id);
  if (new Set(ids).size !== ids.length) fail(role + ': trùng id');
  for (const s of TL.GUIDE[role]) {
    const at = role + ' > ' + s.title;
    if (!s.intro || !(s.faq || (s.steps && s.tips && s.go))) fail(at + ': thiếu nội dung');
    const text = [s.title, s.intro].concat(s.steps || [], s.tips || [], (s.faq || []).flat());
    for (const t of text) {
      if (t.split('**').length % 2 === 0) fail(at + ': lẻ dấu ** ở "' + t + '"');
      for (const m of t.matchAll(/\*\*(.+?)\*\*/g)) {
        n++;
        // giảng viên tạo lớp: phần của admin được nhắc tên trang của giảng viên
        if (!seen[role].includes(m[1]) && !(role === 'admin' && seen.teacher.includes(m[1]))) fail(at + ': không thấy "' + m[1] + '" trên web');
      }
    }
    if (s.go && !fs.existsSync(path.join(R, 'pages', role, s.go[1].split('?')[0]))) fail(at + ': không có trang ' + s.go[1]);
    if (!read('css/theme.css').includes('.i-' + s.icon)) fail(at + ': không có biểu tượng ' + s.icon);
  }
}
console.log(bad ? bad + ' chỗ sai' : 'Đạt hết, đã đối chiếu ' + n + ' tên nút và mục');
process.exit(bad ? 1 : 0);
