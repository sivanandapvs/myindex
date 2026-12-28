/* exported toggleTheme, onSearchResultItemClick, copyShareUrl */ // used from inline onclick
// v2.5.9 — Classic Design System

// ============================================================================
// FILE TYPE CONSTANTS - Centralized file extension mappings
// ============================================================================
const FILE_TYPES = {
    video:    ['mp4', 'webm', 'avi', 'mpg', 'mpeg', 'mkv', 'rm', 'rmvb', 'mov', 'wmv', 'asf', 'ts', 'flv', '3gp', 'm4v'],
    audio:    ['mp3', 'flac', 'wav', 'ogg', 'm4a', 'aac', 'wma', 'alac'],
    image:    ['bmp', 'jpg', 'jpeg', 'png', 'gif', 'svg', 'tiff', 'ico', 'webp', 'avif'],
    code:     ['php', 'css', 'go', 'java', 'js', 'json', 'txt', 'sh', 'html', 'xml', 'py', 'rb', 'c', 'cpp', 'h', 'hpp'],
    archive:  ['zip', 'rar', 'tar', '7z', 'gz'],
    document: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx'],
    markdown: ['md'],
    // shown as text, a table or a safe web page
    text:     ['md', 'csv', 'tsv', 'htm', 'log', 'srt', 'vtt', 'ass', 'ini', 'cfg', 'conf', 'env', 'yml', 'yaml', 'toml', 'nfo', 'sql', 'bat', 'ps1', 'kt', 'swift', 'rs', 'jsx', 'tsx', 'vue', 'scss', 'm3u'],
    sheet:    ['xlsx', 'xls', 'ods']
};

// Google Workspace mimeType → display info + export formats (mirrors worker.js GDOC_EXPORT_FORMATS)
const GDOC_TYPES = {
    'application/vnd.google-apps.document':     { icon: '<i class="bi bi-file-earmark-text gdi-icon-doc"></i>',    name: 'Google Doc',    formats: [{ label: 'PDF', ext: 'pdf' }, { label: 'DOCX', ext: 'docx' }, { label: 'TXT', ext: 'txt' }] },
    'application/vnd.google-apps.spreadsheet':  { icon: '<i class="bi bi-file-earmark-spreadsheet gdi-icon-doc"></i>', name: 'Google Sheet',  formats: [{ label: 'PDF', ext: 'pdf' }, { label: 'XLSX', ext: 'xlsx' }, { label: 'CSV', ext: 'csv' }] },
    'application/vnd.google-apps.presentation': { icon: '<i class="bi bi-file-earmark-slides gdi-icon-doc"></i>',  name: 'Google Slides', formats: [{ label: 'PDF', ext: 'pdf' }, { label: 'PPTX', ext: 'pptx' }] },
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================
// used by the PDF viewer and by Convert
const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/';
function isFileType(ext, type) {
    return FILE_TYPES[type] && FILE_TYPES[type].includes(ext?.toLowerCase());
}

/**
 * Return an inline Bootstrap-Icons element for the given file extension.
 */
function getFileIcon(ext) {
    const e = ext?.toLowerCase();
    if (isFileType(e, 'video'))   return '<i class="bi bi-camera-video-fill gdi-icon-video"></i>';
    if (isFileType(e, 'audio'))   return '<i class="bi bi-music-note-beamed gdi-icon-audio"></i>';
    if (isFileType(e, 'image'))   return '<i class="bi bi-image gdi-icon-image"></i>';
    if (isFileType(e, 'archive')) return '<i class="bi bi-file-earmark-zip-fill gdi-icon-archive"></i>';
    if (isFileType(e, 'markdown'))return '<i class="bi bi-markdown-fill gdi-icon-md"></i>';
    if (e === 'pdf')              return '<i class="bi bi-file-earmark-pdf-fill gdi-icon-pdf"></i>';
    if (isFileType(e, 'code'))    return '<i class="bi bi-code-slash gdi-icon-code"></i>';
    return '<i class="bi bi-file-earmark gdi-icon-file"></i>';
}

/**
 * Generate breadcrumb navigation links for file-view pages.
 * Returns an array of <li> elements as a string for .gdi-bc lists.
 */
function generateBreadcrumb(path) {
    const parts = path.split('/');
    let html = '';
    let built = '';
    for (let i = 0; i < parts.length; i++) {
        let part = parts[i];
        built += (i === 0 ? '' : '/') + part;
        const isLast = (i === parts.length - 1);
        let decoded;
        try { decoded = decodeURIComponent(part); } catch (_) { decoded = part; }
        const rootMatch = decoded.match(/^(\d+):$/);
        const display = rootMatch ? (window.drive_names && window.drive_names[+rootMatch[1]] || decoded) : (decoded || 'Home');
        const label = display;
        if (isLast) {
            html += `<li class="gdi-bc-cur" title="${escHtml(display)}">${escHtml(label)}</li>`;
        } else {
            html += `<li><a href="${built ? built + '/' : '/'}" title="${escHtml(display)}">${escHtml(label)}</a></li><li class="gdi-bc-sep">/</li>`;
        }
    }
    return html;
}

// OS detection
const Os = {
    isWindows: navigator.userAgent.toUpperCase().indexOf('WIN') > -1,
    isMac:     navigator.userAgent.toUpperCase().indexOf('MAC') > -1,
    isMacLike: /(Mac|iPhone|iPod|iPad)/i.test(navigator.userAgent),
    isIos:     /(iPhone|iPod|iPad)/i.test(navigator.userAgent),
    isMobile:  /Android|webOS|iPhone|iPad|iPod|iOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
};

function getDocumentHeight() {
    const D = document;
    return Math.max(
        D.body.scrollHeight, D.documentElement.scrollHeight,
        D.body.offsetHeight, D.documentElement.offsetHeight,
        D.body.clientHeight, D.documentElement.clientHeight
    );
}

function getQueryVariable(variable) {
    const query = window.location.search.substring(1);
    const vars = query.split('&');
    for (let i = 0; i < vars.length; i++) {
        const pair = vars[i].split('=');
        if (pair[0] == variable) return pair.slice(1).join('=');
    }
    return false;
}

// HTML-escape a string for safe injection into innerHTML / template literals.
function escHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#x27;');
}

// ============================================================================
// DEBUG PANEL
// ============================================================================
const GDIDebug = (() => {
    const entries = [];
    let _panelEl = null;

    function _ts() { return new Date().toISOString().slice(11, 23); }

    function _render() {
        if (!_panelEl) _panelEl = document.getElementById('gdi-debug-log');
        if (!_panelEl) return;
        const COLORS = { req: '#da77f2', api: '#69db7c', error: '#ff6b6b', warn: '#ffa94d', info: '#74c0fc' };
        const html = entries.map(e => {
            const color = COLORS[e.type] || '#aaa';
            const dataStr = e.data != null
                ? (typeof e.data === 'string' ? e.data : JSON.stringify(e.data, null, 2))
                : '';
            return `<div class="gdi-dbg-entry">` +
                `<span class="gdi-dbg-ts">${e.ts}</span>` +
                `<span class="gdi-dbg-badge" style="color:${color}">[${e.type.toUpperCase()}]</span>` +
                `<span class="gdi-dbg-msg">${escHtml(e.label)}</span>` +
                (dataStr ? `<pre class="gdi-dbg-pre">${escHtml(dataStr)}</pre>` : '') +
                `</div>`;
        }).join('');
        _panelEl.innerHTML = html || '<span class="gdi-dbg-empty">No entries yet.</span>';
        _panelEl.scrollTop = _panelEl.scrollHeight;
        const badge = document.getElementById('gdi-dbg-count');
        if (badge) badge.textContent = entries.length;
    }

    function log(type, label, data) {
        if (!window.UI?.debug_mode) return;
        entries.push({ ts: _ts(), type, label, data: data !== undefined ? data : null });
        _render();
    }

    function attach() {
        _panelEl = document.getElementById('gdi-debug-log');
        const style = document.createElement('style');
        style.textContent = [
            '.gdi-debug-wrap{width:100%;background:#0d1117;border-top:2px solid #f0883e;font-family:monospace;font-size:12px;}',
            '.gdi-debug-head{display:flex;align-items:center;justify-content:space-between;padding:8px 14px;background:#161b22;cursor:pointer;user-select:none;color:#8b949e;}',
            '.gdi-debug-head:hover{background:#1c2128;}',
            '.gdi-debug-head strong{color:#f0f6fc;display:flex;align-items:center;gap:6px;}',
            '.gdi-dbg-count{background:#1f6feb;color:#fff;border-radius:10px;padding:1px 7px;font-size:11px;margin-left:4px;}',
            '.gdi-debug-actions{display:flex;gap:8px;}',
            '.gdi-debug-actions button{background:none;border:1px solid #30363d;color:#8b949e;border-radius:4px;padding:2px 9px;cursor:pointer;font-size:11px;}',
            '.gdi-debug-actions button:hover{background:#1c2128;color:#f0f6fc;}',
            '#gdi-debug-log{max-height:300px;overflow-y:auto;padding:10px 14px;background:#0d1117;color:#e6edf3;}',
            '#gdi-debug-log.collapsed{display:none;}',
            '.gdi-dbg-entry{padding:3px 0;border-bottom:1px solid #21262d;line-height:1.6;}',
            '.gdi-dbg-ts{color:#484f58;margin-right:6px;}',
            '.gdi-dbg-badge{font-weight:bold;margin-right:6px;}',
            '.gdi-dbg-msg{color:#e6edf3;}',
            '.gdi-dbg-pre{margin:2px 0 2px 20px;padding:4px 8px;background:#161b22;border-left:2px solid #30363d;white-space:pre-wrap;word-break:break-all;color:#8b949e;font-size:11px;}',
            '.gdi-dbg-empty{color:#484f58;}'
        ].join('');
        document.head.appendChild(style);
        if (entries.length > 0) _render();
        log('info', 'Debug attached', {
            path: window.location.pathname,
            search: window.location.search,
            drive: window.current_drive_order,
            version: window.UI?.version,
            model_type: window.MODEL?.root_type
        });
    }

    function clear() {
        entries.length = 0;
        if (_panelEl) _panelEl.innerHTML = '<span class="gdi-dbg-empty">Cleared.</span>';
        const badge = document.getElementById('gdi-dbg-count');
        if (badge) badge.textContent = '0';
    }

    return { log, attach, clear };
})();

// Set up global interceptors when debug_mode is on.
// This runs immediately (before init), so fetch calls during startup are captured.
if (window.UI?.debug_mode) {
    const _origFetch = window.fetch.bind(window);
    window.fetch = async function(input, init) {
        const url = typeof input === 'string' ? input : (input.url || String(input));
        const method = (init?.method || 'GET').toUpperCase();
        let body;
        try { body = init?.body ? JSON.parse(init.body) : undefined; } catch (_) { body = init?.body; }
        GDIDebug.log('req', `\u2192 ${method} ${url}`, body !== undefined ? body : null);
        const t0 = Date.now();
        try {
            const res = await _origFetch(input, init);
            const cloned = res.clone();
            let rb; try { rb = await cloned.json(); } catch (_) { rb = null; }
            GDIDebug.log(res.ok ? 'api' : 'error', `\u2190 ${res.status} ${url} (${Date.now() - t0}ms)`, rb);
            return res;
        } catch (err) {
            GDIDebug.log('error', `\u2717 FETCH FAILED: ${url}`, String(err));
            throw err;
        }
    };

    const _origCE = console.error.bind(console);
    console.error = function(...args) {
        GDIDebug.log('error', args.map(a =>
            a instanceof Error ? (a.stack || a.message) : (typeof a === 'object' ? JSON.stringify(a) : String(a))
        ).join(' '));
        _origCE(...args);
    };

    window.addEventListener('error', e => {
        GDIDebug.log('error', `Uncaught: ${e.message}`, `${e.filename}:${e.lineno}:${e.colno}`);
    });
    window.addEventListener('unhandledrejection', e => {
        GDIDebug.log('error', `UnhandledPromise: ${String(e.reason)}`);
    });
}

// Trim a character from both ends of a string
function trimChar(str, char) {
    if (!char) return str.trim();
    return str.replace(new RegExp('^\\' + char + '+|\\' + char + '+$', 'g'), '');
}

// ============================================================================
// THEME SYSTEM
// ============================================================================
function applyTheme(mode) {
    document.documentElement.setAttribute('data-bs-theme', mode);
    const icon = document.getElementById('theme-icon');
    if (icon) icon.className = mode === 'dark' ? 'bi bi-moon-stars' : 'bi bi-sun';
}

function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-bs-theme') || 'dark';
    const next = cur === 'dark' ? 'light' : 'dark';
    localStorage.setItem('gdi-theme', next);
    applyTheme(next);
}

(function initTheme() {
    const saved = localStorage.getItem('gdi-theme') || 'dark';
    applyTheme(saved);
}());

// Sleep for retry logic (non-blocking, promise-based)
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================================================
// INIT — builds the page skeleton into <body>
// ============================================================================
function init() {
    document.siteName = $('title').html();
    const html = `
<div id="nav"></div>
<div id="content"${UI.fixed_footer ? ' style="padding-bottom:200px;"' : ''}></div>

<!-- Bootstrap Modal for Search Results -->
<div class="modal fade" id="SearchModel" data-bs-backdrop="static" data-bs-keyboard="false" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="SearchModelLabel">Result</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body" id="modal-body-space"></div>
      <div class="modal-footer" id="modal-body-space-buttons"></div>
    </div>
  </div>
</div>

<div id="gdi-toast-container"></div>

${UI.show_quota ? `<div class="gdi-wrap"><div id="gdi-quota-bar" class="gdi-quota" style="display:none;">
  <span id="gdi-quota-text"></span>
  <div class="gdi-quota-track"><div id="gdi-quota-fill"></div></div>
</div></div>` : ''}
<footer class="gdi-footer"${UI.hide_footer ? ' style="display:none;"' : ''}>
  <span>&copy; ${UI.copyright_year} <a href="${UI.company_link}" target="_blank">${UI.company_name}</a></span>
</footer>
${UI.debug_mode ? `
<div class="gdi-debug-wrap" id="gdi-debug-wrap">
  <div class="gdi-debug-head" onclick="document.getElementById('gdi-debug-log').classList.toggle('collapsed')">
    <strong><i class="bi bi-bug-fill" style="color:#f0883e;"></i> GDI Debug <span id="gdi-dbg-count" class="gdi-dbg-count">0</span></strong>
    <div class="gdi-debug-actions">
      <button onclick="event.stopPropagation();GDIDebug.clear()">Clear</button>
      <button onclick="event.stopPropagation();document.getElementById('gdi-debug-log').classList.toggle('collapsed')">Toggle</button>
    </div>
  </div>
  <div id="gdi-debug-log" class="collapsed"></div>
</div>` : ''}`;
    $('body').html(html);
}

// ============================================================================
// RENDER TITLE
// ============================================================================
function title(path) {
    path = path.split('/').map(part => { try { return decodeURIComponent(part); } catch (_) { return part; } }).join('/'); // %26 and %23 too
    const cur = window.current_drive_order || 0;
    const drive_name = window.drive_names[cur] || 'Drive';
    path = path.replace(`/${cur}:`, '');
    const model = window.MODEL;
    if (model.is_recent_page)
        $('title').html(`${drive_name} - Recently added`);
    else if (model.is_search_page)
        $('title').html(`${drive_name} - Search: ${model.q}`);
    else
        $('title').text(`${drive_name} - ${path}`);
}

// ============================================================================
// NAV BAR
// ============================================================================
function nav(path) {
    const model = window.MODEL;
    const cur = window.current_drive_order || 0;
    const drive_name = window.drive_names[cur] || 'Drive';
    const names = window.drive_names;
    const search_text = model.is_search_page ? (model.q || '') : '';

    // Drive switcher dropdown items
    // on phones the header has no room for another button: it is the first entry here
    let driveItems = `<li class="d-md-none"><a class="dropdown-item" href="/${cur}:recent"><i class="bi bi-clock-history"></i> Recently added</a></li>`;
    names.forEach((name, idx) => {
        if (name === null) return;
        driveItems += `<li><a class="dropdown-item${idx === cur ? ' active' : ''}" href="/${idx}:/">
          <i class="bi bi-folder2-open"></i> ${escHtml(name)}</a></li>`;
    });

    const logoHtml = UI.logo_image
        ? `<img src="${UI.logo_link_name}" alt="${UI.company_name}" height="28">`
        : `<span class="gdi-brand gdi-brand-sm" aria-hidden="true"></span> <span class="gdi-logo-text">${UI.logo_link_name}</span>`;

    const searchBar = (model.root_type < 2) ? `
      <div class="gdi-nav-search">
        <form class="gdi-search-form" method="get" action="/${cur}:search">
          <input class="gdi-search-input" name="q" type="search" placeholder="Search…" aria-label="Search files" value="${escHtml(search_text)}" autocomplete="off">
          <button class="gdi-search-btn" type="submit" aria-label="Search"><i class="bi bi-search"></i></button>
        </form>
      </div>` : '';

    const html = `
<nav class="gdi-nav">
  <div class="gdi-nav-inner">
    <a class="gdi-logo" href="/${cur}:/" aria-label="Home">${logoHtml}</a>
    <div class="gdi-nav-sep"></div>
    ${searchBar}
    <button class="gdi-nav-btn gdi-nav-more" type="button" popovertarget="gdi-nav-menu" title="Menu" aria-label="Menu"><i class="bi bi-three-dots-vertical" aria-hidden="true"></i></button>
    <div class="gdi-nav-actions" id="gdi-nav-menu" popover>
      <div class="dropdown">
        <button class="gdi-nav-btn dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false" title="Switch drive" aria-label="Switch drive">
          <i class="bi bi-grid-3x3-gap-fill"></i>
          <span class="d-none d-md-inline gdi-drive-label">${escHtml(drive_name)}</span>
        </button>
        <ul class="dropdown-menu dropdown-menu-end">${driveItems}</ul>
      </div>
      <a class="gdi-nav-btn d-none d-md-inline-flex" href="/${cur}:recent" title="Recently added" aria-label="Recently added"><i class="bi bi-clock-history"></i></a>
      <div class="gdi-nav-sep"></div>
      <button id="theme-toggle" class="gdi-nav-btn" onclick="toggleTheme()" title="Toggle theme" aria-label="Toggle theme">
        <i class="bi bi-moon-stars" id="theme-icon"></i>
      </button>
      ${UI.contact_link ? `<a class="gdi-nav-btn" href="${escHtml(UI.contact_link)}" target="_blank" rel="noopener" title="Contact" aria-label="Contact"><i class="bi bi-envelope"></i></a>` : ''}
      ${UI.guest ? '<a class="gdi-nav-btn" href="/login" title="Sign in" aria-label="Sign in"><i class="bi bi-box-arrow-in-right"></i></a>' : ''}
      ${UI.publish ? '<a class="gdi-nav-btn" href="/shares" title="Public links" aria-label="Public links"><i class="bi bi-globe2"></i></a>' : ''}
      ${UI.cache_minutes ? '<button type="button" class="gdi-nav-btn" data-clear-cache title="Clear saved data" aria-label="Clear saved data"><i class="bi bi-eraser"></i></button>' : ''}
      ${UI.settings_link ? '<a class="gdi-nav-btn" href="/settings" title="Settings" aria-label="Settings"><i class="bi bi-gear"></i></a>' : ''}
      ${UI.show_logout_button ? `<a class="gdi-nav-btn" href="/logout" title="Logout" aria-label="Logout"><i class="bi bi-box-arrow-right"></i></a>` : ''}
    </div>
  </div>
</nav>`;

    $('#nav').html(html);
    // Re-apply theme icon after injecting nav
    applyTheme(localStorage.getItem('gdi-theme') || 'dark');
}

// ============================================================================
// MAIN ROUTER
// ============================================================================
function render(path) {
    if (path.indexOf('?') >= 0) path = path.substr(0, path.indexOf('?'));
    title(path);
    nav(path);

    const reg = /\/\d+:$/g;
    if (path.includes('/fallback')) {
        window.scroll_status = { event_bound: false, loading_lock: false };
        const can_preview = getQueryVariable('a');
        const id = decodeURIComponent(getQueryVariable('id') || '');
        if (can_preview) return fallback(id, true);
        else return list(null, id, true);
    } else if (window.MODEL.is_search_page || window.MODEL.is_recent_page) {
        window.scroll_status = { event_bound: false, loading_lock: false };
        render_search_result_list();
    } else if (path.match(reg) || path.slice(-1) == '/') {
        window.scroll_status = { event_bound: false, loading_lock: false };
        list(path);
    } else {
        file(path);
    }
}

// ============================================================================
// API REQUESTS
// ============================================================================
function requestListPath(path, params, resultCallback, _unused, retries = 3, fallback = false) {
    const requestData = {
        id:         params['id'] || '',
        type:       'folder',
        password:   params['password'] || '',
        page_token: params['page_token'] || '',
        page_index: params['page_index'] || 0
    };
    const maxRetries = (retries != null && retries >= 0) ? retries : 3;
    $('#update').show();
    $('#update').html(`<div class="gdi-alert gdi-alert-info">Connecting…</div>`);
    if (fallback) path = '/0:fallback';

    async function performRequest(remainingRetries) {
        try {
            const r = await cachedFetch(fallback ? '/0:fallback' : path, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(requestData)
            });
            if (!r.ok) throw new Error('Request failed with status ' + r.status);
            const res = await r.json();
            if (res && res.error && res.error.code === 401) {
                $('#update').hide();
                askPassword(path);
            } else if (res && res.data === null) {
                document.getElementById('spinner')?.remove();
                $('#list').html(`<div class="gdi-empty"><i class="bi bi-exclamation-circle"></i><p>Server didn't send any data.</p></div>`);
                $('#update').hide();
            } else if (res && res.data) {
                resultCallback(res, path, requestData);
                $('#update').hide();
            }
        } catch (err) {
            if (remainingRetries > 0) {
                $('#update').html(`<div class="gdi-alert gdi-alert-info">Retrying… (${remainingRetries} left)</div>`);
                await sleep(2000);
                await performRequest(remainingRetries - 1);
            } else {
                $('#update').html(`<div class="gdi-alert gdi-alert-error">Unable to connect. Please try again.</div>`);
                $('#list').html(`<div class="gdi-empty"><i class="bi bi-wifi-off"></i><p>${escHtml(String(err))}</p></div>`);
                $('#update').hide();
            }
        }
    }
    performRequest(maxRetries);
}

// ============================================================================
// SAVED ANSWERS: lists, searches and file pages are kept in this browser for a few
// minutes (the admin sets how long), so going back and forth asks the server nothing
// ============================================================================
const CACHE_DB = 'gdi-cache';
// after a reload the visitor wants what is on the drive now
let cacheSkip = window.performance?.getEntriesByType?.('navigation')[0]?.type === 'reload' ? Date.now() + 4000 : 0;

const cacheMinutes = () => (localStorage.getItem('gdi-cache') === 'off' ? 0 : Number(window.UI?.cache_minutes) || 0);

function cacheStore(mode, run) {
    return new Promise(done => {
        if (!window.indexedDB) return done();
        const open = indexedDB.open(CACHE_DB, 1);
        open.onupgradeneeded = () => open.result.createObjectStore('answers');
        open.onerror = () => done();
        open.onsuccess = () => {
            const db = open.result;
            const tx = db.transaction('answers', mode);
            const request = run(tx.objectStore('answers'));
            tx.oncomplete = () => { db.close(); done(request?.result); };
            tx.onerror = tx.onabort = () => { db.close(); done(); };
        };
    });
}

const clearCache = () => cacheStore('readwrite', store => store.clear());

// like fetch() for the questions that only read
async function cachedFetch(url, init = {}) {
    const minutes = cacheMinutes();
    const body = String(init.body || '');
    // nothing behind a folder password is ever saved
    if (!minutes || init.method !== 'POST' || /"password":"[^"]/.test(body)) return fetch(url, init);
    const key = (url || window.location.pathname) + ' ' + body;
    if (Date.now() > cacheSkip) {
        const kept = await cacheStore('readonly', store => store.get(key));
        if (kept && Date.now() - kept.at < minutes * 60000) {
            showSaved(kept.at);
            return new Response(kept.text, { status: 200, headers: { 'Content-Type': 'application/json' } });
        }
    }
    const response = await fetch(url, init);
    if (response.ok) {
        const text = await response.clone().text();
        if (text.length < 2000000 && !text.startsWith('{"error"')) cacheStore('readwrite', store => store.put({ at: Date.now(), text }, key));
    }
    return response;
}

// says that the page came from the saved copy, with a way to ask again
function showSaved(at) {
    if (document.querySelector('.gdi-saved')) return;
    const bar = document.createElement('div');
    bar.className = 'gdi-saved';
    bar.setAttribute('role', 'status');
    const minutes = Math.round((Date.now() - at) / 60000);
    bar.innerHTML = `<span>Saved ${minutes < 1 ? 'a moment' : minutes + ' min'} ago</span><button type="button">Refresh</button>`;
    bar.querySelector('button').addEventListener('click', async () => { await clearCache(); window.location.reload(); });
    document.body.appendChild(bar);
    setTimeout(() => bar.remove(), 6000);
}

document.addEventListener('click', async event => {
    const button = event.target.closest?.('[data-clear-cache]');
    if (!button) return;
    event.preventDefault();
    await clearCache();
    showToast('Saved data cleared');
});

