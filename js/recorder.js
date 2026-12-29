/* Thu âm một lượt nói. Trang dùng: pages/student/speaking.html
     var rec = TL.recorder({ state, done, fail });
       state(s)     s = 'idle' | 'starting' | 'on' | 'stopping', để đổi chữ trên nút
       done(url)    thu xong, url là bản thu (chỉ sống trong trang này)
       fail(câu)    không thu được, câu là lời báo để hiện cho người dùng
     rec.start(), rec.stop(), rec.cancel() (bỏ lượt đang thu, không gọi done) */
(function () {
  var TL = (window.TL = window.TL || {});
  var MAX = 30000; // tự dừng sau 30 giây, phòng khi quên bấm dừng

  TL.recorder = function (on) {
    var run = null; // lượt đang thu, null là đang rảnh

    function close(r) { // tắt mic, không thì biểu tượng đang thu cứ sáng trên tab
      clearTimeout(r.timer);
      if (r.stream) r.stream.getTracks().forEach(function (t) { t.stop(); });
    }
    function cancel() {
      var r = run;
      if (!r) return;
      run = null;
      if (r.media && r.media.state !== 'inactive') r.media.stop();
      close(r);
      on.state('idle');
    }
    function stop() {
      if (!run) return;
      if (!run.media) { cancel(); return; } // mic chưa kịp bật
      on.state('stopping');
      if (run.media.state !== 'inactive') run.media.stop();
    }
    function finish(r) {
      close(r);
      if (run !== r) return; // lượt này đã bị bỏ
      run = null;
      on.state('idle');
      on.done(URL.createObjectURL(new Blob(r.parts, { type: r.media.mimeType })));
    }
    function fail(r, message) {
      close(r);
      if (run !== r) return;
      run = null;
      on.state('idle');
      on.fail(message);
    }
    function start() {
      if (run) return;
      if (!navigator.mediaDevices || !window.MediaRecorder) { on.fail('Trình duyệt này không thu âm được. Bạn mở web bằng Chrome hoặc Edge.'); return; }
      var r = run = { parts: [] }; // mỗi lượt một đối tượng riêng, để câu trả lời đến muộn của lượt cũ không lẫn vào lượt mới
      on.state('starting');
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        r.stream = stream;
        if (run !== r) { close(r); return; }
        r.media = new MediaRecorder(stream);
        r.media.ondataavailable = function (e) { r.parts.push(e.data); };
        r.media.onstop = function () { finish(r); };
        r.media.start();
        r.timer = setTimeout(stop, MAX);
        on.state('on');
      }).catch(function (e) {
        fail(r, e.name === 'NotAllowedError' ? 'Trang chưa được phép dùng mic. Bấm biểu tượng ổ khóa cạnh địa chỉ trang, cho phép Micrô rồi thử lại.'
          : e.name === 'NotFoundError' ? 'Máy không có micrô. Cắm tai nghe có mic rồi thử lại.'
          : 'Không bật được mic. Có thể ứng dụng khác đang dùng mic, bạn tắt nó rồi thử lại.');
      });
    }
    return { start: start, stop: stop, cancel: cancel, busy: function () { return !!run; } };
  };
})();
