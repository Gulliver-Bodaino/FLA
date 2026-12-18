(function () {
  'use strict';

  var SP_BREAKPOINT = 641; // この幅未満をスマホ表示として扱う

  function ready(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  /* header / footer / side の読み込み(旧 .load() の代わり) */
  function include(id, url) {
    var el = document.getElementById(id);
    if (!el) return Promise.resolve(null);
    return fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error(res.status + ' ' + url);
        return res.text();
      })
      .then(function (html) {
        el.innerHTML = html;
        return el;
      })
      .catch(function (err) {
        console.error('include failed:', err);
        return null;
      });
  }

  /* フェード+少し下へスライドして開閉する(旧 slideToggle の代わり)
     高さを動かさないので、メニューの外にはみ出す要素があっても切れない */
  function fadeToggle(el, ms) {
    if (el._busy) return;
    el._busy = true;
    ms = ms || 400;

    var opening = getComputedStyle(el).display === 'none';
    // 開くときは出だしを速く、閉じるときは出だしも終わりもゆっくりにする
    var ease = opening ? 'cubic-bezier(.22, .61, .36, 1)' : 'cubic-bezier(.45, 0, .55, 1)';
    el.style.transition = 'opacity ' + ms + 'ms ' + ease + ', transform ' + ms + 'ms ' + ease;

    if (opening) {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
      el.style.display = 'block';
      el.offsetHeight; // 強制リフロー(開始状態を確定させる)
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    } else {
      el.style.opacity = '0';
      el.style.transform = 'translateY(-8px)';
    }

    setTimeout(function () {
      if (!opening) el.style.display = 'none';
      el.style.transition = '';
      el.style.opacity = '';
      el.style.transform = '';
      el._busy = false;
    }, ms + 20);
  }

  /* スマホメニューの開閉 */
  function initHeader() {
    var btn = document.getElementById('sp_navi_btn');
    var menu = document.getElementById('sp_navi_box');
    if (!btn || !menu) return;

    btn.addEventListener('click', function () {
      fadeToggle(menu, 400);
    });

    // PC幅に切り替わったらインラインスタイルをリセット
    var mq = window.matchMedia('(min-width: ' + SP_BREAKPOINT + 'px)');
    var reset = function () {
      menu.removeAttribute('style');
      menu._busy = false;
    };
    if (mq.addEventListener) mq.addEventListener('change', reset);
    else mq.addListener(reset);
  }

  /* ページトップボタンの表示切替(表示はCSSの .is-show で制御)
     ※ footer.inc の読み込み後に実行する必要がある */
  function initPageTop() {
    var topBtn = document.getElementById('pagetop');
    if (!topBtn) return;
    var update = function () {
      topBtn.classList.toggle('is-show', window.pageYOffset > 300);
    };
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  /* ボックス全体クリックでリンク(旧 link_box)。後から読み込んだ要素にも効くよう委譲で登録 */
  function initLinkBox() {
    document.addEventListener('click', function (e) {
      var box = e.target.closest('.js_link-box, .js_link-box_wrp > *, .link_box');
      if (!box) return;
      if (e.target.closest('a')) return; // 中のリンクを直接押した場合は通常動作
      var a = box.querySelector('a');
      if (!a) return;
      e.preventDefault();
      if (a.getAttribute('target') === '_blank') {
        window.open(a.href, '_blank', 'noopener');
      } else {
        window.location.href = a.href;
      }
    });
  }

  /* レシピ一覧の整形(旧 recipe_list) */
  function initRecipeList() {
    document.querySelectorAll('#recipe_mat div dl dt').forEach(function (dt) {
      var span = document.createElement('span');
      while (dt.firstChild) span.appendChild(dt.firstChild);
      dt.appendChild(span);
    });
    document.querySelectorAll('#recipe_mat div dl dd').forEach(function (dd) {
      dd.insertAdjacentHTML('afterend', '<br />');
    });
  }

  ready(function () {
    include('header_incbox', '/include/header.inc').then(function (el) { if (el) initHeader(); });
    include('footer_incbox', '/include/footer.inc').then(function (el) { if (el) initPageTop(); });
    include('side_incbox', '/include/side.inc');

    initLinkBox();
    initRecipeList();
  });
})();