// The tick boxes stay out of the way until Select is pressed
function addSelectButton() {
    const toolbar = document.querySelector('#content .gdi-toolbar');
    if (!toolbar || toolbar.querySelector('.gdi-select-open') || !document.querySelector('#list .gdi-row-check')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gdi-btn gdi-btn-ghost gdi-select-open';
    button.innerHTML = '<i class="bi bi-check2-square" aria-hidden="true"></i> <span>Select</span>';
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', 'Select files');
    button.addEventListener('click', () => {
        const wrap = toolbar.closest('.gdi-wrap');
        const on = wrap.classList.toggle('is-selecting');
        button.setAttribute('aria-pressed', String(on));
        button.querySelector('span').textContent = on ? 'Done' : 'Select';
        // nothing stays ticked out of sight
        if (!on) wrap.querySelectorAll('.gdi-row-check, #select-all-checkboxes').forEach(box => { box.checked = false; });
    });
    toolbar.appendChild(button);
}

// On narrow screens a row's buttons fold into one, which opens them as a list
function foldActions() {
    addSelectButton();
    document.querySelectorAll('#list .gdi-row-acts').forEach(acts => {
        if (acts.children.length < 2 || acts.querySelector('[data-more]')) return;
        acts.insertAdjacentHTML('beforeend', '<button type="button" class="gdi-act-btn gdi-act-more" data-more title="More" aria-label="More actions"><i class="bi bi-three-dots-vertical" aria-hidden="true"></i></button>');
    });
}

let moreMenu = null;
function closeMore() {
    if (!moreMenu) return;
    moreMenu.button.setAttribute('aria-expanded', 'false');
    moreMenu.box.remove();
    moreMenu = null;
}

document.addEventListener('click', event => {
    const more = event.target.closest?.('[data-more]');
    const open = moreMenu?.button;
    if (moreMenu && !moreMenu.box.contains(event.target)) closeMore();
    if (!more) return;
    event.preventDefault();
    event.stopPropagation();
    if (more === open) return;
    // each entry presses the button it stands for, which stays where its code expects it
    popMenu(more, [...more.parentElement.children].filter(item => item !== more).map(item => ({
        icon: item.querySelector('i')?.outerHTML || '',
        text: item.hasAttribute('data-remove') ? 'Delete' : item.hasAttribute('data-publish') ? 'Public link' : item.title,
        run: () => item.click()
    })));
}, true);

// a small list under a button, like the header's menu
function popMenu(button, entries) {
    const box = document.createElement('div');
    box.className = 'gdi-more-menu';
    box.setAttribute('role', 'menu');
    entries.forEach(({ icon, text, run }) => {
        const entry = document.createElement('button');
        entry.type = 'button';
        entry.setAttribute('role', 'menuitem');
        entry.innerHTML = icon;
        const label = document.createElement('span');
        label.textContent = text;
        entry.appendChild(label);
        entry.addEventListener('click', () => { closeMore(); run(); });
        box.appendChild(entry);
    });
    document.body.appendChild(box);
    // under the button, or above it when there is no room below; never off either side
    const at = button.getBoundingClientRect();
    const width = document.documentElement.clientWidth;
    box.style.left = Math.max(8, Math.min(at.left, width - box.offsetWidth - 8)) + 'px';
    box.style.top = (at.bottom + box.offsetHeight + 8 > window.innerHeight && at.top > box.offsetHeight ? at.top - box.offsetHeight - 6 : at.bottom + 6) + 'px';
    button.setAttribute('aria-expanded', 'true');
    moreMenu = { button, box };
    box.querySelector('button')?.focus({ preventScroll: true });
}

// Deep in a drive the path would take many lines: the levels in the middle go into "…"
function foldCrumbs(list) {
    if (list.dataset.folded) return;
    list.dataset.folded = '1';
    const links = [...list.querySelectorAll('li > a')].map(a => a.parentElement);
    const keep = window.innerWidth < 600 ? 1 : 2;
    const hidden = links.slice(1, links.length - keep);
    if (hidden.length < 2) return;
    const entries = hidden.map(li => {
        const a = li.firstElementChild;
        li.hidden = true;
        if (li.nextElementSibling?.classList.contains('gdi-bc-sep')) li.nextElementSibling.hidden = true;
        return { icon: '<i class="bi bi-folder-fill gdi-icon-folder" aria-hidden="true"></i>', text: a.title || a.textContent, run: () => a.click() };
    });
    hidden[0].insertAdjacentHTML('beforebegin', `<li><button type="button" class="gdi-bc-more" title="${hidden.length} more folders" aria-label="${hidden.length} more folders">…</button></li><li class="gdi-bc-sep">/</li>`);
    const button = hidden[0].previousElementSibling.previousElementSibling.firstElementChild;
    button.addEventListener('click', event => {
        event.stopPropagation();
        const open = moreMenu?.button === button;
        closeMore();
        if (!open) popMenu(button, entries);
    });
}

new MutationObserver(() => document.querySelectorAll('.gdi-bc:not([data-folded])').forEach(foldCrumbs))
    .observe(document.documentElement, { childList: true, subtree: true });
window.addEventListener('scroll', closeMore, { passive: true });
window.addEventListener('resize', closeMore);
document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !moreMenu) return;
    const { button } = moreMenu;
    closeMore();
    button.focus();
});

// show only the rows whose name holds what is typed
function applyListFilter() {
    const input = document.getElementById('folder-filter');
    if (!input) return;
    const q = input.value.trim().toLowerCase();
    let shown = 0, all = 0;
    document.querySelectorAll('#list .gdi-row').forEach(el => {
        const match = !q || q.split(/\s+/).every(word => (el.dataset.name || el.textContent).toLowerCase().includes(word));
        el.style.display = match ? '' : 'none';
        all++;
        if (match) shown++;
    });
    const note = document.getElementById('filter-count');
    if (note) note.textContent = q ? `${shown} of ${all} shown` : '';
}

