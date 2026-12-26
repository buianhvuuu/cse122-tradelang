/* Luyện thi chủ đề Đàm phán hợp đồng.
   Đáp án đúng của câu trắc nghiệm LUÔN viết đầu tiên trong o, web tự đảo thứ tự khi hiện (fixed: true thì giữ nguyên thứ tự, lúc đó a là số thứ tự đáp án đúng).
   Câu viết lại: key là các cách viết được chấp nhận. (a|b) là chọn một, [x] là có cũng được, không có cũng được.
   Mỗi câu gắn với lesson (bài cần ôn) hoặc grammar (thẻ ngữ pháp ở js/exams.js). Cách thêm một đề mới: docs/exams.md */
(function () {
  window.TL.EXAMS.push({
    id: 'nego', topic: 'nego', skill: 'full', name: 'Đề tổng hợp: Đàm phán hợp đồng', minutes: 35,
    parts: [
      {
        id: 'mcq', kind: 'mcq', name: 'Trắc nghiệm', points: 0.25,
        guide: 'Chọn từ hoặc cụm từ đúng nhất để điền vào chỗ trống.',
        qs: [
          { id: 'm1', t: 'Your price is still too high. We will send you a ___ of USD 10.50 per unit this afternoon.',
            o: ['counteroffer', 'penalty', 'breach', 'shipment'], lesson: 'l-15',
            why: 'Chê giá cao rồi đưa ra giá khác thì gọi là "counteroffer" (phản đề nghị). "Penalty" là tiền phạt, "breach" là vi phạm, "shipment" là lô hàng.' },
          { id: 'm2', t: 'If the goods arrive late, the seller must pay a ___ of one percent for each week.',
            o: ['penalty', 'discount', 'deal', 'deadline'], lesson: 'l-17',
            why: 'Giao trễ thì phải nộp tiền phạt: "pay a penalty". Giảm giá là "give a discount", không nói "pay a discount".' },
          { id: 'm3', t: 'The delivery date in this contract is wrong. We need to ___ the contract before we sign it.',
            o: ['amend', 'breach', 'ship', 'attend'], lesson: 'l-18',
            why: '"Amend a contract" là sửa đổi hợp đồng. "Breach a contract" là vi phạm hợp đồng, nghĩa ngược hẳn.' },
          { id: 'm4', t: 'After two hours, the two sides finally agreed ___ a price of eleven dollars.',
            o: ['on', 'with', 'in', 'for'], lesson: 'l-14',
            why: 'Hai bên thống nhất một điều gì thì dùng "agree on". Đồng ý với một người mới dùng "agree with".' },
          { id: 'm5', t: 'If you ___ 500 units, we will give you a five percent discount.',
            o: ['order', 'will order', 'ordered', 'ordering'], grammar: 'cond',
            why: 'Vế có "if" dùng thì hiện tại, vế còn lại mới có "will".' },
          { id: 'm6', t: 'The contract must ___ by both sides before production starts.',
            o: ['be signed', 'sign', 'signed', 'be signing'], grammar: 'passive',
            why: 'Hợp đồng không tự ký, nó được ký. Sau "must" là "be" cộng quá khứ phân từ: "must be signed".' },
          { id: 'm7', t: 'Could you ___ us your delivery terms by Friday?',
            o: ['send', 'to send', 'sending', 'sent'], grammar: 'request',
            why: 'Sau "could you" là động từ nguyên mẫu, không có "to".' },
          { id: 'm8', t: 'We look forward to ___ the contract with you next week.',
            o: ['signing', 'sign', 'signed', 'be signed'], grammar: 'ing',
            why: 'Chữ "to" trong "look forward to" là giới từ, nên động từ phía sau thêm "-ing".' }
        ]
      },
      {
        id: 'cloze', kind: 'mcq', name: 'Đục lỗ', points: 0.25,
        guide: 'Đọc email rồi chọn từ đúng cho từng chỗ trống.',
        text: 'Dear Ms. Hoa,\nThank you {1} your offer of 1 December. We like the quality of your bags, but the price is a little {2} than we expected. We would like to order 800 bags. {3} you lower the price to USD 9 per bag, we will sign the contract this week.\n' +
          'We also need to talk about delivery. The goods must {4} to our warehouse before 15 January, because our new shop opens on 20 January. Our last {5} sent the goods two weeks late, and we lost many customers. For this reason, we would like to add a {6} to the contract: if the goods are late, you reduce the price by one percent for each week.\n' +
          'Please let us know what you think.\nBest regards,\nDavid Park',
        qs: [
          { id: 'c1', o: ['for', 'to', 'about', 'with'], lesson: 'l-15', why: '"Thank you for" cộng điều mình cảm ơn. Đây là câu mở đầu rất hay gặp trong thư trả lời.' },
          { id: 'c2', o: ['higher', 'high', 'highest', 'more high'], grammar: 'compare', why: 'Phía sau có "than" nên phải so sánh hơn. "High" là từ ngắn, thêm "-er", không dùng "more".' },
          { id: 'c3', o: ['If', 'Unless', 'But', 'So'], grammar: 'cond', why: 'Bớt giá là điều kiện để ký, nên dùng "if". "Unless" nghĩa là "nếu không", câu sẽ thành: không bớt giá thì mới ký.' },
          { id: 'c4', o: ['be delivered', 'deliver', 'delivered', 'be delivering'], grammar: 'passive', why: 'Hàng được giao, không tự đi giao. "Must be" cộng quá khứ phân từ.' },
          { id: 'c5', o: ['supplier', 'penalty', 'deadline', 'discount'], lesson: 'l-16', why: 'Bên gửi hàng là nhà cung cấp, "supplier". Ba từ còn lại không phải người hay công ty nên không gửi hàng được.' },
          { id: 'c6', o: ['clause', 'deal', 'shipment', 'supplier'], lesson: 'l-17', why: 'Thứ được thêm vào hợp đồng là một điều khoản, "clause". Sau dấu hai chấm là nội dung của điều khoản đó.' }
        ]
      },
      {
        id: 'reading', kind: 'mcq', name: 'Bài đọc', points: 0.5,
        guide: 'Đọc trích đoạn hợp đồng rồi trả lời câu hỏi. Chỉ dựa vào bài đọc, không suy đoán thêm.',
        text: 'SALES CONTRACT No. 118/2026 (extract)\n' +
          'Clause 3. Price: The unit price is USD 11.50, FOB Hai Phong. The price includes packing. The buyer pays for the sea freight and insurance.\n' +
          'Clause 5. Delivery: The seller must deliver 1,200 units in two shipments. The first shipment of 700 units will leave on 10 February. The second shipment will leave on 10 March.\n' +
          'Clause 6. Payment: The buyer pays thirty percent of the contract value within seven days after both sides sign. The rest must be paid before the second shipment leaves the port.\n' +
          'Clause 8. Late delivery: If a shipment is late, the seller pays a penalty of one percent of the value of that shipment for each full week. The penalty cannot be more than five percent. If a shipment is more than six weeks late, the buyer can cancel the contract.\n' +
          'Clause 11. Changes: Either side can ask to amend this contract. Every change must be made in writing and signed by both sides.',
        qs: [
          { id: 'r1', t: 'How many units are there in the second shipment?', o: ['500', '700', '1,200', '1,900'], lesson: 'l-16',
            why: 'Điều 5: tổng 1,200 chiếc chia hai chuyến, chuyến đầu 700, nên chuyến hai còn 500.' },
          { id: 'r2', t: 'Who pays for the insurance?', o: ['The buyer', 'The seller', 'Both sides', 'The bank'], lesson: 'l-16',
            why: 'Điều 3: "The buyer pays for the sea freight and insurance." Giá FOB chưa gồm hai khoản này.' },
          { id: 'r3', t: 'The first shipment leaves three full weeks late. What does the seller have to pay?',
            o: ['3% of the value of the first shipment', '3% of the value of the whole contract', '5% of the value of the first shipment', 'Nothing'], lesson: 'l-17',
            why: 'Điều 8: mỗi tuần 1%, tính trên giá trị của chính chuyến bị trễ ("that shipment"), không tính trên cả hợp đồng. Mức 5% chỉ là trần.' },
          { id: 'r4', t: 'The two sides can change the contract by phone.', o: ['True', 'False', 'Not given'], fixed: true, a: 1, lesson: 'l-18',
            why: 'Điều 11: mọi thay đổi phải viết ra và có chữ ký hai bên. Bài nói ngược lại nên là False.' },
          { id: 'r5', t: 'The seller gave the buyer a discount for this order.', o: ['True', 'False', 'Not given'], fixed: true, a: 2, lesson: 'l-13',
            why: 'Bài chỉ ghi giá 11.50, không nói giá này đã giảm hay chưa. Bài không nhắc tới thì là Not given, không phải False.' }
        ]
      },
      {
        id: 'rewrite', kind: 'rewrite', name: 'Viết lại câu', points: 0.5,
        guide: 'Viết tiếp câu từ chữ cho sẵn, giữ nguyên nghĩa của câu gốc.',
        qs: [
          { id: 'w1', t: 'Order 1,000 units and we will reduce the price.', start: 'If', grammar: 'cond',
            model: 'If you order 1,000 units, we will reduce the price.',
            key: ['if you (order|buy|purchase) 1000 units [then] we will (reduce|lower|cut) (the|our) price', 'if you (order|buy|purchase) 1000 units [then] the price will be (reduced|lowered|lower)'],
            why: 'Câu gốc là "đặt hàng đi rồi chúng tôi giảm giá". Đổi sang "if" thì vế đầu ở hiện tại, vế sau giữ "will".' },
          { id: 'w2', t: 'The buyer must pay the deposit before Friday.', start: 'The deposit', grammar: 'passive',
            model: 'The deposit must be paid before Friday.',
            key: ['the deposit (must|has to) be paid [by the buyer] before friday', 'the deposit (must|has to) be paid before friday by the buyer'],
            why: 'Đưa "the deposit" lên đầu thì phải chuyển sang bị động: "must be paid". "By the buyer" có cũng được, bỏ cũng được.' },
          { id: 'w3', t: 'Send us the contract today.', start: 'Could', note: 'Viết thành lời đề nghị lịch sự.', grammar: 'request',
            model: 'Could you send us the contract today?',
            key: ['could you [please] [kindly] send us the contract today [please]', 'could you [please] [kindly] send the contract to us today [please]'],
            why: 'Câu gốc nghe như ra lệnh. "Could you" cộng động từ nguyên mẫu thì lịch sự hơn, hợp với thư gửi đối tác.' },
          { id: 'w4', t: 'Our price is lower than their price.', start: 'Their price', grammar: 'compare',
            model: 'Their price is higher than our price.',
            key: ['their price is higher than (our price|ours|our one)', 'their price is not (as|so) low as (our price|ours)'],
            why: 'Đổi chỗ hai bên thì đổi "lower" thành "higher". Giá thì "high" hoặc "low", còn "expensive" dùng cho món hàng.' }
        ]
      },
      {
        id: 'para', kind: 'para', name: 'Paraphrase', points: 1,
        guide: 'Viết lại cả câu bằng lời của bạn, giữ đủ ý. Đổi từ hoặc đổi cấu trúc, đừng chép lại câu gốc. Giảng viên chấm phần này.',
        qs: [
          { id: 'p1', t: 'We cannot accept your price because it is above our budget.', lesson: 'l-13',
            model: ['Your price is too high for our budget, so we have to say no.', 'We are unable to agree to this price. It is more than we can pay.'],
            ideas: [
              ['Không nhận được giá này', /\b(cannot|unable|not able|not (accept|agree|take|buy|pay)|refuse|reject|decline|impossible|say no|turn down)\b/],
              ['Lý do: vượt số tiền mình có', /\b(budget|too (high|much|expensive)|more than|over|above|beyond|exceeds?|afford|higher than)\b/]],
            why: 'Cách làm nhanh: đổi "cannot accept" thành "have to say no", rồi đảo lý do lên trước và nối bằng "so".' },
          { id: 'p2', t: 'If the goods arrive late, you will have to pay a penalty.', lesson: 'l-17',
            model: ['You must pay a fine for late delivery.', 'There is a penalty for you if the shipment is not on time.'],
            ideas: [
              ['Hàng tới trễ', /\b(late|later than|delay(s|ed)?|not (be |arrive |come |delivered |deliver )*on time|after the (deadline|delivery date|due date)|miss(es)? the (deadline|delivery date))\b/],
              ['Bạn phải chịu phạt', /\b(penalt(y|ies)|fines?|fined|penali[sz]ed|charged?|compensat(e|ion)|pay)\b/]],
            why: 'Cách làm nhanh: gom cả vế "if the goods arrive late" thành cụm "for late delivery", và đổi "will have to" thành "must".' }
        ]
      }
    ]
  });
})();
