// Kiểm thử phần tính toán khi soạn câu hỏi (js/questions.js). Chạy: node tools/test-questions.js
const { describe, it } = require('node:test');
const assert = require('node:assert');
global.window = global; global.TL = {};
require('../js/questions.js');
const { remapOptions, pickLine } = global.TL;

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