function requestSearch(params, resultCallback, retries = 3) {
    const p = {
        q:          params['q'] || null,
        page_token: params['page_token'] || null,
        page_index: params['page_index'] || 0,
        ...searchFilters()
    };

    async function performRequest(remainingRetries) {
        try {
            const r = await cachedFetch(`/${window.current_drive_order}:${window.MODEL.is_recent_page ? 'recent' : 'search'}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(p)
            });
            if (!r.ok) throw new Error('Request failed with status ' + r.status);
            const res = await r.json();
            if (res && res.data === null) {
                $('#spinner').remove();
                $('#list').html(`<div class="gdi-empty"><i class="bi bi-search"></i><p>No results found.</p></div>`);
                $('#update').remove();
            } else if (res && res.data) {
                if (resultCallback) resultCallback(res, p);
                $('#update').remove();
            }
        } catch (err) {
            if (remainingRetries > 0) {
                $('#update').html(`<div class="gdi-alert gdi-alert-info">Retrying… (${remainingRetries} left)</div>`);
                await sleep(2000);
                await performRequest(remainingRetries - 1);
            } else {
                $('#update').html(`<div class="gdi-alert gdi-alert-error">Unable to connect after ${retries} attempts.</div>`);
                $('#list').html(`<div class="gdi-empty"><i class="bi bi-wifi-off"></i><p>Connection failed.</p></div>`);
                $('#spinner').remove();
            }
        }
    }

    $('#update').html(`<div class="gdi-alert gdi-alert-info">Searching…</div>`);
    performRequest(retries);
}

// ============================================================================
// FILE LIST VIEW
// ============================================================================
function list(path, id = '', fallback = false) {
    const navfulllink = window.location.pathname;
    const navarray = trimChar(navfulllink, '/').split('/');
    let currentPath = '/';

    // Build breadcrumb
    let bcItems = `<li><a href="/">Home</a></li><li class="gdi-bc-sep">/</li>`;
    if (navarray[0]) {
        for (const i in navarray) {
            const pathPart = navarray[i];
            let decodedPart;
            try { decodedPart = decodeURIComponent(pathPart); } catch (_) { decodedPart = pathPart; }
            decodedPart = decodedPart.replace(/\//g, '%2F');
            const rootMatchL = decodedPart.match(/^(\d+):$/);
            const displayPart = rootMatchL ? (window.drive_names && window.drive_names[+rootMatchL[1]] || decodedPart) : decodedPart;
            const isLast = (Number(i) === navarray.length - 1);
            const label = displayPart;
            currentPath += pathPart + '/';
            if (!label) break;
            if (isLast) {
                bcItems += `<li class="gdi-bc-cur" title="${escHtml(displayPart)}">${escHtml(label)}</li>`;
            } else {
                bcItems += `<li><a href="${currentPath}" title="${escHtml(displayPart)}">${escHtml(label)}</a></li><li class="gdi-bc-sep">/</li>`;
            }
        }
    }

    const containerContent = `
<div class="gdi-wrap">
  <div id="update"></div>
  <div id="head_md" class="gdi-panel gdi-markdown" style="display:none;"></div>
  <div class="gdi-breadcrumb-wrap">
    <ol class="gdi-bc" id="folderne">${bcItems}</ol>
  </div>
  <div class="gdi-panel">
    <div id="select_items" class="gdi-select-bar" style="display:none;">
      <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
        <input type="checkbox" id="select-all-checkboxes"> Select all
      </label>
      <button id="handle-multiple-items-copy" class="gdi-btn gdi-btn-ghost">
        <i class="bi bi-clipboard"></i> Copy selected
      </button>
    </div>
    <div class="gdi-toolbar">
      <input id="folder-filter" class="gdi-filter-input" type="search" placeholder="Filter files…" aria-label="Filter files" autocomplete="off">
      <div class="gdi-view-switch" role="group" aria-label="View">
        <button type="button" data-view="list" title="List" aria-label="List view"><i class="bi bi-list-ul"></i></button>
        <button type="button" data-view="grid" title="Gallery" aria-label="Gallery view"><i class="bi bi-grid"></i></button>
      </div>
    </div>
    <div class="gdi-list-header" id="list-header">
      <span class="gdi-col-name gdi-sort-header" data-sort="name">Name</span>
      <span class="gdi-col-size gdi-sort-header" data-sort="size">Size</span>
      <span class="gdi-col-date gdi-sort-header" data-sort="date">Modified</span>
      <span class="gdi-col-acts"></span>
    </div>
    <div id="list"></div>
    <div id="count" class="gdi-count-bar"></div>
  </div>
  <div id="readme_md" class="gdi-panel gdi-markdown" style="display:none;"></div>
</div>`;

    $('#content').html(containerContent);
    initGallery();
    if (window.UI?.uploads) addUploadButton().then(addConvertButton);
    addFolderButton();

    const password = localStorage.getItem('password' + path);

    $('#list').html(`<div class="gdi-spinner-wrap gdi-with-rows" id="spinner"><div class="gdi-spinner"></div><div class="gdi-skeleton" aria-hidden="true">${'<i></i>'.repeat(5)}</div></div>`);
    $('#readme_md').hide().html('');
    $('#head_md').hide().html('');

    function handleSuccessResult(res, path, prevReqParams) {
        $('#list')
            .data('nextPageToken', res['nextPageToken'])
            .data('curPageIndex', res['curPageIndex']);
        $('#spinner').remove();

        if (res['nextPageToken'] === null) {
            $(window).off('scroll');
            window.scroll_status.event_bound = false;
            window.scroll_status.loading_lock = false;
            if (fallback) append_files_to_fallback_list(path, res['data']['files']);
            else          append_files_to_list(path, res['data']['files']);
        } else {
            if (fallback) append_files_to_fallback_list(path, res['data']['files']);
            else          append_files_to_list(path, res['data']['files']);
            if (window.scroll_status.event_bound !== true) {
                $(window).on('scroll', function() {
                    if ($(this).scrollTop() + $(this).height() > getDocumentHeight() - (Os.isMobile ? 130 : 80)) {
                        if (window.scroll_status.loading_lock === true) return;
                        window.scroll_status.loading_lock = true;
                        $(`<div id="spinner" class="gdi-spinner-wrap"><div class="gdi-spinner"></div></div>`).insertBefore('#readme_md');
                        const $list = $('#list');
                        if (fallback) {
                            requestListPath(path, {
                                id, password: prevReqParams['password'],
                                page_token: $list.data('nextPageToken'),
                                page_index: $list.data('curPageIndex') + 1
                            }, handleSuccessResult, null, 5, true);
                        } else {
                            requestListPath(path, {
                                password: prevReqParams['password'],
                                page_token: $list.data('nextPageToken'),
                                page_index: $list.data('curPageIndex') + 1
                            }, handleSuccessResult, null);
                        }
                    }
                });
                window.scroll_status.event_bound = true;
            }
        }
        if (window.scroll_status.loading_lock === true) window.scroll_status.loading_lock = false;
    }

    if (fallback) {
        requestListPath(path, { id, password }, handleSuccessResult, null, 3, true);
    } else {
        requestListPath(path, { password }, handleSuccessResult, null);
    }

    // Bulk copy handler
    const copyBtn = document.getElementById('handle-multiple-items-copy');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const checked = document.querySelectorAll('input.gdi-row-check:checked');
            if (!checked.length) { alert('No items selected!'); return; }
            const data = Array.from(checked).map(c => c.value).join('\n');
            navigator.clipboard.writeText(data).catch(() => {
                const ta = document.createElement('textarea');
                ta.value = data;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
            });
            showToast(`${checked.length} link${checked.length > 1 ? 's' : ''} copied`);
        });
    }
}

function askPassword(path) {
    $('#spinner').remove();
    const box = document.createElement('dialog');
    box.className = 'gdi-dialog';
    box.innerHTML = `<form method="dialog">
  <h2><i class="bi bi-lock-fill"></i> Locked folder</h2>
  <p>Enter the password to open it.</p>
  <input class="gdi-field-input gdi-secret" type="text" aria-label="Folder password" autocomplete="off" spellcheck="false" autocapitalize="none" required>
  <div><button class="gdi-btn gdi-btn-ghost" type="button" data-back>Go back</button><button class="gdi-btn gdi-btn-primary" value="open">Open</button></div>
</form>`;
    document.body.appendChild(box);
    box.querySelector('[data-back]').onclick = () => box.close('cancel');
    box.addEventListener('close', () => {
        const pw = box.querySelector('input').value;
        const open = box.returnValue === 'open' && pw !== '';
        box.remove();
        if (!open) return history.go(-1);
        localStorage.setItem('password' + path, pw);
        list(path);
    });
    box.showModal();
}

// ============================================================================
// FOLDER FILTER & COLUMN SORT
// ============================================================================
let _folderFilterBound = false;
function initFolderFilter() {
    const input = document.getElementById('folder-filter');
    if (!input || _folderFilterBound) return;
    _folderFilterBound = true;
    input.addEventListener('input', applyListFilter);
}

let _sortState = { col: null, dir: 1 };
function initColumnSort() {
    const headers = document.querySelectorAll('#list-header .gdi-sort-header');
    headers.forEach(header => {
        header.addEventListener('click', function() {
            const col = this.dataset.sort;
            if (_sortState.col === col) _sortState.dir *= -1;
            else { _sortState.col = col; _sortState.dir = 1; }
            headers.forEach(h => h.classList.remove('asc', 'desc'));
            this.classList.add(_sortState.dir === 1 ? 'asc' : 'desc');
            sessionStorage.setItem('gdi-sort', JSON.stringify(_sortState));
            sortFileList(col, _sortState.dir);
        });
    });
    try {
        const saved = JSON.parse(sessionStorage.getItem('gdi-sort'));
        if (saved && saved.col) _sortState = saved;
    } catch (_) {}
}

function sortFileList(col, dir) {
    const $list = $('#list');
    const items = $list.children('.gdi-row').toArray();
    items.sort((a, b) => {
        if (col === 'size') return dir * ((parseFloat($(a).data('bytes')) || 0) - (parseFloat($(b).data('bytes')) || 0));
        if (col === 'date') return dir * (new Date($(a).data('date')) - new Date($(b).data('date')));
        const av = ($(a).data('name') || '').toLowerCase();
        const bv = ($(b).data('name') || '').toLowerCase();
        return dir * av.localeCompare(bv);
    });
    items.forEach(el => $list.append(el));
}

// ============================================================================
// GALLERY VIEW
// ============================================================================
const hasThumbnail = file => ['video', 'image'].some(t => isFileType(file.fileExtension, t)) || isFileType(file.fileExtension, 'document');

function initGallery() {
    const bar = document.querySelector('.gdi-toolbar .gdi-view-switch');
    if (!bar) return;
    bar.addEventListener('click', e => {
        const b = e.target.closest('[data-view]');
        if (!b) return;
        localStorage.setItem('gdi-files-view', b.dataset.view);
        paintGallery();
    });
    paintGallery();
}

// pictures are asked for only in the gallery, and only when their tile comes near
function paintGallery() {
    const list = document.getElementById('list');
    if (!list) return;
    const grid = localStorage.getItem('gdi-files-view') === 'grid';
    list.closest('.gdi-panel').classList.toggle('gdi-gallery', grid);
    document.querySelectorAll('.gdi-toolbar [data-view]').forEach(b => {
        const on = (b.dataset.view === 'grid') === grid;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on);
    });
    if (!grid) return;
    list.querySelectorAll('.gdi-row-icon[data-thumb]:not(.has-thumb)').forEach(icon => {
        const img = new Image();
        icon.classList.add('has-thumb');
        img.alt = '';
        img.loading = 'lazy';
        img.onerror = () => img.remove();
        img.src = icon.dataset.thumb;
        icon.appendChild(img);
    });
}

// ============================================================================
// PICTURE SLIDER — a folder's pictures, one after another; other files are skipped
// ============================================================================
const PICTURE_EXT = ['bmp', 'jpg', 'jpeg', 'png', 'gif', 'svg', 'ico', 'webp', 'avif'];
const isPicture = item => PICTURE_EXT.includes(String(item.fileExtension || '').toLowerCase());
const fileLink = item => UI.second_domain_for_dl ? UI.downloaddomain + item.link : window.location.origin + item.link;
// on a row's icon: what makes it open the slider
// file links are paths (/f/…/name): the first extra starts the query
const withQuery = (url, extra) => url + (url.includes('?') ? '&' : '?') + extra;
const pictureThumb = item => hasThumbnail(item) ? withQuery(fileLink(item), 'thumb=1') : '';
const pictureAttrs = item => item.link && isPicture(item) ? ` data-picture="${escHtml(fileLink(item))}" data-bytes="${Number(item.size) || ''}" data-preview="${escHtml(pictureThumb(item))}" role="button" tabindex="0" aria-label="View picture"` : '';

// the pictures of the list on screen, in the order and with the filter it has now
const listPictures = () => Array.from(document.querySelectorAll('#list .gdi-row'))
    .filter(row => row.style.display !== 'none' && row.querySelector('[data-picture]'))
    .map(row => {
        const { picture, preview, bytes } = row.querySelector('[data-picture]').dataset;
        return { src: picture, preview, bytes, name: row.querySelector('.gdi-row-name').textContent };
    });

// load() returns the pictures there are now; more() asks for the next page and says
// whether there is one. The pictures go round: after the last comes the first.
function openSlider(src, load, more) {
    if (document.querySelector('.gdi-slider')) return;
    let items = load();
    let at = Math.max(0, items.findIndex(i => i.src === src));
    if (!items.length) return;
    const box = document.createElement('dialog');
    box.className = 'gdi-slider';
    box.tabIndex = -1;
    box.setAttribute('aria-label', 'Picture viewer');
    box.innerHTML = `<div class="gdi-slider-bar"><span class="gdi-slider-name"></span><span class="gdi-slider-count" aria-live="polite"></span>
  <button type="button" class="gdi-slider-btn" data-s="out" title="Zoom out" aria-label="Zoom out"><i class="bi bi-zoom-out"></i></button>
  <button type="button" class="gdi-slider-btn" data-s="in" title="Zoom in" aria-label="Zoom in"><i class="bi bi-zoom-in"></i></button>
  <a class="gdi-slider-btn" data-s="save" title="Download" aria-label="Download" download><i class="bi bi-download"></i></a>
  <button type="button" class="gdi-slider-btn" data-s="close" title="Close" aria-label="Close"><i class="bi bi-x-lg"></i></button></div>
<img class="gdi-slider-preview" alt="" hidden><img class="gdi-slider-picture" alt=""><div class="gdi-slider-wait"></div>
<button type="button" class="gdi-slider-btn gdi-slider-prev" data-s="prev" title="Previous picture" aria-label="Previous picture"><i class="bi bi-chevron-left"></i></button>
<button type="button" class="gdi-slider-btn gdi-slider-next" data-s="next" title="Next picture" aria-label="Next picture"><i class="bi bi-chevron-right"></i></button>`;
    const img = box.querySelector('.gdi-slider-picture');
    const preview = box.querySelector('.gdi-slider-preview'), wait = box.querySelector('.gdi-slider-wait');
    preview.onerror = () => { preview.hidden = true; };
    // the photos on both sides are fetched once the one on screen has arrived
    const fetchAround = () => [1, -1].forEach(by => {
        const n = items[(at + by + items.length) % items.length];
        loadPicture(n.src, n.bytes);
    });
    const part = name => box.querySelector(`[data-s="${name}"]`);
    // zoom is around the middle of the picture's space; x and y move it from there
    let zoom = 1, x = 0, y = 0;
    function place(smooth) {
        // no further than the picture's own edges
        const fit = Math.min(img.clientWidth / (img.naturalWidth || 1), img.clientHeight / (img.naturalHeight || 1));
        const most = (size, room) => Math.max(0, (size * fit * zoom - room) / 2);
        const mx = most(img.naturalWidth, img.clientWidth), my = most(img.naturalHeight, img.clientHeight);
        x = Math.max(-mx, Math.min(mx, x));
        y = Math.max(-my, Math.min(my, y));
        img.style.transition = smooth ? 'transform .2s ease' : 'none';
        img.style.transform = zoom > 1 ? `translate(${x}px, ${y}px) scale(${zoom})` : '';
        box.classList.toggle('is-zoomed', zoom > 1);
        part('out').disabled = zoom <= 1;
        part('in').disabled = zoom >= 8;
    }
    // the point under (px, py) stays where it is
    function zoomTo(next, px, py, smooth = true) {
        const to = Math.max(1, Math.min(8, next));
        const area = { left: img.offsetLeft + img.offsetWidth / 2, top: img.offsetTop + img.offsetHeight / 2 };
        const cx = px === undefined ? 0 : px - area.left, cy = py === undefined ? 0 : py - area.top;
        x = cx - (cx - x) * (to / zoom);
        y = cy - (cy - y) * (to / zoom);
        zoom = to;
        if (zoom === 1) x = y = 0;
        place(smooth);
    }
    // a picture comes in once it has loaded: it grows when the viewer opens (from = 0),
    // and slides in from the side it was asked from (1 = next, -1 = previous)
    function enter(from) {
        img.style.opacity = '';
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const start = still ? 'none' : from ? `translateX(${from * 14}%) scale(.94) rotate(${from * 1.5}deg)` : 'translateY(24px) scale(.82)';
        img.animate([{ opacity: 0, transform: start, filter: still ? 'none' : 'blur(8px)' }, { opacity: 1, transform: 'none', filter: 'none' }],
            { duration: still ? 160 : from ? 460 : 560, easing: 'cubic-bezier(.2, .9, .25, 1.08)' });
    }
    function show(from = 0) {
        const item = items[at];
        if (img.dataset.wanted !== item.src) {
            zoomTo(1, undefined, undefined, false);
            img.style.opacity = '0';
            preview.hidden = !item.preview;
            if (item.preview) preview.src = item.preview;
            wait.innerHTML = loadingHtml('Loading the photo…', item.bytes);
            showPicture(img, item.src, item.bytes, wait, () => {
                wait.innerHTML = '';
                preview.hidden = true;
                enter(from);
                if (items.length > 1) fetchAround();
            }, () => { wait.innerHTML = '<p class="gdi-slider-failed">This photo could not be loaded.</p>'; });
        } else if (img.style.opacity !== '0' && items.length > 1) fetchAround(); // the list may have just arrived
        img.alt = item.name;
        box.querySelector('.gdi-slider-name').textContent = item.name;
        box.querySelector('.gdi-slider-count').textContent = items.length > 1 ? `${at + 1} / ${items.length}` : '';
        part('save').href = item.src;
        part('save').hidden = !UI.display_download;
        part('prev').hidden = part('next').hidden = items.length < 2;
        // a button that goes away must not take the arrow keys with it
        const focused = box.ownerDocument.activeElement;
        if (box.open && (!box.contains(focused) || focused.hidden)) box.focus();
        if (at >= items.length - 2 && more) more();
    }
    // more pictures may arrive while the slider is open
    function refresh() {
        const now = load();
        const here = now.findIndex(i => i.src === items[at].src);
        if (here < 0) return;
        items = now; at = here; show();
    }
    const step = by => {
        if (items.length < 2) return;
        // at the end of what is loaded, wait for the next page before going round
        if (by > 0 && at === items.length - 1 && more && more()) return;
        at = (at + by + items.length) % items.length;
        show(by);
    };
    box.addEventListener('click', e => {
        const b = e.target.closest('[data-s]');
        if (!b) return;
        if (b.dataset.s === 'prev') step(-1);
        if (b.dataset.s === 'next') step(1);
        if (b.dataset.s === 'close') box.close();
        if (b.dataset.s === 'in') zoomTo(zoom * 1.5);
        if (b.dataset.s === 'out') zoomTo(zoom / 1.5);
    });
    box.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
        if (e.key === '+' || e.key === '=') zoomTo(zoom * 1.5);
        if (e.key === '-') zoomTo(zoom / 1.5);
        if (e.key === '0') zoomTo(1);
    });
    box.addEventListener('wheel', e => {
        e.preventDefault();
        zoomTo(zoom * Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY, false);
    }, { passive: false });
    // nothing but the picture, as in a phone's gallery; the same tap brings the buttons back
    const bare = () => {
        if (box.classList.toggle('is-bare')) box.focus();
        place(false);
    };
    // one finger or the mouse drags a zoomed picture, or swipes to the next; two fingers zoom;
    // a tap or click hides or shows the buttons, a double one zooms in and out
    const fingers = new Map();
    let from = null, pinch = 0, tapped = 0, single = 0;
    const spread = () => { const [a, b] = [...fingers.values()]; return { far: Math.hypot(a.x - b.x, a.y - b.y), px: (a.x + b.x) / 2, py: (a.y + b.y) / 2 }; };
    box.addEventListener('pointerdown', e => {
        if (e.target.closest('[data-s]')) return;
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (fingers.size === 1) from = { x: e.clientX, y: e.clientY };
        else { from = null; pinch = spread().far; }
    });
    box.addEventListener('pointermove', e => {
        const last = fingers.get(e.pointerId);
        if (!last) return;
        fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (fingers.size === 2) {
            const now = spread();
            if (pinch) zoomTo(zoom * now.far / pinch, now.px, now.py, false);
            pinch = now.far;
        } else if (zoom > 1) {
            x += e.clientX - last.x;
            y += e.clientY - last.y;
            place(false);
        }
    });
    const lift = e => {
        if (!fingers.delete(e.pointerId)) return;
        if (!from || e.type === 'pointercancel') { from = null; return; }
        const dx = e.clientX - from.x, still = Math.hypot(dx, e.clientY - from.y) < 8;
        from = null;
        if (still) {
            clearTimeout(single);
            if (e.timeStamp - tapped < 300) { tapped = 0; zoomTo(zoom > 1 ? 1 : 2.5, e.clientX, e.clientY); }
            else { tapped = e.timeStamp; single = setTimeout(bare, 300); } // unless a second tap follows
        } else if (zoom === 1 && Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    };
    box.addEventListener('pointerup', lift);
    box.addEventListener('pointercancel', lift);
    const list = document.getElementById('list');
    const watch = list && new MutationObserver(refresh);
    if (watch) watch.observe(list, { childList: true });
    box.addEventListener('close', () => { clearTimeout(single); if (watch) watch.disconnect(); box.remove(); });
    box.refresh = refresh;
    document.body.appendChild(box);
    box.showModal();
    show();
}

function openListSlider(icon) {
    openSlider(icon.dataset.picture, listPictures, () => {
        // the list loads its next page when it is scrolled to the end
        if (!$('#list').data('nextPageToken')) return false;
        window.scrollTo(0, document.documentElement.scrollHeight);
        return true;
    });
}
['click', 'keydown'].forEach(type => document.addEventListener(type, e => {
    if (type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
    const icon = e.target.closest && e.target.closest('#list .gdi-row-icon[data-picture]');
    if (!icon) return;
    e.preventDefault();
    openListSlider(icon);
}));

// every page of a folder's listing, not only the first
async function folderFiles(folder) {
    const files = [];
    let token = '';
    for (let page = 0; page <= 20; page++) {
        const res = await (await fetch(folder, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: '', type: 'folder', password: localStorage.getItem('password' + folder) || '', page_token: token, page_index: page })
        })).json();
        if (!res.data) break;
        files.push(...res.data.files);
        token = res.nextPageToken;
        if (!token) break;
    }
    return files;
}

// on a picture's own page the rest of its folder is fetched when the picture is opened
function openPageSlider(src, name, bytes, thumb) {
    const found = [{ src, name, bytes, preview: thumb }];
    openSlider(src, () => found.slice());
    const path = window.location.pathname;
    const folder = path.slice(0, path.lastIndexOf('/') + 1);
    if (!/^\/\d+:\//.test(folder)) return;
    const here = decodeURIComponent(path.slice(folder.length));
    folderFiles(folder).then(files => {
        const all = files.filter(f => f.link && isPicture(f)).map(f => ({ src: f.name === here ? src : fileLink(f), name: f.name, bytes: f.size, preview: pictureThumb(f) }));
        if (!all.some(i => i.src === src)) return;
        found.splice(0, found.length, ...all);
        const box = document.querySelector('.gdi-slider');
        if (box) box.refresh();
    }).catch(() => {}); // without the list there is still the one picture
}

// ============================================================================
// APPEND FILES TO LIST
// ============================================================================
function append_files_to_list(path, files) {
    const $list = $('#list');
    const is_lastpage_loaded = null === $list.data('nextPageToken');

    let html = '';
    let totalsize = 0;
    let is_file = false;

    for (const i in files) {
        const item = files[i];
        const ep = encodeURIComponent(item.name).replace(/\//g, '%2F') + '/';
        const p  = path + ep.replace(/#/g, '%23').replace(/\?/g, '%3F');
        item['modifiedTime'] = utc2delhi(item['modifiedTime']);

        if (item['mimeType'] == 'application/vnd.google-apps.folder') {
            html += `<a href="${p}" class="gdi-row countitems" data-name="${escHtml(item.name.toLowerCase())}" data-date="${item['modifiedTime'] || ''}">
  <span class="gdi-row-icon"><i class="bi bi-folder-fill gdi-icon-folder"></i></span>
  <span class="gdi-row-name">${escHtml(item.name)}</span>
  <span class="gdi-row-size"></span>
  <span class="gdi-row-date">${UI.display_time ? item['modifiedTime'] : ''}</span>
  <span class="gdi-row-acts">${favButton(p, item.name, true)}${publishButton(item)}${organiseButtons(item, true)}${removeButton(item, true)}</span>
</a>`;
        } else {
            const rawSize = Number(item.size);
            totalsize += rawSize;
            item['size'] = formatFileSize(item['size']);
            is_file = true;
            const ext = item.fileExtension;
            const link = item.link ? fileLink(item) : '';
            const encodedName = encodeURIComponent(item.name);
            let pn = path + encodedName + '?a=view';

            const rawFilePath = path + encodedName;
            if (link && is_lastpage_loaded && item.name == 'README.md' && UI.render_readme_md) {
                get_file(rawFilePath, item, function(data) {
                    markdown('#readme_md', data);
                    $('img').addClass('img-fluid');
                });
            }
            if (link && item.name == 'HEAD.md' && UI.render_head_md) {
                get_file(rawFilePath, item, function(data) {
                    markdown('#head_md', data);
                    $('img').addClass('img-fluid');
                });
            }

            const gdocType = GDOC_TYPES[item.mimeType];
            const rowIcon = gdocType ? gdocType.icon : getFileIcon(ext);
            const exportLinks = gdocType && UI.display_download && link
                ? gdocType.formats.map(f => `<a class="gdi-act-btn" href="${withQuery(link, 'fmt=' + f.ext)}" title="Export as ${f.label}" aria-label="Export as ${f.label}" download><span style="font-size:10px;font-weight:600;">${f.label}</span></a>`).join('')
                : '';

            html += `<div class="gdi-row countitems size_items" data-name="${escHtml(item.name.toLowerCase())}" data-bytes="${rawSize}" data-date="${item['modifiedTime'] || ''}">
  ${UI.allow_selecting_files && link ? `<input class="gdi-row-check" type="checkbox" aria-label="Select" value="${link}">` : ''}
  <span class="gdi-row-icon"${item.link && hasThumbnail(item) && !gdocType ? ` data-thumb="${escHtml(withQuery(item.link, 'thumb=1'))}"` : ''}${pictureAttrs(item)}>${rowIcon}</span>
  <a class="gdi-row-name" href="${pn}" title="${escHtml(item.name)}" data-size="${UI.display_size ? item['size'] : ''}">${escHtml(item.name)}</a>
  <span class="gdi-row-size">${UI.display_size ? item['size'] : ''}</span>
  <span class="gdi-row-date">${UI.display_time ? item['modifiedTime'] : ''}</span>
  <span class="gdi-row-acts">
    ${UI.allow_selecting_files ? `<button class="gdi-act-btn" onclick="copyShareUrl(this.closest('.gdi-row').querySelector('.gdi-row-name').href)" title="Copy link" aria-label="Copy link"><i class="bi bi-link-45deg"></i></button>` : ''}
    ${gdocType ? exportLinks : (UI.display_download && link ? `<a class="gdi-act-btn" href="${link}" title="Download" aria-label="Download"><i class="bi bi-download"></i></a>` : '')}
    ${favButton(pn, item.name, false)}
    ${publishButton(item)}
    ${organiseButtons(item, false)}
    ${removeButton(item, false)}
  </span>
</div>`;
        }
    }

    if (is_file && UI.allow_selecting_files) {
        document.getElementById('select_items').style.display = 'flex';
    }

    $list.html(($list.data('curPageIndex') == '0' ? '' : $list.html()) + html);
    paintGallery();
    _folderFilterBound = false;
    initFolderFilter();
    applyListFilter();
    foldActions();
    initColumnSort();

    if (is_lastpage_loaded) {
        const total_size  = formatFileSize(totalsize) || '0 Bytes';
        const total_items = $list.find('.countitems').length;
        const total_files = $list.find('.size_items').length;
        const itemText = total_items === 0 ? 'Empty folder' : `${total_items} item${total_items === 1 ? '' : 's'}`;
        const sizeText = total_files > 0 ? ` &middot; ${total_files} file${total_files === 1 ? '' : 's'}, ${total_size}` : '';
        $('#count').addClass('show').html(itemText + sizeText);
    }
}

// ============================================================================
// FALLBACK LIST (same design)
// ============================================================================
function append_files_to_fallback_list(path, files) {
    try {
        const $list = $('#list');
        const is_lastpage_loaded = null === $list.data('nextPageToken');

        let html = '';
        let totalsize = 0;
        let is_file = false;

        for (const i in files) {
            const item = files[i];
            const p = '/fallback?id=' + encodeURIComponent(item.id);
            item['modifiedTime'] = utc2delhi(item['modifiedTime']);

            if (item['mimeType'] == 'application/vnd.google-apps.folder') {
                html += `<a href="${p}" class="gdi-row countitems" data-name="${escHtml(item.name.toLowerCase())}" data-date="${item['modifiedTime'] || ''}">
  <span class="gdi-row-icon"><i class="bi bi-folder-fill gdi-icon-folder"></i></span>
  <span class="gdi-row-name">${escHtml(item.name)}</span>
  <span class="gdi-row-size"></span>
  <span class="gdi-row-date">${UI.display_time ? item['modifiedTime'] : ''}</span>
  <span class="gdi-row-acts"></span>
</a>`;
            } else {
                const rawSize = Number(item.size);
                totalsize += rawSize;
                item['size'] = formatFileSize(item['size']);
                is_file = true;
                const ext = item.fileExtension;
                const link = item.link ? fileLink(item) : '';
                const pn = p + '&a=view';

                if (link && is_lastpage_loaded && item.name == 'README.md' && UI.render_readme_md) {
                    get_file(p, item, function(data) {
                        markdown('#readme_md', data);
                        $('img').addClass('img-fluid');
                    });
                }
                if (link && item.name == 'HEAD.md' && UI.render_head_md) {
                    get_file(p, item, function(data) {
                        markdown('#head_md', data);
                        $('img').addClass('img-fluid');
                    });
                }

                html += `<div class="gdi-row countitems size_items" data-name="${escHtml(item.name.toLowerCase())}" data-bytes="${rawSize}" data-date="${item['modifiedTime'] || ''}">
  ${UI.allow_selecting_files && link ? `<input class="gdi-row-check" type="checkbox" aria-label="Select" value="${link}">` : ''}
  <span class="gdi-row-icon"${pictureAttrs(item)}>${getFileIcon(ext)}</span>
  <a class="gdi-row-name" href="${pn}" title="${escHtml(item.name)}" data-size="${UI.display_size ? item['size'] : ''}">${escHtml(item.name)}</a>
  <span class="gdi-row-size">${UI.display_size ? item['size'] : ''}</span>
  <span class="gdi-row-date">${UI.display_time ? item['modifiedTime'] : ''}</span>
  <span class="gdi-row-acts">
    ${UI.allow_selecting_files ? `<button class="gdi-act-btn" onclick="copyShareUrl(this.closest('.gdi-row').querySelector('.gdi-row-name').href)" title="Copy link" aria-label="Copy link"><i class="bi bi-link-45deg"></i></button>` : ''}
    ${UI.display_download && link ? `<a class="gdi-act-btn" href="${link}" title="Download" aria-label="Download"><i class="bi bi-download"></i></a>` : ''}
  </span>
</div>`;
            }
        }

        if (is_file && UI.allow_selecting_files) {
            document.getElementById('select_items').style.display = 'flex';
        }

        $list.html(($list.data('curPageIndex') == '0' ? '' : $list.html()) + html);
        foldActions();

        if (is_lastpage_loaded) {
            const total_size  = formatFileSize(totalsize) || '0 Bytes';
            const total_items = $list.find('.countitems').length;
            const total_files = $list.find('.size_items').length;
            const itemText = total_items === 0 ? 'Empty folder' : `${total_items} item${total_items === 1 ? '' : 's'}`;
            const sizeText = total_files > 0 ? ` &middot; ${total_files} file${total_files === 1 ? '' : 's'}, ${total_size}` : '';
            $('#count').addClass('show').html(itemText + sizeText);
        }
    } catch (e) { console.error(e); }
}

// ============================================================================
// SEARCH RESULTS
// ============================================================================
// The choices of the results page live in its address, so Back and sharing keep them
const SEARCH_CHOICES = {
    type: [['', 'All'], ['folder', 'Folders'], ['video', 'Videos'], ['audio', 'Audio'], ['image', 'Images'], ['pdf', 'PDF'], ['document', 'Documents'], ['sheet', 'Spreadsheets'], ['slides', 'Slides'], ['archive', 'Archives']],
    time: [['', 'Any time'], ['day', 'Past day'], ['week', 'Past week'], ['month', 'Past month'], ['year', 'Past year']],
    sort: [['', 'Name'], ['new', 'Newest first'], ['old', 'Oldest first'], ['big', 'Largest first']]
};

function searchFilters() {
    const at = new URLSearchParams(window.location.search);
    return { type: at.get('type') || '', time: at.get('time') || '', sort: at.get('sort') || '', inside: at.get('inside') === '1' };
}

function searchAddress(change) {
    const at = new URLSearchParams(window.location.search);
    Object.entries(change).forEach(([key, value]) => value ? at.set(key, value) : at.delete(key));
    return window.location.pathname + '?' + at;
}

function searchFilterBar() {
    const now = searchFilters();
    const chips = SEARCH_CHOICES.type.map(([value, label]) =>
        `<a class="gdi-filter-chip${now.type === value ? ' is-on' : ''}" href="${escHtml(searchAddress({ type: value }))}"${now.type === value ? ' aria-current="true"' : ''}>${label}</a>`).join('');
    const choice = (key, label) => `<label>${label}<select class="gdi-field-input" data-filter="${key}"${key === 'sort' && now.inside ? ' disabled title="Google sorts by relevance when searching inside files"' : ''}>${SEARCH_CHOICES[key].map(([value, text]) =>
        `<option value="${value}"${now[key] === value ? ' selected' : ''}>${text}</option>`).join('')}</select></label>`;
    return `<div class="gdi-filters">
  <nav class="gdi-filter-chips" aria-label="File type">${chips}</nav>
  <div class="gdi-filters-more">${choice('time', 'Modified')}${choice('sort', 'Sort by')}
    <label class="gdi-filters-inside"><input type="checkbox" data-filter="inside"${now.inside ? ' checked' : ''}><i class="bi bi-file-earmark-text" aria-hidden="true"></i><span>Search inside files too</span><b aria-hidden="true"></b></label>
  </div>
</div>`;
}

function render_search_result_list() {
    // the "Recently added" page is the same list, newest upload first, without a search
    const recent = !!window.MODEL.is_recent_page;
    const q = window.MODEL.q || '';
    const content = `
<div class="gdi-wrap">
  <div id="update"></div>
  <div class="gdi-search-header">
    ${recent ? 'Recently added' : `Search results for <span class="gdi-search-query">"${escHtml(q)}"</span>`}
  </div>
  ${recent ? '' : searchFilterBar()}
  <div class="gdi-toolbar gdi-result-filter">
    <input id="folder-filter" class="gdi-filter-input" type="search" placeholder="Filter these results…" aria-label="Filter these results" autocomplete="off">
    <span id="filter-count" role="status"></span>
  </div>
  <div id="search_gap" class="gdi-alert gdi-alert-info gdi-search-gap" role="status" hidden></div>
  <div class="gdi-panel">
    <div id="select_items" class="gdi-select-bar" style="display:none;">
      <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
        <input type="checkbox" id="select-all-checkboxes"> Select all
      </label>
      <button id="handle-multiple-items-copy" class="gdi-btn gdi-btn-ghost">
        <i class="bi bi-clipboard"></i> Copy selected
      </button>
    </div>
    <div id="list"></div>
    <div id="count" class="gdi-count-bar"></div>
  </div>
  <div id="readme_md" style="display:none;"></div>
</div>`;
    $('#content').html(content);
    $('.gdi-filters').on('change', '[data-filter]', function() {
        const value = this.type === 'checkbox' ? (this.checked ? '1' : '') : this.value;
        const url = searchAddress({ [this.dataset.filter]: value });
        if (window.gdiGo) window.gdiGo(url); else window.location.assign(url);
    });
    $('#list').html(`<div class="gdi-spinner-wrap gdi-with-rows" id="spinner"><div class="gdi-spinner"></div><div class="gdi-skeleton" aria-hidden="true">${'<i></i>'.repeat(5)}</div></div>`);

    function searchSuccessCallback(res, prevReqParams) {
        if (!recent) offerDeepSearch(q, res.data.incompleteSearch);
        $('#list').data('nextPageToken', res['nextPageToken']).data('curPageIndex', res['curPageIndex']);
        $('#spinner').remove();

        if (res['nextPageToken'] === null) {
            $(window).off('scroll');
            window.scroll_status.event_bound = false;
            window.scroll_status.loading_lock = false;
            append_search_result_to_list(res['data']['files']);
        } else {
            append_search_result_to_list(res['data']['files']);
            if (window.scroll_status.event_bound !== true) {
                $(window).on('scroll', function() {
                    if ($(this).scrollTop() + $(this).height() > getDocumentHeight() - (Os.isMobile ? 130 : 80)) {
                        if (window.scroll_status.loading_lock === true) return;
                        window.scroll_status.loading_lock = true;
                        $(`<div id="spinner" class="gdi-spinner-wrap"><div class="gdi-spinner"></div></div>`).insertBefore('#count');
                        const $list = $('#list');
                        requestSearch({
                            q,
                            page_token: $list.data('nextPageToken'),
                            page_index: $list.data('curPageIndex') + 1
                        }, searchSuccessCallback);
                    }
                });
                window.scroll_status.event_bound = true;
            }
        }
        if (window.scroll_status.loading_lock === true) window.scroll_status.loading_lock = false;

        // files outside the listed drives are left out, which can empty a whole page: there is
        // then nothing to scroll, so the next pages are asked for here
        const $list = $('#list');
        if (res['nextPageToken'] && !$list.find('.countitems').length) {
            if (res['curPageIndex'] < 2) {
                requestSearch({ q, page_token: res['nextPageToken'], page_index: res['curPageIndex'] + 1 }, searchSuccessCallback);
            } else {
                $('#count').addClass('show').text(UI.deep_search ? 'No matches in your drives from the quick search. Try Deep search.' : 'No matches found. Try other words.');
            }
        } else if (res['nextPageToken']) {
            $('#count').removeClass('show').empty();
        }
    }

    _folderFilterBound = false;
    initFolderFilter();
    requestSearch({ q }, searchSuccessCallback);

    const copyBtn = document.getElementById('handle-multiple-items-copy');
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const checked = document.querySelectorAll('input.gdi-row-check:checked');
            if (!checked.length) { alert('No items selected!'); return; }
            const data = Array.from(checked).map(c => c.value).join('\n');
            navigator.clipboard.writeText(data).catch(() => {
                const ta = document.createElement('textarea');
                ta.value = data;
                document.body.appendChild(ta);
                ta.select();
                document.execCommand('copy');
                document.body.removeChild(ta);
            });
            showToast(`${checked.length} link${checked.length > 1 ? 's' : ''} copied`);
        });
    }
}

// The first search is one request across every drive. Google may give up part way through it,
// and says so. Where the admin allows, a deep search asks each drive on its own.
function offerDeepSearch(q, incomplete) {
    const box = document.getElementById('search_gap');
    const many = (window.drive_names || []).length > 1;
    const deep = UI.deep_search && many;
    if (!box || !box.hidden || (!incomplete && !deep)) return;
    box.hidden = false;
    box.innerHTML = `<i class="bi bi-${incomplete ? 'exclamation-circle' : 'search'}" aria-hidden="true"></i>
      <span>${incomplete ? 'Search incomplete: Google could not look through every drive, so some files may be missing.' : 'Not finding it? A deep search looks through each drive on its own.'}</span>
      ${deep ? '<button type="button" class="gdi-btn gdi-btn-ghost">Deep search</button>' : ''}`;
    box.querySelector('button')?.addEventListener('click', () => searchDriveByDrive(q, box));
}

async function searchDriveByDrive(q, box) {
    const $list = $('#list');
    const list = $list[0];
    const total = window.drive_names.length;
    let next = 0, done = 0, failed = 0, cut = 0, stopped = false;
    // the page by page loading of the first search ends here
    $(window).off('scroll');
    window.scroll_status.event_bound = false;
    window.scroll_status.loading_lock = true;
    $('#spinner').remove();
    $list.empty().data('nextPageToken', 'more').data('curPageIndex', 1);
    $('#count').removeClass('show').empty();
    box.innerHTML = `<div class="gdi-spinner" aria-hidden="true"></div><span></span><button type="button" class="gdi-btn gdi-btn-ghost">Stop</button>`;
    const text = box.querySelector('span');
    const progress = () => { text.textContent = `Searched ${done} of ${total} drives, ${$list.find('.countitems').length} found`; };
    // stopping cancels the requests still on their way; what has arrived stays
    const abort = new AbortController();
    const stop = () => { stopped = true; abort.abort(); };
    box.querySelector('button').addEventListener('click', stop);
    progress();

    async function oneDrive(order) {
        let page = null;
        for (let i = 0; i < 5; i++) {
            const r = await cachedFetch(`/${order}:search`, {
                signal: abort.signal,
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ q, page_token: page, page_index: i, only: true, ...searchFilters() })
            });
            if (!r.ok) throw new Error('refused');
            const res = await r.json();
            // the page was left: nothing more is wanted
            if (!document.body.contains(list)) return stop();
            if (!res.data) return;
            append_search_result_to_list(res.data.files || []);
            page = res.nextPageToken;
            if (!page || stopped) return;
        }
        cut++;
    }
    async function worker() {
        while (next < total && !stopped && document.body.contains(list)) {
            try { await oneDrive(next++); } catch (_) { if (!stopped) failed++; }
            if (stopped) return;
            done++;
            progress();
        }
    }
    await Promise.all(Array.from({ length: Math.min(8, total) }, worker));
    if (!document.body.contains(list)) return;
    $list.data('nextPageToken', null);
    append_search_result_to_list([]);
    const notes = [stopped ? `Stopped after ${done} of ${total} drives.` : `Searched ${done} of ${total} drives.`];
    if (failed) notes.push(`${failed} could not be searched.`);
    if (cut) notes.push(`${cut} had more than 500 matches: add a word to narrow the search.`);
    box.innerHTML = `<i class="bi bi-${stopped || failed || cut ? 'exclamation-circle' : 'check-circle'}" aria-hidden="true"></i><span></span>`;
    box.querySelector('span').textContent = notes.join(' ');
}

function append_search_result_to_list(files) {
    try {
        const $list = $('#list');
        const is_lastpage_loaded = null === $list.data('nextPageToken');

        let html = '';
        let totalsize = 0;
        let is_file = false;

        for (const i in files) {
            const item = files[i];
            if (item['size'] == undefined) item['size'] = '';
            item['modifiedTime'] = utc2delhi((window.MODEL.is_recent_page && item['createdTime']) || item['modifiedTime']);

            const itemRootIdx = (typeof item['rootIdx'] === 'number') ? item['rootIdx'] : -1;
            if (item['mimeType'] == 'application/vnd.google-apps.folder') {
                html += `<a style="cursor:pointer;" onclick="onSearchResultItemClick('${escHtml(item['id'])}', false, ${itemRootIdx})" data-bs-toggle="modal" data-bs-target="#SearchModel"
  class="gdi-row countitems" data-name="${escHtml(item.name.toLowerCase())}" data-date="${item['modifiedTime'] || ''}">
  <span class="gdi-row-icon"><i class="bi bi-folder-fill gdi-icon-folder"></i></span>
  <span class="gdi-row-name">${escHtml(item.name)}</span>
  <span class="gdi-row-size"></span>
  <span class="gdi-row-date">${UI.display_time ? item['modifiedTime'] : ''}</span>
  <span class="gdi-row-acts"></span>
</a>`;
            } else {
                is_file = true;
                const rawSize = Number(item.size);
                totalsize += rawSize;
                item['size'] = formatFileSize(item['size']);
                const ext = item.fileExtension;
                const link = item.link ? fileLink(item) : '';

                html += `<div class="gdi-row countitems size_items" data-name="${escHtml(item.name.toLowerCase())}" data-bytes="${rawSize}" data-date="${item['modifiedTime'] || ''}">
  ${UI.allow_selecting_files && link ? `<input class="gdi-row-check" type="checkbox" aria-label="Select" value="${link}">` : ''}
  <span class="gdi-row-icon"${pictureAttrs(item)}>${getFileIcon(ext)}</span>
  <span class="gdi-row-name" onclick="onSearchResultItemClick('${escHtml(item['id'])}', true, ${itemRootIdx})" data-bs-toggle="modal" data-bs-target="#SearchModel" style="cursor:pointer;" data-size="${UI.display_size ? item['size'] : ''}">${escHtml(item.name)}</span>
  <span class="gdi-row-size">${UI.display_size ? item['size'] : ''}</span>
  <span class="gdi-row-date">${UI.display_time ? item['modifiedTime'] : ''}</span>
  <span class="gdi-row-acts">
    ${UI.display_download && link ? `<a class="gdi-act-btn" href="${link}" title="Download" aria-label="Download"><i class="bi bi-download"></i></a>` : ''}
  </span>
</div>`;
            }
        }

        if (is_file && UI.allow_selecting_files) {
            document.getElementById('select_items').style.display = 'flex';
        }

        $list.html(($list.data('curPageIndex') == '0' ? '' : $list.html()) + html);
        applyListFilter();
        foldActions();

        if (is_lastpage_loaded) {
            // counted from the list, which holds every page that was loaded
            totalsize = $list.find('.size_items').toArray().reduce((sum, row) => sum + (Number(row.dataset.bytes) || 0), 0);
            const total_size  = formatFileSize(totalsize) || '0 Bytes';
            const total_items = $list.find('.countitems').length;
            const total_files = $list.find('.size_items').length;
            if (total_items === 0) {
                $('#count').addClass('show').html('No results found');
            } else {
                const itemText = `${total_items} result${total_items === 1 ? '' : 's'}`;
                const sizeText = total_files > 0 ? ` &middot; ${total_size}` : '';
                $('#count').addClass('show').html(itemText + sizeText);
            }
        }
    } catch (e) { console.error(e); }
}

// ============================================================================
// SEARCH RESULT CLICK → PATH RESOLUTION
// ============================================================================
// rootIdx values from worker:
//  >= 0  driveId matches roots[rootIdx] — call that drive's id2path directly
//  -1    My Drive file (no driveId) — call drive 0's id2path to walk folder-root chain
//  -2    in a shared drive that is NOT in roots — skip id2path, go straight to fallback
function onSearchResultItemClick(file_id, can_preview, rootIdx) {
    const fallbackUrl = `/fallback?id=${encodeURIComponent(file_id)}${can_preview ? '&a=view' : ''}`;

    function goFallback() {
        const modalEl = document.getElementById('SearchModel');
        const bsModal = modalEl && window.bootstrap?.Modal?.getInstance(modalEl);
        if (bsModal) bsModal.hide();
        window.location.href = fallbackUrl;
    }

    // rootIdx -2: file is in a shared drive not in roots — no point calling id2path
    if (rootIdx === -2) { goFallback(); return; }

    $('#SearchModelLabel').html('Loading…');
    $('#modal-body-space').html(`<div class="gdi-spinner-wrap"><div class="gdi-spinner"></div></div>`);

    // rootIdx >= 0: use that specific drive; -1: drive 0 walks parent chain for folder roots
    const primaryDrive = rootIdx >= 0 ? rootIdx : 0;

    async function tryResolve() {
        try {
            const r = await cachedFetch(`/${primaryDrive}:id2path`, {
                method: 'POST',
                body: JSON.stringify({ id: file_id }),
                headers: { 'Content-Type': 'application/json' }
            });
            if (r.ok) {
                const obj = await r.json();
                if (obj.path) {
                    const href = obj.path.replace(/#/g, '%23').replace(/\?/g, '%3F');
                    $('#SearchModelLabel').html('Open file');
                    $('#modal-body-space').html(`
                      <a class="gdi-btn gdi-btn-primary me-2" href="${href}${can_preview ? '?a=view' : ''}">Open</a>
                      <a class="gdi-btn gdi-btn-ghost" href="${href}${can_preview ? '?a=view' : ''}" target="_blank">Open in new tab</a>`);
                    return;
                }
            }
        } catch (_) {}

        // Parent chain found no configured root — navigate directly to fallback
        goFallback();
    }

    tryResolve();
}

// ============================================================================
// GET FILE CONTENT (for README/HEAD)
// ============================================================================
function get_file(path, file, callback) {
    const key = 'file_path_' + path + file['modifiedTime'];
    const data = localStorage.getItem(key);
    if (data != undefined) return callback(data);
    $.get(path, function(d) {
        localStorage.setItem(key, d);
        callback(d);
    });
}

// ============================================================================
// FALLBACK FILE VIEW
// ============================================================================
async function fallback(id, type) {
    if (type) {
        const cookie_folder_id = await getCookie('root_id') || '';
        $('#content').html(`<div class="gdi-wrap"><div class="gdi-spinner-wrap" style="height:150px;" id="spinner"><div class="gdi-spinner"></div></div></div>`);
        fetch('/0:fallback', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id }),
        })
        .then(r => { if (!r.ok) throw new Error('Request failed'); return r.json(); })
        .then(obj => dispatchFileView(obj, cookie_folder_id))
        .catch(err => { $('#content').html(renderErrorCard(err)); });
    } else {
        return list(id, true);
    }
}

// ============================================================================
// FILE VIEW (?a=view)
// ============================================================================
async function file(path) {
    const cookie_folder_id = await getCookie('root_id') || '';
    $('#content').html(`<div class="gdi-wrap"><div class="gdi-spinner-wrap" style="height:150px;" id="spinner"><div class="gdi-spinner"></div></div></div>`);
    cachedFetch('', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path }),
    })
    .then(r => { if (!r.ok) throw new Error('Request failed'); return r.json(); })
    .then(obj => dispatchFileView(obj, cookie_folder_id))
    .catch(err => { $('#content').html(renderErrorCard(err)); });
}

function dispatchFileView(obj, cookie_folder_id) {
    showFileView(obj, cookie_folder_id);
    addDownloadCount(obj);
    addDetailsPanel(obj);
    addPublishButton(obj);
    addRemoveButton(obj);
    addShortLinkButton(obj);
    addFavouriteButton(obj);
}

// beside the size, when the counter is on
function addDownloadCount(obj) {
    const header = document.querySelector('#content .gdi-file-header');
    if (!header || typeof obj.downloads !== 'number') return;
    const count = document.createElement('span');
    count.className = 'gdi-download-count';
    count.innerHTML = `<i class="bi bi-download" aria-hidden="true"></i> ${obj.downloads.toLocaleString('en-GB')} ${obj.downloads === 1 ? 'download' : 'downloads'}`;
    header.appendChild(count);
}

// with short links switched on, a button beside Download makes one
function addShortLinkButton(obj) {
    const actions = document.querySelector('#content .gdi-viewer-footer .gdi-dl-actions');
    if (!UI.short_links || !actions || !obj.id) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gdi-btn gdi-btn-ghost gdi-short';
    button.innerHTML = '<i class="bi bi-link-45deg" aria-hidden="true"></i> Short link';
    actions.insertBefore(button, actions.querySelector('.gdi-share'));
    button.addEventListener('click', () => {
        button.disabled = true;
        fetch('/0:shorten', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: obj.id }),
        })
        .then(r => { if (!r.ok) throw new Error('Request failed'); return r.json(); })
        .then(res => {
            const short = window.location.origin + res.url;
            // from now on the address shown, copied and shared is the short one
            const shown = document.getElementById('dlurl');
            if (shown) {
                shown.textContent = shown.title = short;
                shown.parentElement.querySelector('button').onclick = () => copyShareUrl(short);
            }
            const share = actions.querySelector('.gdi-share');
            if (share) share.outerHTML = shareButton(short, obj.name, obj.size ? formatFileSize(obj.size) : '');
            copyText(short, 'Short link copied!');
        })
        .catch(() => showToast('The short link could not be made'))
        .finally(() => { button.disabled = false; });
    });
}

function showFileView(obj, cookie_folder_id) {
    const mimeType = obj.mimeType;
    const ext = obj.fileExtension;
    if (mimeType === 'application/vnd.google-apps.folder') {
        window.location.href = window.location.pathname + '/';
        return;
    }
    if (!ext && !mimeType) return;
    const name         = obj.name;
    const encoded_name = encodeURIComponent(name);
    const size         = formatFileSize(obj.size);
    const url          = UI.second_domain_for_dl ? UI.downloaddomain + obj.link : window.location.origin + obj.link;
    const file_id      = obj.id;

    if (!obj.link) {
        file_locked(name, size, ext, obj.blocked);
    } else if (mimeType && GDOC_TYPES[mimeType]) {
        file_workspace(name, size, mimeType, url);
    } else if (FILE_TYPES.video.includes(ext) || (mimeType && mimeType.includes('video'))) {
        const poster = obj.thumbnailLink ? obj.thumbnailLink.replace('s220', 's0') : UI.poster;
        file_video(name, encoded_name, size, poster, url, mimeType, file_id, cookie_folder_id);
    } else if (FILE_TYPES.audio.includes(ext) || (mimeType && mimeType.includes('audio'))) {
        file_audio(name, encoded_name, size, url, file_id, cookie_folder_id);
    } else if (FILE_TYPES.image.includes(ext) || (mimeType && mimeType.includes('image'))) {
        file_image(name, encoded_name, size, url, obj.size, obj.thumbnailLink ? withQuery(url, 'thumb=1') : '');
    } else if (ext === 'pdf' || (mimeType && mimeType.includes('pdf'))) {
        file_pdf(name, encoded_name, size, url, file_id, cookie_folder_id);
    } else if (isFileType(ext, 'code') || isFileType(ext, 'text') || (mimeType && mimeType.startsWith('text/'))) {
        file_text(name, encoded_name, size, obj.size, url, ext);
    } else if (isFileType(ext, 'sheet')) {
        file_sheet(name, encoded_name, size, obj.size, url);
    } else if ((ext || '').toLowerCase() === 'pptx') {
        file_pptx(name, encoded_name, size, obj.size, url);
    } else if ((ext || '').toLowerCase() === 'docx') {
        file_docx(name, encoded_name, size, obj.size, url);
    } else {
        file_others(name, encoded_name, size, url, file_id, cookie_folder_id);
    }
}

// ============================================================================
// FILE DETAILS: closed until asked for, and only then fetched
// ============================================================================
// ============================================================================
// DELETING: offered only when the admin switched it on and the role allows it
// ============================================================================
function publishButton(item) {
    if (!UI.publish) return '';
    return `<button type="button" class="gdi-act-btn gdi-act-publish" data-publish="${escHtml(item.id)}" data-label="${escHtml(item.name)}" title="Public link" aria-label="Public link for ${escHtml(item.name)}"><i class="bi bi-globe2" aria-hidden="true"></i></button>`;
}

function addPublishButton(obj) {
    const actions = document.querySelector('#content .gdi-viewer-footer .gdi-dl-actions');
    if (!UI.publish || !actions || !obj.id || window.location.pathname === '/fallback') return;
    actions.insertAdjacentHTML('beforeend', publishButton(obj));
    const button = actions.lastElementChild;
    button.className = 'gdi-btn gdi-btn-ghost';
    button.insertAdjacentText('beforeend', ' Public link');
}

const SHARE_TIMES = [['3600', '1 hour'], ['86400', '1 day'], ['604800', '7 days'], ['2592000', '30 days'], ['31536000', '1 year'], ['', 'Never expires'], ['at', 'Choose date and time']];

function publishBox(id, name) {
    const box = document.createElement('dialog');
    box.className = 'gdi-remove-box';
    box.innerHTML = `<h2>Public link</h2><p class="gdi-remove-name"></p>
      <p>Anyone with the link can open this without signing in.</p>
      <form class="gdi-publish">
        <label>Works for <select class="gdi-field-input" name="time">${SHARE_TIMES.map(([v, l]) => `<option value="${v}"${v === '604800' ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="gdi-publish-at" hidden>Ends on <input class="gdi-field-input" type="datetime-local" name="at"></label>
        <label>Browsers that may open it <input class="gdi-field-input" type="number" name="max" min="1" placeholder="Unlimited" inputmode="numeric"></label>
        <label>Password <input class="gdi-field-input" type="text" name="linkpass" placeholder="None" autocomplete="off" maxlength="200"></label>
        <div class="gdi-publish-result" role="status" hidden></div>
        <div class="gdi-remove-actions">
          <a href="/shares" target="_blank">Your links</a>
          <button type="button" class="gdi-btn gdi-btn-ghost" data-close>Close</button>
          <button type="submit" class="gdi-btn gdi-btn-primary">Make link</button>
        </div>
      </form>`;
    box.querySelector('.gdi-remove-name').textContent = name;
    const form = box.querySelector('form');
    const result = box.querySelector('.gdi-publish-result');
    form.time.addEventListener('change', () => { form.querySelector('.gdi-publish-at').hidden = form.time.value !== 'at'; });
    box.querySelector('[data-close]').addEventListener('click', () => box.close());
    box.addEventListener('close', () => box.remove());
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const expires = form.time.value === 'at' ? new Date(form.at.value).getTime() || -1 : form.time.value ? Date.now() + Number(form.time.value) * 1000 : 0;
        const button = form.querySelector('[type=submit]');
        button.disabled = true;
        const r = await fetch('/shares', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'create', id, drive: Number(window.current_drive_order), expires, max: Number(form.max.value) || 0, password: form.linkpass.value })
        });
        const res = await r.json().catch(() => ({}));
        button.disabled = false;
        result.hidden = false;
        if (!res.ok) { result.textContent = res.message || 'That did not work. Try again.'; return; }
        result.innerHTML = '<input class="gdi-field-input" readonly aria-label="The link"><button type="button" class="gdi-btn gdi-btn-primary">Copy</button>';
        const input = result.querySelector('input');
        input.value = res.url;
        input.select();
        result.querySelector('button').addEventListener('click', () => copyShareUrl(res.url));
    });
    document.body.appendChild(box);
    box.showModal();
}

