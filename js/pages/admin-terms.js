/* Quản trị viên: Kho từ vựng.
   4 trạng thái, mẫu dòng bảng và hộp thoại viết sẵn trong pages/admin/terms.html.
   Giảng viên dùng chung kho này: TL.db.terms. */
(function () {
  TL.page({
    isEmpty: function () { return !TL.db.terms.length; },
    render: function () { }
  });
})();
