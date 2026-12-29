/* Luyện nói, chủ đề Đàm phán hợp đồng. Trang dùng: pages/student/speaking.html
     repeat: nghe câu mẫu rồi nói theo
     ask:    nghe khách hỏi rồi tự trả lời, xong mới xem câu gợi ý
   File âm thanh ở audio/<chủ đề>/<id>.mp3, tạo từ tools/listening.json (cùng id).
   Sửa lời ở đây thì phải tạo lại file âm thanh cho khớp.
   Không dùng câu của đề Luyện nghe và Luyện viết, không thì trang này thành chỗ xem trước đáp án. */
(function () {
  var TL = (window.TL = window.TL || {});

  TL.SPEAKING = {
    nego: {
      repeat: [
        { id: 'say1', en: 'Could you give us a five percent discount?', vi: 'Bên bạn giảm cho chúng tôi 5% được không?', tip: '"Could you" nói liền thành "cu-dju".' },
        { id: 'say2', en: 'That sounds a little expensive for a first order.', vi: 'Với đơn đầu tiên thì giá đó nghe hơi cao.', tip: 'Nhấn vào "expensive" và "first order", "for a" đọc lướt.' },
        { id: 'say3', en: 'We can agree to that on one condition.', vi: 'Chúng tôi đồng ý được, với một điều kiện.', tip: 'Nhấn "one condition". Nói xong chờ một nhịp để bên kia hỏi điều kiện gì.' },
        { id: 'say4', en: 'Let me check with my manager and get back to you.', vi: 'Để tôi hỏi lại quản lý rồi báo bạn sau.', tip: '"Get back to you" nói liền một hơi.' },
        { id: 'say5', en: 'We would like to place an order for eight hundred units.', vi: 'Chúng tôi muốn đặt 800 chiếc.', tip: '"Would like to" lịch sự hơn "want to".' },
        { id: 'say6', en: 'So, we have a deal. I\'ll send you the contract today.', vi: 'Vậy là chốt nhé. Hôm nay tôi gửi hợp đồng.', tip: 'Đừng nuốt âm cuối: "deal", "send", "contract".' }
      ],
      ask: [
        { id: 'ask1', en: 'Your price is a bit high. Can you do any better?', vi: 'Giá bên bạn hơi cao. Bớt thêm được không?', you: 'Bạn là người bán. Trả lời khách.',
          answers: ['We can give you a five percent discount if you order today.', 'I understand, but our price includes packing.'] },
        { id: 'ask2', en: 'How soon can you deliver eight hundred units?', vi: 'Nhanh nhất bao giờ bên bạn giao được 800 chiếc?', you: 'Bạn là người bán. Trả lời khách.',
          answers: ['About three weeks after we receive your order.', 'We can send the first half in ten days, if that helps.'] },
        { id: 'ask3', en: 'Could we pay thirty days after delivery?', vi: 'Chúng tôi trả tiền sau khi giao hàng 30 ngày được không?', you: 'Bạn là người bán. Trả lời khách.',
          answers: ['I\'m afraid we need a thirty percent deposit first.', 'We can do that from your second order.'] },
        { id: 'ask4', en: 'What happens if the shipment is late?', vi: 'Nếu hàng giao trễ thì sao?', you: 'Bạn là người bán. Trả lời khách.',
          answers: ['We will call you at once and give you a new date.', 'It\'s in the contract: we pay a fee for every week of delay.'] }
      ]
    }
  };
})();