document.addEventListener('click', event => {
    const button = event.target.closest?.('[data-publish]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    publishBox(button.dataset.publish, button.dataset.label);
}, true);

function removeButton(item, isFolder) {
    // a shortcut is removed by its own id, and counts as a file
    const folder = isFolder && !item.own;
    if (!(folder ? UI.remove?.folders : UI.remove?.files)) return '';
    return `<button type="button" class="gdi-act-btn gdi-act-remove" data-remove="${escHtml(item.own || item.id)}" data-label="${escHtml(item.name)}" data-kind="${folder ? 'folder' : item.own ? 'shortcut' : 'file'}" title="Delete" aria-label="Delete ${escHtml(item.name)}"><i class="bi bi-trash3" aria-hidden="true"></i></button>`;
}

// ============================================================================
// NEW FOLDER, RENAME, MOVE: offered only when the admin switched it on and the role allows it
// ============================================================================
function organiseButtons(item, isFolder) {
    if (!UI.organise || window.location.pathname === '/fallback') return '';
    const data = `data-id="${escHtml(item.own || item.id)}" data-label="${escHtml(item.name)}"`;
    return `<button type="button" class="gdi-act-btn" data-organise="rename" ${data} title="Rename" aria-label="Rename ${escHtml(item.name)}"><i class="bi bi-pencil" aria-hidden="true"></i></button>`
        + `<button type="button" class="gdi-act-btn" data-organise="move" ${data}${isFolder && !item.own ? ' data-folder' : ''} title="Move" aria-label="Move ${escHtml(item.name)}"><i class="bi bi-folder-symlink" aria-hidden="true"></i></button>`;
}

async function organise(body) {
    const folder = folderOfPage(false);
    const drive = '/' + window.current_drive_order + ':';
    const r = await fetch(drive + 'organise', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...body, path: folder, password: localStorage.getItem('password' + drive + folder) || '', toPassword: body.to ? localStorage.getItem('password' + drive + body.to) || '' : '' })
    });
    const res = await r.json().catch(() => ({}));
    if (!r.ok || !res.ok) throw new Error(res.message || 'That did not work. Try again.');
    await clearCache();
    window.location.reload();
}

// a small box with one question; resolves to what was entered, or '' when closed
function askBox(title, inner, start) {
    const box = document.createElement('dialog');
    box.className = 'gdi-remove-box';
    box.innerHTML = `<h2></h2><form method="dialog">${inner}<div class="gdi-remove-actions"><button type="button" class="gdi-btn gdi-btn-ghost" data-close>Cancel</button><button class="gdi-btn gdi-btn-primary" value="ok">OK</button></div></form>`;
    box.querySelector('h2').textContent = title;
    document.body.appendChild(box);
    box.querySelector('[data-close]').onclick = () => box.close();
    box.showModal();
    start?.(box);
    return new Promise(done => box.addEventListener('close', () => {
        box.remove();
        done(box.returnValue === 'ok' ? box.querySelector('input').value.trim() : '');
    }));
}

const askName = (title, value) => askBox(title, '<input class="gdi-field-input" type="text" name="itemname" autocomplete="off" maxlength="200" required aria-label="Name">', box => {
    const input = box.querySelector('input');
    input.value = value;
    input.focus();
    // the ending of a file's name is usually kept
    input.setSelectionRange(0, value.lastIndexOf('.') > 0 ? value.lastIndexOf('.') : value.length);
});

// folders of this drive, walked one at a time; the answer is the path of the one shown
function askFolder(name, skip) {
    const drive = '/' + window.current_drive_order + ':';
    return askBox(`Move “${name}” to…`, '<input type="hidden" name="to" value="/"><p class="gdi-move-where"></p><ul class="gdi-move-list"></ul>', box => {
        const list = box.querySelector('ul');
        box.querySelector('[value="ok"]').textContent = 'Move here';
        let asked = 0;
        const show = async path => {
            const turn = ++asked;
            box.querySelector('input').value = path;
            box.querySelector('.gdi-move-where').textContent = decodeURIComponent(path);
            list.textContent = 'Loading…';
            const files = await folderFiles(drive + path).catch(() => []);
            if (turn !== asked) return;
            list.textContent = '';
            const entry = (label, icon, to) => {
                const button = document.createElement('button');
                button.type = 'button';
                button.innerHTML = `<i class="bi ${icon}" aria-hidden="true"></i> `;
                button.append(label);
                button.onclick = () => show(to);
                if (icon === 'bi-folder-fill') button.setAttribute('data-no-i18n', '');
                list.appendChild(document.createElement('li')).appendChild(button);
            };
            if (path !== '/') entry('Up one folder', 'bi-arrow-90deg-up', path.replace(/[^/]+\/$/, ''));
            files.filter(f => f.mimeType === 'application/vnd.google-apps.folder' && !(skip && path === folderOfPage(false) && f.name === skip))
                .forEach(f => entry(f.name, 'bi-folder-fill', path + encodeURIComponent(f.name) + '/'));
            if (!list.children.length) list.textContent = 'No folders in here.';
        };
        show('/');
    });
}

document.addEventListener('click', async event => {
    const button = event.target.closest?.('[data-organise]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const { organise: action, id, label } = button.dataset;
    try {
        if (action === 'folder') {
            const name = await askName('New folder', '');
            if (name) await organise({ action, name });
        } else if (action === 'rename') {
            const name = await askName('Rename', label);
            if (name && name !== label) await organise({ action, id, name });
        } else {
            const to = await askFolder(label, button.hasAttribute('data-folder') ? label : '');
            if (to) await organise({ action, id, to });
        }
    } catch (error) {
        window.alert(error.message);
    }
}, true);

function addFolderButton() {
    const toolbar = document.querySelector('.gdi-toolbar');
    if (!UI.organise || !toolbar || toolbar.querySelector('[data-organise="folder"]') || window.location.pathname === '/fallback') return;
    toolbar.insertAdjacentHTML('beforeend', '<button type="button" class="gdi-btn gdi-btn-ghost" data-organise="folder" title="New folder" aria-label="New folder"><i class="bi bi-folder-plus" aria-hidden="true"></i> <span>New folder</span></button>');
}

function addRemoveButton(obj) {
    const actions = document.querySelector('#content .gdi-viewer-footer .gdi-dl-actions');
    if (!UI.remove?.files || !actions || !obj.id || !window.MODEL || window.location.pathname === '/fallback') return;
    actions.insertAdjacentHTML('beforeend', removeButton(obj, false));
    const button = actions.lastElementChild;
    button.className = 'gdi-btn gdi-btn-ghost gdi-act-remove';
    button.insertAdjacentText('beforeend', ' Delete');
    button.dataset.page = '1';
}

// the folder part of the address, without the drive number
function folderOfPage(isFilePage) {
    const path = window.location.pathname.replace(/^\/\d+:/, '');
    return isFilePage ? path.replace(/[^/]*$/, '') : path;
}

function askRemove(name, kind) {
    const box = document.createElement('dialog');
    box.className = 'gdi-remove-box';
    box.innerHTML = `<h2>Delete this ${kind}?</h2><p class="gdi-remove-name"></p>
      <p>${kind === 'folder' ? 'Everything inside it goes with it. ' : kind === 'shortcut' ? 'Only the shortcut goes; what it points to stays. ' : ''}The Drive trash keeps it for 30 days.</p>
      <form method="dialog" class="gdi-remove-actions">
        <button class="gdi-btn gdi-btn-ghost" value="" autofocus>Cancel</button>
        ${UI.remove.forever ? '<button class="gdi-btn gdi-btn-danger" value="forever">Delete for good</button>' : ''}
        <button class="gdi-btn gdi-btn-primary" value="trash">Move to trash</button>
      </form>`;
    box.querySelector('.gdi-remove-name').textContent = name;
    document.body.appendChild(box);
    box.showModal();
    return new Promise(done => box.addEventListener('close', () => {
        box.remove();
        const action = box.returnValue;
        done(action === 'forever' && !window.confirm(`Delete “${name}” for good? This cannot be undone.`) ? '' : action);
    }));
}

async function sendRemove(id, action, folder) {
    const r = await fetch(`/${window.current_drive_order}:remove`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action, path: folder, password: localStorage.getItem('password/' + window.current_drive_order + ':' + folder) || '' })
    });
    const res = await r.json().catch(() => ({}));
    if (!r.ok || !res.ok) throw new Error(res.message || 'That did not work. Try again.');
}

// after moving something to the trash, a way back for a little while
function offerUndo(name, id, folder, row) {
    document.querySelector('.gdi-undo')?.remove();
    const bar = document.createElement('div');
    bar.className = 'gdi-undo';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<span></span><button type="button" class="gdi-btn gdi-btn-ghost">Undo</button>';
    bar.querySelector('span').textContent = `Moved “${name}” to trash`;
    document.body.appendChild(bar);
    const timer = setTimeout(() => bar.remove(), 10000);
    bar.querySelector('button').addEventListener('click', async () => {
        clearTimeout(timer);
        bar.remove();
        try {
            await sendRemove(id, 'restore', folder);
            await clearCache();
            if (row?.isConnected) row.hidden = false; else window.location.reload();
            showToast('Restored');
        } catch (error) {
            window.alert(error.message);
        }
    });
}

// capture: a folder row is itself a link, which must not open
document.addEventListener('click', async event => {
    const button = event.target.closest?.('[data-remove]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const { remove: id, label: name, kind, page } = button.dataset;
    const action = await askRemove(name, kind);
    if (!action) return;
    const folder = folderOfPage(Boolean(page));
    const row = button.closest('.gdi-row');
    button.disabled = true;
    try {
        await sendRemove(id, action, folder);
    } catch (error) {
        button.disabled = false;
        window.alert(error.message);
        return;
    }
    if (page) {
        const back = window.location.pathname.replace(/[^/]*$/, '');
        if (window.gdiGo) window.gdiGo(back); else window.location.assign(back);
    } else if (row) row.hidden = true;
    await clearCache();
    if (action === 'trash') offerUndo(name, id, folder, page ? null : row);
    else showToast('Deleted');
}, true);

function addDetailsPanel(obj) {
    const card = document.querySelector('#content .gdi-viewer-card');
    if (!UI.file_details || !card || !obj.id || obj.mimeType === 'application/vnd.google-apps.folder') return;
    const panel = document.createElement('details');
    panel.className = 'gdi-details';
    panel.innerHTML = `<summary><i class="bi bi-info-circle" aria-hidden="true"></i><span>Details</span><i class="bi bi-chevron-down gdi-details-arrow" aria-hidden="true"></i></summary>
      <div class="gdi-details-body" aria-live="polite"></div>`;
    card.insertBefore(panel, card.querySelector(':scope > .gdi-viewer-footer'));
    const body = panel.querySelector('.gdi-details-body');
    let asked = false;
    panel.addEventListener('toggle', () => {
        if (!panel.open || asked) return;
        asked = true;
        body.innerHTML = '<div class="gdi-spinner-wrap"><div class="gdi-spinner"></div></div>';
        cachedFetch('/0:details', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: obj.id }),
        })
        .then(r => { if (!r.ok) throw new Error('Request failed'); return r.json(); })
        .then(info => { body.innerHTML = detailRows(info); })
        .catch(() => {
            asked = false; // closing and opening tries again
            body.innerHTML = '<p class="gdi-details-note">The details could not be loaded.</p>';
        });
    });
    body.addEventListener('click', event => {
        const button = event.target.closest('[data-copy]');
        if (button) copyText(button.dataset.copy, 'Copied!');
    });
}

function detailRows(info) {
    const image = info.imageMediaMetadata || {};
    const video = info.videoMediaMetadata || {};
    const turned = image.rotation % 2 === 1;
    const width = video.width || (turned ? image.height : image.width);
    const height = video.height || (turned ? image.width : image.height);
    const seconds = Math.round(Number(video.durationMillis || 0) / 1000);
    const two = n => String(n).padStart(2, '0');
    const duration = seconds ? (seconds >= 3600 ? `${Math.floor(seconds / 3600)}:${two(Math.floor(seconds / 60) % 60)}` : Math.floor(seconds / 60)) + `:${two(seconds % 60)}` : '';
    const exposure = image.exposureTime ? (image.exposureTime < 1 ? `1/${Math.round(1 / image.exposureTime)} s` : `${image.exposureTime} s`) : '';
    const camera = [image.cameraMake, image.cameraModel].filter(Boolean).join(' ');
    // 27 Dec 2026, 1:17 pm
    const when = iso => iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }) : '';
    const rows = [
        ['Type', info.mimeType],
        ['Size', info.size ? `${formatFileSize(info.size)} (${Number(info.size).toLocaleString('en-GB')} bytes)` : ''],
        ['Created', when(info.createdTime)],
        ['Modified', when(info.modifiedTime)],
        ['Dimensions', width && height ? `${width} × ${height} pixels` : ''],
        ['Duration', duration],
        ['Taken', /^\d{4}:\d\d:\d\d /.test(image.time) ? when(image.time.replace(/^(\d+):(\d+):(\d+) /, '$1-$2-$3T')) : image.time],
        ['Camera', camera],
        ['Lens', image.lens],
        ['Exposure', [exposure, image.aperture ? `f/${+image.aperture.toFixed(1)}` : '', image.isoSpeed ? `ISO ${image.isoSpeed}` : '', image.focalLength ? `${+image.focalLength.toFixed(1)} mm` : ''].filter(Boolean).join(' · ')],
        ['Description', info.description],
    ].filter(row => row[1]).map(([label, value]) => `<dt>${label}</dt><dd>${escHtml(String(value))}</dd>`);
    [['MD5', info.md5Checksum], ['SHA-1', info.sha1Checksum], ['SHA-256', info.sha256Checksum]].forEach(([label, value]) => {
        if (value) rows.push(`<dt>${label}</dt><dd class="gdi-hash"><code>${escHtml(value)}</code><button type="button" class="gdi-btn gdi-btn-ghost gdi-btn-icon" data-copy="${escHtml(value)}" title="Copy ${label}" aria-label="Copy ${label}"><i class="bi bi-clipboard"></i></button></dd>`);
    });
    return `<dl>${rows.join('')}</dl>`;
}

