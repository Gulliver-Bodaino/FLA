(function () {
  var scrollSpeed = 1600;   // スクロール時間(ミリ秒)
  var offset = 80;          // 固定ヘッダー分のずれ(px)

  function easeInOutQuad(t, b, c, d) {
    t /= d / 2;
    if (t < 1) return c / 2 * t * t + b;
    t--;
    return -c / 2 * (t * (t - 2) - 1) + b;
  }

  function scrollToTarget(target) {
    var startPosition = window.pageYOffset;
    var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;
    var distance = targetPosition - startPosition;
    var startTime = null;

    function step(timestamp) {
      if (!startTime) startTime = timestamp;
      var progress = timestamp - startTime;
      window.scrollTo(0, easeInOutQuad(Math.min(progress, scrollSpeed), startPosition, distance, scrollSpeed));
      if (progress < scrollSpeed) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // document に委譲して登録するので、fetch で後から読み込んだ
  // header / footer / side 内の #リンク(ページトップボタンなど)にも効く
  document.addEventListener('click', function (e) {
    var anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;

    var targetId = anchor.getAttribute('href').substring(1);
    var target = targetId && document.getElementById(targetId);
    if (!target) return;   // 見つからない場合は通常動作に任せる

    e.preventDefault();
    scrollToTarget(target);
  });
})();
