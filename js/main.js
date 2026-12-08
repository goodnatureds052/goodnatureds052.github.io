(function () {
  'use strict';
  var doc = document.documentElement;
  var body = document.body;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* 1. メニュー（1179px以下） */
  var btn = document.querySelector('.menu-btn');
  var menu = document.getElementById('site-menu');
  function menuLinks() { return menu.querySelectorAll('a[href], button'); }
  function setLabel(text) {
    var s = btn.querySelector('.sr-only');
    if (s) { s.textContent = text; }
  }
  /* 開いている間は、メニューの裏（本文・フッター・固定バー）を読み上げ・操作の対象から外す（inert を知らない端末では何も起きない） */
  var behind = [document.getElementById('main'), document.querySelector('.site-footer'), document.querySelector('.sp-bar')];
  function setBehind(on) {
    for (var b = 0; b < behind.length; b++) {
      if (behind[b]) { behind[b].inert = on; }
    }
  }
  function openMenu() {
    menu.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    setLabel('メニューを閉じる');
    body.classList.add('menu-open');
    setBehind(true);
    var links = menuLinks();
    if (links.length) { links[0].focus(); }
  }
  function closeMenu(returnFocus) {
    menu.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    setLabel('メニューを開く');
    body.classList.remove('menu-open');
    setBehind(false);
    if (returnFocus) { btn.focus(); }
  }
  function isOpen() { return btn.getAttribute('aria-expanded') === 'true'; }
  if (btn && menu) {
    btn.addEventListener('click', function () {
      if (isOpen()) { closeMenu(true); } else { openMenu(); }
    });
    menu.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== menu) {
        if (t.tagName === 'A') { closeMenu(false); return; }
        t = t.parentNode;
      }
    });
    document.addEventListener('keydown', function (e) {
      if (!isOpen()) { return; }
      if (e.key === 'Escape' || e.key === 'Esc' || e.keyCode === 27) { closeMenu(true); return; }
      if (e.key === 'Tab' || e.keyCode === 9) {
        var links = menuLinks();
        if (!links.length) { return; }
        var first = links[0], last = links[links.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); btn.focus(); }
        else if (e.shiftKey && document.activeElement === btn) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); btn.focus(); }
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1180 && isOpen()) { closeMenu(false); }
    });
  }

  /* 2. スクロールしたらヘッダーに影 */
  var header = document.querySelector('.site-header');
  var ticking = false;
  function updateHeader() {
    var y = window.pageYOffset || doc.scrollTop || 0;
    if (header) {
      if (y > 8) { header.classList.add('is-scrolled'); } else { header.classList.remove('is-scrolled'); }
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      (window.requestAnimationFrame || function (f) { return setTimeout(f, 16); })(updateHeader);
    }
  }, { passive: true });
  updateHeader();

  /* 3. ふわっと出す（見えている状態が基本。使えるときだけ隠してから出す） */
  var items = document.querySelectorAll('.reveal');
  if (!reduce && 'IntersectionObserver' in window && items.length) {
    doc.classList.add('reveal-on');
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('is-in');
          io.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    for (var j = 0; j < items.length; j++) { io.observe(items[j]); }
  }

  /* 4. よくある質問：すべて開く／閉じる（/faq/ だけにボタンがある） */
  var toggleAll = document.querySelector('[data-faq-toggle]');
  if (toggleAll) {
    toggleAll.hidden = false;
    toggleAll.addEventListener('click', function () {
      var willOpen = toggleAll.getAttribute('data-open') !== 'true';
      var ds = document.querySelectorAll('.faq-item');
      for (var k = 0; k < ds.length; k++) { ds[k].open = willOpen; }
      toggleAll.setAttribute('data-open', willOpen ? 'true' : 'false');
      toggleAll.textContent = willOpen ? 'すべて閉じる' : 'すべて開く';
    });
  }

  /* 5. 印刷の前に、閉じている質問を全部開く */
  window.addEventListener('beforeprint', function () {
    var ds = document.querySelectorAll('details');
    for (var m = 0; m < ds.length; m++) { ds[m].open = true; }
  });

  /* 6. 印刷ボタン（/partners/ だけ） */
  var printBtn = document.querySelector('[data-print]');
  if (printBtn && window.print) {
    printBtn.hidden = false;
    printBtn.addEventListener('click', function () { window.print(); });
  }
})();