// ============================================================================
// SHARED UI HELPERS
// ============================================================================
function renderErrorCard(error) {
    return `<div class="gdi-wrap">
  <div class="gdi-viewer">
    <div class="gdi-viewer-card">
      <div class="gdi-file-header">
        <span class="gdi-file-header-icon"><i class="bi bi-exclamation-triangle-fill" style="color:#dc2626;"></i></span>
        <div class="gdi-file-header-info">
          <div class="gdi-file-header-name">Unable to load file</div>
          <div class="gdi-file-header-meta">${escHtml(String(error))}</div>
        </div>
      </div>
      <div class="gdi-viewer-footer">
        <a href="/" class="gdi-btn gdi-btn-primary"><i class="bi bi-house"></i> Home</a>
        <a href="javascript:history.back()" class="gdi-btn gdi-btn-ghost ms-2"><i class="bi bi-arrow-left"></i> Back</a>
      </div>
    </div>
  </div>
</div>`;
}

// Share on WhatsApp: the name, the size, an empty line and the link
function shareButton(url, name, size) {
    if (UI.share === false) return '';
    const text = [name, size].filter(Boolean).join('\n') + '\n\n' + url;
    return `<a class="gdi-btn gdi-btn-ghost gdi-btn-icon gdi-share" href="https://wa.me/?text=${encodeURIComponent(text)}" target="_blank" rel="noopener noreferrer" title="Share on WhatsApp" aria-label="Share on WhatsApp"><i class="bi bi-share"></i></a>`;
}

/**
 * Render the download URL bar + download/open-in-app buttons.
 */
function renderDownloadButtons(url, encoded_name, opts = {}) {
    const url_base64 = btoa(url);
    const mediaItems = opts.showMedia ? `
      <li><a class="dropdown-item" href="iina://weblink?url=${url}"><i class="bi bi-play-circle me-2"></i>IINA</a></li>
      <li><a class="dropdown-item" href="potplayer://${url}"><i class="bi bi-play-circle me-2"></i>PotPlayer</a></li>
      <li><a class="dropdown-item" href="vlc://${url}"><i class="bi bi-play-circle me-2"></i>VLC Mobile</a></li>
      <li><a class="dropdown-item" href="${url}"><i class="bi bi-play-circle me-2"></i>VLC Desktop</a></li>
      <li><a class="dropdown-item" href="nplayer-${url}"><i class="bi bi-play-circle me-2"></i>nPlayer</a></li>
      <li><a class="dropdown-item" href="intent://${url}#Intent;type=video/any;package=is.xyz.mpv;scheme=https;end;"><i class="bi bi-play-circle me-2"></i>mpv Android</a></li>
      <li><a class="dropdown-item" href="mpv://${url_base64}"><i class="bi bi-play-circle me-2"></i>mpv x64</a></li>
      <li><a class="dropdown-item" href="intent:${url}#Intent;package=com.mxtech.videoplayer.ad;S.title=${encoded_name};end"><i class="bi bi-play-circle me-2"></i>MX Player (Free)</a></li>
      <li><a class="dropdown-item" href="intent:${url}#Intent;package=com.mxtech.videoplayer.pro;S.title=${encoded_name};end"><i class="bi bi-play-circle me-2"></i>MX Player (Pro)</a></li>
      <li><hr class="dropdown-divider"></li>` : '';

    return `<div class="gdi-dl-wrap">
  <div class="gdi-dl-url-row">
    <span class="gdi-dl-url-text" id="dlurl" title="${escHtml(url)}">${escHtml(url)}</span>
    <button class="gdi-btn gdi-btn-ghost gdi-btn-icon" type="button" onclick="copyShareUrl(${escHtml(JSON.stringify(url))})" title="Copy URL" aria-label="Copy URL"><i class="bi bi-clipboard"></i></button>
  </div>
  <div class="gdi-dl-actions">
    <a href="${url}" class="gdi-btn gdi-btn-primary"><i class="bi bi-download"></i> Download</a>
    ${UI.convert ? `<button type="button" class="gdi-btn gdi-btn-ghost" data-convert="${escHtml(url)}" data-name="${escHtml(decodeURIComponent(encoded_name))}"><i class="bi bi-arrow-repeat" aria-hidden="true"></i> Convert</button>` : ''}
    ${shareButton(url, decodeURIComponent(encoded_name), opts.size)}
    <div class="dropdown">
      <button type="button" class="gdi-btn gdi-btn-ghost gdi-btn-icon dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" title="More options" aria-label="More options"><i class="bi bi-three-dots-vertical"></i></button>
      <ul class="dropdown-menu">
        ${mediaItems}
        <li><a class="dropdown-item" href="intent:${url}#Intent;component=idm.internet.download.manager/idm.internet.download.manager.Downloader;S.title=${encoded_name};end"><i class="bi bi-cloud-download me-2"></i>1DM Free</a></li>
        <li><a class="dropdown-item" href="intent:${url}#Intent;component=idm.internet.download.manager.adm.lite/idm.internet.download.manager.Downloader;S.title=${encoded_name};end"><i class="bi bi-cloud-download me-2"></i>1DM Lite</a></li>
        <li><a class="dropdown-item" href="intent:${url}#Intent;component=idm.internet.download.manager.plus/idm.internet.download.manager.Downloader;S.title=${encoded_name};end"><i class="bi bi-cloud-download me-2"></i>1DM+ Plus</a></li>
      </ul>
    </div>
  </div>
</div>`;
}

// ============================================================================
// COPY + TOAST
// ============================================================================
function copyText(text, done) {
    navigator.clipboard.writeText(text)
        .then(() => showToast(done))
        .catch(() => {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            showToast(done);
        });
}

function copyShareUrl(url) {
    copyText(url, 'Link copied!');
}

function showToast(message) {
    let container = document.getElementById('gdi-toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'gdi-toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'gdi-toast';
    toast.innerHTML = `<i class="bi bi-check-circle-fill"></i> ${message}`;
    container.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('gdi-toast-out');
        setTimeout(() => toast.remove(), 200);
    }, 2400);
}

// ============================================================================
// FILE VIEWER — viewer card helper
// ============================================================================
function _viewerBreadcrumb() {
    return generateBreadcrumb(window.location.pathname);
}

function _viewerCard(iconHtml, name, size, bodyHtml, footerHtml) {
    return `<div class="gdi-wrap">
  <div class="gdi-viewer">
    <div class="gdi-breadcrumb-wrap">
      <ol class="gdi-bc">${_viewerBreadcrumb()}</ol>
    </div>
    <div class="gdi-viewer-card">
      <div class="gdi-file-header">
        <span class="gdi-file-header-icon">${iconHtml}</span>
        <div class="gdi-file-header-info">
          <div class="gdi-file-header-name">${escHtml(name)}</div>
          <div class="gdi-file-header-meta">${escHtml(size)}</div>
        </div>
      </div>
      <div class="gdi-viewer-body">${bodyHtml}</div>
      ${footerHtml ? `<div class="gdi-viewer-footer">${footerHtml}</div>` : ''}
    </div>
  </div>
</div>`;
}

// ============================================================================
// A FILE THAT MAY NOT BE OPENED: what it is, and nothing of what is in it
// ============================================================================
function file_locked(name, size, ext, blocked) {
    const signIn = UI.guest && !blocked;
    const why = blocked ? 'The owner of this file has turned off downloading, so it cannot be opened here.'
        : UI.guest ? 'Sign in to open or download this file.' : 'Your account can see this file but cannot open or download it.';
    $('#content').html(_viewerCard(
        getFileIcon(ext || ''), name, size,
        `<p class="mb-3 gdi-locked"><i class="bi bi-lock" aria-hidden="true"></i> ${why}</p>`,
        signIn ? '<div class="gdi-dl-actions"><a class="gdi-btn gdi-btn-primary" href="/login"><i class="bi bi-box-arrow-in-right"></i> Sign in</a></div>' : ''
    ));
}

// ============================================================================
// FILE VIEWER — Generic
// ============================================================================
function file_others(name, encoded_name, size, url, file_id, cookie_folder_id) {
    const icon = getFileIcon(name.split('.').pop());
    $('#content').html(_viewerCard(
        icon, name, size,
        `<p class="mb-3" style="color:var(--gdi-text-muted);font-size:13px;">No preview available for this file type.</p>`,
        renderDownloadButtons(url, encoded_name, { size })
    ));
}

// ============================================================================
// FILE VIEWER — Google Workspace (Docs / Sheets / Slides)
// ============================================================================
function file_workspace(name, size, mimeType, baseLink) {
    const gdoc = GDOC_TYPES[mimeType];
    const icon = gdoc ? gdoc.icon : '<i class="bi bi-file-earmark-text"></i>';
    const typeName = gdoc ? gdoc.name : 'Workspace File';
    const formats = gdoc ? gdoc.formats : [];

    const btns = formats.map(f =>
        `<a class="gdi-btn gdi-btn-ghost" href="${withQuery(baseLink, 'fmt=' + f.ext)}" download="${escHtml(name)}.${f.ext}"><i class="bi bi-download"></i> ${f.label}</a>`
    ).join('');
    const footer = `<div class="gdi-dl-actions gdi-export">${btns}${shareButton(baseLink, name, '')}</div>`;

    // Sheets are shown as a table, everything that can become a PDF in the PDF viewer
    if (mimeType === 'application/vnd.google-apps.spreadsheet') return file_sheet(name, encodeURIComponent(name), size, 0, withQuery(baseLink, 'fmt=xlsx'), footer);
    if (formats.some(f => f.ext === 'pdf')) return file_pdf(name, encodeURIComponent(name), size, withQuery(baseLink, 'fmt=pdf'), '', '', footer);

    const bodyHtml = `<p style="color:var(--gdi-text-muted);font-size:13px;margin-bottom:12px;">This is a <strong>${escHtml(typeName)}</strong>. It cannot be shown here: choose a format to download.</p>`;
    $('#content').html(_viewerCard(icon, name, size, bodyHtml, footer));
}

// ============================================================================
// FILE VIEWER — shared parts
// ============================================================================
// the browser check's pass ran out while the page was open: loading again checks again
const plainFetch = window.fetch.bind(window);
window.fetch = async (...args) => {
    const response = await plainFetch(...args);
    if (response.status === 403 && response.headers.get('X-GDI-Check')) window.location.reload();
    return response;
};

function loadScript(src, integrity) {
    window._gdiScripts = window._gdiScripts || {};
    if (!window._gdiScripts[src]) {
        window._gdiScripts[src] = new Promise((done, failed) => {
            const s = document.createElement('script');
            s.src = src;
            if (integrity) { s.integrity = integrity; s.crossOrigin = 'anonymous'; }
            s.onload = done;
            s.onerror = () => { delete window._gdiScripts[src]; failed(new Error('The viewer could not be loaded')); };
            document.head.appendChild(s);
        });
    }
    return window._gdiScripts[src];
}

// What shows while something is on its way: what it is, and how far it has come
function loadingHtml(label, bytes) {
    const size = Number(bytes) > 0 ? formatFileSize(bytes) : '';
    return `<div class="gdi-loading" role="status"><div class="gdi-spinner"></div><p>${escHtml(label)}</p>`
        + `<div class="gdi-progress is-unknown" aria-hidden="true"><i></i></div><small>${size}</small></div>`;
}

function showProgress(root, loaded, total) {
    const bar = root && root.querySelector('.gdi-progress');
    if (!bar) return;
    const part = total ? Math.min(1, loaded / total) : 0;
    bar.classList.toggle('is-unknown', !total);
    bar.firstElementChild.style.width = total ? part * 100 + '%' : '';
    bar.nextElementSibling.textContent = total ? `${formatFileSize(loaded)} of ${formatFileSize(total)} · ${Math.floor(part * 100)}%` : formatFileSize(loaded);
}

// reads an answer piece by piece, so that how far it has come can be shown
async function readWithProgress(response, bytes, report) {
    const type = response.headers.get('content-type') || '';
    if (!response.body || !response.body.getReader) return response.blob();
    const total = Number(response.headers.get('content-length')) || Number(bytes) || 0;
    const reader = response.body.getReader();
    const parts = [];
    let loaded = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        parts.push(value);
        loaded += value.length;
        report(loaded, total);
    }
    return new Blob(parts, { type });
}

// Photos already asked for, the latest few. A photo is read by the page itself to know how
// far it has come; when that is not allowed, or it is not a plain photo (an SVG must never
// become an address of this site), the picture tag loads it from its own address.
const pictureStore = new Map();
function loadPicture(src, bytes) {
    let entry = pictureStore.get(src);
    if (entry) return entry;
    entry = { loaded: 0, total: Number(bytes) || 0, listen: null };
    entry.ready = fetch(src).then(async r => {
        if (!r.ok || !/^image\/(jpeg|png|gif|webp|avif|bmp)/i.test(r.headers.get('content-type') || '')) {
            if (r.body) r.body.cancel();
            return src;
        }
        const blob = await readWithProgress(r, entry.total, (loaded, total) => {
            Object.assign(entry, { loaded, total });
            if (entry.listen) entry.listen(loaded, total);
        });
        return URL.createObjectURL(blob);
    }).catch(() => src);
    pictureStore.set(src, entry);
    if (pictureStore.size > 8) {
        const [oldest, old] = pictureStore.entries().next().value;
        pictureStore.delete(oldest);
        old.ready.then(address => { if (address !== oldest) URL.revokeObjectURL(address); });
    }
    return entry;
}

// puts a photo into an <img>, saying how far it is until it has arrived
function showPicture(img, src, bytes, loading, done, failed) {
    img.dataset.wanted = src;
    const entry = loadPicture(src, bytes);
    entry.listen = (loaded, total) => { if (img.dataset.wanted === src) showProgress(loading, loaded, total); };
    if (entry.loaded) showProgress(loading, entry.loaded, entry.total);
    entry.ready.then(address => {
        if (img.dataset.wanted !== src) return; // another photo was asked for meanwhile
        img.onload = done;
        img.onerror = () => {
            pictureStore.delete(src);
            if (img.getAttribute('src') !== src) img.src = src;
            else failed();
        };
        img.src = address;
    });
}

async function fetchFile(url, bytes, limitMb) {
    if (Number(bytes) > limitMb * 1048576) throw new Error(`Too large to show here (over ${limitMb} MB). Download it instead.`);
    const r = await fetch(url);
    if (!r.ok) throw new Error('The file could not be read');
    const box = document.querySelector('#content .gdi-view');
    const blob = await readWithProgress(r, bytes, (loaded, total) => showProgress(box, loaded, total));
    const label = box && box.querySelector('.gdi-loading p');
    if (label) label.textContent = 'Preparing the preview…';
    return new Response(blob);
}

function viewerError(box, err) {
    box.innerHTML = `<div class="gdi-view-note"><i class="bi bi-eye-slash"></i><p>${escHtml(err && err.message || 'This file could not be shown.')}</p></div>`;
}

function viewerSpinner(label) {
    return loadingHtml(label || 'Loading the file…');
}

// A page from the drive is shown with scripts, forms and links switched off, and nothing
// loaded from other sites
function safeFrame(box, html, title) {
    const frame = document.createElement('iframe');
    frame.className = 'gdi-safe-frame';
    frame.title = title;
    frame.setAttribute('sandbox', '');
    frame.setAttribute('referrerpolicy', 'no-referrer');
    frame.srcdoc = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; media-src data:; font-src data:"><base target="_blank">` + html;
    box.innerHTML = '';
    box.appendChild(frame);
}

const DOC_STYLE = '<style>html{background:#fff;color:#1b2330}body{font:16px/1.65 system-ui,-apple-system,"Segoe UI",sans-serif;max-width:760px;margin:0 auto;padding:24px;overflow-wrap:anywhere}img{max-width:100%;height:auto}table{border-collapse:collapse;max-width:100%}td,th{border:1px solid #d4dbe6;padding:6px 10px;vertical-align:top}</style>';

function tableHtml(rows) {
    const shown = rows.slice(0, 1000);
    const width = Math.min(60, shown.reduce((n, r) => Math.max(n, r.length), 0));
    const cells = (r, tag) => Array.from({ length: width }, (_, i) => `<${tag}>${escHtml(String(r[i] ?? ''))}</${tag}>`).join('');
    if (!width) return '<div class="gdi-view-note"><p>This sheet is empty.</p></div>';
    return `<table class="gdi-table"><thead><tr><th class="gdi-table-num">#</th>${cells(shown[0], 'th')}</tr></thead><tbody>`
        + shown.slice(1).map((r, i) => `<tr><th class="gdi-table-num">${i + 2}</th>${cells(r, 'td')}</tr>`).join('')
        + `</tbody></table>${rows.length > shown.length ? '<p class="gdi-view-more">Only the first 1,000 rows are shown.</p>' : ''}`;
}

function parseCsv(text, sep) {
    const rows = [];
    let row = [], cell = '', quoted = false;
    for (let i = 0; i < text.length && rows.length <= 1000; i++) {
        const c = text[i];
        if (quoted) {
            if (c !== '"') cell += c;
            else if (text[i + 1] === '"') { cell += '"'; i++; }
            else quoted = false;
        } else if (c === '"' && !cell) quoted = true;
        else if (c === sep) { row.push(cell); cell = ''; }
        else if (c === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = ''; }
        else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
}

// Toolbar with a tab for each way of looking at the file
function viewerShell(tabs, extra) {
    return `<div class="gdi-view-bar">
  <div class="gdi-view-tabs">${tabs.map((t, i) => `<button type="button" class="gdi-view-tab${i ? '' : ' is-on'}" data-tab="${i}" aria-pressed="${!i}">${escHtml(t)}</button>`).join('')}</div>
  <div class="gdi-view-tools">${extra || ''}<button type="button" class="gdi-btn gdi-btn-ghost gdi-btn-icon" data-do="full" title="Full screen" aria-label="Full screen"><i class="bi bi-arrows-fullscreen"></i></button></div>
</div>
<div class="gdi-view" tabindex="0">${viewerSpinner()}</div>`;
}

function wireViewer(show, onTool) {
    const root = document.querySelector('.gdi-viewer-body');
    root.addEventListener('click', e => {
        const tab = e.target.closest('[data-tab]');
        if (tab) {
            root.querySelectorAll('[data-tab]').forEach(t => { t.classList.toggle('is-on', t === tab); t.setAttribute('aria-pressed', t === tab); });
            return show(Number(tab.dataset.tab));
        }
        const tool = e.target.closest('[data-do]');
        if (!tool) return;
        if (tool.dataset.do === 'full') {
            if (document.fullscreenElement) document.exitFullscreen();
            else if (root.requestFullscreen) root.requestFullscreen();
        } else if (onTool) onTool(tool.dataset.do, tool);
    });
    return root.querySelector('.gdi-view');
}

// ============================================================================
// FILE VIEWER — text, code, Markdown, tables and web pages
// ============================================================================
function file_text(name, encoded_name, size, bytes, url, ext) {
    const e = (ext || '').toLowerCase();
    const kind = e === 'html' || e === 'htm' ? 'html' : e === 'md' ? 'md' : e === 'csv' || e === 'tsv' ? 'csv' : 'text';
    const tabs = { html: ['Safe preview', 'Source'], md: ['Formatted', 'Source'], csv: ['Table', 'Source'], text: ['Text'] }[kind];
    const tools = '<button type="button" class="gdi-btn gdi-btn-ghost gdi-btn-icon" data-do="wrap" title="Wrap long lines" aria-label="Wrap long lines"><i class="bi bi-text-wrap"></i></button>'
        + '<button type="button" class="gdi-btn gdi-btn-ghost gdi-btn-icon" data-do="copy" title="Copy text" aria-label="Copy text"><i class="bi bi-clipboard"></i></button>';

    $('#content').html(_viewerCard(getFileIcon(e), name, size, viewerShell(tabs, tools), renderDownloadButtons(url, encoded_name, { size })));

    let text = '', wrap = false, tab = 0;
    const box = wireViewer(i => { tab = i; show(); }, what => {
        if (what === 'wrap') { wrap = !wrap; show(); }
        if (what === 'copy') copyText(text, 'Text copied!');
    });

    function source() {
        let body = text;
        if (e === 'json') { try { body = JSON.stringify(JSON.parse(text), null, 2); } catch (_) { /* shown as it is */ } }
        box.innerHTML = `<pre class="gdi-source${wrap ? ' is-wrap' : ''}"><code></code></pre>`;
        box.querySelector('code').textContent = body;
    }
    function show() {
        if (tab === 1 || kind === 'text') return source();
        if (kind === 'html') return safeFrame(box, text, 'Safe preview of ' + name);
        if (kind === 'csv') { box.innerHTML = tableHtml(parseCsv(text, e === 'tsv' ? '\t' : ',')); return; }
        box.innerHTML = '<div class="gdi-markdown gdi-view-doc"></div>';
        if (window.marked && window.DOMPurify) box.firstChild.innerHTML = DOMPurify.sanitize(marked.parse(text), { FORBID_TAGS: ['style', 'form', 'input', 'button'] });
        else box.firstChild.textContent = text;
    }

    fetchFile(url, bytes, 2).then(r => r.text()).then(t => { text = t; show(); }).catch(err => viewerError(box, err));
}

// ============================================================================
// FILE VIEWER — Word documents and spreadsheets (read in the browser)
// ============================================================================
function file_docx(name, encoded_name, size, bytes, url) {
    $('#content').html(_viewerCard('<i class="bi bi-file-earmark-word-fill gdi-icon-doc"></i>', name, size, viewerShell(['Document']), renderDownloadButtons(url, encoded_name, { size })));
    const box = wireViewer(() => {});
    Promise.all([
        fetchFile(url, bytes, 15).then(r => r.arrayBuffer()),
        loadScript('https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js', 'sha384-/cXAMbzovUIKbBERjPmR3SnPTh8siWr5lsvFYj1Uq4XP0yaJUZJmsh0YXyGv5P0y')
    ]).then(([data]) => window.mammoth.convertToHtml({ arrayBuffer: data }, { styleMap: ["p[style-name='Title'] => h1.title:fresh", "p[style-name='Subtitle'] => h2:fresh"] }))
        .then(res => safeFrame(box, DOC_STYLE + res.value, name))
        .catch(err => viewerError(box, err));
}

function file_sheet(name, encoded_name, size, bytes, url, footer) {
    $('#content').html(_viewerCard('<i class="bi bi-file-earmark-spreadsheet-fill gdi-icon-sheet"></i>', name, size, viewerShell([]), footer || renderDownloadButtons(url.split(/[?&]fmt=/)[0], encoded_name, { size })));
    let book = null;
    const sheet = i => { box.innerHTML = tableHtml(window.XLSX.utils.sheet_to_json(book.Sheets[book.SheetNames[i]], { header: 1, raw: false, defval: '' })); };
    const box = wireViewer(i => sheet(i));
    Promise.all([
        fetchFile(url, bytes, 10).then(r => r.arrayBuffer()),
        loadScript('https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js', 'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT')
    ]).then(([data]) => {
        book = window.XLSX.read(data, { type: 'array', sheetRows: 1001 });
        document.querySelector('.gdi-view-tabs').innerHTML = book.SheetNames.map((n, i) => `<button type="button" class="gdi-view-tab${i ? '' : ' is-on'}" data-tab="${i}" aria-pressed="${!i}">${escHtml(n)}</button>`).join('');
        sheet(0);
    }).catch(err => viewerError(box, err));
}

// ============================================================================
// FILE VIEWER — PowerPoint
// The slide library writes what is in the file straight into its page, so it runs in a
// sandbox of its own: no way to reach this site, and no network beyond loading itself.
// ============================================================================
function file_pptx(name, encoded_name, size, bytes, url) {
    $('#content').html(_viewerCard('<i class="bi bi-file-earmark-slides-fill gdi-icon-doc"></i>', name, size, viewerShell(['Slides']), renderDownloadButtons(url, encoded_name, { size })));
    const box = wireViewer(() => {});
    const inside = `<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src https://cdn.jsdelivr.net 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; img-src data: blob:; media-src data: blob:; font-src data: blob:">
<style>html,body{margin:0;height:100%;background:#1b2130}#slides>div{margin:0 auto;overflow-x:hidden!important;background:transparent!important}*{scrollbar-width:thin;scrollbar-color:#46577d transparent}</style><div id="slides"></div>
<script src="https://cdn.jsdelivr.net/npm/pptx-preview@1.0.7/dist/pptx-preview.umd.js" integrity="sha384-CwntHHT2FbwZXuCmbf6K93YaEB9xRVVLaqFJ7pdMykeQABb/3MA0sbt2lGbgi1Mr" crossorigin="anonymous"></script>
<script>
addEventListener('message', function (e) {
  if (e.source !== parent) return;
  var el = document.getElementById('slides'), fail = function () { parent.postMessage({ gdiSlides: 'failed' }, '*'); };
  // the library titles an untitled chart with a Chinese placeholder: blank it
  new MutationObserver(function () {
    el.querySelectorAll('text').forEach(function (t) { if (t.textContent === '\\u56fe\\u8868\\u6807\\u9898') t.textContent = ''; });
  }).observe(el, { childList: true, subtree: true });
  try {
    pptxPreview.init(el, { width: innerWidth - 12, height: innerHeight }).preview(e.data).then(function () { parent.postMessage({ gdiSlides: 'shown' }, '*'); }, fail);
  } catch (error) { fail(); }
});
parent.postMessage({ gdiSlides: window.pptxPreview ? 'ready' : 'failed' }, '*');
</script>`;

    fetchFile(url, bytes, 30).then(r => r.arrayBuffer()).then(data => {
        const frame = document.createElement('iframe');
        frame.className = 'gdi-safe-frame';
        frame.title = 'Slides of ' + name;
        frame.setAttribute('sandbox', 'allow-scripts'); // never allow-same-origin with it
        frame.setAttribute('referrerpolicy', 'no-referrer');
        window.addEventListener('message', function heard(e) {
            if (e.source !== frame.contentWindow || !e.data) return;
            if (e.data.gdiSlides === 'ready') frame.contentWindow.postMessage(data, '*');
            if (e.data.gdiSlides === 'shown') { const cover = box.querySelector('.gdi-loading'); if (cover) cover.remove(); }
            if (e.data.gdiSlides === 'failed') { window.removeEventListener('message', heard); viewerError(box, new Error('These slides could not be shown. Download the file instead.')); }
        });
        frame.srcdoc = inside;
        box.innerHTML = loadingHtml('Drawing the slides…');
        box.prepend(frame);
    }).catch(err => viewerError(box, err));
}

// ============================================================================
// FILE VIEWER — PDF: all pages in one scroll, each drawn only when it comes near
// ============================================================================
function file_pdf(name, encoded_name, size, url, file_id, cookie_folder_id, footer) {
    const btn = (what, icon, label) => `<button type="button" class="gdi-btn gdi-btn-ghost gdi-btn-icon" data-do="${what}" title="${label}" aria-label="${label}"><i class="bi ${icon}"></i></button>`;
    const body = `<div class="gdi-view-bar">
  <div class="gdi-view-tools">${btn('prev', 'bi-chevron-up', 'Previous page')}
    <label class="gdi-pdf-page-no"><input type="number" id="pdf-page" min="1" value="1" aria-label="Page number"> / <span id="pdf-count">…</span></label>
    ${btn('next', 'bi-chevron-down', 'Next page')}</div>
  <div class="gdi-view-tools">${btn('out', 'bi-zoom-out', 'Zoom out')}<span id="pdf-zoom" class="gdi-pdf-zoom">100%</span>${btn('in', 'bi-zoom-in', 'Zoom in')}${btn('full', 'bi-arrows-fullscreen', 'Full screen')}</div>
</div>
<div class="gdi-view gdi-pdf" tabindex="0">${viewerSpinner('Opening the PDF…')}</div>`;

    $('#content').html(_viewerCard('<i class="bi bi-file-earmark-pdf-fill gdi-icon-pdf"></i>', name, size, body, footer || renderDownloadButtons(url, encoded_name, { size })));

    let pdf = null, zoom = 1, current = 1, pages = [], watcher = null;
    const box = wireViewer(() => {}, what => {
        if (!pdf) return;
        if (what === 'prev' || what === 'next') go(current + (what === 'next' ? 1 : -1));
        if (what === 'in' || what === 'out') { zoom = Math.min(3, Math.max(0.5, zoom + (what === 'in' ? 0.25 : -0.25))); layout(); }
    });
    const input = document.getElementById('pdf-page');

    function go(n) {
        if (!pdf) return;
        n = Math.min(pdf.numPages, Math.max(1, n || 1));
        box.scrollTop = pages[n - 1].el.offsetTop - 12;
        input.value = current = n;
    }

    // page 1 gives the size of the placeholders; a page of another size corrects itself when drawn
    function place(p, view) {
        const width = Math.max(200, box.clientWidth - 24) * zoom;
        p.el.style.width = width + 'px';
        p.el.style.height = width * view.height / view.width + 'px';
    }

    async function draw(p) {
        if (p.busy || p.drawn) return;
        p.busy = true;
        const mine = p.turn;
        try {
            const page = await pdf.getPage(p.number);
            const view = page.getViewport({ scale: 1 });
            place(p, view);
            const width = parseFloat(p.el.style.width);
            const sharp = Math.min(window.devicePixelRatio || 1, 2);
            const port = page.getViewport({ scale: Math.min(width / view.width * sharp, Math.sqrt(8e6 / (view.width * view.height))) });
            const canvas = document.createElement('canvas');
            canvas.width = port.width;
            canvas.height = port.height;
            await page.render({ canvasContext: canvas.getContext('2d'), viewport: port }).promise;
            if (mine === p.turn) { p.el.replaceChildren(canvas); p.drawn = true; }
        } catch (_) {
            if (mine === p.turn) p.el.textContent = 'Page ' + p.number + ' could not be drawn';
        }
        p.busy = false;
        if (mine !== p.turn && p.near) draw(p);
    }

    function clearPage(p) {
        p.turn++;
        p.drawn = false;
        p.el.textContent = p.number;
    }

    async function layout() {
        const first = (await pdf.getPage(1)).getViewport({ scale: 1 });
        document.getElementById('pdf-zoom').textContent = Math.round(zoom * 100) + '%';
        const keep = current;
        if (watcher) watcher.disconnect();
        watcher = new IntersectionObserver(list => list.forEach(entry => {
            const p = pages[entry.target.dataset.page - 1];
            p.near = entry.isIntersecting;
            if (p.near) draw(p);
            else if (p.drawn) clearPage(p); // far away: give the memory back
        }), { root: box, rootMargin: '800px 0px' });
        pages.forEach(p => { clearPage(p); place(p, first); watcher.observe(p.el); });
        go(keep);
    }

    box.addEventListener('scroll', () => {
        const line = box.scrollTop + box.clientHeight / 3;
        let n = 1;
        while (n < pages.length && pages[n].el.offsetTop <= line) n++;
        current = n;
        if (document.activeElement !== input) input.value = n;
    }, { passive: true });
    input.addEventListener('change', () => go(Number(input.value)));

    let width = window.innerWidth;
    window.addEventListener('resize', () => { if (pdf && window.innerWidth !== width) { width = window.innerWidth; layout(); } });
    document.addEventListener('fullscreenchange', () => { if (pdf) setTimeout(layout, 120); });

    loadScript(PDFJS + 'pdf.min.js').then(() => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
        // only the parts of the file that are being read are fetched
        return window.pdfjsLib.getDocument({ url, isEvalSupported: false, disableAutoFetch: true, disableStream: true, rangeChunkSize: 262144 }).promise;
    }).then(doc => {
        pdf = doc;
        document.getElementById('pdf-count').textContent = doc.numPages;
        input.max = doc.numPages;
        box.innerHTML = '';
        pages = Array.from({ length: doc.numPages }, (_, i) => {
            const el = document.createElement('div');
            el.className = 'gdi-pdf-page';
            el.dataset.page = i + 1;
            box.appendChild(el);
            return { number: i + 1, el, turn: 0 };
        });
        layout();
    }).catch(err => viewerError(box, new Error('This PDF could not be shown: ' + err.message)));
}

