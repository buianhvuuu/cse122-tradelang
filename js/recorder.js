/* Thu âm một lượt nói. Trang dùng: pages/student/speaking.html
     var rec = TL.recorder({ state, done, fail });
       state(s)                 s = 'idle' | 'starting' | 'on' | 'stopping', để đổi chữ trên nút
       done(url, heard, error)  thu xong. url: bản thu (chỉ sống trong trang này)
                                heard: chữ trình duyệt chép được, null nếu không nhờ chép
                                error: mã lỗi của bộ chép chữ ('network', 'no-speech'...) hoặc ''
       fail(câu)                không thu được, câu là lời báo để hiện cho người dùng
     rec.start(hear), rec.stop(), rec.cancel() (bỏ lượt đang thu, không gọi done)
   Chép lời nói thành chữ dùng Web Speech API: có ở Chrome, Edge, Safari; Firefox không có.
   Chrome gửi âm thanh lên máy chủ của Google để chép, nên cần mạng và phải báo cho người dùng biết. */
(function () {
  var TL = (window.TL = window.TL || {});
  var MAX = 30000; // tự dừng sau 30 giây, phòng khi quên bấm dừng

  var Ear = window.SpeechRecognition || window.webkitSpeechRecognition;
  TL.canHear = !!Ear;

  TL.recorder = function (on) {
    var run = null; // lượt đang thu, null là đang rảnh

    function close(r) { // tắt mic, không thì biểu tượng đang thu cứ sáng trên tab
      clearTimeout(r.timer);
      clearTimeout(r.wait);
      if (r.stream) r.stream.getTracks().forEach(function (t) { t.stop(); });
    }
    function cancel() {
      var r = run;
      if (!r) return;
      run = null;
      if (r.ear) r.ear.abort();
      if (r.media && r.media.state !== 'inactive') r.media.stop();
      close(r);
      on.state('idle');
    }
    function stop() {
      if (!run) return;
      if (!run.media) { cancel(); return; } // mic chưa kịp bật
      on.state('stopping');
      var r = run;
      if (r.media.state !== 'inactive') r.media.stop();
      if (r.ear && !r.heardAll) {
        r.ear.stop(); // chữ cuối câu về sau đó một chút
        r.wait = setTimeout(function () { r.heardAll = true; finish(r); }, 4000); // mạng treo thì không đợi mãi
      }
    }
    // Chỉ xong khi đã có cả bản thu lẫn chữ chép được
    function finish(r) {
      if (run !== r || r.media.state !== 'inactive' || !r.saved || (r.ear && !r.heardAll)) return;
      run = null;
      close(r);
      on.state('idle');
      on.done(URL.createObjectURL(new Blob(r.parts, { type: r.media.mimeType })), r.ear ? r.text.trim() : null, r.error);
    }
    function listen(r) {
      var ear = new Ear(), before = '';
      ear.lang = 'en-US';
      ear.continuous = true;
      ear.interimResults = true;
      ear.onresult = function (e) { r.text = before + Array.from(e.results, function (x) { return x[0].transcript; }).join(' '); };
      ear.onerror = function (e) { if (e.error !== 'aborted') r.error = e.error; };
      ear.onend = function () {
        // Chrome tự dừng nghe khi im lặng một lúc. Vẫn đang thu thì nghe tiếp
        if (run === r && r.media.state === 'recording' && (!r.error || r.error === 'no-speech')) {
          before = r.text + ' ';
          r.error = '';
          try { ear.start(); return; } catch (x) { /* không bật lại được thì thôi */ }
        }
        r.heardAll = true;
        finish(r);
      };
      try { ear.start(); r.ear = ear; } catch (x) { r.error = 'start'; }
    }
    function fail(r, message) {
      close(r);
      if (run !== r) return;
      run = null;
      on.state('idle');
      on.fail(message);
    }
    function start(hear) {
      if (run) return;
      if (!navigator.mediaDevices || !window.MediaRecorder) { on.fail('Trình duyệt này không thu âm được. Bạn mở web bằng Chrome hoặc Edge.'); return; }
      var r = run = { parts: [], text: '', error: '' }; // mỗi lượt một đối tượng riêng, để câu trả lời đến muộn của lượt cũ không lẫn vào lượt mới
      on.state('starting');
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        r.stream = stream;
        if (run !== r) { close(r); return; }
        r.media = new MediaRecorder(stream);
        r.media.ondataavailable = function (e) { r.parts.push(e.data); };
        r.media.onstop = function () { r.saved = true; finish(r); };
        r.media.start();
        if (hear && Ear) listen(r);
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
