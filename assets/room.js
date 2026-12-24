/* 书房视频：播放开关、尊重「减少动态效果」、总览页里的静止预览。 */
(function () {
  var v = document.querySelector('video.room'), b = document.querySelector('.room-toggle');
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var preview = /[?&]preview/.test(location.search);
  if (preview) document.documentElement.classList.add('preview');
  b.innerHTML = '<svg viewBox="0 0 14 14" class="i-pause" aria-hidden="true"><path d="M3 1h3v12H3zM8 1h3v12H8z"/></svg><svg viewBox="0 0 14 14" class="i-play" aria-hidden="true"><path d="M3 1l10 6-10 6z"/></svg>';
  function mark() { b.classList.toggle('paused', v.paused); b.setAttribute('aria-label', v.paused ? '让画面动起来' : '让画面停下'); }
  function play() { var p = v.play(); if (p) p.catch(mark); }
  v.muted = true;
  v.addEventListener('play', mark); v.addEventListener('pause', mark);
  b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); v.paused ? play() : v.pause(); });
  if (still.matches || preview) { v.removeAttribute('autoplay'); v.pause(); }
  still.addEventListener('change', function () { still.matches ? v.pause() : play(); });
  window.addEventListener('message', function (e) { if (preview && !still.matches) { if (e.data === 'room:play') play(); if (e.data === 'room:pause') v.pause(); } });
  mark();
})();