// ============================================================================
// FILE VIEWER — Video
// ============================================================================
function file_video(name, encoded_name, size, poster, url, mimeType, file_id, cookie_folder_id, subtitles) {
    subtitles = subtitles || [];
    const isHLS = url.includes('.m3u8') || mimeType === 'application/x-mpegURL';
    let playerHtml = '';
    let player_js = '';
    let player_css = '';

    if (!UI.disable_player) {
        if (player_config.player === 'gdi') {
            // Self-hosted GDI Player, in a frame so its styles and scripts stay apart from the page
            const p = new URLSearchParams({ embed: '1', v: new URL(url, window.location.origin).href, n: name, k: name + '|' + size });
            if (window.gdiPlayNext) p.set('auto', '1');
            if (subtitles.length) p.set('sub', new URL(subtitles[0].url, window.location.origin).href);
            playerHtml = `<iframe src="/player#${p}" title="Video player" style="display:block;width:100%;aspect-ratio:16/9;min-height:220px;border:0" allow="autoplay; fullscreen; picture-in-picture; screen-wake-lock" allowfullscreen></iframe>`;
        } else if (player_config.player === 'plyr') {
            playerHtml = `<video id="player" playsinline controls data-poster="${poster}">
              <source src="${url}" type="${isHLS ? 'application/x-mpegURL' : 'video/mp4'}">
              ${subtitles.map(s => `<track kind="subtitles" src="${escHtml(s.url)}" label="${escHtml(s.label)}" default>`).join('')}
            </video>`;
            player_js  = 'https://cdn.plyr.io/' + player_config.plyr_io_version + '/plyr.polyfilled.js';
            player_css = 'https://cdn.plyr.io/' + player_config.plyr_io_version + '/plyr.css';
        } else if (player_config.player === 'videojs') {
            playerHtml = `<video id="vplayer" poster="${poster}" class="video-js vjs-default-skin vjs-big-play-centered" controls preload="auto" width="100%" height="100%" data-setup='{"fluid":true}'>
              <source src="${url}" type="${isHLS ? 'application/x-mpegURL' : 'video/mp4'}">
              <source src="${url}" type="video/webm">
              ${subtitles.map(s => `<track kind="subtitles" src="${escHtml(s.url)}" label="${escHtml(s.label)}" default>`).join('')}
            </video>`;
            player_js  = 'https://vjs.zencdn.net/' + player_config.videojs_version + '/video.js';
            player_css = 'https://vjs.zencdn.net/' + player_config.videojs_version + '/video-js.css';
        } else if (player_config.player === 'dplayer') {
            playerHtml = `<div id="player-container"></div>`;
            player_js  = 'https://cdn.jsdelivr.net/npm/dplayer@1.27.1/dist/DPlayer.min.js';
            player_css = 'https://cdn.jsdelivr.net/npm/dplayer@1.27.1/dist/DPlayer.min.css';

        }
    }

    const bodyHtml = `<div class="gdi-player-wrap">${playerHtml}</div>`;
    const footerHtml = UI.disable_video_download ? '' : renderDownloadButtons(url, encoded_name, { showMedia: true, size });

    $('#content').html(_viewerCard(
        '<i class="bi bi-camera-video-fill gdi-icon-video"></i>',
        name, size, bodyHtml, footerHtml
    ));
    coverUntilReady(document.querySelector('#content .gdi-player-wrap'));
    if (window.gdiPlayNext && player_config.player !== 'gdi') {
        // the other players start once their video is there
        document.querySelector('#content .gdi-player-wrap').addEventListener('loadedmetadata', e => e.target.play?.().catch(() => {}), { capture: true, once: true });
    }
    window.gdiPlayNext = false;

    if (player_css) {
        const link = document.createElement('link');
        link.rel = 'stylesheet'; link.href = player_css;
        document.head.appendChild(link);
    }
    if (player_js) {
        const script = document.createElement('script');
        script.src = player_js;
        script.onload = function() {
            if (player_config.player === 'plyr') {
                new Plyr('#player', { keyboard: { focused: true, global: true } });
            } else if (player_config.player === 'videojs') {
                const vjs = videojs('vplayer', {
                    playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],
                    controlBar: { pictureInPictureToggle: true }
                });
                vjs.ready(function() {
                    this.el().addEventListener('keydown', function(e) {
                        if (e.target.tagName === 'INPUT') return;
                        if (e.key === ' ')          { e.preventDefault(); vjs.paused() ? vjs.play() : vjs.pause(); }
                        else if (e.key === 'f')     vjs.isFullscreen() ? vjs.exitFullscreen() : vjs.requestFullscreen();
                        else if (e.key === 'm')     vjs.muted(!vjs.muted());
                        else if (e.key === 'ArrowRight') vjs.currentTime(vjs.currentTime() + 10);
                        else if (e.key === 'ArrowLeft')  vjs.currentTime(Math.max(0, vjs.currentTime() - 10));
                        else if (e.key === 'ArrowUp')    vjs.volume(Math.min(1, vjs.volume() + 0.1));
                        else if (e.key === 'ArrowDown')  vjs.volume(Math.max(0, vjs.volume() - 0.1));
                    });
                });
            } else if (player_config.player === 'dplayer') {
                new DPlayer({
                    container: document.getElementById('player-container'),
                    screenshot: true,
                    video: { url, pic: poster, type: isHLS ? 'hls' : 'auto' },
                    subtitle: subtitles.length ? { url: subtitles[0].url, type: 'webvtt' } : undefined,
                });

            }
        };
        document.head.appendChild(script);
    }
}

// a loading screen over the player until the player, or the video in it, is there
function coverUntilReady(wrap) {
    if (!wrap || !wrap.firstElementChild) return;
    wrap.insertAdjacentHTML('beforeend', loadingHtml('Loading the video…'));
    const cover = wrap.lastElementChild;
    const done = () => cover.remove();
    const frame = wrap.querySelector('iframe');
    if (frame) frame.addEventListener('load', done, { once: true });
    else ['loadedmetadata', 'canplay', 'error'].forEach(what => wrap.addEventListener(what, done, { capture: true, once: true }));
    setTimeout(done, 15000); // never left covering a player that says nothing
}

// ============================================================================
// FILE VIEWER — Audio
// ============================================================================
function file_audio(name, encoded_name, size, url, file_id, cookie_folder_id) {
    const footerHtml = UI.disable_audio_download ? '' : renderDownloadButtons(url, encoded_name, { showMedia: true, size });
    $('#content').html(_viewerCard(
        '<i class="bi bi-music-note-beamed gdi-icon-audio"></i>',
        name, size, UI.disable_player ? '' : '<div id="gdi-player"></div>', footerHtml
    ));
    if (UI.disable_player) return;

    const player = audioPlayer(document.getElementById('gdi-player'), [{ name, url }]);

    // the other songs of the folder join the list
    const parentPath = window.location.pathname.split('/').slice(0, -1).join('/') + '/';
    folderFiles(parentPath).then(files => {
        const songs = files.filter(f => f.link && isFileType(f.fileExtension, 'audio')).map(f => ({
            name: f.name,
            url: UI.second_domain_for_dl ? UI.downloaddomain + f.link : window.location.origin + f.link,
        }));
        const at = songs.findIndex(s => s.name === name);
        if (songs.length > 1 && at >= 0) player.setList(songs, at);
    }).catch(() => {}); // without the list there is still the one song
}

function audioTime(s) {
    if (!isFinite(s) || s < 0) return '0:00';
    s = Math.floor(s);
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, pad = n => String(n).padStart(2, '0');
    return (h ? h + ':' + pad(m) : m) + ':' + pad(s % 60);
}

function audioPlayer(box, list) {
    const btn = (what, icon, label, cls) => `<button type="button" class="gdi-audio-btn ${cls || ''}" data-do="${what}" title="${label}" aria-label="${label}"><i class="bi ${icon}"></i></button>`;
    const title = n => n.replace(/\.[^.]+$/, '');
    box.className = 'gdi-audio';
    box.innerHTML = `<div class="gdi-audio-top">
  <div class="gdi-audio-art"><i class="bi bi-music-note-beamed" aria-hidden="true"></i><img src="${escHtml(UI.audioposter)}" alt="" onerror="this.remove()"><span class="gdi-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></div>
  <div class="gdi-audio-main">
    <b class="gdi-audio-title"></b><small class="gdi-audio-sub"></small>
    <input type="range" class="gdi-range gdi-audio-seek" min="0" max="1000" value="0" aria-label="Seek">
    <div class="gdi-audio-times"><span class="gdi-audio-now">0:00</span><span class="gdi-audio-len">0:00</span></div>
    <div class="gdi-audio-ctrls">${btn('shuffle', 'bi-shuffle', 'Shuffle')}${btn('prev', 'bi-skip-start-fill', 'Previous song')}${btn('play', 'bi-play-fill', 'Play', 'gdi-audio-play')}${btn('next', 'bi-skip-end-fill', 'Next song')}${btn('repeat', 'bi-repeat', 'Repeat all')}</div>
    <div class="gdi-audio-extra">${btn('back', 'bi-arrow-counterclockwise', 'Back 10 seconds')}${btn('ahead', 'bi-arrow-clockwise', 'Forward 10 seconds')}
      <button type="button" class="gdi-audio-btn gdi-audio-speed" data-do="speed" title="Speed" aria-label="Speed">1×</button>
      ${btn('mute', 'bi-volume-up', 'Mute')}<input type="range" class="gdi-range gdi-audio-volume" min="0" max="100" aria-label="Volume"></div>
  </div>
</div>
<ol class="gdi-audio-list" hidden></ol>
<audio id="gdi-audio" preload="metadata"></audio>`;

    const $b = s => box.querySelector(s);
    const audio = $b('audio'), seek = $b('.gdi-audio-seek'), volume = $b('.gdi-audio-volume');
    let index = 0, shuffle = false, repeat = 'all', seeking = false;

    const stored = Number(localStorage.getItem('gdi-volume'));
    audio.volume = localStorage.getItem('gdi-volume') !== null && stored >= 0 && stored <= 1 ? stored : 0.8;
    volume.value = audio.volume * 100;

    const paint = (range, part) => range.style.setProperty('--fill', (part * 100) + '%');
    paint(volume, audio.volume);

    function icon(what, name_) {
        $b(`[data-do="${what}"] i`).className = 'bi ' + name_;
    }
    function label() {
        const song = list[index];
        $b('.gdi-audio-title').textContent = title(song.name);
        $b('.gdi-audio-sub').textContent = list.length > 1 ? `Song ${index + 1} of ${list.length}` : (song.name.split('.').pop() || '').toUpperCase();
        box.querySelectorAll('.gdi-audio-list button').forEach((b, i) => {
            b.classList.toggle('is-on', i === index);
            if (i === index) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
        });
        if ('mediaSession' in navigator && window.MediaMetadata) {
            navigator.mediaSession.metadata = new MediaMetadata({ title: title(song.name), artwork: [{ src: UI.audioposter }] });
        }
    }
    // the next and previous songs, fetched ahead: song address -> address in this browser
    const ready = new Map();
    function fetchAround() {
        if (list.length < 2 || shuffle || navigator.connection?.saveData) return;
        const near = [1, -1].map(by => list[(index + by + list.length) % list.length].url);
        ready.forEach((address, url) => {
            if (url === list[index].url || near.includes(url)) return;
            if (address) URL.revokeObjectURL(address);
            ready.delete(url);
        });
        near.forEach(url => {
            if (ready.has(url) || url === list[index].url) return;
            ready.set(url, '');
            fetch(url).then(async r => {
                // a very long recording is left to stream
                if (!r.ok || /^text\//.test(r.headers.get('content-type') || '') || Number(r.headers.get('content-length')) > 60 * 1048576) {
                    if (r.body) r.body.cancel();
                    return;
                }
                const blob = await r.blob();
                if (ready.has(url)) ready.set(url, URL.createObjectURL(blob));
            }).catch(() => ready.delete(url)); // it streams from its own address instead
        });
    }
    function load(i, play) {
        index = (i + list.length) % list.length;
        audio.src = ready.get(list[index].url) || list[index].url;
        label();
        if (play) audio.play().catch(() => {});
    }
    function step(way, ended) {
        if (shuffle && list.length > 1) {
            let n = index;
            while (n === index) n = Math.floor(Math.random() * list.length);
            return load(n, true);
        }
        if (ended && repeat === 'off' && index === list.length - 1) return;
        load(index + way, true);
    }
    const toggle = () => audio.paused ? audio.play().catch(() => {}) : audio.pause();
    const jump = by => { audio.currentTime = Math.max(0, Math.min(audio.duration || 0, audio.currentTime + by)); };

    const actions = {
        play: toggle,
        prev: () => audio.currentTime > 4 || list.length < 2 ? (audio.currentTime = 0) : step(-1),
        next: () => step(1),
        back: () => jump(-10),
        ahead: () => jump(10),
        shuffle: b => { shuffle = !shuffle; b.classList.toggle('is-on', shuffle); b.setAttribute('aria-pressed', shuffle); },
        repeat: b => {
            repeat = repeat === 'all' ? 'one' : repeat === 'one' ? 'off' : 'all';
            icon('repeat', repeat === 'one' ? 'bi-repeat-1' : 'bi-repeat');
            b.classList.toggle('is-on', repeat !== 'off');
            b.title = 'Repeat ' + repeat;
            b.setAttribute('aria-label', b.title);
        },
        speed: b => {
            const speeds = [1, 1.25, 1.5, 2, 0.75];
            const rate = speeds[(speeds.indexOf(audio.playbackRate) + 1) % speeds.length];
            audio.defaultPlaybackRate = audio.playbackRate = rate;
            b.textContent = rate + '×';
        },
        mute: () => { audio.muted = !audio.muted; },
    };
    $b('[data-do="repeat"]').classList.add('is-on');

    box.addEventListener('click', e => {
        const song = e.target.closest('[data-song]');
        if (song) return Number(song.dataset.song) === index ? toggle() : load(Number(song.dataset.song), true);
        const b = e.target.closest('[data-do]');
        if (b) actions[b.dataset.do](b);
    });
    box.addEventListener('keydown', e => {
        if (e.target.tagName === 'INPUT') return;
        if (e.key === 'ArrowRight') { e.preventDefault(); jump(5); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); jump(-5); }
        else if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); toggle(); }
    });

    seek.addEventListener('input', () => {
        seeking = true;
        paint(seek, seek.value / 1000);
        $b('.gdi-audio-now').textContent = audioTime((audio.duration || 0) * seek.value / 1000);
    });
    seek.addEventListener('change', () => { seeking = false; if (audio.duration) audio.currentTime = audio.duration * seek.value / 1000; });
    volume.addEventListener('input', () => {
        audio.volume = volume.value / 100;
        audio.muted = false;
        localStorage.setItem('gdi-volume', audio.volume);
    });

    audio.addEventListener('volumechange', () => {
        paint(volume, audio.muted ? 0 : audio.volume);
        icon('mute', audio.muted || !audio.volume ? 'bi-volume-mute' : 'bi-volume-up');
    });
    audio.addEventListener('timeupdate', () => {
        if (seeking) return;
        const part = audio.duration ? audio.currentTime / audio.duration : 0;
        seek.value = part * 1000;
        paint(seek, part);
        $b('.gdi-audio-now').textContent = audioTime(audio.currentTime);
    });
    audio.addEventListener('durationchange', () => { $b('.gdi-audio-len').textContent = audioTime(audio.duration); });
    audio.addEventListener('loadedmetadata', fetchAround);
    const state = () => {
        box.classList.toggle('is-playing', !audio.paused);
        icon('play', audio.paused ? 'bi-play-fill' : 'bi-pause-fill');
        const play = $b('[data-do="play"]');
        play.title = audio.paused ? 'Play' : 'Pause';
        play.setAttribute('aria-label', play.title);
    };
    const busy = on => () => box.classList.toggle('is-loading', on);
    ['loadstart', 'waiting'].forEach(what => audio.addEventListener(what, busy(true)));
    ['loadedmetadata', 'canplay', 'playing', 'error'].forEach(what => audio.addEventListener(what, busy(false)));
    audio.addEventListener('play', state);
    audio.addEventListener('pause', state);
    audio.addEventListener('error', () => { $b('.gdi-audio-sub').textContent = 'This song could not be played here. Download it instead.'; });
    audio.addEventListener('ended', () => {
        if (repeat === 'one') { audio.currentTime = 0; audio.play(); } else step(1, true);
    });

    if ('mediaSession' in navigator) {
        const set = (what, fn) => { try { navigator.mediaSession.setActionHandler(what, fn); } catch (_) { /* not offered here */ } };
        set('previoustrack', actions.prev);
        set('nexttrack', actions.next);
        set('seekbackward', actions.back);
        set('seekforward', actions.ahead);
    }

    // used by the small bar that stays while other pages are open
    window.gdiAudio = { audio, title: () => title(list[index].name), cover: UI.audioposter, prev: actions.prev, next: actions.next };

    load(0, false);

    return {
        setList(songs, at) {
            // the song already playing keeps playing: only the list around it changes
            list = songs;
            index = at;
            const ol = $b('.gdi-audio-list');
            ol.innerHTML = list.map((s, i) => `<li><button type="button" data-song="${i}"><span class="gdi-audio-no">${i + 1}</span><span class="gdi-audio-song">${escHtml(title(s.name))}</span><i class="bi bi-volume-up-fill" aria-hidden="true"></i></button></li>`).join('');
            ol.hidden = false;
            label();
            if (audio.readyState) fetchAround();
        }
    };
}

// ============================================================================
// FILE VIEWER — Image
// ============================================================================
function file_image(name, encoded_name, size, url, bytes, thumb) {
    const cardHtml = `<div class="gdi-wrap">
  <div class="gdi-viewer">
    <div class="gdi-breadcrumb-wrap"><ol class="gdi-bc">${_viewerBreadcrumb()}</ol></div>
    <div class="gdi-viewer-card">
      <div class="gdi-file-header">
        <span class="gdi-file-header-icon"><i class="bi bi-image gdi-icon-image"></i></span>
        <div class="gdi-file-header-info">
          <div class="gdi-file-header-name">${escHtml(name)}</div>
          <div class="gdi-file-header-meta">${escHtml(size)}</div>
        </div>
      </div>
      <div class="gdi-viewer-body no-pad">
        <div class="gdi-img-wrap is-loading">
          ${thumb ? `<img class="gdi-img-preview" src="${escHtml(thumb)}" alt="" onerror="this.remove()">` : ''}
          <button type="button" class="gdi-img-open" title="View larger, with the folder's other pictures"><img alt="${escHtml(name)}"></button>
          ${loadingHtml('Loading the photo…', bytes)}
        </div>
      </div>
      <div class="gdi-viewer-footer">${renderDownloadButtons(url, encoded_name, { size })}</div>
    </div>
  </div>
</div>`;
    $('#content').html(cardHtml);
    const wrap = document.querySelector('#content .gdi-img-wrap');
    const extras = () => wrap.querySelectorAll('.gdi-img-preview, .gdi-loading');
    wrap.querySelector('.gdi-img-open').addEventListener('click', () => openPageSlider(url, name, bytes, thumb));
    showPicture(wrap.querySelector('.gdi-img-open img'), url, bytes, wrap, () => {
        extras().forEach(el => el.remove());
        wrap.classList.remove('is-loading');
    }, () => { wrap.querySelector('.gdi-loading p').textContent = 'This photo could not be loaded. Download it instead.'; });
}

// ============================================================================
// UTILITIES
// ============================================================================
function formatDateTime(utc_datetime) {
    if (!utc_datetime) return '';
    return new Date(utc_datetime).toLocaleString();
}
const utc2delhi = formatDateTime;

function formatFileSize(bytes) {
    const n = Number(bytes);
    if (isNaN(n) || n < 0)     return '';
    if (n >= 1099511627776)    return (n / 1099511627776).toFixed(2) + ' TB';
    if (n >= 1073741824)       return (n / 1073741824).toFixed(2) + ' GB';
    if (n >= 1048576)          return (n / 1048576).toFixed(2) + ' MB';
    if (n >= 1024)             return (n / 1024).toFixed(2) + ' KB';
    if (n > 1)                 return n + ' bytes';
    if (n === 1)               return '1 byte';
    return '0 bytes';
}

