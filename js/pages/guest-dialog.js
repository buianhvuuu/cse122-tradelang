/* Khách xem thử 4 câu đầu của một hội thoại mẫu (chỉ đọc) */
(function () {
  function sample() { return TL.dialog('d-1') || TL.db.dialogs[0]; }

  TL.page({
    isEmpty: function () { return !sample(); },
    render: function () {
      var d = sample();
      var topic = TL.topic(d.topic);
      document.getElementById('dlg-topic').textContent = topic ? topic.name : '';
      document.getElementById('dlg-title').textContent = d.name;
      var rows = d.turns.slice(0, 4).map(function (t) {
        var buyer = t.r === 'B';
        var li = TL.fromTemplate('tpl-turn', { who: buyer ? 'Người mua' : 'Người bán', en: t.en, vi: t.vi });
        li.querySelector('[data-say]').dataset.say = t.en;
        if (buyer) li.classList.add('me');
        return li;
      });
      document.getElementById('dlg-count').textContent = 'Xem thử ' + rows.length + ' trên ' + d.turns.length + ' câu';
      TL.fillList(document.getElementById('chat'), rows);
    }
  });
})();
