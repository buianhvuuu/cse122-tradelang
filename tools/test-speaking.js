// Kiểm tra phần Luyện nói: câu mẫu, file âm thanh và cách so từ máy nghe được. Chạy: node tools/test-speaking.js
const fs = require('fs');
global.window = global;
global.TL = {};
const root = __dirname + '/../';
for (const f of ['dictation.js', 'speaking.js']) eval(fs.readFileSync(root + 'js/' + f, 'utf8'));

let bad = 0;
const ok = (cond, msg) => { if (!cond) { bad++; console.log('FAIL', msg); } };

// Mỗi câu có id riêng, có file âm thanh, và lời khớp với tools/listening.json
const script = JSON.parse(fs.readFileSync(root + 'tools/listening.json', 'utf8'));
const ids = [];
for (const [topic, set] of Object.entries(TL.SPEAKING)) {
  for (const l of [].concat(...Object.values(set))) {
    ids.push(l.id);
    ok(l.en && l.vi, 'thiếu lời ' + l.id);
    ok(fs.existsSync(root + 'audio/' + topic + '/' + l.id + '.mp3'), 'thiếu file âm thanh ' + l.id);
    const clip = script.find(c => c.id === l.id);
    ok(clip && clip.lines[0].text === l.en, 'lời không khớp listening.json ' + l.id);
  }
}
ok(new Set(ids).size === ids.length, 'trùng id');

// So từ: trả về các từ máy chưa nghe ra
const missed = (sentence, heard) => TL.saidWords(sentence, heard).filter(w => !w.ok).map(w => w.text).join(' ');
const CASES = [
  ['Could you give us a five percent discount?', 'could you give us a 5% discount', ''],
  ['Could you give us a five percent discount?', 'could you give us five discount', 'a percent'],
  ['So, we have a deal. I\'ll send you the contract today.', 'so we have a deal I will send you the contract today', ''],
  ['We would like to place an order for eight hundred units.', 'we would like to place an order for 800 units', ''],
  ['We can agree to that on one condition.', 'we can agree to that on 1 condition', ''],
  ['Let me check with my manager and get back to you.', '', 'Let me check with my manager and get back to you.'],
];
for (const [sentence, heard, want] of CASES) ok(missed(sentence, heard) === want, JSON.stringify([sentence, heard, missed(sentence, heard)]));

console.log(bad ? bad + ' lỗi' : 'Đạt hết');
process.exit(bad ? 1 : 0);