function markdown(el, data) {
    const html = DOMPurify.sanitize(marked.parse(data));
    $(el).show().html(html);
}

async function getCookie(name) {
    const nameEQ = name + '=';
    const ca = document.cookie.split(';');
    for (let i = 0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) == ' ') c = c.substring(1);
        if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length);
    }
    return null;
}

// Copy file to user's drive

// Checkbox select-all via event delegation (single listener, no MutationObserver needed)
document.addEventListener('change', function(e) {
    if (e.target && e.target.id === 'select-all-checkboxes') {
        const checkboxes = document.querySelectorAll('input.gdi-row-check');
        checkboxes.forEach(cb => { cb.checked = e.target.checked; });
    }
});

// Pop-state for back/forward navigation
window.onpopstate = function() {
    render(window.location.pathname);
};

// ============================================================================
// QUOTA DISPLAY
// ============================================================================
function fetchQuota() {
    const cur = window.current_drive_order || 0;
    fetch(`/${cur}:quota`)
        .then(r => { if (!r.ok) throw new Error('quota fetch failed'); return r.json(); })
        .then(data => {
            const q = data.storageQuota;
            if (!q) return;
            const used = Number(q.usage || 0);
            const total = Number(q.limit || 0);
            const bar = document.getElementById('gdi-quota-bar');
            const text = document.getElementById('gdi-quota-text');
            const fill = document.getElementById('gdi-quota-fill');
            if (!bar || !text || !fill) return;
            const pct = total > 0 ? Math.min(100, (used / total) * 100) : 0;
            const color = pct > 90 ? '#f44336' : pct > 70 ? '#ff9800' : '#4caf50';
            text.textContent = total > 0
                ? `${formatFileSize(used)} used of ${formatFileSize(total)} (${pct.toFixed(1)}%)`
                : `${formatFileSize(used)} used`;
            fill.style.width = pct + '%';
            fill.style.background = color;
            bar.style.display = 'block';
        })
        .catch(() => {});
}

// ============================================================================
// LIBRARY: favourites and what is half watched, kept in this browser for each account
// ============================================================================
const libraryKey = what => 'gdi-' + what + ':' + (UI.me || '');
function libraryRead(what) {
    try { return JSON.parse(localStorage.getItem(libraryKey(what))) || []; } catch (_) { return []; }
}
function libraryWrite(what, entries) {
    try { localStorage.setItem(libraryKey(what), JSON.stringify(entries.slice(0, what === 'favs' ? 200 : 30))); } catch (_) {}
}
const plainName = url => { try { return decodeURIComponent(url.replace(/\?a=view$/, '').replace(/\/$/, '').split('/').pop()); } catch (_) { return ''; } };

function favButton(url, name, isFolder) {
    if (window.location.pathname === '/fallback') return '';
    const on = libraryRead('favs').some(f => f.u === url);
    const label = on ? 'Remove from favourites' : 'Add to favourites';
    return `<button type="button" class="gdi-act-btn gdi-act-fav" data-fav="${escHtml(url)}" data-label="${escHtml(name)}"${isFolder ? ' data-folder' : ''} aria-pressed="${on}" title="${label}" aria-label="${label}"><i class="bi ${on ? 'bi-star-fill' : 'bi-star'}" aria-hidden="true"></i></button>`;
}

document.addEventListener('click', event => {
    const button = event.target.closest?.('[data-fav]');
    if (!button) return;
    event.preventDefault(); // a folder's row is itself a link
    event.stopPropagation();
    const url = button.dataset.fav;
    const on = !libraryRead('favs').some(f => f.u === url);
    const rest = libraryRead('favs').filter(f => f.u !== url);
    libraryWrite('favs', on ? [{ u: url, n: button.dataset.label, d: button.hasAttribute('data-folder') }, ...rest] : rest);
    button.setAttribute('aria-pressed', on);
    button.title = on ? 'Remove from favourites' : 'Add to favourites';
    button.setAttribute('aria-label', button.title);
    button.querySelector('i').className = 'bi ' + (on ? 'bi-star-fill' : 'bi-star');
    showToast(on ? 'Added to favourites' : 'Removed from favourites');
}, true);

function addFavouriteButton(obj) {
    const header = document.querySelector('#content .gdi-file-header');
    if (header && obj.name) header.insertAdjacentHTML('beforeend', favButton(window.location.pathname + '?a=view', obj.name, false));
}

// called while a video or a long recording plays
function noteWatching(media) {
    const long = media.tagName === 'AUDIO' ? 600 : 60;
    if (window.location.pathname === '/fallback' || !(media.duration > long) || !isFinite(media.duration) || media.currentTime < 10) return;
    // the small bar plays on while other pages are open: only the file's own page counts
    if (!/[?&]a=view/.test(window.location.search)) return;
    const url = window.location.pathname + '?a=view';
    const rest = libraryRead('watching').filter(w => w.u !== url);
    const done = media.currentTime > media.duration - Math.max(30, media.duration * 0.05);
    libraryWrite('watching', done ? rest : [{ u: url, n: plainName(url), at: Math.floor(media.currentTime), dur: Math.floor(media.duration) }, ...rest]);
}

// ── The next episode ──
const nextAllowed = () => UI.next_episode && localStorage.getItem('gdi-autonext') !== 'off';

async function offerNextEpisode() {
    const wrap = document.querySelector('#content .gdi-player-wrap');
    if (!wrap || !nextAllowed() || wrap.querySelector('.gdi-next') || window.location.pathname === '/fallback') return;
    const here = window.location.pathname;
    const folder = here.slice(0, here.lastIndexOf('/') + 1);
    const files = await folderFiles(folder).catch(() => []);
    const videos = files.filter(f => f.link && (isFileType(f.fileExtension, 'video') || String(f.mimeType).startsWith('video/')))
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }));
    const at = videos.findIndex(f => f.name === plainName(here));
    const next = at >= 0 && videos[at + 1];
    if (!next || window.location.pathname !== here || wrap.querySelector('.gdi-next')) return;
    const card = document.createElement('div');
    card.className = 'gdi-next';
    card.innerHTML = '<p>Next in <b class="gdi-next-time">8</b>s</p><strong></strong><div><button type="button" class="gdi-btn gdi-btn-primary">Play now</button> <button type="button" class="gdi-btn gdi-btn-ghost">Cancel</button></div>';
    card.querySelector('strong').textContent = next.name;
    wrap.append(card);
    let left = 8;
    const stop = () => { clearInterval(timer); card.remove(); };
    const go = () => {
        stop();
        window.gdiPlayNext = true;
        history.pushState({}, '', folder + encodeURIComponent(next.name) + '?a=view');
        render(window.location.pathname);
    };
    const timer = setInterval(() => {
        if (!card.isConnected) return clearInterval(timer);
        card.querySelector('b').textContent = --left;
        if (left <= 0) go();
    }, 1000);
    const [now, cancel] = card.querySelectorAll('button');
    now.onclick = go;
    cancel.onclick = stop;
}
// the pages replaced above are not the ones the browser remembers
window.addEventListener('popstate', () => window.location.reload());

// videos in this page's own players
document.addEventListener('ended', e => {
    if (e.target.tagName !== 'VIDEO') return;
    noteWatching(e.target);
    offerNextEpisode();
}, true);
// GDI Player sits in a frame of this site: it is asked from here
setInterval(() => {
    const player = document.querySelector('#content iframe[src^="/player"]')?.contentDocument?.querySelector('movi-player');
    if (!player) return;
    if (!player.dataset.watched) {
        player.dataset.watched = '1';
        player.addEventListener('ended', () => { noteWatching(player); offerNextEpisode(); });
    }
    if (!player.paused) noteWatching(player);
}, 5000);

// ============================================================================
// RESUME: videos in the other players and long recordings go on where they stopped
// (GDI Player does this on its own)
// ============================================================================
(function resumePlayback() {
    const saved = () => { try { return JSON.parse(localStorage.getItem('gdi-resume')) || {}; } catch (_) { return {}; } };
    const keep = (key, at) => {
        const all = saved();
        delete all[key];
        if (at) all[key] = at;
        Object.keys(all).slice(0, -100).forEach(old => delete all[old]);
        localStorage.setItem('gdi-resume', JSON.stringify(all));
    };
    // long enough to be worth remembering: videos over a minute, sound over ten
    const keyOf = m => {
        if (!m || !(m.duration > (m.tagName === 'AUDIO' ? 600 : 60)) || !isFinite(m.duration)) return null;
        const name = m.tagName === 'AUDIO' && window.gdiAudio ? window.gdiAudio.title() : decodeURIComponent(window.location.pathname.split('/').pop());
        return name + '|' + Math.round(m.duration);
    };
    document.addEventListener('loadedmetadata', e => {
        const key = keyOf(e.target), at = key && saved()[key];
        if (at && e.target.currentTime < 3) {
            e.target.currentTime = at;
            showToast('Continuing from ' + audioTime(at));
        }
    }, true);
    const written = new WeakMap();
    document.addEventListener('timeupdate', e => {
        const m = e.target, key = keyOf(m);
        if (key && Math.abs(m.currentTime - (written.get(m) || 0)) >= 5) noteWatching(m);
        if (!key || m.currentTime < 5 || Math.abs(m.currentTime - (written.get(m) || 0)) < 5) return;
        written.set(m, m.currentTime);
        keep(key, m.currentTime > m.duration - 30 ? 0 : Math.floor(m.currentTime));
    }, true);
})();

// ============================================================================
// MESSAGE THE ADMIN: a button, and a box holding the /contact page
// ============================================================================
function addContactButton() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gdi-contact';
    button.title = 'Message the admin';
    button.setAttribute('aria-label', 'Message the admin');
    button.innerHTML = '<i class="bi bi-chat-dots-fill" aria-hidden="true"></i>';
    document.body.appendChild(button);
    const chat = window.UI.chat;
    if (chat) watchReplies(button);
    button.addEventListener('click', () => {
        button.classList.remove('has-unread');
        const box = document.createElement('dialog');
        box.className = 'gdi-contact-box';
        box.setAttribute('aria-label', 'Message the admin');
        box.innerHTML = '<button type="button" class="gdi-contact-close" title="Close" aria-label="Close"><i class="bi bi-x-lg" aria-hidden="true"></i></button><iframe src="/contact" title="Message the admin"></iframe>';
        if (chat) box.querySelector('iframe').src = '/chat';
        box.querySelector('button').addEventListener('click', () => box.close());
        box.addEventListener('click', e => { if (e.target === box) box.close(); });
        box.addEventListener('close', () => box.remove());
        document.body.appendChild(box);
        box.showModal();
    });
}

// a dot on the button when the admin has answered
function watchReplies(button) {
    const look = async () => {
        if (document.hidden || document.querySelector('.gdi-contact-box')) return;
        try {
            const seen = Number(localStorage.getItem('gdi-chat-seen')) || 0;
            const res = await fetch('/chat/messages?after=' + seen);
            const unread = res.ok && (await res.json()).messages.some(m => m.from_admin);
            button.classList.toggle('has-unread', Boolean(unread));
            button.title = unread ? 'The admin has answered' : 'Message the admin';
            button.setAttribute('aria-label', button.title);
        } catch (_) { /* offline: try again later */ }
    };
    look();
    setInterval(look, 60000);
}

// ============================================================================
// CONVERT: files are turned into other kinds here in the browser, then uploaded
// into this folder or saved to the device. Nothing is sent anywhere to convert.
// ============================================================================
const CONVERT_LIMIT = 200 * 1048576; // everything is held in memory
const PDF_LIB = ['https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js', 'sha384-weMABwrltA6jWR8DDe9Jp5blk+tZQh7ugpCsF3JwSA53WZM9/14PjS5LAJNHNjAI'];
const JSZIP = ['https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js', 'sha384-+mbV2IY1Zk/X1p/nWllGySJSUN8uMs+gUAN10Or95UBH0fpj6GfKgPmgC5EXieXG'];
const SHEETJS = ['https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js', 'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT'];
const MAMMOTH = ['https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js', 'sha384-/cXAMbzovUIKbBERjPmR3SnPTh8siWr5lsvFYj1Uq4XP0yaJUZJmsh0YXyGv5P0y'];

const extOf = name => (/\.([^.]+)$/.exec(name)?.[1] || '').toLowerCase();
const baseOf = name => name.replace(/\.[^.]+$/, '') || name;
const CONVERT_KINDS = {
    image: /^(jpe?g|png|webp|gif|bmp|svg|avif|ico)$/,
    pdf: /^pdf$/,
    text: /^(txt|log|md|markdown|srt|vtt|xml|yml|yaml|ini|js|ts|py|css|sh|c|cpp|java|go|rs|php|sql)$/,
    json: /^json$/,
    sheet: /^(xlsx|xls|xlsm|ods|csv|tsv)$/,
    doc: /^docx$/,
    html: /^html?$/,
    audio: /^(mp3|m4a|aac|ogg|opus|flac|wav)$/,
    video: /^(mp4|webm|mov|m4v|ogv)$/,
    zip: /^zip$/,
};
const convertKind = name => Object.keys(CONVERT_KINDS).find(kind => CONVERT_KINDS[kind].test(extOf(name))) || 'other';

const fileOf = (parts, name, type) => new File(Array.isArray(parts) ? parts : [parts], name, { type });
const textFile = (text, name, type = 'text/plain') => fileOf(text, name, type + ';charset=utf-8');
const canvasBlob = (canvas, type) => new Promise((done, failed) => canvas.toBlob(b => (b ? done(b) : failed(new Error('This picture is too large for the browser'))), type, 0.92));
const IMAGE_TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

async function pictureCanvas(file) {
    const url = URL.createObjectURL(extOf(file.name) === 'svg' ? new Blob([file], { type: 'image/svg+xml' }) : file);
    try {
        const img = new Image();
        img.src = url;
        await img.decode().catch(() => { throw new Error(`${file.name} is not a picture this browser can read`); });
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 1024;
        canvas.height = img.naturalHeight || 1024;
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        return canvas;
    } finally {
        URL.revokeObjectURL(url);
    }
}

// JPEG has no see-through parts: they would turn black
function onWhite(canvas) {
    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height;
    const pen = out.getContext('2d');
    pen.fillStyle = '#fff';
    pen.fillRect(0, 0, out.width, out.height);
    pen.drawImage(canvas, 0, 0);
    return out;
}

async function picturesToPdf(files, name) {
    await loadScript(...PDF_LIB);
    const pdf = await window.PDFLib.PDFDocument.create();
    for (const file of files) {
        const canvas = await pictureCanvas(file);
        const png = extOf(file.name) === 'png';
        const bytes = await (await canvasBlob(png ? canvas : onWhite(canvas), png ? 'image/png' : 'image/jpeg')).arrayBuffer();
        const image = png ? await pdf.embedPng(bytes) : await pdf.embedJpg(bytes);
        // a page the shape of the picture, no longer than A4 on its long side
        const scale = Math.min(1, 842 / Math.max(image.width, image.height));
        const size = [image.width * scale, image.height * scale];
        pdf.addPage(size).drawImage(image, { x: 0, y: 0, width: size[0], height: size[1] });
    }
    return fileOf(await pdf.save(), name, 'application/pdf');
}

// Text is drawn as pictures of pages: the fonts built into PDFs hold Latin
// letters only, and this keeps Hindi, Punjabi and every other script readable.
async function textToPdf(text, name) {
    await loadScript(...PDF_LIB);
    const pdf = await window.PDFLib.PDFDocument.create();
    const width = 1240, height = 1754, margin = 100, step = 34;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const pen = canvas.getContext('2d');
    const font = '24px system-ui, sans-serif';
    pen.font = font;
    const lines = [];
    for (const paragraph of text.replace(/\r/g, '').replace(/\t/g, '    ').split('\n')) {
        let line = '';
        for (const word of paragraph.split(/(\s+)/)) {
            if (pen.measureText(line + word).width <= width - 2 * margin) { line += word; continue; }
            if (line) lines.push(line);
            line = '';
            // a word wider than the page is cut
            for (const letter of word) {
                if (pen.measureText(line + letter).width > width - 2 * margin) { lines.push(line); line = ''; }
                line += letter;
            }
        }
        lines.push(line);
    }
    const perPage = Math.floor((height - 2 * margin) / step);
    if (lines.length > perPage * 300) throw new Error('This text is too long to make a PDF of (300 pages at most)');
    for (let at = 0; at < Math.max(lines.length, 1); at += perPage) {
        pen.fillStyle = '#fff';
        pen.fillRect(0, 0, width, height);
        pen.fillStyle = '#111';
        pen.font = font;
        pen.textBaseline = 'top';
        lines.slice(at, at + perPage).forEach((line, i) => pen.fillText(line, margin, margin + i * step));
        const page = await pdf.embedJpg(await (await canvasBlob(canvas, 'image/jpeg')).arrayBuffer());
        pdf.addPage([595, 842]).drawImage(page, { x: 0, y: 0, width: 595, height: 842 });
    }
    return fileOf(await pdf.save(), name, 'application/pdf');
}

async function openPdf(file) {
    await loadScript(PDFJS + 'pdf.min.js');
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
    return window.pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
}

async function pdfToPictures(file, kind, step) {
    const doc = await openPdf(file);
    if (doc.numPages > 200) throw new Error('200 pages at most');
    const out = [];
    for (let n = 1; n <= doc.numPages; n++) {
        step(`Page ${n} of ${doc.numPages}`);
        const page = await doc.getPage(n);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
        out.push(fileOf(await canvasBlob(canvas, IMAGE_TYPES[kind]), `${baseOf(file.name)} - page ${n}.${kind}`, IMAGE_TYPES[kind]));
    }
    return out;
}

async function pdfText(file) {
    const doc = await openPdf(file);
    const pages = [];
    for (let n = 1; n <= doc.numPages; n++) {
        const content = await (await doc.getPage(n)).getTextContent();
        pages.push(content.items.map(i => i.str + (i.hasEOL ? '\n' : '')).join(''));
    }
    const text = pages.join('\n\n').trim();
    if (!text) throw new Error('This PDF holds no text: it may be scanned pictures');
    return text;
}

// "1-3, 5" as page numbers, starting at 0
function pageList(text, count) {
    const out = [];
    for (const part of text.split(',')) {
        const found = /^\s*(\d+)\s*(?:-\s*(\d+))?\s*$/.exec(part);
        if (!found) throw new Error('Write pages like 1-3, 5');
        const from = Number(found[1]), to = Number(found[2] || found[1]);
        if (from < 1 || to > count || to < from) throw new Error(`This PDF has ${count} pages`);
        for (let n = from; n <= to; n++) out.push(n - 1);
    }
    return out;
}

async function loadPdf(file) {
    await loadScript(...PDF_LIB);
    return window.PDFLib.PDFDocument.load(await file.arrayBuffer()).catch(() => { throw new Error(`${file.name} cannot be changed: it is locked or damaged`); });
}

async function copyPages(sources, name, change) {
    await loadScript(...PDF_LIB);
    const out = await window.PDFLib.PDFDocument.create();
    for (const { doc, pages } of sources) (await out.copyPages(doc, pages)).forEach(page => out.addPage(change ? change(page) : page));
    return fileOf(await out.save(), name, 'application/pdf');
}

async function readBook(file) {
    await loadScript(...SHEETJS);
    if (/^(csv|tsv)$/.test(extOf(file.name))) return window.XLSX.read(await file.text(), { type: 'string', raw: true });
    return window.XLSX.read(await file.arrayBuffer(), { type: 'array' });
}

function bookFile(book, name, bookType) {
    return fileOf(window.XLSX.write(book, { type: 'array', bookType }), name, 'application/octet-stream');
}

function eachSheet(file, book, ext, turn, type) {
    return book.SheetNames.map(sheet => textFile(turn(book.Sheets[sheet]), `${baseOf(file.name)}${book.SheetNames.length > 1 ? ' - ' + sheet : ''}.${ext}`, type));
}

// sound as plain 16-bit WAV, which everything can open
async function soundToWav(file) {
    const Context = window.AudioContext || window.webkitAudioContext;
    const context = new Context();
    let sound;
    try {
        sound = await context.decodeAudioData(await file.arrayBuffer());
    } catch (_) {
        throw new Error(`This browser cannot read the sound in ${file.name}`);
    } finally {
        context.close();
    }
    const channels = sound.numberOfChannels, frames = sound.length, bytes = frames * channels * 2;
    if (bytes > CONVERT_LIMIT * 2) throw new Error('This recording is too long');
    const view = new DataView(new ArrayBuffer(44 + bytes));
    const write = (at, text) => [...text].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)));
    write(0, 'RIFF'); view.setUint32(4, 36 + bytes, true); write(8, 'WAVEfmt ');
    view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, channels, true);
    view.setUint32(24, sound.sampleRate, true); view.setUint32(28, sound.sampleRate * channels * 2, true);
    view.setUint16(32, channels * 2, true); view.setUint16(34, 16, true); write(36, 'data'); view.setUint32(40, bytes, true);
    const data = Array.from({ length: channels }, (_, c) => sound.getChannelData(c));
    for (let i = 0, at = 44; i < frames; i++) {
        for (let c = 0; c < channels; c++, at += 2) view.setInt16(at, Math.max(-1, Math.min(1, data[c][i])) * 0x7fff, true);
    }
    return fileOf(view.buffer, baseOf(file.name) + '.wav', 'audio/wav');
}

async function videoFrame(file, seconds) {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    try {
        video.muted = true;
        video.preload = 'auto';
        video.src = url;
        await new Promise((done, failed) => { video.onloadeddata = done; video.onerror = () => failed(new Error(`This browser cannot play ${file.name}`)); });
        const at = Math.min(Math.max(seconds, 0), Math.max(video.duration - 0.1, 0));
        if (at > 0) await new Promise(done => { video.onseeked = done; video.currentTime = at; });
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);
        return fileOf(await canvasBlob(canvas, 'image/jpeg'), `${baseOf(file.name)} - ${Math.round(at)}s.jpg`, 'image/jpeg');
    } finally {
        URL.revokeObjectURL(url);
    }
}

