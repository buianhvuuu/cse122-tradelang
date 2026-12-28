// Kiểm thử phần tính toán khi soạn câu hỏi (js/questions.js). Chạy: node tools/test-questions.js
const { describe, it } = require('node:test');
const assert = require('node:assert');
global.window = global; global.TL = {};
require('../js/questions.js');
const { remapOptions, pickLine, remark } = global.TL;

describe('remapOptions', () => {
  const old = ['A', 'B', 'C'];
  it('đảo thứ tự: số đi theo chữ', () => assert.deepStrictEqual(remapOptions(old, ['C', 'B', 'A'], [0, 2]), { 0: 2, 2: 0 }));
  it('sửa chính tả tại chỗ: giữ nguyên số', () => assert.deepStrictEqual(remapOptions(old, ['A', 'Bee', 'C'], [1]), { 1: 1 }));
  it('thêm đáp án lên đầu', () => assert.deepStrictEqual(remapOptions(old, ['D', 'A', 'B', 'C'], [0]), { 0: 1 }));
  it('bỏ đáp án chưa ai chọn thì được', () => assert.deepStrictEqual(remapOptions(old, ['A', 'B'], [0, 1]), { 0: 0, 1: 1 }));
  it('số ở dạng chuỗi (nút radio trả về chuỗi)', () => assert.deepStrictEqual(remapOptions(old, ['B', 'A', 'C'], ['1']), { 1: 0 }));
  it('chưa ai chọn: danh sách nào cũng được', () => assert.deepStrictEqual(remapOptions(old, ['X', 'Y'], []), {}));
  it('bỏ đáp án đã có người chọn: từ chối', () => assert.strictEqual(remapOptions(old, ['A', 'B'], [2]), null));
  it('vừa đảo vừa sửa chữ: từ chối, không đoán', () => assert.strictEqual(remapOptions(old, ['C', 'B', 'Aa'], [0]), null));

  const vi = ['báo giá', 'hóa đơn', 'lô hàng'];
  it('sửa lỗi gõ tiếng Việt', () => assert.deepStrictEqual(remapOptions(['báo gia', 'hóa dơn'], vi.slice(0, 2), [0, 1]), { 0: 0, 1: 1 }));
  it('đảo 2 chữ cái cạnh nhau (recieve)', () => assert.deepStrictEqual(remapOptions(['recieve', 'send'], ['receive', 'send'], [0]), { 0: 0 }));
  it('chỉ đổi hoa thường và khoảng trắng', () => assert.deepStrictEqual(remapOptions(['INVOICE  NOTE'], ['invoice note'], [0]), { 0: 0 }));
  it('thay hết bằng chữ mới, giữ số dòng: từ chối', () => assert.strictEqual(remapOptions(vi, ['táo', 'cam', 'chuối'], [0]), null));
  it('đổi sang nghĩa ngược lại: từ chối', () => assert.strictEqual(remapOptions(['có', 'chưa'], ['không', 'chưa'], [0]), null));
  it('đáp án một chữ cái đổi sang chữ khác: từ chối', () => assert.strictEqual(remapOptions(old, ['A', 'X', 'C'], [1]), null));
  it('đổi con số (10% thành 15%): từ chối', () => assert.strictEqual(remapOptions(['10%', '5%'], ['15%', '5%'], [0]), null));
  it('thêm một chữ số, bỏ dấu thập phân: từ chối', () => {
    assert.strictEqual(remapOptions(['500 units', 'x'], ['5000 units', 'x'], [0]), null);
    assert.strictEqual(remapOptions(['1.5%', 'x'], ['15%', 'x'], [0]), null);
  });
  it('sửa chữ mà giữ nguyên số thì được', () => assert.deepStrictEqual(remapOptions(['giảm 10% đơn giá', 'x'], ['giảm 10% đơn giá.', 'x'], [0]), { 0: 0 }));
  it('thay đáp án chưa ai chọn thì được', () => assert.deepStrictEqual(remapOptions(vi, ['báo giá', 'táo', 'cam'], [0]), { 0: 0 }));
  it('số đáp án đã chọn không tồn tại: từ chối', () => {
    assert.strictEqual(remapOptions(old, ['A', 'B', 'C'], [9]), null);
    assert.strictEqual(remapOptions(old, ['A', 'B', 'C'], ['abc']), null);
  });
});

describe('pickLine', () => {
  it('dòng bình thường', () => assert.deepStrictEqual(pickLine('Một\nHai\nBa', 2), { options: ['Một', 'Hai', 'Ba'], answer: 1 }));
  it('dòng trống ở giữa không làm lệch', () => assert.deepStrictEqual(pickLine('Một\n\nHai\nBa', 3), { options: ['Một', 'Hai', 'Ba'], answer: 1 }));
  it('cắt khoảng trắng thừa, nhận số dạng chuỗi', () => assert.deepStrictEqual(pickLine('  Một \r\n Hai ', '2'), { options: ['Một', 'Hai'], answer: 1 }));
  for (const [name, line] of [['dòng trống', 2], ['số 0', 0], ['số âm', -1], ['quá số dòng', 9], ['số lẻ', 1.5], ['để trống', ''], ['chữ', 'abc']]) {
    it('từ chối ' + name, () => assert.strictEqual(pickLine('Một\n\nHai', line).answer, -1));
  }
  it('ô đáp án rỗng', () => assert.deepStrictEqual(pickLine('', 1), { options: [], answer: -1 }));
});

describe('remark', () => {
  const sub = (o) => Object.assign({ auto: 4, score: 5.5, given: { m: 1.5 } }, o);
  const run = (s, auto, total, hand) => [remark(s, auto, total, hand), s.score, s.auto, s.given];
  it('đổi đáp án đúng: điểm đi theo, giữ điểm tự luận', () => assert.deepStrictEqual(run(sub(), 2, 6, { m: 2 }), [true, 3.5, 2, { m: 1.5 }]));
  it('đề không đổi: không báo thay đổi', () => assert.deepStrictEqual(run(sub(), 4, 6, { m: 2 }), [false, 5.5, 4, { m: 1.5 }]));
  it('giữ phần giảng viên chỉnh tay', () => assert.strictEqual(run(sub({ score: 6 }), 2, 6, { m: 2 })[1], 4));
  it('xóa câu tự luận: bớt đúng điểm đã cho', () => assert.deepStrictEqual(run(sub(), 4, 4, {}), [true, 4, 4, {}]));
  it('giảm điểm câu tự luận: điểm đã cho không vượt mức mới', () => assert.deepStrictEqual(run(sub(), 4, 5, { m: 1 }), [true, 5, 4, { m: 1 }]));
  it('không vượt tổng điểm, không âm', () => {
    assert.strictEqual(run(sub(), 6, 6, { m: 2 })[1], 6);
    assert.strictEqual(run(sub({ score: 1, given: {} }), 0, 6, {})[1], 0);
  });
  it('bài chờ chấm: chỉ cập nhật phần máy', () => assert.deepStrictEqual(run(sub({ score: null, given: undefined }), 2, 6, { m: 2 }), [false, null, 2, undefined]));
  it('dữ liệu cũ thiếu auto: không đoán, giữ nguyên điểm', () => {
    const s = { score: 3 };
    assert.strictEqual(remark(s, 2, 6, {}), false);
    assert.deepStrictEqual(s, { score: 3, auto: 2 });
  });
});
