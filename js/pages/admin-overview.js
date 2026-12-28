/* Quản trị viên: Tổng quan hệ thống (Canva PC trang 17, mobile trang 40).
   Khung trang và 4 trạng thái viết sẵn trong pages/admin/overview.html.
   File này chỉ: kiểm tra rỗng + đổ số liệu vào các id và <template>. */
(function () {
  var KINDS = { active: 'ok', pending: 'warn', locked: 'bad' }; // màu nhãn theo trạng thái tài khoản

  // Đếm số người dùng thỏa một điều kiện
  function count(test) { return TL.db.users.filter(test).length; }

  // Xuất danh sách người dùng: mỗi người một dòng. Không xuất trường pass vì đó là mật khẩu
  document.getElementById('btn-export').addEventListener('click', function () {
    var rows = [['Họ tên', 'Email', 'Vai trò', 'Trạng thái', 'Ngày đăng ký']]; // dòng đầu là tên cột
    TL.db.users.forEach(function (u) {
      rows.push([u.name, u.email, TL.roleLabel(u.role), TL.statusLabel(u.status), TL.fmtDate(u.created)]);
    });
    TL.csv.download('nguoi-dung-' + TL.today() + '.csv', rows);
    TL.toast('Đã xuất ' + TL.db.users.length + ' người dùng', 'ok');
  });

  TL.page({
    // Rỗng khi chưa có ai ngoài quản trị viên
    isEmpty: function () {
      return !TL.db.users.some(function (u) { return u.role !== 'admin'; });
    },

    render: function () {
      var users = TL.db.users;
      var stu = count(function (u) { return u.role === 'student'; });
      var tea = count(function (u) { return u.role === 'teacher'; });
      var adm = count(function (u) { return u.role === 'admin'; });

      // 1. Bốn thẻ số liệu
      document.getElementById('st-total').textContent = users.length;
      var from = new Date(TL.today());                    // lùi 7 ngày để có ngày bắt đầu đếm
      from.setDate(from.getDate() - 7);
      var since = from.toISOString().slice(0, 10);        // dạng 2026-12-19, cùng dạng với u.created
      document.getElementById('st-new').textContent = count(function (u) { return u.created >= since; });
      document.getElementById('st-students').textContent = stu;
      document.getElementById('st-teachers').textContent = tea;
      document.getElementById('st-locked').textContent = count(function (u) { return u.status === 'locked'; });

      var waiting = count(function (u) { return u.status === 'pending'; });
      document.getElementById('todo-pending').hidden = !waiting;
      document.getElementById('pending-n').textContent = waiting;

      // 2. Bảng 5 tài khoản đăng ký gần nhất
      var recent = users.slice().sort(function (a, b) { return a.created < b.created ? 1 : -1; }).slice(0, 5);
      TL.fillList(document.getElementById('recent-body'), recent.map(function (u) {
        var row = TL.fromTemplate('tpl-recent', {
          name: u.name, role: TL.roleLabel(u.role), created: TL.fmtDate(u.created)
        });
        row.querySelector('time').dateTime = u.created;
        TL.setBadge(row.querySelector('.badge'), TL.statusLabel(u.status), KINDS[u.status]);
        return row;
      }));

      // 3. Phân bổ vai trò: mỗi vai trò một dòng có thanh phần trăm
      TL.fillList(document.getElementById('dist-list'), [['Sinh viên', stu], ['Giảng viên', tea], ['Quản trị viên', adm]].map(function (r) {
        var li = TL.fromTemplate('tpl-dist', { role: r[0], count: r[1] });
        TL.setBar(li.querySelector('.bar'), r[1] / users.length * 100, '', r[0]);
        return li;
      }));
      document.getElementById('dist-total').textContent = users.length;

      // 4. Năm thao tác mới nhất. TL.log luôn thêm vào đầu mảng nên không cần sắp xếp
      var logs = (TL.db.logs || []).slice(0, 5);
      document.getElementById('log-empty').hidden = logs.length > 0;
      TL.fillList(document.getElementById('log-list'), logs.map(function (x) {
        return TL.fromTemplate('tpl-log', { at: TL.fmtDM(x.at), text: x.by + ' ' + x.action + (x.target ? ' ' + x.target : ''), note: x.note });
      }));
    }
  });
})();
