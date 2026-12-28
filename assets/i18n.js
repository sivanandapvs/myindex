// The visitor pages are written in English. This puts them into another language as
// they appear. Only whole phrases are changed, and never inside the places that hold
// names and words of people's own (files, folders, drives, messages).
// The words of each language are in their own file, i18n/<code>.js, and only the one
// in use is loaded. To add a language: add its file, add its code to LANGUAGES here and
// its name to LANGUAGES in the worker.
(function () {
  'use strict';
  var script = document.currentScript;
  var LANGUAGES = ['hi', 'bn', 'mr', 'te', 'ta', 'gu', 'ur', 'kn', 'ml', 'pa', 'zh', 'ar', 'pt', 'ru', 'ja', 'de', 'id', 'ko', 'tr', 'vi', 'it', 'es', 'fr'];
  var RIGHT_TO_LEFT = ['ar', 'ur'];

  var chosen = '';
  try { chosen = localStorage.getItem('gdi-lang') || ''; } catch (_) {}
  var lang = chosen || (script && script.getAttribute('data-lang')) || 'auto';
  if (lang === 'auto') {
    lang = 'en';
    var list = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < list.length; i++) {
      var full = String(list[i]).toLowerCase();
      var short = full.slice(0, 2);
      if (short === 'en') break;
      // the Chinese here is the simplified script, so readers of the traditional one are passed by
      if (/^zh.*(hant|tw|hk|mo)/.test(full)) continue;
      if (LANGUAGES.indexOf(short) >= 0) { lang = short; break; }
    }
  }
  if (LANGUAGES.indexOf(lang) < 0 || !script) return;

  // phrases with a number or a name in them; each language file lists its own in this order
  var SHAPES = [
    /^(\d[\d,]*) items?$/,
    /^(\d[\d,]*) items? · (\d[\d,]*) files?, (.+)$/,
    /^(.+) used of (.+) \((.+)\)$/,
    /^Continuing from (.+)$/,
    /^This site is using (.+) on this device\.$/,
    /^(\d[\d,]*) bytes$/,
    /^Move “(.+)” to…$/
  ];
  var WORDS = {};
  var shaped = [];

  var KEPT = 'script,style,textarea,code,pre,[data-no-i18n],.gdi-row-name,.gdi-drive-card-name,.gdi-file-header-name,.gdi-bc li:not(:first-child),' +
    '.gdi-library li a,.gdi-markdown,.gdi-share-list,.gdi-audio-title,.gdi-audio-song,.gdi-next strong,.gdi-logo-text,.gdi-login-title,' +
    '.gdi-drives-header,.gdi-suggest,.dropdown-item,.gdi-remove-name';
  var ATTRIBUTES = ['placeholder', 'title', 'aria-label'];

  function translated(text) {
    var key = text.trim();
    if (!key) return text;
    var found = Object.prototype.hasOwnProperty.call(WORDS, key) && WORDS[key];
    for (var i = 0; !found && i < SHAPES.length; i++) {
      if (shaped[i] && SHAPES[i].test(key)) found = key.replace(SHAPES[i], shaped[i]);
    }
    return found ? text.replace(key, function () { return found; }) : text;
  }

  // written only when it differs, so that the watcher below is not set off again and again
  function words(node) {
    var next = translated(node.nodeValue);
    if (next !== node.nodeValue && node.parentElement && !node.parentElement.closest(KEPT)) node.nodeValue = next;
  }
  function labels(element) {
    if (element.closest(KEPT) && !element.matches('textarea,input')) return;
    ATTRIBUTES.forEach(function (name) {
      var value = element.getAttribute(name);
      if (!value) return;
      var next = translated(value);
      if (next !== value) element.setAttribute(name, next);
    });
  }
  function walk(root) {
    if (root.nodeType === 3) return words(root);
    if (root.nodeType !== 1) return;
    labels(root);
    root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(labels);
    var texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var found = [];
    while (texts.nextNode()) found.push(texts.currentNode);
    found.forEach(words);
  }

  function start() {
    // the admin panel stays in English
    if (document.getElementById('f')) return;
    document.documentElement.lang = lang;
    if (RIGHT_TO_LEFT.indexOf(lang) >= 0) document.documentElement.dir = 'rtl';
    walk(document.body);
    new MutationObserver(function (changes) {
      changes.forEach(function (change) {
        if (change.type === 'childList') change.addedNodes.forEach(walk);
        else if (change.type === 'characterData') words(change.target);
        else labels(change.target);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTES });
  }
  function whenReady() {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
  }
  // the words come from the file beside this one
  window.gdiWords = function (file) {
    WORDS = file.words;
    // in right-to-left text a number with its unit, or a name, keeps its own direction
    shaped = RIGHT_TO_LEFT.indexOf(lang) < 0 ? file.shapes : file.shapes.map(function (shape) { return shape.replace(/\$\d/g, '\u2068$&\u2069'); });
    whenReady();
  };
  var words_of = document.createElement('script');
  words_of.src = script.src.replace(/i18n(\.js)[^/]*$/, 'i18n/' + lang + '$1');
  document.head.appendChild(words_of);
})();
