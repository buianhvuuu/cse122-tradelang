/* Luyện thi chủ đề Đàm phán hợp đồng.
   Đáp án đúng của câu trắc nghiệm LUÔN viết đầu tiên trong o, web tự đảo thứ tự khi hiện (fixed: true thì giữ nguyên thứ tự, lúc đó a là số thứ tự đáp án đúng).
   Câu viết lại và câu điền: key là các cách viết được chấp nhận. (a|b) là chọn một, [x] là có cũng được, không có cũng được.
   Mỗi câu gắn với lesson (bài cần ôn) hoặc grammar (thẻ ngữ pháp ở js/exams.js). Cách thêm một đề mới: docs/exams.md
   plays: số lần được nghe mỗi file khi làm đề. dict: ghi chú cho phần chép chính tả, mỗi câu [nghĩa, chỗ khó nghe, tên riêng].
   Lời trong bài nghe (script) phải khớp file âm thanh. Nguồn tạo âm thanh: tools/listening.json */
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

  // ---------- Luyện nghe ----------
  window.TL.EXAMS.push({
    id: 'nego-listen', topic: 'nego', skill: 'listen', name: 'Luyện nghe: Đàm phán hợp đồng', minutes: 0, plays: 2,
    parts: [
      {
        id: 'reply', kind: 'mcq', name: 'Nghe câu hỏi, chọn câu đáp', dictName: 'Câu hỏi ngắn', points: 1,
        dict: [
          ['Vậy bên bạn có thể cho giá tốt hơn không?', '"Could you" nói liền thành "cu-dju". "Give us a" dính vào nhau, chữ "a" rất nhẹ.'],
          ['Khi nào thì chúng tôi nhận được lô hàng?', '"When can we" nói lướt, "can" chỉ còn "kần". Chữ được nhấn là "expect" và "shipment".'],
          ['Và ai sẽ ký hợp đồng?', '"Who\'s going to" nói nhanh thành "hu-z gơn-nờ". Viết "going to", dạng "gonna" chỉ dùng khi nói.']],
        guide: 'Bấm nghe từng câu rồi chọn câu trả lời hợp nhất.',
        qs: [
          { id: 'a1', audio: 's1.mp3', say: 'So, could you give us a better price?', o: ['Yes, if you order more than 500 units.', 'Yes, the goods arrived yesterday.', 'The price list is on your desk.'], lesson: 'l-13',
            why: 'Người hỏi xin giảm giá, nên câu đáp phải nói có giảm hay không, thường kèm điều kiện. Câu có chữ "price" chưa chắc là câu đúng.' },
          { id: 'a2', audio: 's2.mp3', say: 'When can we expect the shipment?', o: ['By the end of next week.', 'At the port in Hai Phong.', 'It is a shipment of green tea.'], lesson: 'l-15',
            why: 'Nghe được chữ đầu "When" là biết phải trả lời thời gian. "At the port" trả lời cho "Where".' },
          { id: 'a3', audio: 's3.mp3', say: 'And who\'s going to sign the contract?', o: ['Our director, Ms. Park.', 'On Friday morning.', 'Yes, it has ten pages.'], lesson: 'l-13',
            why: '"Who" hỏi người. "On Friday morning" trả lời cho "When". Câu hỏi có từ để hỏi thì không đáp bằng "Yes" hay "No".' }
        ]
      },
      {
        id: 'talk', kind: 'mcq', name: 'Hội thoại', points: 1, audio: 'call.mp3',
        dict: [
          ['Chào anh Brown. Cảm ơn anh đã gửi mẫu hàng!', '"Thanks for" nói liền, "for" chỉ còn "fờ".', 'Mr. Brown'],
          ['Chúng tôi rất thích mẫu túi, nhưng 12 đô la thì hơi cao.', '"But" và "well" kéo dài vì người nói đang lựa lời. "Is a bit" nối thành "i-zơ-bít".'],
          ['Tôi hiểu. Vậy chị định lấy bao nhiêu?', '"Were" đọc rất nhẹ, "thinking of" nối thành "thinking-gợv".'],
          ['Khoảng 600 cái, cho đơn đầu tiên.', '"For the first order": "for the" lướt qua, nhấn vào "first order".'],
          ['600 à. Tôi có thể để giá 11,50.', '"Eleven fifty" là 11,50 đô la. Khi trả giá người ta bỏ chữ "dollars".'],
          ['Vấn đề là chúng tôi có một chào giá khác, 11 đô.', '"We\'ve got another offer at eleven": "got another" nối, "t" nghe như "đ". Chữ "\'ve" gần như mất.'],
          ['Vâng, nhưng giá đó có gồm đóng gói không? Vì giá bên tôi thì có.', '"Does that include": hai chữ "t" và "i" nối liền. "Does" ở cuối câu thì nhấn rõ.'],
          ['Thế này nhé. Nếu chị lấy 1.000 cái, tôi để giá 11 đô.', '"Tell you what" là câu mở đầu một đề nghị. "I\'ll" ngắn, nghe gần như "ồl".'],
          ['Ồ, lúc này 1.000 cái thì nhiều quá. 800 cái thì sao?', '"A thousand\'s" là "a thousand is". "What about" nối thành "wa-đờ-bao".'],
          ['800 à. Được rồi. Vậy chốt 11,20 nhé, nếu chị trả tiền cọc trong tuần này.', '"Eleven twenty" là 11,20 đô la. "If you can" lướt nhanh, nhấn vào "deposit" và "this week".'],
          ['Vâng, được đấy! Anh gửi hợp đồng cho tôi hôm nay được không?', '"That works" nghĩa là đồng ý. "Could you" lại thành "cu-dju".'],
          ['Tất nhiên rồi. Chị sẽ nhận được trước 5 giờ.', '"You\'ll have it" nối thành "diu-ha-vịt".'],
          ['Tuyệt. Cảm ơn anh nhiều!', '"Thanks a lot" nối thành "thanh-xờ-lót".']],
        guide: 'Người mua và người bán đang trả giá. Đọc câu hỏi trước, rồi mới bấm nghe.',
        script: [
          ['Người mua', 'Hi, Mr. Brown. Thanks for sending those samples!', 0],
          ['Người mua', 'We really like the bags, but... well, twelve dollars is a bit too high for us.', 2.8],
          ['Người bán', 'Right, I see. So how many were you thinking of?', 7.1],
          ['Người mua', 'Um, about six hundred, for the first order.', 9.81],
          ['Người bán', 'Six hundred... OK. I could do eleven fifty.', 12.32],
          ['Người mua', 'Hmm. The thing is, we\'ve got another offer at eleven.', 15.91],
          ['Người bán', 'Sure, but does that include packing? Because ours does.', 18.87],
          ['Người bán', 'Tell you what. If you take a thousand, I\'ll give you eleven.', 22.26],
          ['Người mua', 'Oh, a thousand\'s too many for us right now. What about eight hundred?', 25.58],
          ['Người bán', 'Eight hundred... All right. Let\'s say eleven twenty, if you can pay the deposit this week.', 29.43],
          ['Người mua', 'Yeah, that works! Could you send me the contract today?', 35],
          ['Người bán', 'Of course. You\'ll have it before five.', 37.63],
          ['Người mua', 'Great. Thanks a lot!', 39.52]],
        qs: [
          { id: 'b1', t: 'What is the buyer\'s problem at the beginning?', o: ['The price is too high.', 'The samples are bad.', 'The delivery is too slow.', 'The bags are too small.'], lesson: 'l-13',
            why: 'Câu thứ hai: "We really like the bags, but... well, twelve dollars is a bit too high for us." Sau chữ "but" mới là điều người nói muốn nhấn.' },
          { id: 'b2', t: 'How many bags will the buyer order in the end?', o: ['800', '600', '1,000', '500'], lesson: 'l-13',
            why: 'Có ba con số: 600 lúc đầu, 1,000 người bán gợi ý, 800 là số cuối cùng hai bên chốt. Câu hỏi có "in the end" thì phải nghe tới cuối.' },
          { id: 'b3', t: 'What price do they agree on?', o: ['$11.20', '$11.00', '$11.50', '$12.00'], lesson: 'l-14',
            why: '"Let\'s say eleven twenty." Người Anh, người Mỹ hay đọc giá gọn như vậy: eleven twenty là 11.20.' },
          { id: 'b4', t: 'What does the buyer have to do this week?', o: ['Pay the deposit', 'Visit the factory', 'Pay for the packing', 'Send the samples back'], lesson: 'l-14',
            why: 'Điều kiện nằm sau chữ "if": "if you can pay the deposit this week".' }
        ]
      },
      {
        id: 'note', kind: 'fill', name: 'Lời nhắn điện thoại', points: 1, audio: 'message.mp3',
        dict: [
          ['Chào cô Lan. Tôi là Peter Clark ở Harbour Supplies.', 'Đây là giọng Anh, chữ "r" cuối "here" và "Harbour" không đọc ra.', 'Ms. Lan, Peter Clark, Harbour Supplies'],
          ['Tôi gọi về đơn đặt hàng số 417 của cô.', 'Số đơn đọc rời từng chữ số. Gõ 417 hay "four one seven" đều được.'],
          ['Tôi e là lô hàng thứ hai sẽ bị trễ. Một máy bên tôi đang hỏng.', '"I\'m afraid" báo trước tin xấu. "Shipment\'s" là "shipment is". "One of our" nối liền.'],
          ['Nên ngày giao mới là 18 tháng 3, không phải ngày 11.', '"Eighteenth" có âm "th" rất nhẹ ở cuối. "Of" chỉ còn "ợv".'],
          ['Và tất nhiên, chúng tôi sẽ trả 1% tiền phạt như đã thỏa thuận.', '"As we agreed" nối thành "ơz-uy-ờ-grid".'],
          ['À, còn một việc nữa. Tàu sẽ cập cảng Đà Nẵng, không phải Hải Phòng.', '"Going to arrive at" nói liền một hơi, "at" rất nhẹ.', 'Da Nang, Hai Phong'],
          ['Cô gọi lại cho tôi trước trưa mai được không? Cảm ơn cô. Chào cô.', '"Call me back" nhấn ở "back". "Could you" thành "cu-dju".']],
        guide: 'Nghe lời nhắn của nhà cung cấp và điền vào phiếu ghi. Viết ngắn, số thì viết bằng chữ số.',
        script: [
          ['Peter Clark', 'Hello, Ms. Lan. It\'s Peter Clark here, from Harbour Supplies.', 0],
          ['Peter Clark', 'I\'m calling about your purchase order, number four one seven.', 4.31],
          ['Peter Clark', 'I\'m afraid the second shipment\'s going to be late. One of our machines isn\'t working.', 8.69],
          ['Peter Clark', 'So, the new delivery date is the eighteenth of March, not the eleventh.', 14.21],
          ['Peter Clark', 'And of course, we\'ll pay the one percent penalty, as we agreed.', 19.18],
          ['Peter Clark', 'Oh, and one more thing. The ship\'s going to arrive at Da Nang now, not Hai Phong.', 23.78],
          ['Peter Clark', 'Could you call me back before noon tomorrow? Thanks. Bye.', 29.43]],
        qs: [
          { id: 'd1', t: 'Purchase order number: ___', model: '417', key: ['417', '4 1 7', 'no 417', 'number 417'], lesson: 'l-16', why: 'Số đơn hàng đọc từng chữ số: "four one seven".' },
          { id: 'd2', t: 'New delivery date: ___', model: '18 March', key: ['[the] (18|18th|eighteenth) [of] march', 'march [the] (18|18th|eighteenth)', '18 (3|03)'], lesson: 'l-15',
            why: '"The eighteenth of March, not the eleventh." Người nói nhắc cả ngày cũ để đính chính, ngày đứng sau "not" là ngày sai.' },
          { id: 'd3', t: 'The ship will arrive at: ___', model: 'Da Nang', key: ['[port of] da nang [port]', '[port of] danang [port]', 'da nang city'], lesson: 'l-15', why: '"Arrive at Da Nang now, not Hai Phong." Lại là kiểu đính chính: ý đúng đứng trước "not".' }
        ]
      }
    ]
  });

  // ---------- Luyện đọc ----------
  window.TL.EXAMS.push({
    id: 'nego-read', topic: 'nego', skill: 'read', name: 'Luyện đọc: Đàm phán hợp đồng', minutes: 0,
    parts: [
      {
        id: 'letter', kind: 'mcq', name: 'Thư trả giá', points: 1.25,
        guide: 'Đọc email rồi trả lời câu hỏi.',
        text: 'Subject: Your order for 2,000 boxes of green tea\nDear Mr. Sato,\nThank you for your email of 3 March. We are glad that your customers like our tea.\n' +
          'You asked for a ten percent discount. I am sorry, but we cannot go that far, because the cost of packing has gone up this year. However, we do not want to lose your order, so I have two suggestions.\n' +
          'Option 1: We give you six percent off if you order 2,500 boxes instead of 2,000.\nOption 2: You keep the order at 2,000 boxes, and we give you four percent off if you pay the full amount before shipment.\n' +
          'In both cases, the tea will leave Hai Phong ten days after we receive your purchase order. Please let me know your choice by 12 March, because our prices will change after that date.\nKind regards,\nNguyen Mai\nSales Manager',
        qs: [
          { id: 'e1', t: 'Why did Ms. Mai write this email?', o: ['To suggest two ways to get a lower price', 'To say that she does not want the order', 'To ask Mr. Sato to pay an old invoice', 'To say sorry for a late delivery'], lesson: 'l-15',
            why: 'Từ chối mức 10% xong, thư đưa ngay "two suggestions". Phần đó chiếm gần hết thư nên là mục đích chính.' },
          { id: 'e2', t: 'What does "we cannot go that far" mean here?', o: ['We cannot give such a big discount.', 'We cannot ship to a place so far away.', 'We cannot travel to meet you.', 'We cannot wait for such a long time.'], lesson: 'l-14',
            why: 'Câu ngay trước nói về mức giảm 10%, nên "that far" là mức giảm đó, không phải khoảng cách. Gặp cụm lạ thì đọc câu đứng trước nó.' },
          { id: 'e3', t: 'Mr. Sato wants exactly 2,000 boxes and a lower price. What must he do?', o: ['Pay the full amount before shipment', 'Order 500 more boxes', 'Wait until after 12 March', 'Pay for the packing'], lesson: 'l-14',
            why: 'Giữ nguyên 2,000 hộp là Option 2, điều kiện là "pay the full amount before shipment".' },
          { id: 'e4', t: 'When will the tea leave Hai Phong?', o: ['Ten days after the purchase order arrives', 'On 12 March', 'Ten days after the payment arrives', 'On 3 March'], lesson: 'l-16',
            why: '"Ten days after we receive your purchase order." Mốc tính là đơn đặt hàng, không phải lúc trả tiền.' }
        ]
      },
      {
        id: 'amend', kind: 'mcq', name: 'Phụ lục hợp đồng', points: 1.25,
        guide: 'Văn bản này được ký sau email ở phần trước. Câu đầu tiên cần đọc cả hai bài.',
        text: 'AMENDMENT No. 1 TO CONTRACT No. 77/2026\nBoth sides agree to amend the contract as follows:\n1. Quantity: 2,500 boxes instead of 2,000 boxes.\n2. Price: The discount is six percent.\n' +
          '3. Deadline: The seller must ship the goods before 25 March. If the seller misses this deadline, the penalty is two percent of the contract value for each week.\n' +
          '4. Inspection: The buyer can check the goods at the seller\'s warehouse before shipment. The buyer pays for this inspection.\nAll other clauses of the contract stay the same.',
        qs: [
          { id: 'f1', t: 'Which option from the email did Mr. Sato choose?', o: ['Option 1', 'Option 2'], fixed: true, a: 0, lesson: 'l-18',
            why: 'Phụ lục ghi 2,500 hộp và giảm 6%, khớp với Option 1. Bài đọc đôi hay hỏi kiểu này: tìm con số có ở cả hai bài.' },
          { id: 'f2', t: 'If the goods are shipped on 10 April, the seller has to pay a penalty.', o: ['True', 'False', 'Not given'], fixed: true, a: 0, lesson: 'l-17',
            why: 'Hạn là trước 25 March. Giao ngày 10 April là trễ hơn hai tuần, nên phải chịu phạt theo điều 3.' },
          { id: 'f3', t: 'The seller pays for the inspection.', o: ['True', 'False', 'Not given'], fixed: true, a: 1, lesson: 'l-18',
            why: 'Điều 4 ghi "The buyer pays for this inspection". Bài nói ngược lại nên là False.' },
          { id: 'f4', t: 'The buyer has already checked the goods.', o: ['True', 'False', 'Not given'], fixed: true, a: 2, lesson: 'l-18',
            why: 'Bài chỉ nói người mua được quyền kiểm tra ("can check"), không nói đã kiểm tra hay chưa.' }
        ]
      }
    ]
  });

  // ---------- Luyện viết ----------
  window.TL.EXAMS.push({
    id: 'nego-write', topic: 'nego', skill: 'write', name: 'Luyện viết: Đàm phán hợp đồng', minutes: 0,
    parts: [
      {
        id: 'lines', kind: 'rewrite', name: 'Câu hay dùng trong thư', points: 1,
        guide: 'Viết tiếp câu từ chữ cho sẵn, giữ nguyên nghĩa. Bốn câu này dùng lại được ở phần viết email.',
        qs: [
          { id: 'g1', t: 'You must sign both copies of the contract.', start: 'Both copies of the contract', grammar: 'passive', model: 'Both copies of the contract must be signed.',
            key: ['both copies of the contract (must|have to) be signed [by you]'], why: 'Đưa bản hợp đồng lên đầu thì dùng bị động "must be signed". Trong thư, cách này đỡ nghe như ra lệnh cho người nhận.' },
          { id: 'g2', t: 'We can deliver next week, but you must confirm today.', start: 'If', grammar: 'cond', model: 'If you confirm today, we can deliver next week.',
            key: ['if you confirm [the order|it] today [then] we (can|will) deliver [the goods] next week', 'if you confirm [it] today [then] we will be able to deliver [the goods] next week'], why: 'Việc khách phải làm đưa vào vế "if", thì hiện tại, không có "will".' },
          { id: 'g3', t: 'Tell us your delivery date.', start: 'Could', grammar: 'request', model: 'Could you tell us your delivery date?',
            key: ['could you [please] [kindly] (tell us|let us know) your delivery date [please]', 'could you [please] tell us (the delivery date|when you can deliver) [please]'], why: 'Sau "could you" là động từ nguyên mẫu. Cuối câu nhớ dấu hỏi.' },
          { id: 'g4', t: 'We are waiting for your reply.', start: 'We look forward to', grammar: 'ing', model: 'We look forward to receiving your reply.',
            key: ['we look forward to (hearing from you|receiving your reply|getting your reply|your reply) [soon]'], why: 'Đây là câu kết thư quen thuộc nhất. Sau "look forward to" là danh từ hoặc động từ thêm "-ing".' }
        ]
      },
      {
        id: 'mail', kind: 'para', name: 'Viết email trả giá', points: 6,
        guide: 'Viết một email hoàn chỉnh, 60 đến 80 từ. Giảng viên chấm phần này.',
        qs: [
          { id: 'h1', email: true, min: 60, max: 80, lesson: 'l-15',
            t: 'Bạn là Lan, nhân viên mua hàng của ABC Trading. Mr. Brown vừa báo giá 12 đô một chiếc túi. Viết email trả lời Mr. Brown.',
            ideas: [
              ['Cảm ơn về báo giá', /\bthank(s| you)\b/],
              ['Nói giá hơi cao so với ngân sách', /\b(too|a (little|bit)|quite|slightly|rather) (high|higher|expensive|much)\b|\b(over|above|higher than|more than|beyond) (our|the|my) budget\b|\bhigher than\b/],
              ['Đề nghị giá 11 đô', /\b(11|eleven)\b/],
              ['Nói sẽ đặt 800 chiếc', /\b(800|eight hundred)\b/],
              ['Hỏi ngày giao hàng', /\b(delivery (date|time)|when (can|could|will|would) you (deliver|ship|send)|how (long|soon)|deliver(ed)? (by|before))\b/],
              ['Kết thư lịch sự', /\b(look(ing)? forward|(best|kind|warm) regards|regards|yours|sincerely)\b/]],
            model: ['Dear Mr. Brown,\nThank you for your quotation. We like the quality of your bags very much. However, twelve dollars is a little higher than our budget.\nCould you offer us USD 11 per bag if we order 800 bags? We plan to buy more next year if the first order goes well.\nCould you also tell us your earliest delivery date?\nWe look forward to hearing from you.\nBest regards,\nLan'],
            why: 'Thư mẫu đi theo thứ tự: cảm ơn, nêu vấn đề, đề nghị kèm điều kiện, hỏi ngày giao, kết thư. Mỗi đoạn một ý nên người đọc không phải tìm.' }
        ]
      }
    ]
  });
})();
