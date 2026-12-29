// Kiểm tra phần Luyện nói: câu mẫu, file âm thanh và cách so từ máy nghe được. Chạy: node tools/test-speaking.js
const fs = require('fs');
global.window = global;
global.TL = {};
const root = __dirname + '/../';
for (const f of ['dictation.js', 'speaking.js', 'sounds.js', 'mouth.js', 'data.js', 'dictionary.js']) eval(fs.readFileSync(root + 'js/' + f, 'utf8'));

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

// Bảng âm: 40 âm, không trùng, và đọc được mọi phiên âm đang có trong web
ok(TL.SOUNDS.length === 40 && new Set(TL.SOUNDS.map(x => x.s)).size === 40, 'bảng âm phải có 40 âm khác nhau');
const all = Object.values(TL.IPA).concat(Object.values(TL.DICT).map(d => d[1]));
for (const ipa of all) {
  const unknown = [];
  TL.soundsOf(ipa, unknown);
  ok(!unknown.length, ipa + ' có ký tự lạ: ' + unknown.join(' '));
}
// Từ ví dụ của mỗi âm (nếu web có phiên âm) phải chứa đúng âm đó
for (const x of TL.SOUNDS) {
  const ipa = TL.IPA[x.ex] || (TL.DICT[x.ex] || [])[1];
  if (ipa) ok(TL.soundsOf(ipa).some(t => t.s === x.s), 'từ ví dụ ' + x.ex + ' ' + ipa + ' không có /' + x.s + '/');
}
const read = ipa => TL.soundsOf(ipa).map(t => t.s || t.mark || ' ').join('|');
ok(read('/ˈpraɪs lɪst/') === 'ˈ|p|r|aɪ|s| |l|ɪ|s|t', read('/ˈpraɪs lɪst/'));
ok(read('/tʃeɪndʒ/') === 'tʃ|eɪ|n|dʒ', read('/tʃeɪndʒ/'));
ok(read('') === '' && read(undefined) === '', 'chuỗi rỗng');
ok(read('/q7/') === '', 'ký tự lạ bị bỏ qua');

// Hình miệng: âm nào cũng ra hình toàn số, thời gian tăng dần
for (const x of TL.SOUNDS) {
  const line = TL.mouth.timeline([x.s], 1);
  ok(line.spans.length === 1 && line.end > 180, 'không có thời lượng ' + x.s);
  line.frames.forEach((f, i) => {
    ok(Object.values(f.shape).every(Number.isFinite), 'hình hỏng ' + x.s);
    ok(!i || f.t >= line.frames[i - 1].t, 'thời gian lùi ' + x.s);
  });
}
ok(TL.mouth.timeline([], 1).spans.length === 0, 'không có âm thì không có đoạn nào');
ok(TL.mouth.timeline(['không có'], 1).spans.length === 0, 'âm lạ bị bỏ qua');

console.log(bad ? bad + ' lỗi' : 'Đạt hết');
process.exit(bad ? 1 : 0);
