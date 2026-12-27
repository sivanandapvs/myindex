// GDI motion: one set of movements for every page.
// Intro (first page of a visit), progress beam while anything is loading, download and copy
// feedback, button ripples, rows that arrive one by one, and the success tick.
// The colours and shapes come from gdi.css, so the intro and the site look the same.
(function () {
  'use strict';
  var root = document.documentElement;
  var calm = !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate;
  function el(cls, html) { var e = document.createElement('div'); e.className = cls; if (html) e.innerHTML = html; return e; }
  function drop(e) { if (e.parentNode) e.parentNode.removeChild(e); }

  // ── Progress beam at the top: runs while pages or data are loading ──
  var beam = el('gdi-beam'), waiting = 0, showTimer = 0;
  beam.setAttribute('aria-hidden', 'true');
  function start() {
    if (waiting++) return;
    showTimer = setTimeout(function () {
      root.appendChild(beam);
      beam.className = 'gdi-beam';
      void beam.offsetWidth; // restart the movement
      beam.className = 'gdi-beam gdi-beam-run';
    }, 80);
  }
  function stop(all) {
    waiting = all ? 0 : Math.max(0, waiting - 1);
    if (waiting) return;
    clearTimeout(showTimer);
    if (beam.parentNode) beam.className = 'gdi-beam gdi-beam-done';
  }
  if (window.fetch) {
    var send = window.fetch;
    window.fetch = function () {
      start();
      return send.apply(this, arguments).then(function (r) { stop(); return r; }, function (e) { stop(); throw e; });
    };
  }

  // ── Success tick in the middle of the screen ──
  window.gdiDone = function (text) {
    var box = el('gdi-done', '<div class="gdi-done-card"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l8 8 15-17"/></svg><p></p></div>');
    box.setAttribute('role', 'status');
    box.querySelector('p').textContent = text;
    if (!calm) for (var i = 0; i < 14; i++) {
      var dot = el('gdi-spark'), a = i / 14 * Math.PI * 2, d = 70 + (i % 3) * 22;
      box.appendChild(dot);
      dot.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px) scale(0)', opacity: 0 }],
        { duration: 700, delay: 180, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'both' });
    }
    root.appendChild(box);
    setTimeout(function () { box.className = 'gdi-done gdi-done-out'; setTimeout(function () { drop(box); }, 220); }, 1400);
  };

  // ── Downloads: the browser does the transfer, this shows that it started ──
  var tray = el('gdi-tray');
  tray.setAttribute('role', 'status');
  function downloading(name) {
    var item = el('gdi-tray-item', '<span class="gdi-tray-icon" aria-hidden="true"></span><span class="gdi-tray-text"><b></b><small>Starting download…</small></span><i aria-hidden="true"></i>');
    item.querySelector('b').textContent = name;
    tray.appendChild(item);
    root.appendChild(tray);
    setTimeout(function () { item.className = 'gdi-tray-item gdi-tray-sent'; item.querySelector('small').textContent = 'Sent to your browser’s downloads'; }, 1600);
    setTimeout(function () { item.className += ' gdi-tray-out'; setTimeout(function () { drop(item); }, 260); }, 4200);
  }
  function fileName(link) {
    var row = link.closest('.gdi-row'), name = row && row.querySelector('.gdi-row-name');
    if (name) return name.textContent.trim();
    var last = location.pathname.split('/').pop() || document.title; // a file's own page
    try { return decodeURIComponent(last); } catch (e) { return last; }
  }

  // ── Clicks ──
  function ripple(e) {
    var b = !calm && e.target.closest && e.target.closest('.gdi-btn, .gdi-nav-btn, .gdi-act-btn, .gdi-search-btn, .gdi-drive-card, .gdi-row');
    if (!b) return;
    var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2;
    var wave = el('gdi-ripple');
    wave.style.width = wave.style.height = s + 'px';
    var clip = el('gdi-ripple-clip');
    clip.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;border-radius:' + getComputedStyle(b).borderRadius;
    wave.style.left = (e.clientX - r.left - s / 2) + 'px';
    wave.style.top = (e.clientY - r.top - s / 2) + 'px';
    clip.appendChild(wave);
    root.appendChild(clip);
    setTimeout(function () { drop(clip); }, 520);
  }
  document.addEventListener('pointerdown', ripple, { passive: true });
  window.addEventListener('click', function (e) {
    if (!e.target.closest) return;
    var copy = e.target.closest('[title^="Copy"]'), icon = copy && copy.querySelector('i');
    if (icon && !icon.dataset.was) {
      icon.dataset.was = icon.className;
      icon.className = 'bi bi-check2 gdi-pop';
      setTimeout(function () { icon.className = icon.dataset.was; delete icon.dataset.was; }, 1400);
    }
    var a = e.target.closest('a[href]');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var href = a.getAttribute('href');
    if (/\/download\.aspx|^intent:/.test(href) || a.hasAttribute('download')) return downloading(fileName(a));
    if (e.defaultPrevented || a.target === '_blank' || href.charAt(0) === '#' || a.origin !== location.origin) return;
    start(); // leaving for another page of the site
  });
  window.addEventListener('submit', function (e) { if (!e.defaultPrevented) start(); });
  window.addEventListener('pageshow', function (e) { if (e.persisted) stop(true); });

  // ── Files and drives arrive one after another ──
  var seen = new Set(), batch = 0, batchTimer = 0;
  function arrive(node) {
    var key = (node.querySelector('a') || node).getAttribute('href') || node.textContent;
    if (seen.has(key)) return;
    seen.add(key);
    clearTimeout(batchTimer);
    batchTimer = setTimeout(function () { batch = 0; }, 60);
    var i = Math.min(batch++, 14);
    node.animate([{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }],
      { duration: 380, delay: i * 35, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'backwards' });
  }
  if (!calm && window.MutationObserver) {
    var items = '.gdi-row, .gdi-drive-card, .gdi-viewer-card, .gdi-login-card, .gdi-admin-card';
    var look = function (node) {
      if (node.nodeType !== 1) return;
      if (node.matches(items)) arrive(node);
      Array.prototype.forEach.call(node.querySelectorAll(items), arrive);
    };
    new MutationObserver(function (list) { list.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, look); }); })
      .observe(root, { childList: true, subtree: true });
  }

  // ── Intro: the site builds its index, then opens ──
  function intro() {
    if (calm) return;
    try {
      if (sessionStorage.getItem('gdi-intro')) return;
      sessionStorage.setItem('gdi-intro', '1');
    } catch (e) { /* storage blocked: still show */ }
    var letters = 'Google Drive Index'.split(' ').map(function (word) {
      return '<span class="gdi-word">' + word.split('').map(function (c) { return '<span class="gdi-letter">' + c + '</span>'; }).join('') + '</span>';
    }).join(' ');
    var row = function (kind, name) { return '<div class="gdi-intro-row"><span class="gdi-kind gdi-kind-' + kind + '"></span><span>' + name + '</span><b></b></div>'; };
    var box = el('gdi-intro',
      '<div class="gdi-intro-glow"></div><div class="gdi-intro-stage">'
      + '<div class="gdi-intro-mark"><span class="gdi-brand"></span></div>'
      + '<p class="gdi-intro-title">' + letters + '</p><p class="gdi-intro-by">by Parveen Bhadoo</p>'
      + '<div class="gdi-intro-list">' + row('folder', 'My Drive') + row('video', 'Videos') + row('music', 'Music') + row('doc', 'Documents')
      + '<div class="gdi-intro-bar"><i></i></div></div></div>');
    box.setAttribute('aria-hidden', 'true');
    var pop = 'cubic-bezier(.2,.9,.3,1.3)';
    function go(sel, frames, delay, duration, easing, step) {
      Array.prototype.forEach.call(box.querySelectorAll(sel), function (n, i) {
        n.animate(frames, { delay: delay + i * (step || 0), duration: duration, easing: easing || pop, fill: 'both' });
      });
    }
    var up = [{ opacity: 0, transform: 'translateY(22px) scale(.9)' }, { opacity: 1, transform: 'none' }];
    root.appendChild(box); // runs in <head>, so the page never flashes first
    go('.gdi-intro-mark', [{ opacity: 0, transform: 'scale(.2) rotate(-40deg)' }, { opacity: 1, transform: 'none' }], 0, 620);
    go('.gdi-letter', [{ opacity: 0, transform: 'translateY(100%) rotate(12deg)' }, { opacity: 1, transform: 'none' }], 250, 450, pop, 28);
    go('.gdi-intro-by', up, 750, 420);
    go('.gdi-intro-list', up, 550, 450);
    go('.gdi-intro-row', [{ opacity: 0, transform: 'translateX(-40px)' }, { opacity: 1, transform: 'none' }], 800, 420, pop, 190);
    go('.gdi-intro-row b', [{ transform: 'scale(0) rotate(-90deg)' }, { transform: 'scale(1) rotate(0)' }], 1150, 320, pop, 190);
    go('.gdi-intro-bar i', [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 700, 1400, 'cubic-bezier(.5,0,.2,1)');

    var done = false, leaving = false, timer = setTimeout(leave, 2350);
    function clear() {
      if (done) return;
      done = true;
      clearTimeout(timer);
      window.removeEventListener('keydown', leave);
      drop(box);
    }
    // the intro closes into the logo and the page is underneath
    function leave() {
      if (leaving) return;
      leaving = true;
      go('.gdi-intro-stage', [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.18)', opacity: 0 }], 0, 380, 'ease-in');
      box.animate([{ clipPath: 'circle(150% at 50% 45%)' }, { clipPath: 'circle(0% at 50% 45%)' }], { delay: 140, duration: 520, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' }).onfinish = clear;
      setTimeout(clear, 900);
    }
    box.addEventListener('click', leave);
    window.addEventListener('keydown', leave);
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) clear(); });
    setTimeout(clear, 5000); // never leave the page covered
  }
  intro();
})();