async function zipFiles(files) {
    await loadScript(...JSZIP);
    const zip = new window.JSZip();
    const used = new Set();
    for (const file of files) {
        let name = file.name;
        for (let n = 2; used.has(name); n++) name = `${baseOf(file.name)} (${n}).${extOf(file.name)}`;
        used.add(name);
        zip.file(name, await file.arrayBuffer());
    }
    return fileOf(await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' }), files.length > 1 ? 'Files.zip' : baseOf(files[0].name) + '.zip', 'application/zip');
}

async function unzipFiles(file) {
    await loadScript(...JSZIP);
    const zip = await window.JSZip.loadAsync(await file.arrayBuffer()).catch(() => { throw new Error('This zip cannot be read'); });
    const entries = Object.values(zip.files).filter(e => !e.dir);
    if (entries.length > 100) throw new Error('100 files at most: this zip holds ' + entries.length);
    // what the zip says each file unpacks to, so that a tiny zip cannot fill the memory
    if (entries.reduce((sum, e) => sum + (e._data?.uncompressedSize || 0), 0) > CONVERT_LIMIT) throw new Error('This zip unpacks to more than this page can hold');
    return Promise.all(entries.map(async e => fileOf(await e.async('blob'), e.name.split('/').pop(), '')));
}

const csvOf = sheet => window.XLSX.utils.sheet_to_csv(sheet);

// every way to convert: which files it takes, and what it makes of them
function conversions(files) {
    const kinds = new Set(files.map(f => convertKind(f.name)));
    const only = kind => kinds.size === 1 && kinds.has(kind);
    const one = files.length === 1;
    const list = [];
    const add = (label, run, ask) => list.push({ label, run, ask });
    const each = turn => async (all, step) => {
        const out = [];
        for (const [i, file] of all.entries()) {
            if (all.length > 1) step(`${i + 1} of ${all.length}: ${file.name}`);
            out.push(...[await turn(file, step)].flat());
        }
        return out;
    };

    if (only('image')) {
        for (const kind of ['jpg', 'png', 'webp']) {
            add(`${kind.toUpperCase()} picture`, each(async f => {
                const canvas = await pictureCanvas(f);
                return fileOf(await canvasBlob(kind === 'jpg' ? onWhite(canvas) : canvas, IMAGE_TYPES[kind]), `${baseOf(f.name)}.${kind}`, IMAGE_TYPES[kind]);
            }));
        }
        add(one ? 'PDF' : 'One PDF with all of them', async all => [await picturesToPdf(all, (one ? baseOf(all[0].name) : 'Pictures') + '.pdf')]);
        if (!one) add('A PDF for each', each(f => picturesToPdf([f], baseOf(f.name) + '.pdf')));
        add('Half the width and height (JPG)', each(async f => {
            const full = await pictureCanvas(f);
            const small = document.createElement('canvas');
            small.width = Math.max(1, Math.round(full.width / 2));
            small.height = Math.max(1, Math.round(full.height / 2));
            const pen = small.getContext('2d');
            pen.fillStyle = '#fff';
            pen.fillRect(0, 0, small.width, small.height);
            pen.drawImage(full, 0, 0, small.width, small.height);
            return fileOf(await canvasBlob(small, 'image/jpeg'), baseOf(f.name) + ' - small.jpg', 'image/jpeg');
        }));
    }
    if (only('pdf')) {
        add('JPG pictures, one a page', each((f, step) => pdfToPictures(f, 'jpg', step)));
        add('PNG pictures, one a page', each((f, step) => pdfToPictures(f, 'png', step)));
        add('Plain text', each(async f => textFile(await pdfText(f), baseOf(f.name) + '.txt')));
        if (!one) {
            add('Join into one PDF, in this order', async all => {
                const sources = [];
                for (const file of all) {
                    const doc = await loadPdf(file);
                    sources.push({ doc, pages: doc.getPageIndices() });
                }
                return [await copyPages(sources, 'Joined.pdf')];
            });
        } else {
            add('Keep only some pages', async ([f], step, value) => {
                const doc = await loadPdf(f);
                return [await copyPages([{ doc, pages: pageList(value, doc.getPageCount()) }], baseOf(f.name) + ' - pages.pdf')];
            }, { label: 'Pages to keep', value: '1' });
            add('Split into one PDF a page', async ([f], step) => {
                const doc = await loadPdf(f);
                if (doc.getPageCount() > 100) throw new Error('100 pages at most');
                const out = [];
                for (const n of doc.getPageIndices()) out.push(await copyPages([{ doc, pages: [n] }], `${baseOf(f.name)} - page ${n + 1}.pdf`));
                return out;
            });
        }
        add('Turn every page a quarter clockwise', each(async f => {
            const doc = await loadPdf(f);
            return copyPages([{ doc, pages: doc.getPageIndices() }], baseOf(f.name) + ' - turned.pdf',
                page => { page.setRotation(window.PDFLib.degrees((page.getRotation().angle + 90) % 360)); return page; });
        }));
    }
    if (only('text') || only('json') || only('html')) {
        add('PDF', each(async f => textToPdf(await f.text(), baseOf(f.name) + '.pdf')));
    }
    if (only('text') && files.every(f => /^(md|markdown)$/.test(extOf(f.name))) && window.marked && window.DOMPurify) {
        add('Web page (HTML)', each(async f => textFile(`<!DOCTYPE html><meta charset="utf-8"><title>${escHtml(baseOf(f.name))}</title>\n${DOMPurify.sanitize(marked.parse(await f.text()))}`, baseOf(f.name) + '.html', 'text/html')));
    }
    if (only('html')) {
        add('Plain text', each(async f => textFile(new DOMParser().parseFromString(await f.text(), 'text/html').body.textContent.trim(), baseOf(f.name) + '.txt')));
    }
    if (only('json')) {
        const rows = async f => {
            const data = JSON.parse(await f.text());
            const list = Array.isArray(data) ? data : [data];
            if (!list.every(x => x && typeof x === 'object')) throw new Error('This JSON is not a list of records');
            return list;
        };
        const sheetOf = async f => {
            await loadScript(...SHEETJS);
            const book = window.XLSX.utils.book_new();
            window.XLSX.utils.book_append_sheet(book, window.XLSX.utils.json_to_sheet(await rows(f)), 'Sheet1');
            return book;
        };
        add('Excel sheet (XLSX)', each(async f => bookFile(await sheetOf(f), baseOf(f.name) + '.xlsx', 'xlsx')));
        add('CSV', each(async f => { const book = await sheetOf(f); return textFile(csvOf(book.Sheets.Sheet1), baseOf(f.name) + '.csv', 'text/csv'); }));
        add('Tidy JSON', each(async f => textFile(JSON.stringify(JSON.parse(await f.text()), null, 2), baseOf(f.name) + ' - tidy.json', 'application/json')));
    }
    if (only('sheet')) {
        add('Excel sheet (XLSX)', each(async f => bookFile(await readBook(f), baseOf(f.name) + '.xlsx', 'xlsx')));
        add('OpenDocument sheet (ODS)', each(async f => bookFile(await readBook(f), baseOf(f.name) + '.ods', 'ods')));
        add('CSV, one a sheet', each(async f => eachSheet(f, await readBook(f), 'csv', csvOf, 'text/csv')));
        add('JSON, one a sheet', each(async f => eachSheet(f, await readBook(f), 'json', s => JSON.stringify(window.XLSX.utils.sheet_to_json(s, { defval: '' }), null, 2), 'application/json')));
        add('Web page (HTML), one a sheet', each(async f => eachSheet(f, await readBook(f), 'html', s => window.XLSX.utils.sheet_to_html(s), 'text/html')));
        add('PDF (as text)', each(async f => { const book = await readBook(f); return textToPdf(book.SheetNames.map(n => `${n}\n\n${window.XLSX.utils.sheet_to_csv(book.Sheets[n], { FS: '\t' })}`).join('\n\n'), baseOf(f.name) + '.pdf'); }));
    }
    if (only('doc')) {
        const word = async (f, how) => { await loadScript(...MAMMOTH); return (await window.mammoth[how]({ arrayBuffer: await f.arrayBuffer() })).value; };
        add('PDF (text only, without the layout)', each(async f => textToPdf(await word(f, 'extractRawText'), baseOf(f.name) + '.pdf')));
        add('Web page (HTML)', each(async f => textFile(`<!DOCTYPE html><meta charset="utf-8"><title>${escHtml(baseOf(f.name))}</title>\n${await word(f, 'convertToHtml')}`, baseOf(f.name) + '.html', 'text/html')));
        add('Plain text', each(async f => textFile(await word(f, 'extractRawText'), baseOf(f.name) + '.txt')));
    }
    if (only('audio')) add('WAV sound', each(soundToWav));
    if (only('video')) {
        add('Sound only (WAV)', each(soundToWav));
        add('A still picture (JPG)', async ([f, ...rest], step, value) => [await videoFrame(f, Number(value) || 0), ...await Promise.all(rest.map(x => videoFrame(x, Number(value) || 0)))], { label: 'At how many seconds', value: '1' });
    }
    if (only('zip')) add('Unpack', each(unzipFiles));
    add(one ? 'Zip file' : 'One zip with all of them', async all => [await zipFiles(all)]);
    return list;
}

// ── The box ──
function saveFile(file) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

// sources: {name, url, bytes} of files on the site; without any, the person picks from the device
function openConvertBox(sources = []) {
    const box = document.createElement('dialog');
    box.className = 'gdi-upload-box gdi-convert-box';
    box.setAttribute('aria-labelledby', 'gdi-convert-title');
    box.innerHTML = `
<div class="gdi-upload-head"><h2 id="gdi-convert-title">Convert</h2><button type="button" class="gdi-upload-close" title="Close" aria-label="Close"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div>
<p class="gdi-upload-note">Done in your browser. The new files can go into this folder or onto your device.</p>
<ul class="gdi-convert-files"></ul>
<label class="gdi-upload-drop gdi-convert-drop"><i class="bi bi-file-earmark-arrow-up" aria-hidden="true"></i><span>Choose files from your device</span><input type="file" multiple></label>
<div class="gdi-convert-how" hidden>
  <label class="gdi-field-label" for="cv_to">Turn into</label><select class="gdi-field-input" id="cv_to"></select>
  <div id="cv_ask" hidden><label class="gdi-field-label" for="cv_value"></label><input class="gdi-field-input" id="cv_value"></div>
  <button type="button" class="gdi-btn gdi-btn-primary gdi-btn-full" id="cv_go">Convert</button>
</div>
<p class="gdi-upload-state" id="cv_say" role="status"></p>
<ul class="gdi-convert-files" id="cv_out"></ul>
<div class="gdi-convert-after" hidden><button type="button" class="gdi-btn gdi-btn-primary" id="cv_up"><i class="bi bi-upload" aria-hidden="true"></i> Upload to this folder</button><button type="button" class="gdi-btn gdi-btn-ghost" id="cv_save"><i class="bi bi-download" aria-hidden="true"></i> Save to device</button></div>`;
    document.body.appendChild(box);
    const q = s => box.querySelector(s);
    let picked = [], ways = [], made = [];
    const say = text => { q('#cv_say').textContent = text; };
    const listed = (el, files) => {
        el.textContent = '';
        files.forEach(f => {
            const li = document.createElement('li');
            li.textContent = f.name + (f.size || f.bytes ? ' · ' + formatFileSize(f.size || Number(f.bytes)) : '');
            el.appendChild(li);
        });
    };
    const offer = () => {
        const files = picked.length ? picked : sources;
        listed(q('.gdi-convert-files'), files);
        q('.gdi-convert-how').hidden = !files.length;
        made = [];
        q('#cv_out').textContent = '';
        q('.gdi-convert-after').hidden = true;
        say('');
        if (!files.length) return;
        ways = conversions(files);
        q('#cv_to').textContent = '';
        ways.forEach((w, i) => q('#cv_to').add(new Option(w.label, i)));
        asked();
    };
    const asked = () => {
        const ask = ways[q('#cv_to').value]?.ask;
        q('#cv_ask').hidden = !ask;
        if (ask) { q('label[for=cv_value]').textContent = ask.label; q('#cv_value').value = ask.value; }
    };
    q('#cv_to').addEventListener('change', asked);
    q('.gdi-upload-close').addEventListener('click', () => box.close());
    box.addEventListener('close', () => box.remove());
    q('input[type=file]').addEventListener('change', e => { picked = [...e.target.files]; offer(); });
    q('#cv_go').addEventListener('click', async () => {
        const way = ways[q('#cv_to').value];
        q('#cv_go').disabled = true;
        try {
            let files = picked;
            if (!files.length) {
                if (sources.reduce((sum, f) => sum + Number(f.bytes || 0), 0) > CONVERT_LIMIT) throw new Error('These files are too large to convert in the browser (200 MB at most)');
                files = [];
                for (const source of sources) {
                    say('Fetching ' + source.name);
                    const res = await fetch(source.url);
                    if (!res.ok) throw new Error(`${source.name} could not be fetched (${res.status})`);
                    files.push(new File([await res.blob()], source.name));
                }
            }
            if (files.reduce((sum, f) => sum + f.size, 0) > CONVERT_LIMIT) throw new Error('These files are too large to convert in the browser (200 MB at most)');
            say('Converting…');
            made = await way.run(files, say, q('#cv_value').value);
            listed(q('#cv_out'), made);
            q('.gdi-convert-after').hidden = !made.length;
            q('#cv_up').hidden = !uploadRights?.file;
            say(made.length === 1 ? '1 file is ready.' : made.length + ' files are ready.');
        } catch (error) {
            console.log(error);
            say(error.message || 'This could not be converted');
        }
        q('#cv_go').disabled = false;
    });
    q('#cv_save').addEventListener('click', () => made.forEach(saveFile));
    q('#cv_up').addEventListener('click', () => {
        box.close();
        // a file's own page is not a folder: the files go beside it
        const folder = window.location.pathname.replace(/[^/]*$/, '');
        openUploadBox(folder);
        queueUploads(made, folder);
    });
    offer();
    box.showModal();
}

// the files ticked in the list, or none
const tickedFiles = () => [...document.querySelectorAll('input.gdi-row-check:checked')].map(check => {
    const row = check.closest('.gdi-row');
    return { name: row.querySelector('.gdi-row-name').textContent.trim(), url: check.value, bytes: row.dataset.bytes };
});

async function addConvertButton() {
    if (!window.UI.convert) return;
    try {
        uploadRights = uploadRights || await fetch('/upload/can').then(r => r.ok ? r.json() : null);
    } catch (_) {
        return;
    }
    const toolbar = document.querySelector('.gdi-toolbar');
    if (!toolbar || toolbar.querySelector('.gdi-convert-open') || !uploadRights?.file) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gdi-btn gdi-btn-ghost gdi-convert-open';
    button.innerHTML = '<i class="bi bi-arrow-repeat" aria-hidden="true"></i> <span>Convert</span>';
    button.setAttribute('aria-label', 'Convert');
    button.title = 'Convert the ticked files, or files from your device';
    button.addEventListener('click', () => openConvertBox(tickedFiles()));
    toolbar.appendChild(button);
}

// on a file's own page
document.addEventListener('click', e => {
    const button = e.target.closest('[data-convert]');
    if (!button) return;
    fetch('/upload/can').then(r => r.ok ? r.json() : null).catch(() => null).then(rights => {
        uploadRights = uploadRights || rights;
        openConvertBox([{ name: button.dataset.name, url: button.dataset.convert, bytes: button.dataset.bytes }]);
    });
});

// ============================================================================
// UPLOADS: from the device or from a link, in parts
// ============================================================================
let uploadRights = null;
const uploads = { box: null, items: [], done: false };

async function addUploadButton() {
    try {
        uploadRights = uploadRights || await fetch('/upload/can').then(r => r.ok ? r.json() : null);
    } catch (_) {
        return;
    }
    const toolbar = document.querySelector('.gdi-toolbar');
    if (!toolbar || toolbar.querySelector('.gdi-upload-open') || !(uploadRights?.file || uploadRights?.link)) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gdi-btn gdi-btn-primary gdi-upload-open';
    button.innerHTML = '<i class="bi bi-upload" aria-hidden="true"></i> <span>Upload</span>';
    button.title = 'Upload';
    button.setAttribute('aria-label', 'Upload');
    button.addEventListener('click', () => openUploadBox());
    toolbar.appendChild(button);
}

function openUploadBox(folder = window.location.pathname) {
    if (!uploads.box) {
        const box = document.createElement('dialog');
        box.className = 'gdi-upload-box';
        box.setAttribute('aria-labelledby', 'gdi-upload-title');
        box.innerHTML = `
<div class="gdi-upload-head"><h2 id="gdi-upload-title">Upload</h2><button type="button" class="gdi-upload-close" title="Close" aria-label="Close"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div>
<p class="gdi-upload-where"></p>
${uploadRights.file ? '<label class="gdi-upload-drop"><i class="bi bi-cloud-arrow-up" aria-hidden="true"></i><span>Choose files, or drop them here</span><input type="file" multiple></label>' : ''}
${uploadRights.link ? '<div class="gdi-upload-link"><textarea rows="2" placeholder="Or paste links, one per line" aria-label="Links to files, one per line"></textarea><button type="button" class="gdi-btn gdi-btn-ghost">Fetch</button></div>' : ''}
${uploadRights.max ? `<p class="gdi-upload-note">Up to ${formatFileSize(uploadRights.max)} a file.</p>` : ''}
<ul class="gdi-upload-list" aria-live="polite"></ul>`;
        document.body.appendChild(box);
        uploads.box = box;
        box.querySelector('.gdi-upload-close').addEventListener('click', () => box.close());
        // the new files appear once the box is closed and nothing is still going
        box.addEventListener('close', () => {
            if (uploads.done && !uploads.items.some(i => i.busy)) window.location.reload();
        });
        const input = box.querySelector('input[type=file]');
        input?.addEventListener('change', () => {
            queueUploads([...input.files]);
            input.value = '';
        });
        box.addEventListener('dragover', e => e.preventDefault());
        box.addEventListener('drop', e => {
            e.preventDefault();
            if (uploadRights.file) queueUploads([...e.dataTransfer.files]);
        });
        const links = box.querySelector('textarea');
        box.querySelector('.gdi-upload-link button')?.addEventListener('click', () => {
            queueUploads(links.value.split(/\s+/).filter(Boolean));
            links.value = '';
        });
        window.addEventListener('beforeunload', e => {
            if (uploads.items.some(i => i.busy)) e.preventDefault();
        });
    }
    uploads.box.querySelector('.gdi-upload-where').textContent = 'Into ' + decodeURIComponent(folder.replace(/^\/\d+:/, ''));
    uploads.box.showModal();
}

// one after another: parallel uploads only share the same connection
let uploadChain = Promise.resolve();

function queueUploads(sources, at = window.location.pathname) {
    for (const source of sources) {
        const row = document.createElement('li');
        row.innerHTML = '<div class="gdi-upload-row"><span class="gdi-upload-name"></span><button type="button"></button></div><progress max="1" value="0"></progress><span class="gdi-upload-state">Waiting…</span>';
        const item = { source, at, row, busy: true, stopped: false, offset: 0, name: source.name || source };
        const name = row.querySelector('.gdi-upload-name');
        name.textContent = item.name;
        const button = row.querySelector('button');
        button.textContent = 'Cancel';
        button.addEventListener('click', () => {
            if (item.busy) {
                item.stopped = true;
                item.xhr?.abort();
                return;
            }
            item.busy = true;
            item.stopped = false;
            button.textContent = 'Cancel';
            uploadState(item, 'Waiting…');
            uploadChain = uploadChain.then(() => runUpload(item));
        });
        uploads.items.push(item);
        uploads.box.querySelector('.gdi-upload-list').appendChild(row);
        uploadChain = uploadChain.then(() => runUpload(item));
    }
}

function uploadState(item, text, offset = item.offset) {
    item.row.querySelector('.gdi-upload-state').textContent = text;
    if (item.size) item.row.querySelector('progress').value = offset / item.size;
}

async function uploadCall(url, body) {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({ message: 'The server answered ' + res.status }));
    if (!data.ok) throw Object.assign(new Error(data.message || 'Upload failed'), { status: res.status });
    return data;
}

// XMLHttpRequest, because only it says how much of a part has gone
function uploadPart(item, end) {
    return new Promise((done, failed) => {
        const xhr = item.xhr = new XMLHttpRequest();
        xhr.open('PUT', '/upload/chunk');
        xhr.setRequestHeader('X-GDI-Upload', item.ticket);
        xhr.setRequestHeader('Content-Range', `bytes ${item.offset}-${end - 1}/${item.size}`);
        xhr.upload.onprogress = e => uploadState(item, `${formatFileSize(item.offset + e.loaded)} of ${formatFileSize(item.size)}`, item.offset + e.loaded);
        xhr.onload = () => {
            let data = {};
            try { data = JSON.parse(xhr.responseText); } catch (_) { /* not from the worker */ }
            if (data.ok) done(data);
            else failed(Object.assign(new Error(data.message || 'The server answered ' + xhr.status), { status: xhr.status }));
        };
        xhr.onerror = xhr.onabort = () => failed(new Error('The connection was lost'));
        xhr.send(item.source.slice(item.offset, end));
    });
}

async function runUpload(item) {
    const fromLink = typeof item.source === 'string';
    const button = item.row.querySelector('button');
    let tries = 0;
    try {
        if (item.stopped) throw new Error('Cancelled');
        if (!item.ticket) {
            const path = item.at.replace(/^\/\d+:/, '');
            const started = await uploadCall(item.at.match(/^\/\d+:/)[0] + 'upload', {
                path, password: localStorage.getItem('password' + item.at) || '',
                ...(fromLink ? { url: item.source } : { name: item.source.name, size: item.source.size }),
            });
            Object.assign(item, { ticket: started.ticket, size: started.size ?? started.offset, chunk: started.chunk, offset: started.offset, name: started.name, done: started.done });
            item.row.querySelector('.gdi-upload-name').textContent = item.name;
        }
        while (!item.done) {
            if (item.stopped) throw new Error('Cancelled');
            try {
                if (fromLink) uploadState(item, `Fetching… ${formatFileSize(item.offset)} of ${formatFileSize(item.size)}`);
                const state = fromLink
                    ? await uploadCall('/upload/pull', { ticket: item.ticket, from: item.offset, chunk: item.chunk })
                    : await uploadPart(item, Math.min(item.offset + item.chunk, item.size));
                if (state.offset > item.offset) tries = 0;
                else if (++tries > 4) throw Object.assign(new Error('Nothing more is arriving'), { status: 410 });
                item.offset = state.offset;
                item.done = state.done;
            } catch (error) {
                // refused, not just interrupted: trying again cannot help
                if (item.stopped || [401, 403, 410, 413].includes(error.status) || ++tries > 4) throw error;
                // a smaller part gets through where a large one timed out
                item.chunk = Math.max(8 * 1048576, Math.floor(item.chunk / 2097152) * 1048576);
                uploadState(item, `${error.message}. Trying again…`);
                await new Promise(r => setTimeout(r, 2000 * tries));
                const state = await uploadCall('/upload/status', { ticket: item.ticket }).catch(() => null);
                if (state) {
                    item.offset = state.offset;
                    item.done = state.done;
                }
            }
        }
        item.row.classList.remove('is-failed');
        uploads.done = true;
        clearCache();
        item.offset = item.size;
        uploadState(item, 'Uploaded');
        item.row.querySelector('progress').value = 1;
        item.row.classList.add('is-done');
        button.remove();
    } catch (error) {
        uploadState(item, item.stopped ? 'Cancelled' : error.message);
        item.row.classList.add('is-failed');
        // an expired session starts over; anything else goes on from where it was
        if (error.status === 410) Object.assign(item, { ticket: null, offset: 0 });
        button.textContent = 'Retry';
    }
    item.busy = false;
}

// ============================================================================
// PUSH NOTIFICATIONS: a bell to subscribe, and to stop again
// ============================================================================
async function addBellButton() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) return;
    const registration = await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();
    const button = document.createElement('button');
    button.type = 'button';
    const paint = () => {
        const on = Boolean(subscription);
        button.className = 'gdi-contact gdi-bell' + (window.UI.contact_admin ? ' is-raised' : '') + (on ? ' is-on' : '');
        button.title = on ? 'Stop notifications' : 'Get notifications';
        button.setAttribute('aria-label', button.title);
        button.setAttribute('aria-pressed', on);
        button.innerHTML = `<i class="bi ${on ? 'bi-bell-fill' : 'bi-bell'}" aria-hidden="true"></i>`;
    };
    paint();
    document.body.appendChild(button);
    const tell = (path, body) => fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(r => { if (!r.ok) throw new Error('Request failed'); });
    button.addEventListener('click', async () => {
        button.disabled = true;
        try {
            if (subscription) {
                await tell('/push/unsubscribe', subscription.toJSON());
                await subscription.unsubscribe();
                subscription = null;
                showToast('Notifications stopped');
            } else if (await Notification.requestPermission() !== 'granted') {
                showToast('Notifications are blocked for this site in your browser');
            } else {
                const key = window.UI.push_key.replace(/-/g, '+').replace(/_/g, '/');
                const made = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(key), c => c.charCodeAt(0)) });
                await tell('/push/subscribe', made.toJSON());
                subscription = made;
                showToast('You will get notifications');
            }
        } catch (_) {
            showToast('Notifications could not be changed');
        }
        button.disabled = false;
        paint();
    });
}

// ============================================================================
// ENTRY POINT
// ============================================================================
$(function() {
    init();
    if (window.UI?.debug_mode) GDIDebug.attach();
    if (window.UI?.show_quota) fetchQuota();
    if (window.UI?.contact_admin && window === window.top) addContactButton();
    if (window.UI?.push_key && window === window.top) addBellButton();
    if (new URLSearchParams(window.location.search).get('embed') === '1') {
        document.body.classList.add('embed-mode');
    }
    render(window.location.pathname);
});

// ── Boxes that are not for signing in say so, or browsers offer saved logins on them ──
(function () {
    const real = /^(username|current-password|new-password|one-time-code|email|name)$/;
    const dots = window.CSS && CSS.supports('-webkit-text-security', 'disc');
    function mark(n) {
        if (n.matches('[type=checkbox],[type=radio],[type=file],[type=range],[type=hidden]') || real.test(n.getAttribute('autocomplete') || '')) return;
        ['autocomplete:off', 'data-lpignore:true', 'data-1p-ignore:', 'data-bwignore:', 'data-form-type:other'].forEach(a => n.setAttribute(...a.split(':')));
        if (!dots && n.classList.contains('gdi-secret')) n.type = 'password';
    }
    const scan = el => {
        if (el.matches && el.matches('input,textarea')) mark(el);
        if (el.querySelectorAll) el.querySelectorAll('input,textarea').forEach(mark);
    };
    scan(document);
    new MutationObserver(list => list.forEach(m => m.addedNodes.forEach(scan))).observe(document.documentElement, { childList: true, subtree: true });
})();

// ── Past searches, kept in this browser and offered under the search box ──
(function () {
    const KEY = 'gdi-searches', MOST = 20;
    const read = () => {
        try { const list = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(list) ? list.filter(x => typeof x === 'string') : []; } catch (_) { return []; }
    };
    const write = list => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(0, MOST))); } catch (_) { /* no room, or not allowed */ } };
    const other = (list, q) => list.filter(x => x.toLowerCase() !== q.toLowerCase());
    let box = null, input = null, at = -1;

    const close = () => { if (box) box.hidden = true; at = -1; };
    function open(field) {
        input = field;
        const typed = field.value.trim().toLowerCase();
        const list = read().filter(q => q.toLowerCase().includes(typed) && q.toLowerCase() !== typed).slice(0, 8);
        if (!list.length) return close();
        if (!box || !box.isConnected || box.previousElementSibling !== field.form) {
            if (box) box.remove();
            box = document.createElement('div');
            box.className = 'gdi-suggest';
            box.setAttribute('aria-label', 'Past searches');
            // a press in the list must not take the cursor out of the search box
            box.addEventListener('mousedown', e => e.preventDefault());
            box.addEventListener('click', e => {
                const b = e.target.closest('button');
                if (!b) return;
                if (b.dataset.pick !== undefined) run(b.dataset.pick);
                else if (b.dataset.drop !== undefined) { write(other(read(), b.dataset.drop)); open(input); }
                else { write([]); close(); }
            });
            field.form.after(box);
        }
        at = -1;
        box.innerHTML = list.map(q => `<div class="gdi-suggest-row"><button type="button" data-pick="${escHtml(q)}"><i class="bi bi-clock-history" aria-hidden="true"></i><span>${escHtml(q)}</span></button><button type="button" data-drop="${escHtml(q)}" aria-label="Remove ${escHtml(q)} from past searches" title="Remove"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div>`).join('')
            + '<button type="button" class="gdi-suggest-clear">Clear past searches</button>';
        box.hidden = false;
    }
    function run(q) {
        input.value = q;
        close();
        input.form.requestSubmit();
    }
    const searchBox = e => e.target.matches && e.target.matches('.gdi-search-input') ? e.target : null;
    ['focusin', 'input', 'click'].forEach(type => document.addEventListener(type, e => { const field = searchBox(e); if (field) open(field); }));
    document.addEventListener('focusout', e => { if (searchBox(e) && !(box && box.contains(e.relatedTarget))) close(); });
    document.addEventListener('keydown', e => {
        if (!searchBox(e) || !box || box.hidden) return;
        const rows = [...box.querySelectorAll('.gdi-suggest-row')];
        if (e.key === 'Escape') { e.preventDefault(); close(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            at = at < 0 && e.key === 'ArrowUp' ? rows.length - 1 : (at + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
            rows.forEach((row, i) => row.classList.toggle('is-on', i === at));
        } else if (e.key === 'Enter' && at >= 0) {
            e.preventDefault();
            run(rows[at].querySelector('[data-pick]').dataset.pick);
        }
    });
    document.addEventListener('submit', e => {
        const field = e.target.querySelector && e.target.querySelector('.gdi-search-input');
        const q = field && field.value.trim();
        if (q) write([q, ...other(read(), q)]);
    }, true);
})();
