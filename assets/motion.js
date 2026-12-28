// GDI keep playing: a video or a song goes on while other pages are open.
// Pages of this site are separate documents, so the page that is playing stays open as it is and
// the next pages open in a frame over it. The video shrinks to a corner, a song to a bar.
(function () {
  'use strict';
  var FRAME = 'gdi-view-frame';
  // download links, sign-in and settings pages take the whole window as usual
  var LEAVES = /^\/(admin|google|login|logout|signup|player|download\.aspx)(\/|$)/;

  function local(a) {
    if (!a || a.origin !== location.origin || LEAVES.test(a.pathname)) return false;
    if (a.target && a.target !== '_self') return false;
    if (a.hasAttribute('download') || a.getAttribute('href').charAt(0) === '#') return false;
    return true;
  }
  // hands the page's links and search forms to `go`, which says whether it took them
  function route(go) {
    window.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !e.target.closest) return;
      var a = e.target.closest('a[href]');
      if (local(a) && go(a.href)) e.preventDefault();
    });
    window.addEventListener('submit', function (e) {
      var f = e.target;
      if (e.defaultPrevented || String(f.method).toLowerCase() !== 'get') return;
      var url = new URL(f.action, location.href);
      if (url.origin !== location.origin || LEAVES.test(url.pathname)) return;
      url.search = new URLSearchParams(new FormData(f)).toString();
      if (go(url.href)) e.preventDefault();
    });
  }

  // ── Inside a frame: navigation is the host page's job ──
  var frame = null;
  try { frame = window.frameElement; } catch (e) { /* framed by another site */ }
  if (frame && frame.className.indexOf(FRAME) >= 0 && window.parent.gdiKeep) {
    var host = window.parent.gdiKeep;
    window.gdiGo = host.go;
    route(function (url) { host.go(url); return true; });
    // signing out and the settings leave the player behind
    window.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (a && a.origin === location.origin && /^\/(admin|logout|login)(\/|$)/.test(a.pathname)) a.target = '_top';
    }, true);
    return;
  }
  if (window.top !== window) return; // shown inside another site: leave it alone

  var home = location.href;       // address of the document that is really loaded
  var homeTitle = '';
  var shown = null;               // frame on screen, or null for the loaded document
  var keeper = null;              // { frame: frame or null, url: … } that plays in the corner
  var ui = null, timer = 0;

  var winOf = function (f) { return f ? f.contentWindow : window; };
  function media(f) {
    try {
      var d = winOf(f).document;
      var m = d.querySelector('#gdi-audio') || d.querySelector('.gdi-player-wrap video');
      if (m) return m;
      var p = d.querySelector('.gdi-player-wrap iframe[src^="/player"]');
      return p && p.contentDocument && p.contentDocument.querySelector('movi-player');
    } catch (e) { return null; }
  }
  function playing(f) { var m = media(f); return !!(m && !m.paused && !m.ended); }
  function isSong(m) { return m.tagName === 'AUDIO'; }

  // Everything on the playing page but the player steps aside. Nothing is moved: a moved
  // player would start again.
  function pin(f, on) {
    var d = winOf(f).document;
    d.querySelectorAll('.gdi-keep-path, .gdi-keep-box').forEach(function (n) { n.classList.remove('gdi-keep-path', 'gdi-keep-box'); });
    d.documentElement.classList.remove('gdi-keep', 'gdi-keep-framed');
    if (!on) return;
    var box = d.querySelector('.gdi-player-wrap');
    if (!box) return;
    box.classList.add('gdi-keep-box');
    for (var n = box.parentElement; n && n !== d.documentElement; n = n.parentElement) n.classList.add('gdi-keep-path');
    d.documentElement.classList.add('gdi-keep');
    if (f) d.documentElement.classList.add('gdi-keep-framed');
  }

  function btn(what, icon, label) {
    return '<button type="button" data-k="' + what + '" title="' + label + '" aria-label="' + label + '"><i class="bi ' + icon + '"></i></button>';
  }
  function draw() {
    var m = media(keeper.frame), song = isSong(m), w = winOf(keeper.frame);
    var root = document.documentElement;
    ui = document.createElement('div');
    ui.className = 'gdi-mini ' + (song ? 'gdi-mini-song' : 'gdi-mini-video');
    ui.setAttribute('role', 'region');
    ui.setAttribute('aria-label', 'Playing now');
    ui.innerHTML = song
      ? '<i class="gdi-mini-line" aria-hidden="true"></i><button type="button" class="gdi-mini-about" data-k="open" title="Open the player"><img alt=""><span></span></button>'
        + btn('prev', 'bi-skip-start-fill', 'Previous song') + btn('play', 'bi-pause-fill', 'Pause') + btn('next', 'bi-skip-end-fill', 'Next song') + btn('close', 'bi-x-lg', 'Stop and close')
      : '<div class="gdi-mini-head"><span></span>' + btn('play', 'bi-pause-fill', 'Pause') + btn('close', 'bi-x-lg', 'Stop and close') + '</div>'
        + '<button type="button" class="gdi-mini-open" data-k="open" title="Open the video page" aria-label="Open the video page"><i class="bi bi-arrows-angle-expand" aria-hidden="true"></i></button>';
    var title = w.document.querySelector('.gdi-file-header-name');
    ui.dataset.title = title ? title.textContent : w.document.title;
    if (song && w.gdiAudio) {
      var art = ui.querySelector('img');
      art.onerror = function () {
        var note = document.createElement('i');
        note.className = 'bi bi-music-note-beamed gdi-mini-noart';
        art.parentNode.replaceChild(note, art);
      };
      art.src = w.gdiAudio.cover;
    }
    ui.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k]');
      if (!b || !keeper) return;
      var now = media(keeper.frame), player = winOf(keeper.frame).gdiAudio;
      var what = b.getAttribute('data-k');
      if (what === 'open') back();
      else if (what === 'close') stop();
      else if (what === 'play' && now) { if (now.paused) now.play(); else now.pause(); }
      else if (player) player[what]();
      tick();
    });
    root.appendChild(ui);
    root.classList.add(song ? 'gdi-has-song' : 'gdi-has-video');
  }

  function undraw() {
    if (ui && ui.parentNode) ui.parentNode.removeChild(ui);
    ui = null;
    document.documentElement.classList.remove('gdi-has-song', 'gdi-has-video');
  }

  // the playing view goes to the corner (video) or out of sight (song)
  function shrink() {
    keeper = { frame: shown, url: shown ? shown.contentWindow.location.href : home };
    var song = isSong(media(keeper.frame));
    if (!song) pin(keeper.frame, true);
    if (keeper.frame) keeper.frame.className = FRAME + (song ? ' gdi-view-off' : ' gdi-view-mini');
    draw();
    if (!timer) timer = setInterval(tick, 400);
  }

  function discard(f) { if (f && f.parentNode) f.parentNode.removeChild(f); }

  // stop what plays in the corner and forget it
  function stop() {
    if (!keeper) return;
    var m = media(keeper.frame);
    if (m) m.pause();
    pin(keeper.frame, false);
    if (keeper.frame && keeper.frame !== shown) discard(keeper.frame);
    keeper = null;
    undraw();
  }

  function view(url) {
    if (shown && shown !== (keeper && keeper.frame)) { shown.contentWindow.location.replace(url); return; }
    if (!shown) homeTitle = document.title;
    var f = document.createElement('iframe');
    f.className = FRAME;
    f.title = 'Page';
    f.setAttribute('allow', 'autoplay; fullscreen; picture-in-picture; screen-wake-lock; clipboard-write');
    f.addEventListener('load', function () {
      if (f !== shown) return;
      try {
        history.replaceState({ gdiKeep: 1 }, '', f.contentWindow.location.href);
        document.title = f.contentDocument.title;
        // the page's script names it a moment after it has loaded
        setTimeout(function () { if (f === shown) document.title = f.contentDocument.title; }, 500);
      } catch (e) { /* left the site */ }
    });
    f.src = url;
    document.documentElement.appendChild(f);
    document.documentElement.classList.add('gdi-framed');
    shown = f;
  }

  // the playing view comes back to the screen
  function reveal() {
    var k = keeper;
    pin(k.frame, false);
    keeper = null;
    undraw();
    if (shown && shown !== k.frame) discard(shown);
    shown = k.frame;
    if (shown) shown.className = FRAME;
    else document.documentElement.classList.remove('gdi-framed');
    document.title = shown ? shown.contentDocument.title : homeTitle;
  }
  function back() {
    var url = keeper.url;
    reveal();
    history.pushState({ gdiKeep: 1 }, '', url);
  }

  // true when this script handles the navigation
  function handle(url, push) {
    if (keeper && keeper.url === url) { reveal(); if (push) history.pushState({ gdiKeep: 1 }, '', url); return true; }
    var parting = !keeper || keeper.frame !== shown;
    if (parting && playing(shown)) {
      stop();
      shrink();
      view(url);
    } else {
      if (keeper && keeper.frame === shown) stop();
      if (!shown) return false;
      // "back" to the document that was loaded first: just take the frame away
      if (url === home && !(keeper && !keeper.frame)) { discard(shown); shown = null; document.documentElement.classList.remove('gdi-framed'); document.title = homeTitle; }
      else view(url);
    }
    if (push) history.pushState({ gdiKeep: 1 }, '', url);
    return true;
  }

  function tick() {
    if (!keeper) return;
    // something else started playing: the old one gives way
    if (shown !== keeper.frame && playing(shown)) return stop();
    var m = media(keeper.frame);
    if (!m) return stop();
    var icon = ui.querySelector('[data-k="play"] i');
    icon.className = 'bi ' + (m.paused ? 'bi-play-fill' : 'bi-pause-fill');
    var play = icon.parentNode;
    play.title = m.paused ? 'Play' : 'Pause';
    play.setAttribute('aria-label', play.title);
    var player = winOf(keeper.frame).gdiAudio;
    var name = isSong(m) && player ? player.title() : ui.dataset.title;
    ui.querySelector('span').textContent = name;
    var line = ui.querySelector('.gdi-mini-line');
    if (line) line.style.transform = 'scaleX(' + (m.duration ? m.currentTime / m.duration : 0) + ')';
  }

  window.gdiKeep = { go: function (url) { if (!handle(url, true)) location.assign(url); } };
  window.gdiGo = window.gdiKeep.go;
  route(function (url) { return handle(url, true); });
  // registered before the page's own handler, which would draw the page again over the player
  window.addEventListener('popstate', function (e) {
    if (!shown && !keeper && !(e.state && e.state.gdiKeep)) return;
    e.stopImmediatePropagation();
    if (!handle(location.href, false)) {
      // the loaded document is on screen again; anything else is loaded normally
      if (location.href !== home) location.reload();
    }
  });
})();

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
    if (calm || window.top !== window) return;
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
