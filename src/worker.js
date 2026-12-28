// Software: GDI-JS
// Version: 2.6.0
// Website: https://gdi.js.org

// add multiple serviceaccounts as {}, {}, {}, random account will be selected by each time app is opened.

const environment = 'production'; // 'production', or 'local' to load app.js and assets from http://127.0.0.1:5500

// Bindings and secrets of this Worker, filled in on every request (see the export at the end)
let ENV, DB, ADMIN_USERNAME, ADMIN_PASSWORD, CF_API_TOKEN, GDI_SECRETS, GDI_SERVICE_ACCOUNT, GDI_ADMIN;

// Settings written here by the Process button at /admin (no secrets). Leave this line as it is.
const EMBEDDED_CONFIG = null; // GDI:CONFIG
// Members, roles and the signup window as they were when the code was last
// updated: { rev, roles, signup, people: [[name, role, expires, disabled]] }.
// No passwords. With this, ordinary requests do not read them from D1.
const EMBEDDED_MEMBERS = null; // GDI:MEMBERS

const serviceaccounts = [];
const randomserviceaccount = serviceaccounts[Math.floor(Math.random() * serviceaccounts.length)]; // DO NOT TOUCH THIS
const domains_for_dl = ['']; // add multiple cloudflare addresses to balance the load on download/stream servers, eg. ['https://testing.fetchgoogleapi.workers.dev', 'https://testing2.fetchgoogleapi2.workers.dev']
const domain_for_dl = domains_for_dl[Math.floor(Math.random() * domains_for_dl.length)]; // DO NOT TOUCH THIS
const blocked_region = []; // add regional codes seperated by comma, eg. ['IN', 'US', 'PK']
const blocked_asn = []; // add ASN numbers from http://www.bgplookingglass.com/list-of-autonomous-system-numbers, eg. [16509, 12345]
const CDN_VERSION = '2.7.0'; // auto-updated by npm run build
const authConfig = {
  "siteName": "gdi.js.org", // Website name
  "client_id": "", // Client id from Google Cloud Console
  "client_secret": "", // Client Secret from Google Cloud Console
  "refresh_token": "", // Authorize token
  "service_account": false, // true if you're using Service Account instead of user account
  "service_account_json": randomserviceaccount, // don't touch this one
  "files_list_page_size": 100,
  "search_result_list_page_size": 100,
  "enable_cors_file_down": false, // CORS on/off for file downloads and streams: true lets players and scripts on other sites (cors_domain) read your files
  "enable_password_file_verify": false, // true: a folder holding a .password file asks for that password before listing
  "direct_link_protection": false, // protects direct links with Display UI
  "disable_anonymous_download": false, // disables direct links without session
  "file_link_expiry": 7, // expire file link in set number of days
  "search_all_drives": true, // search all of your drives instead of current drive if set to true
  "enable_login": true, // set to true if you want to add login system
  "enable_social_login": false, // set to true if you want to add social login system
  "google_client_id_for_login": "", // Google Client ID for Login
  "google_client_secret_for_login": "", // Google Client Secret for Login
  "redirect_domain": "", // Domain for login redirect; empty = the address the site is opened on
  "login_database": "Local", // "Local" (users_list below) | "D1" (users table) | "KV"
  "login_days": 7, // days to keep logged in
  "enable_ip_lock": false, // set to true if you want to lock user downloads to user IP
  "single_session": false, // set to true if you want to allow only one session per user
  "ip_changed_action": false, // set to true if you want to logout user if IP changed
  "cors_domain": "*", // CORS domain for API requests, use * for all domains or specify your domain
  "users_list": [], // { "username": "name", "password": "secret" }
  "roots": [
    {
      "id": "root",
      "type": "root", // "root" | "folder" | "shared_drive"
      "name": "My Drive",
      "protect_file_link": false
    }
  ]
};
const crypto_base_key = ""; // leave empty: a key is made when the site is set up
const hmac_base_key = ""; // leave empty: a key is made when the site is set up

// Google Workspace mimeType → export format table
const GDOC_EXPORT_FORMATS = {
  'application/vnd.google-apps.document':     { name: 'Google Doc',    formats: [{ label: 'PDF',  mime: 'application/pdf', ext: 'pdf' }, { label: 'DOCX', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ext: 'docx' }, { label: 'TXT', mime: 'text/plain', ext: 'txt' }] },
  'application/vnd.google-apps.spreadsheet':  { name: 'Google Sheet',  formats: [{ label: 'PDF',  mime: 'application/pdf', ext: 'pdf' }, { label: 'XLSX', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',           ext: 'xlsx' }, { label: 'CSV', mime: 'text/csv', ext: 'csv' }] },
  'application/vnd.google-apps.presentation': { name: 'Google Slides', formats: [{ label: 'PDF',  mime: 'application/pdf', ext: 'pdf' }, { label: 'PPTX', mime: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',   ext: 'pptx' }] },
};
const uiConfig = {
  "version": CDN_VERSION, // auto-updated by build script
  "debug_mode": false, // set to true to show a debug panel in the footer with API requests, errors, and page info
  // If you're using Image then set to true, If you want text then set it to false
  "logo_image": false, // true if you're using image link in next option.
  "favicon": 'https://cdn.jsdelivr.net/npm/@googledrive/index@' + CDN_VERSION + '/images/favicon.ico',
  // if logo is true then link otherwise just text for name
  "logo_link_name": 'gdi.js.org', // Text shown as the logo, or an image link when logo_image is true
  "fixed_footer": false, // If you want the footer to be flexible or fixed.
  "hide_footer": true, // hides the footer from site entirely.
  "contact_link": "", // Link to Contact Button on Menu
  "copyright_year": new Date().getFullYear(), // auto-detected current year
  "company_name": "gdi.js.org", // Name next to copyright
  "company_link": "https://gdi.js.org", // link of copyright name
  "display_size": true, // Set this to false to hide display file size
  "display_time": false, // Set this to false to hide display modified time for folder and files
  "display_download": true, // Set this to false to hide download icon for folder and files on main index
  "file_details": true, // Set this to false to remove the Details panel (dates, checksums, camera) on file pages
  "short_links": false, // Set this to true to offer short /s/ links (needs D1; not offered with IP lock)
  "disable_player": false, // Set this to true to hide audio and video players
  "disable_video_download": false, // Remove Download, Copy Button on Videos
  "allow_selecting_files": true, // Disable Selecting Files to Download in Bulk
  "second_domain_for_dl": false, // If you want to display other URL for Downloading to protect your main domain.
  "poster": 'https://cdn.jsdelivr.net/npm/@googledrive/index@' + CDN_VERSION + '/images/poster.jpg', // Video poster URL or see Readme to how to load from Drive
  "audioposter": 'https://cdn.jsdelivr.net/npm/@googledrive/index@' + CDN_VERSION + '/images/music.jpg', // Video poster URL or see Readme to how to load from Drive
  "disable_audio_download": false, // Set this to true to hide download button on audio player
  "render_head_md": true, // Render Head.md
  "render_readme_md": true, // Render Readme.md
  "downloaddomain": domain_for_dl, // Ignore this and set domains at top of this page after service accounts.
  "show_logout_button": authConfig.enable_login ? true : false, // set to true if you want to add logout button
  "show_quota": false, // Set to true to display storage quota usage bar (requires Drive API about.get scope)
};

const player_config = {
  "player": "gdi", // gdi || videojs || plyr || dplayer
  "videojs_version": "8.24.2", // Change videojs version in future when needed.
  "plyr_io_version": "3.8.5"
};

// DON'T TOUCH BELOW THIS UNLESS YOU KNOW WHAT YOU'RE DOING
const gds = [];
let drive_list = authConfig.roots.map(it => it.id);
// managed installs replace these with their own random keys
let crypto_key = crypto_base_key;
let hmac_key = hmac_base_key;
const cdn_base = 'https://cdn.jsdelivr.net/npm/@googledrive/index@' + CDN_VERSION;
let app_js_file;
if (environment === 'local') {
  app_js_file = 'http://127.0.0.1:5500/src/app.js';
} else {
  app_js_file = cdn_base + '/src/app.min.js';
}
const css_file = environment === 'local' ? 'http://127.0.0.1:5500/assets/gdi.css' : cdn_base + '/assets/gdi.min.css';

const motion_js_file = environment === 'local' ? 'http://127.0.0.1:5500/assets/motion.js' : cdn_base + '/assets/motion.js';
// the visitor pages' languages, each under its own name; the words are in assets/i18n
const LANGUAGES = [['en', 'English'], ['hi', 'हिन्दी', 'Hindi'], ['bn', 'বাংলা', 'Bengali'], ['mr', 'मराठी', 'Marathi'], ['te', 'తెలుగు', 'Telugu'],
  ['ta', 'தமிழ்', 'Tamil'], ['gu', 'ગુજરાતી', 'Gujarati'], ['ur', 'اردو', 'Urdu'], ['kn', 'ಕನ್ನಡ', 'Kannada'], ['ml', 'മലയാളം', 'Malayalam'],
  ['pa', 'ਪੰਜਾਬੀ', 'Punjabi'], ['zh', '简体中文', 'Chinese'], ['es', 'Español', 'Spanish'], ['ar', 'العربية', 'Arabic'], ['fr', 'Français', 'French'],
  ['pt', 'Português', 'Portuguese'], ['ru', 'Русский', 'Russian'], ['id', 'Bahasa Indonesia', 'Indonesian'], ['de', 'Deutsch', 'German'],
  ['ja', '日本語', 'Japanese'], ['tr', 'Türkçe', 'Turkish'], ['ko', '한국어', 'Korean'], ['vi', 'Tiếng Việt', 'Vietnamese'], ['it', 'Italiano', 'Italian']];
const i18n_js_file = environment === 'local' ? 'http://127.0.0.1:5500/assets/i18n.js' : cdn_base + '/assets/i18n.js';
const player_html_file = environment === 'local' ? 'http://127.0.0.1:5500/assets/player.html' : cdn_base + '/assets/player.html';

const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Safely embed any object as JSON inside a <script> tag.
// JSON.stringify alone does not escape "</script>", which allows an attacker
// to break out of the script block by including it in a user-controlled value.
function htmlSafeJSON(obj) {
  // the result sits inside a single-quoted string: JSON.parse('…')
  return JSON.stringify(JSON.stringify(obj)).slice(1, -1).replace(/'/g, "\\'").replace(/</g, '\\u003c');
}

function html(current_drive_order = 0, model = {}, who, url) {
  const ui = uiFor(who);
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0"/>
  <title>${authConfig.siteName}</title>
  ${seoTags(url)}
  <link rel="icon" href="${uiConfig.favicon}" sizes="32x32">
  <script>try{document.documentElement.setAttribute('data-bs-theme',localStorage.getItem('gdi-theme')||'dark')}catch(_){}</script>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css" rel="stylesheet" crossorigin="anonymous">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.2/font/bootstrap-icons.css">
  <link rel="stylesheet" href="${css_file}">${brandStyle()}
  <script src="${motion_js_file}"></script>
  <script>
  window.drive_names = JSON.parse('${htmlSafeJSON(driveNames(who))}');
  window.MODEL = JSON.parse('${htmlSafeJSON(model)}');
  window.current_drive_order = ${current_drive_order};
  window.UI = JSON.parse('${htmlSafeJSON(ui)}');
  window.player_config = JSON.parse('${htmlSafeJSON(player_config)}');
  </script>
  <script src="https://cdn.jsdelivr.net/npm/jquery@3.8.0/dist/jquery.min.js"></script>
  <script src="${app_js_file}"></script>
  <script src="https://cdn.jsdelivr.net/npm/marked@13.0.3/marked.min.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/dompurify@3.5.2/dist/purify.min.js"></script>
</head>
<body>
</body>
  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/js/bootstrap.bundle.min.js" crossorigin="anonymous"></script>
  <script>
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(function(){});
  }
  </script>
  </html>`;
}

// busy('Saving…') covers the page with a spinner and blocks all input; busy() removes it
const busy_script = `<script>
function busy(text) {
  let box = document.getElementById('gdi-busy');
  const rest = [...document.body.children].filter(el => el !== box);
  if (!text) {
    if (!box) return;
    rest.forEach(el => { el.inert = false; });
    box.remove();
    if (busy.focus && busy.focus.focus) busy.focus.focus();
    return;
  }
  if (!box) {
    busy.focus = document.activeElement;
    if (busy.focus && busy.focus.blur) busy.focus.blur(); // inert alone lets a quick second Enter through
    box = document.createElement('div');
    box.id = 'gdi-busy';
    box.className = 'gdi-busy';
    box.innerHTML = '<div class="gdi-spinner" aria-hidden="true"></div><p role="status"></p>';
    document.body.append(box);
    rest.forEach(el => { el.inert = true; });
  }
  box.querySelector('p').textContent = text;
}
// coming back with the Back button must not leave the page covered
addEventListener('pageshow', e => { if (e.persisted) busy(); });
</script>`;

function homepage(who, url) {
  const ui = uiFor(who);
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <title>${escapeHtml(seo.seo_title || authConfig.siteName)}</title>
  ${seoTags(url)}
  <link rel="icon" href="${uiConfig.favicon}" sizes="32x32">
  <script>try{document.documentElement.setAttribute('data-bs-theme',localStorage.getItem('gdi-theme')||'dark')}catch(_){}</script>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css" rel="stylesheet" crossorigin="anonymous">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.2/font/bootstrap-icons.css">
  <link rel="stylesheet" href="${css_file}">${brandStyle()}
  <script>
    window.drive_names = JSON.parse('${htmlSafeJSON(driveNames(who))}');
    window.UI = JSON.parse('${htmlSafeJSON(ui)}');
  </script>
  <script src="https://cdn.jsdelivr.net/npm/jquery@3.8.0/dist/jquery.min.js"></script>
  <script src="${motion_js_file}"></script>
</head>
<body>
  <nav class="gdi-nav">
    <div class="gdi-nav-inner">
      <a class="gdi-logo" href="/" aria-label="Home">
        ${uiConfig.logo_image ? `<img src="${uiConfig.logo_link_name}" alt="${uiConfig.company_name}" height="30">` : `<span class="gdi-brand gdi-brand-sm" aria-hidden="true"></span> <span class="gdi-logo-text">${uiConfig.logo_link_name}</span>`}
      </a>
      <div class="gdi-nav-sep"></div>
      <div class="gdi-nav-search">
        <form class="gdi-search-form" method="get" action="/0:search">
          <input class="gdi-search-input" name="q" type="search" placeholder="Search…" aria-label="Search files" autocomplete="off" required>
          <button class="gdi-search-btn" type="submit" aria-label="Search"><i class="bi bi-search"></i></button>
        </form>
      </div>
      <button class="gdi-nav-btn gdi-nav-more" type="button" popovertarget="gdi-nav-menu" title="Menu" aria-label="Menu"><i class="bi bi-three-dots-vertical" aria-hidden="true"></i></button>
      <div class="gdi-nav-actions" id="gdi-nav-menu" popover>
        <button id="theme-toggle" class="gdi-nav-btn" onclick="toggleThemeHP()" title="Toggle theme" aria-label="Toggle theme">
          <i class="bi bi-moon-stars" id="theme-icon"></i>
        </button>
        ${uiConfig.contact_link ? `<a class="gdi-nav-btn" href="${escapeHtml(uiConfig.contact_link)}" target="_blank" rel="noopener" title="Contact" aria-label="Contact"><i class="bi bi-envelope"></i></a>` : ''}
        ${uiConfig.cache_minutes ? '<button type="button" class="gdi-nav-btn" data-clear-cache title="Clear saved data" aria-label="Clear saved data"><i class="bi bi-eraser"></i></button>' : ''}
        ${ui.publish ? '<a class="gdi-nav-btn" href="/shares" title="Public links" aria-label="Public links"><i class="bi bi-globe2"></i></a>' : ''}
        ${ui.settings_link ? '<a class="gdi-nav-btn" href="/settings" title="Settings" aria-label="Settings"><i class="bi bi-gear"></i></a>' : ''}
        ${ui.guest ? '<a class="gdi-nav-btn" href="/login" title="Sign in" aria-label="Sign in"><i class="bi bi-box-arrow-in-right"></i></a>' : ''}
        ${ui.show_logout_button ? `<a class="gdi-nav-btn" href="/logout" title="Logout" aria-label="Logout"><i class="bi bi-box-arrow-right"></i></a>` : ''}
      </div>
    </div>
  </nav>

  <div id="content">
    <div class="gdi-wrap">
      <div class="gdi-drives-header">${authConfig.siteName}</div>
      <div class="gdi-drives-tools">
        ${rootsFor(who).length > 8 ? '<input class="gdi-field-input gdi-drives-search" id="drive-search" type="search" placeholder="Search drives" aria-label="Search drives" autocomplete="off">' : ''}
        <a class="gdi-btn gdi-btn-ghost gdi-home-recent" href="/0:recent"><i class="bi bi-clock-history" aria-hidden="true"></i> Recently added</a>
        <div class="gdi-view-switch" role="group" aria-label="How to show the drives">
          <button type="button" data-view="rows" title="List" aria-label="List"><i class="bi bi-list-ul" aria-hidden="true"></i></button>
          <button type="button" data-view="grid" title="Tiles" aria-label="Tiles"><i class="bi bi-grid" aria-hidden="true"></i></button>
        </div>
      </div>
      <div id="library"></div>
      <script>
        // what this browser remembers for this account, of drives that may still be opened
        (function () {
          const box = document.getElementById('library');
          const read = key => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (_) { return []; } };
          const visible = item => window.drive_names[parseInt(item.u.slice(1), 10)] != null;
          const make = (tag, props, ...inside) => { const el = Object.assign(document.createElement(tag), props); el.append(...inside); return el; };
          const show = () => {
            box.textContent = '';
            [['watching', 'Continue watching'], ['favs', 'Favourites']].forEach(([what, title]) => {
              const key = 'gdi-' + what + ':' + (window.UI.me || '');
              const items = read(key).filter(visible).slice(0, what === 'favs' ? 60 : 12);
              if (!items.length) return;
              const list = make('ul', {});
              items.forEach(item => {
                const link = make('a', { href: item.u, title: item.n }, make('span', { textContent: (item.d ? '📁 ' : '') + item.n }));
                if (what === 'watching') link.append(make('progress', { max: item.dur, value: item.at }));
                const drop = make('button', { type: 'button', title: 'Remove', textContent: '✕' });
                drop.setAttribute('aria-label', 'Remove ' + item.n);
                drop.onclick = () => { localStorage.setItem(key, JSON.stringify(read(key).filter(x => x.u !== item.u))); show(); };
                list.append(make('li', {}, link, drop));
              });
              box.append(make('section', { className: 'gdi-library' }, make('h2', { textContent: title }), list));
            });
          };
          show();
          addEventListener('pageshow', show);
        })();
      </script>
      <div id="list" class="gdi-drives-grid gdi-drives-rows">${authConfig.roots.map((it, i) => (who.role.drives !== 'all' && !who.role.drives.includes(it.id) ? '' : `
        <a href="/${i}:/" class="gdi-drive-card">
          <span class="gdi-drive-card-icon"><i class="bi bi-folder-fill" aria-hidden="true"></i></span>
          <span class="gdi-drive-card-name">${escapeHtml(it.name)}</span>
        </a>`)).join('')}</div>
      <script>
        // rows unless this visitor chose tiles; applied before the list is painted
        (function () {
          const list = document.getElementById('list');
          const buttons = document.querySelectorAll('.gdi-view-switch button');
          const show = view => {
            list.classList.toggle('gdi-drives-rows', view === 'rows');
            buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
          };
          let saved;
          try { saved = localStorage.getItem('gdi-drives-view'); } catch (_) {}
          show(saved === 'grid' ? 'grid' : 'rows');
          buttons.forEach(b => {
            b.onclick = () => {
              show(b.dataset.view);
              try { localStorage.setItem('gdi-drives-view', b.dataset.view); } catch (_) {}
            };
          });
        })();
      </script>
      <div id="count" style="display:none;"></div>
    </div>
  </div>

  <footer class="gdi-footer"${uiConfig.hide_footer ? ' style="display:none;"' : ''}>
    <span>&copy; ${uiConfig.copyright_year} <a href="${uiConfig.company_link}" target="_blank">${uiConfig.company_name}</a></span>
  </footer>

  <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/js/bootstrap.bundle.min.js" crossorigin="anonymous"></script>
  <script>
    function toggleThemeHP() {
      const cur = document.documentElement.getAttribute('data-bs-theme') || 'dark';
      const next = cur === 'dark' ? 'light' : 'dark';
      localStorage.setItem('gdi-theme', next);
      document.documentElement.setAttribute('data-bs-theme', next);
      const icon = document.getElementById('theme-icon');
      if (icon) icon.className = next === 'dark' ? 'bi bi-moon-stars' : 'bi bi-sun';
    }
    // Apply icon on load
    (function(){ const t=localStorage.getItem('gdi-theme')||'dark'; const i=document.getElementById('theme-icon'); if(i) i.className = t==='dark'?'bi bi-moon-stars':'bi bi-sun'; })();
    const driveSearch = document.getElementById('drive-search');
    if (driveSearch) driveSearch.oninput = () => {
      const wanted = driveSearch.value.trim().toLowerCase();
      document.querySelectorAll('.gdi-drive-card').forEach(card => { card.hidden = !card.textContent.toLowerCase().includes(wanted); });
    };
  </script>
</body>
</html>`;
}

// Google's "G", in its own colours, as its sign-in branding asks
const GOOGLE_G = '<svg class="gdi-google-g" viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';

const login_html = url => `<!DOCTYPE html>
<html><head>
  <meta charset="UTF-8">
  <title>Sign in \u2014 ${authConfig.siteName}</title>
  ${seoTags(url)}
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <link rel="icon" href="${uiConfig.favicon}" sizes="32x32">
  <script>try{document.documentElement.setAttribute('data-bs-theme',localStorage.getItem('gdi-theme')||'dark')}catch(_){}</script>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css" rel="stylesheet" crossorigin="anonymous">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.2/font/bootstrap-icons.css">
  <link rel="stylesheet" href="${css_file}">${brandStyle()}
  <script src="${motion_js_file}"></script>
  ${busy_script}
</head>
<body>
  <div class="gdi-auth-wrap">
    <div class="gdi-login-card">
      <div class="gdi-login-art" aria-hidden="true">
        <strong>Your Drive,<br>beautifully indexed.</strong>
        <div class="gdi-intro-list"><div class="gdi-intro-row"><span class="gdi-kind gdi-kind-folder"></span><span>Every drive</span><b></b></div><div class="gdi-intro-row"><span class="gdi-kind gdi-kind-video"></span><span>Videos that play</span><b></b></div><div class="gdi-intro-row"><span class="gdi-kind gdi-kind-music"></span><span>Music to stream</span><b></b></div><div class="gdi-intro-row"><span class="gdi-kind gdi-kind-doc"></span><span>Files to share</span><b></b></div></div>
      </div>
      <div class="gdi-login-main">
      <div class="gdi-login-header">
        ${uiConfig.logo_image ? `<img src="${uiConfig.logo_link_name}" alt="${uiConfig.company_name}" class="gdi-login-logo">` : `<span class="gdi-brand" aria-hidden="true"></span>`}
        <h1 class="gdi-login-title">${authConfig.siteName}</h1>
        <p class="gdi-login-subtitle">Sign in to continue</p>
      </div>
      <div id="error-msg" class="gdi-alert gdi-alert-error" role="alert" style="display:none;"></div>
      <form id="login-form" autocomplete="on">
        <div class="gdi-field">
          <label class="gdi-field-label" for="username">Username</label>
          <input id="username" name="username" type="text" class="gdi-field-input"
            placeholder="Enter username" autocomplete="username" autofocus required>
        </div>
        <div class="gdi-field">
          <label class="gdi-field-label" for="password">Password</label>
          <div class="gdi-field-row">
            <input id="password" name="password" type="password" class="gdi-field-input"
              placeholder="Enter password" autocomplete="current-password" required>
            <button type="button" class="gdi-field-eye" id="toggle-pw" aria-label="Show password" aria-pressed="false">
              <i class="bi bi-eye" id="eye-icon"></i>
            </button>
          </div>
        </div>
        <div class="gdi-field" id="code-field" hidden>
          <label class="gdi-field-label" for="code">Code from your authenticator app</label>
          <input class="gdi-field-input" id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="12">
        </div>
        <!--turnstile-->
        <button id="btn-login" type="submit" class="gdi-btn gdi-btn-primary gdi-btn-full">
          <i class="bi bi-box-arrow-in-right"></i> Sign in
        </button>
      </form>
      <button type="button" class="gdi-btn gdi-btn-ghost gdi-btn-full" id="btn-passkey" style="margin-top:10px" hidden><i class="bi bi-fingerprint"></i> Sign in with a passkey</button>
      ${authConfig.enable_social_login && authConfig.google_client_id_for_login ? `
      <div class="gdi-login-divider"><span>or</span></div>
      <a href="/google/login"
         class="gdi-btn gdi-btn-google">
        ${GOOGLE_G}
        Sign in with Google
      </a>` : ''}
      <p class="gdi-login-footer">&copy; ${uiConfig.copyright_year} ${authConfig.siteName}</p>
      </div>
    </div>
  </div>
  <script>
    ${PASSKEY_JS}
    let ticket = '';
    const problem = text => { const el = document.getElementById('error-msg'); el.style.display = ''; el.textContent = text; };
    const passkey = document.getElementById('btn-passkey');
    if (window.PublicKeyCredential && !passkey.hasAttribute('data-none')) {
      passkey.hidden = false;
      passkey.addEventListener('click', () => passkeySignIn('site', problem));
    }
    // whoever signs in next must not be shown what the last person saw
    try { indexedDB.deleteDatabase('gdi-cache'); } catch (_) {}
    document.getElementById('login-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const btn = document.getElementById('btn-login');
      btn.disabled = true;
      busy('Signing in…');
      if (ticket) {
        pkPost('/signin/code', { ticket: ticket, code: document.getElementById('code').value })
          .then(data => { if (data.ok) return window.location.assign(data.redirect); problem(data.message); btn.disabled = false; busy(); })
          .catch(() => { problem('Network error. Please try again.'); btn.disabled = false; busy(); });
        return;
      }
      const body = new URLSearchParams({
        username: document.getElementById('username').value.trim(),
        password: document.getElementById('password').value
      });
      const check = document.querySelector('[name="cf-turnstile-response"]');
      if (check) body.set('turnstile', check.value);
      fetch('/login', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
        .then(function(r) { return r.json(); })
        .then(function(data) {
          if (data.code) {
            ticket = data.code;
            document.querySelectorAll('#login-form .gdi-field, #login-form .gdi-turnstile').forEach(el => { el.hidden = el.id !== 'code-field'; });
            document.querySelectorAll('#login-form input[required]').forEach(el => { el.required = false; });
            passkey.hidden = true;
            document.getElementById('code').focus();
            problem(data.message);
            btn.textContent = 'Verify';
            btn.disabled = false;
            busy();
          } else if (!data.ok) {
            if (window.turnstile) turnstile.reset(); // a token works once
            const el = document.getElementById('error-msg');
            el.style.display = '';
            el.textContent = data.message || 'Invalid username or password.';
            btn.disabled = false;
            busy();
          } else {
            busy('Signed in. Opening your files…');
            window.location.href = data.redirect || '/';
          }
        })
        .catch(function() {
          const el = document.getElementById('error-msg');
          el.style.display = '';
          el.textContent = 'Network error. Please try again.';
          btn.disabled = false;
          busy();
        });
    });
    const google = document.querySelector('.gdi-btn-google');
    const human = document.querySelector('.gdi-turnstile');
    if (google && human) google.addEventListener('click', function(e) {
      e.preventDefault();
      const say = text => { const el = document.getElementById('error-msg'); el.style.display = ''; el.textContent = text; busy(); };
      const check = document.querySelector('[name="cf-turnstile-response"]');
      busy('Opening Google…');
      fetch('/google/login', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ turnstile: check ? check.value : '' }).toString() })
        .then(r => r.json())
        .then(data => {
          if (data.go) return window.location.assign(data.go);
          if (window.turnstile) turnstile.reset();
          say(data.message);
        })
        .catch(() => say('Network error. Please try again.'));
    });
    document.getElementById('toggle-pw').addEventListener('click', function() {
      const pw = document.getElementById('password');
      const icon = document.getElementById('eye-icon');
      this.setAttribute('aria-pressed', String(pw.type === 'password'));
      if (pw.type === 'password') { pw.type = 'text'; icon.className = 'bi bi-eye-slash'; }
      else { pw.type = 'password'; icon.className = 'bi bi-eye'; }
    });
    const qp = new URLSearchParams(window.location.search);
    if (qp.get('error')) {
      const el = document.getElementById('error-msg');
      el.style.display = '';
      el.textContent = qp.get('error');
    }
  </script>
</body></html>`;


const not_found = `<!DOCTYPE html>
<html lang=en>
  <meta charset=utf-8>
  <meta name=viewport content="initial-scale=1, minimum-scale=1, width=device-width">
  <title>Error 404 (Not Found)!!1</title>
  <style>
  *{margin:0;padding:0}html,code{font:15px/22px arial,sans-serif}html{background:#fff;color:#222;padding:15px}body{margin:7% auto 0;max-width:390px;min-height:180px;padding:30px 0 15px}* > body{background:url(//www.google.com/images/errors/robot.png) 100% 5px no-repeat;padding-right:205px}p{margin:11px 0 22px;overflow:hidden}ins{color:#777;text-decoration:none}a img{border:0}@media screen and (max-width:772px){body{background:none;margin-top:0;max-width:none;padding-right:0}}#logo{background:url(//www.google.com/images/branding/googlelogo/1x/googlelogo_color_150x54dp.png) no-repeat;margin-left:-5px}@media only screen and (min-resolution:192dpi){#logo{background:url(//www.google.com/images/branding/googlelogo/2x/googlelogo_color_150x54dp.png) no-repeat 0% 0%/100% 100%;-moz-border-image:url(//www.google.com/images/branding/googlelogo/2x/googlelogo_color_150x54dp.png) 0}}@media only screen and (-webkit-min-device-pixel-ratio:2){#logo{background:url(//www.google.com/images/branding/googlelogo/2x/googlelogo_color_150x54dp.png) no-repeat;-webkit-background-size:100% 100%}}#logo{display:inline-block;height:54px;width:150px}
  </style>
  <a href=//www.google.com/><span id=logo aria-label=Google></span></a>
  <p><b>404.</b> <ins>That’s an error.</ins>
  <p id="status"></p>

  <script>
  (function() {
    var el = document.getElementById("status");
    var code = document.createElement(‘code’);
    code.textContent = window.location.pathname;
    el.appendChild(document.createTextNode(‘The requested URL ‘));
    el.appendChild(code);
    el.appendChild(document.createTextNode(‘ was not found on this server.  ‘));
    var ins = document.createElement(‘ins’);
    ins.textContent = "That’s all we know.";
    el.appendChild(ins);
  })();
  </script>`;

const asn_blocked = `<html>
  <head>
  <title>Access Denied</title>
  <link href='https://fonts.googleapis.com/css?family=Lato:100' rel='stylesheet' type='text/css'>
  <style>
  body{
    margin:0;
    padding:0;
    width:100%;
    height:100%;
    color:#b0bec5;
    display:table;
    font-weight:100;
    font-family:Lato
  }
  .container{
    text-align:center;
    display:table-cell;
    vertical-align:middle
  }
  .content{
    text-align:center;
    display:inline-block
  }
  .message{
    font-size:80px;
    margin-bottom:40px
  }
  a{
    text-decoration:none;
    color:#3498db
  }

  </style>
  </head>
  <body>
  <div class="container">
  <div class="content">
  <div class="message">Access Denied</div>
  </div>
  </div>
  </body>
  </html>`;

const directlink = `
  <html>
  <head>
  <title>Direct Link - Access Denied</title>
  <link href='https://fonts.googleapis.com/css?family=Lato:100' rel='stylesheet' type='text/css'>
  <style>
  body{
    margin:0;
    padding:0;
    width:100%;
    height:100%;
    color:#b0bec5;
    display:table;
    font-weight:100;
    font-family:Lato
  }
  .container{
    text-align:center;
    display:table-cell;
    vertical-align:middle
  }
  .content{
    text-align:center;
    display:inline-block
  }
  .message{
    font-size:80px;
    margin-bottom:40px
  }
  a{
    text-decoration:none;
    color:#3498db
  }

  </style>
  </head>
  <body>
  <div class="container">
  <div class="content">
  <div class="message">Access Denied</div>
  <center><a href="/" id="goto-link"><button id="goto">Click Here to Proceed!</button></a></center>
  <script>document.getElementById('goto-link').href=window.location.href;</script>
  </div>
  </div>
  </body>
  </html>
  `;

const SearchFunction = {
  formatSearchKeyword: function(keyword) {
    const nothing = "";
    const space = " ";
    if (!keyword) return nothing;
    return keyword.replace(/(!=)|['"=<>/\\:]/g, nothing)
      .replace(/[,，|(){}]/g, space)
      .trim();
  }

};

// What a search can be narrowed to (the choices on the results page)
const SHORTCUT = 'application/vnd.google-apps.shortcut';
const officeType = name => `mimeType = 'application/vnd.openxmlformats-officedocument.${name}'`;
const SEARCH_TYPES = {
  folder: ["mimeType = 'application/vnd.google-apps.folder'"],
  video: ["mimeType contains 'video/'"],
  audio: ["mimeType contains 'audio/'"],
  image: ["mimeType contains 'image/'"],
  pdf: ["mimeType = 'application/pdf'"],
  document: ["mimeType = 'application/vnd.google-apps.document'", "mimeType = 'application/msword'", officeType('wordprocessingml.document'), "mimeType = 'application/vnd.oasis.opendocument.text'", "mimeType = 'application/rtf'", "mimeType = 'application/epub+zip'", "mimeType contains 'text/'"],
  sheet: ["mimeType = 'application/vnd.google-apps.spreadsheet'", "mimeType = 'application/vnd.ms-excel'", officeType('spreadsheetml.sheet'), "mimeType = 'application/vnd.oasis.opendocument.spreadsheet'", "mimeType = 'text/csv'"],
  slides: ["mimeType = 'application/vnd.google-apps.presentation'", "mimeType = 'application/vnd.ms-powerpoint'", officeType('presentationml.presentation'), "mimeType = 'application/vnd.oasis.opendocument.presentation'"],
  archive: ['zip', 'x-zip-compressed', 'rar', 'x-rar', 'x-rar-compressed', 'vnd.rar', 'x-7z-compressed', 'x-tar', 'gzip', 'x-gzip'].map(t => `mimeType = 'application/${t}'`)
};
const SEARCH_DAYS = { day: 1, week: 7, month: 30, year: 365 };
const SEARCH_ORDER = { name: 'folder, name, modifiedTime desc', new: 'modifiedTime desc', old: 'modifiedTime', big: 'quotaBytesUsed desc' };
const pick = (table, key) => Object.prototype.hasOwnProperty.call(table, key) ? table[key] : null;

const DriveFixedTerms = new(class {
  default_file_fields = 'parents,id,driveId,name,mimeType,modifiedTime,createdTime,fileExtension,size,trashed,capabilities/canDownload';
  gd_root_type = {
    user_drive: 0,
    share_drive: 1
  };
  folder_mime_type = 'application/vnd.google-apps.folder';
})();

// Token Generation for Service Accounts
const JSONWebToken = {
  header: {
    alg: 'RS256',
    typ: 'JWT'
  },
  importKey: async function(pemKey) {
    const pemDER = this.textUtils.base64ToArrayBuffer(pemKey.split('\n').map(s => s.trim()).filter(l => l.length && !l.startsWith('---')).join(''));
    return crypto.subtle.importKey('pkcs8', pemDER, {
      name: 'RSASSA-PKCS1-v1_5',
      hash: 'SHA-256'
    }, false, ['sign']);
  },
  createSignature: async function(text, key) {
    const textBuffer = this.textUtils.stringToArrayBuffer(text);
    return crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, textBuffer);
  },
  generateGCPToken: async function(serviceAccount) {
    const iat = parseInt(Date.now() / 1000);
    const payload = {
      "iss": serviceAccount.client_email,
      "scope": "https://www.googleapis.com/auth/drive",
      "aud": "https://oauth2.googleapis.com/token",
      "exp": iat + 3600,
      "iat": iat
    };
    const toBase64Url = s => s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    const encPayload = toBase64Url(btoa(JSON.stringify(payload)));
    const encHeader  = toBase64Url(btoa(JSON.stringify(this.header)));
    const key = await this.importKey(serviceAccount.private_key);
    const signed = await this.createSignature(encHeader + "." + encPayload, key);
    return encHeader + "." + encPayload + "." + toBase64Url(this.textUtils.arrayBufferToBase64(signed));
  },
  textUtils: {
    base64ToArrayBuffer: function(base64) {
      const binary_string = atob(base64);
      const len = binary_string.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
      }
      return bytes.buffer;
    },
    stringToArrayBuffer: function(str) {
      const len = str.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = str.charCodeAt(i);
      }
      return bytes.buffer;
    },
    arrayBufferToBase64: function(buffer) {
      let binary = '';
      const bytes = new Uint8Array(buffer);
      const len = bytes.byteLength;
      for (let i = 0; i < len; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      return btoa(binary);
    }
  }
};

// web crypto functions
// AES-GCM: what the browser sends back cannot be changed or made up. The purpose
// is bound in, so a value made for one use (a file id, a session) fails in another.
// Stored as 12 bytes IV || ciphertext and tag, base64.
async function aesKey(usage) {
  return crypto.subtle.importKey('raw', new TextEncoder().encode(crypto_key), 'AES-GCM', false, [usage]);
}

async function encryptString(string, purpose = 'file') {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encrypted = new Uint8Array(await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(purpose) },
    await aesKey('encrypt'), new TextEncoder().encode(string)));
  return btoa(Array.from([...iv, ...encrypted], b => String.fromCharCode(b)).join(''));
}

async function decryptString(encryptedString, purpose = 'file') {
  const combined = Uint8Array.from(atob(encryptedString), c => c.charCodeAt(0));
  const data = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: combined.slice(0, 12), additionalData: new TextEncoder().encode(purpose) },
    await aesKey('decrypt'), combined.slice(12));
  return new TextDecoder().decode(data);
}

// Web Crypto Integrity Generate API
async function genIntegrity(data, key = hmac_key) {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hmacKey = await crypto.subtle.importKey(
      'raw',
      encoder.encode(key), {
          name: 'HMAC',
          hash: 'SHA-256'
      },
      false,
      ['sign']
  );
  const hmacBuffer = await crypto.subtle.sign('HMAC', hmacKey, dataBuffer);

  // Convert the HMAC buffer to hexadecimal string
  const hmacArray = Array.from(new Uint8Array(hmacBuffer));
  const hmacHex = hmacArray.map(byte => byte.toString(16).padStart(2, '0')).join('');

  return hmacHex;
}

async function checkintegrity(expectedHex, actualHex) {
  // Constant-time comparison via HMAC verify to prevent timing attacks
  if (typeof expectedHex !== 'string' || typeof actualHex !== 'string') return false;
  if (expectedHex.length !== actualHex.length) return false;
  const enc = new TextEncoder();
  // Re-sign actualHex and compare against expectedHex using crypto.subtle
  // as a constant-time equal-length byte comparison
  const keyMaterial = await crypto.subtle.importKey(
    'raw', enc.encode(hmac_key),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const sig1 = await crypto.subtle.sign('HMAC', keyMaterial, enc.encode(expectedHex));
  const sig2 = await crypto.subtle.sign('HMAC', keyMaterial, enc.encode(actualHex));
  const a = new Uint8Array(sig1);
  const b = new Uint8Array(sig2);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

async function login(url) {
  if (!(await userLoginPossible(url))) {
    return sharePage('Private website', '<div class="gdi-share-card"><h1>This is a private website.</h1><p>No Login is available.</p></div>', 401);
  }
  let page = login_html({ origin: url.origin, pathname: '/' }).replace('<!--turnstile-->', turnstileWidget(url));
  if (!(await hasPasskey('site'))) page = page.replace('id="btn-passkey"', '$& data-none');
  const extra = [
    DB && authConfig.email && '<a href="/forgot">Forgot password?</a>',
    signupOpen() && '<a href="/signup">Create an account</a>',
    payOpen(url) && '<a href="/join">Buy access</a>',
    requestsOpen(url) && '<a href="/request">Ask for access</a>',
  ].filter(Boolean);
  if (extra.length) page = page.replace('</form>', () => `</form><p style="margin-top:14px;text-align:center">${extra.join(' · ')}</p>`);
  const offer = contactOpen(url) && !authConfig.msg_need_contact;
  // search engines and link previews pass over a page that answers 401
  const shown = (url.pathname === '/' || url.pathname === '/login') && (uiConfig.search_engines || seo.meta_tags || seo.seo_description || seo.seo_image);
  return new Response(offer ? page.replace('</form>', '</form><p style="margin-top:14px;text-align:center"><a href="/contact">Message the admin</a></p>') : page, {
    status: shown ? 200 : 401,
    headers: {
      'Content-Type': 'text/html; charset=utf-8'
    }
  });
}


// The owner's logo takes the place of the shipped one (assets/logo.svg) wherever it shows
let ownLogo = '';
function brandStyle() {
  const rules = (uiConfig.logo ? `.gdi-brand,.gdi-spinner::after,body::after{background-image:url("${uiConfig.logo}")}.gdi-brand{border-radius:0;box-shadow:none}` : '')
    + (uiConfig.watermark ? 'body::after{content:""}' : '');
  // the visitor pages in the reader's language; each visitor may choose another under Settings
  const words = `<script src="${i18n_js_file}" data-lang="${uiConfig.language || 'auto'}" defer></script>`;
  return (rules ? `<style>${rules}</style>` : '') + words + (uiConfig.pwa ? appTags() : '');
}

// ── Installing the site as an app ──
const APP_COLOR = '#0b1220';
function appTags() {
  return `<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="${APP_COLOR}"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="${escapeHtml(authConfig.siteName)}">
<link rel="apple-touch-icon" href="${/^data:image\/(png|jpe?g|webp);/.test(ownLogo) ? '/logo' : cdn_base + '/images/icon-192.png'}">
<script>addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.gdiInstall=e;dispatchEvent(new Event('gdi-installable'))});if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(function(){})</script>`;
}

function appManifest() {
  if (!uiConfig.pwa) return new Response('Not found.', { status: 404 });
  const own = /^data:(image\/[\w+.-]+);/.exec(ownLogo)?.[1];
  const icons = own ? [{ src: '/logo', type: own, sizes: own === 'image/svg+xml' ? 'any' : '192x192 512x512' }]
    : ['192', '512'].flatMap(size => ['any', 'maskable'].map(purpose => ({ src: `${cdn_base}/images/icon-${size}.png`, type: 'image/png', sizes: `${size}x${size}`, purpose })));
  const manifest = { id: '/', name: authConfig.siteName, short_name: authConfig.siteName.slice(0, 24), start_url: '/', scope: '/', display: 'standalone', background_color: APP_COLOR, theme_color: APP_COLOR, icons };
  return new Response(JSON.stringify(manifest), { headers: { 'Content-Type': 'application/manifest+json; charset=utf-8', 'Cache-Control': 'no-cache' } });
}

// an uploaded picture is kept in the settings and served from here, to signed-out visitors too
function logoResponse() {
  const found = /^data:(image\/[\w+.-]+);base64,(.+)$/.exec(ownLogo);
  if (!found) return new Response('No logo of its own.', { status: 404 });
  return new Response(Uint8Array.from(atob(found[2]), c => c.charCodeAt(0)), { headers: {
    'Content-Type': found[1], 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff',
    // an SVG opened by its own address must not run anything
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox"
  } });
}

// an https address, or a small uploaded picture
const cleanLogo = value => {
  const text = String(value || '').trim();
  if (/^data:image\/(png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/]+=*$/.test(text)) return text.length <= 200000 ? text : '';
  return /^https:\/\/[^\s"'()<>\\]{3,500}$/.test(text) ? text : '';
};

// Search engines and link previews. Only the listing, the home page and the sign-in page get any of
// this; management pages only ever ask to be left out.
let seo = {};
const VERIFY_TAGS = { verify_google: 'google-site-verification', verify_bing: 'msvalidate.01', verify_yandex: 'yandex-verification', verify_baidu: 'baidu-site-verification', verify_pinterest: 'p:domain_verify', verify_facebook: 'facebook-domain-verification' };
// what robots.txt keeps them away from; a moved admin address is never named, which would give it away
const KEPT_OUT = ['/admin', '/setup', '/settings', '/account', '/signin/', '/signup', '/forgot', '/request', '/invite/', '/reset/', '/join', '/pay/', '/contact', '/chat', '/shares', '/upload/', '/rollback/', '/p/', '/f/', '/s/', '/download', '/push/', '/logout', '/google/', '/telegram/', '/player', '/findpath', '/fallback', '/__check', '/dav'];
const keptOut = path => KEPT_OUT.some(start => path.startsWith(start)) || /:(search|recent)/.test(path);
const AI_CRAWLERS = ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'ClaudeBot', 'anthropic-ai', 'Google-Extended', 'CCBot', 'PerplexityBot', 'Applebot-Extended', 'Bytespider', 'meta-externalagent', 'Amazonbot'];
const NOINDEX = '<meta name="robots" content="noindex, nofollow">';

// Only <meta> with a name, property or itemprop is kept, written out afresh: nothing that redirects
// or runs can get into the pages this way.
const cleanMeta = value => (String(value || '').slice(0, 8000).match(/<meta\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi) || []).map(tag => {
  const found = {};
  for (const [, key, double, single] of tag.matchAll(/\s([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) found[key.toLowerCase()] = double ?? single;
  const kind = ['name', 'property', 'itemprop'].find(k => found[k]);
  if (!kind || found.content === undefined) return '';
  const plain = text => escapeHtml(text.replace(/&(quot|#34|#39|lt|gt|amp);/g, (_, e) => ({ quot: '"', '#34': '"', '#39': "'", lt: '<', gt: '>', amp: '&' })[e]));
  return `<meta ${kind}="${plain(found[kind])}" content="${plain(found.content)}">`;
}).filter(Boolean).slice(0, 30).join('\n');

function cleanSeo(form) {
  const webAddress = value => (/^https?:\/\//i.test(cleanLink(value)) ? cleanLink(value) : '');
  // the code alone, or the whole tag as the search engine hands it out
  const code = value => {
    const text = String(value || '').trim();
    const inside = text.startsWith('<') ? (/content\s*=\s*["']([^"']*)/i.exec(text) || [])[1] || '' : text;
    return /^[\w+=/.:-]{4,200}$/.test(inside) ? inside : '';
  };
  let home = '';
  try { home = webAddress(form.seo_url) && new URL(webAddress(form.seo_url)).origin; } catch (_) { home = ''; }
  const handle = /^@?(\w{1,15})$/.exec(String(form.seo_twitter || '').trim());
  return {
    seo_title: cleanText(form.seo_title, 70),
    seo_description: cleanText(form.seo_description, 300),
    seo_keywords: cleanText(form.seo_keywords, 300),
    seo_image: webAddress(form.seo_image),
    seo_url: home,
    seo_twitter: handle ? '@' + handle[1] : '',
    ...Object.fromEntries(Object.keys(VERIFY_TAGS).map(key => [key, code(form[key])])),
    meta_tags: cleanMeta(form.meta_tags),
    robots_extra: String(form.robots_extra || '').split('\n').map(line => line.trim()).filter(line => /^((user-agent|allow|disallow|crawl-delay)\s*:|#)/i.test(line)).slice(0, 40).join('\n'),
  };
}

// Without an address: a management page.
function seoTags(url) {
  if (!url) return NOINDEX;
  const listed = Boolean(uiConfig.search_engines);
  const site = seo.seo_url || url.origin;
  const address = site + url.pathname;
  const title = seo.seo_title || authConfig.siteName;
  const description = seo.seo_description || `Files shared on ${authConfig.siteName}.`;
  const image = seo.seo_image || (/^data:image\/(png|jpe?g|webp|gif);/.test(ownLogo) ? site + '/logo' : /^https?:.*\.(png|jpe?g|webp|gif)(\?|$)/i.test(ownLogo) ? ownLogo : '');
  const robots = listed ? ['index, follow', uiConfig.no_image_index ? 'noimageindex' : 'max-image-preview:large', uiConfig.no_snippet && 'nosnippet'].filter(Boolean).join(', ') : 'noindex, nofollow';
  const custom = seo.meta_tags || '';
  const automatic = [
    ['name', 'robots', robots],
    ['name', 'description', description],
    ['name', 'keywords', seo.seo_keywords],
    ['property', 'og:type', 'website'],
    ['property', 'og:site_name', authConfig.siteName],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', address],
    ['property', 'og:image', image],
    ['name', 'twitter:card', seo.seo_image ? 'summary_large_image' : 'summary'],
    ['name', 'twitter:site', seo.seo_twitter],
    ...Object.entries(VERIFY_TAGS).map(([key, name]) => ['name', name, seo[key]]),
  ];
  // a tag of the owner's own takes the place of the automatic one
  const tags = automatic.filter(([, name, content]) => content && !custom.includes(`="${name}" content=`))
    .map(([kind, name, content]) => `<meta ${kind}="${name}" content="${escapeHtml(content)}">`);
  if (custom) tags.push(custom);
  if (listed) {
    tags.push(`<link rel="canonical" href="${escapeHtml(address)}">`);
    if (url.pathname === '/') tags.push(`<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'WebSite', name: authConfig.siteName, url: site + '/', description }).replace(/</g, '\\u003c')}</script>`);
  }
  return tags.join('\n  ');
}

function robotsTxt(url) {
  const lines = [];
  if (uiConfig.block_ai) lines.push(...AI_CRAWLERS.map(name => 'User-agent: ' + name), 'Disallow: /', '');
  lines.push('User-agent: *');
  if (uiConfig.block_robots) lines.push('Disallow: /');
  else lines.push('Allow: /', ...KEPT_OUT.map(path => 'Disallow: ' + path), 'Disallow: /*:search', 'Disallow: /*:recent');
  if (seo.robots_extra) lines.push('', seo.robots_extra);
  if (uiConfig.search_engines && !uiConfig.block_robots) lines.push('', `Sitemap: ${seo.seo_url || url.origin}/sitemap.xml`);
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}

// The home page, and the top of each drive where anyone may open it
function sitemap(url) {
  if (!uiConfig.search_engines || uiConfig.block_robots) return new Response('Not found.', { status: 404 });
  const site = seo.seo_url || url.origin;
  const pages = ['/', ...(authConfig.enable_login ? [] : authConfig.roots.map((_, order) => `/${order}:/`))];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(page => `<url><loc>${escapeHtml(site + page)}</loc></url>`).join('\n')}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}

// The header says it for what has no <head>: files, and every page while listing is off
function robotsHeader(response, path) {
  if (response.status === 101 || response.headers.has('X-Robots-Tag') || (uiConfig.search_engines && !keptOut(path))) return response;
  const marked = new Response(response.body, response);
  marked.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return marked;
}

async function loadDrives() {
  if (gds.length === 0) {
    for (let i = 0; i < authConfig.roots.length; i++) {
      const gd = new googleDrive(authConfig, i);
      await gd.init();
      gds.push(gd);
    }
    const tasks = [];
    gds.forEach(gd => {
      tasks.push(gd.initRootType());
    });
    for (const task of tasks) {
      await task;
    }
  }
}

// ── WebDAV at /dav/: TVs and file apps read the drives. Nothing can be changed through it ──
// A TV cannot do two-factor codes, passkeys or Google sign-in, so it gets a password of its
// own, made under Settings. It is long and random; a password change ends it.
const davKey = async username => 'dav:' + await sealKey(String(username).toLowerCase());
const davPrint = (username, password) => genIntegrity(`dav|${String(username).toLowerCase()}|${password}`);
const DAV_LETTERS = 'abcdefghijkmnpqrstuvwxyz23456789';

async function newDavPassword(username) {
  const password = Array.from(crypto.getRandomValues(new Uint8Array(20)), n => DAV_LETTERS[n % 32]).join('');
  await dbPut(await davKey(username), await davPrint(username, password));
  return password;
}

async function davUser(request) {
  const sent = /^Basic\s+([A-Za-z0-9+/=]+)\s*$/i.exec(request.headers.get('Authorization') || '')?.[1];
  if (!sent || !DB) return '';
  let text;
  try {
    text = new TextDecoder().decode(Uint8Array.from(atob(sent), c => c.charCodeAt(0)));
  } catch (_) {
    return '';
  }
  const at = text.indexOf(':');
  const username = userName(text.slice(0, at));
  if (at < 1 || !username) return '';
  const kept = await dbGet(await davKey(username)).catch(() => '');
  return kept && await checkintegrity(kept, await davPrint(username, text.slice(at + 1))) ? username : '';
}

async function webdav(request, url, user_ip) {
  if (!uiConfig.webdav) return new Response('Not found.', { status: 404 });
  const method = request.method;
  const allow = 'OPTIONS, PROPFIND, GET, HEAD';
  if (method === 'OPTIONS') return new Response(null, { status: 204, headers: { DAV: '1', Allow: allow, 'MS-Author-Via': 'DAV' } });
  const user = authConfig.enable_login ? await davUser(request) : '';
  const who = await principalFor(user);
  if (authConfig.enable_login && !who.user) {
    return new Response('Sign in with your name and your app password.', { status: 401, headers: { 'WWW-Authenticate': `Basic realm="${authConfig.siteName.replace(/[^\x20-\x7e]|["\\]/g, '')}", charset="UTF-8"` } });
  }
  if (!['PROPFIND', 'GET', 'HEAD'].includes(method)) return new Response('This drive can only be read.', { status: 405, headers: { Allow: allow } });
  if (!who.role.download) return new Response('Your account cannot download.', { status: 403 });
  await loadDrives();

  const parts = url.pathname.split('/').slice(2).filter(Boolean);
  const plain = part => { try { return decodeURIComponent(part); } catch (_) { return part; } };
  // drives by name; two of one name are told apart by their place
  const drives = gds.map((gd, order) => ({ gd, name: String(authConfig.roots[order].name).replace(/\//g, '-') })).filter(d => canSee(who, d.gd));
  drives.forEach((d, i) => { if (drives.findIndex(other => other.name === d.name) !== i) d.name += ` (${d.gd.order})`; });
  const missing = () => new Response('Not found.', { status: 404 });
  const deeper = (request.headers.get('Depth') || '1') !== '0';
  const here = '/dav/' + parts.map(part => encodeURIComponent(plain(part))).join('/');

  const entry = (href, name, file) => {
    const folder = !file || file.mimeType === DriveFixedTerms.folder_mime_type;
    const date = new Date(file?.modifiedTime || 0);
    return `<D:response><D:href>${escapeHtml(href)}</D:href><D:propstat><D:prop><D:displayname>${escapeHtml(name)}</D:displayname>`
      + `<D:resourcetype>${folder ? '<D:collection/>' : ''}</D:resourcetype><D:getlastmodified>${date.toUTCString()}</D:getlastmodified>`
      + (folder ? '' : `<D:getcontentlength>${Number(file.size) || 0}</D:getcontentlength><D:getcontenttype>${escapeHtml(file.mimeType || 'application/octet-stream')}</D:getcontenttype>`)
      + `</D:prop><D:status>HTTP/1.1 200 OK</D:status></D:propstat></D:response>`;
  };
  const multistatus = entries => new Response(`<?xml version="1.0" encoding="utf-8"?>\n<D:multistatus xmlns:D="DAV:">${entries.join('')}</D:multistatus>`, { status: 207, headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
  const asFolder = href => href.replace(/\/?$/, '/');

  if (!parts.length) {
    if (method !== 'PROPFIND') return new Response(method === 'HEAD' ? null : 'Open this address in a TV or file app that speaks WebDAV.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    return multistatus([entry('/dav/', authConfig.siteName), ...(deeper ? drives.map(d => entry(`/dav/${encodeURIComponent(d.name)}/`, d.name)) : [])]);
  }

  const drive = drives.find(d => d.name === plain(parts[0]));
  if (!drive) return missing();
  const gd = drive.gd;
  const path = '/' + parts.slice(1).join('/');
  // a folder with a password stays closed here: there is nowhere to type it
  const locked = async folder => Boolean(authConfig.enable_password_file_verify && await gd.password(folder));
  const readable = file => file.mimeType === DriveFixedTerms.folder_mime_type
    || (!String(file.mimeType).startsWith('application/vnd.google-apps.') && mayOpen(who, file) && file.capabilities?.canDownload !== false);

  let item = null;
  if (parts.length > 1) {
    const parent = path.slice(0, path.lastIndexOf('/') + 1);
    if (await locked(parent)) return new Response('This folder needs a password.', { status: 403 });
    item = await gd.get_single_file(path);
    if (!item || !item.id || !(await folderAllowed(who, gd, path)) || !(await withinRole(who, gd, [item])).length || !readable(item)) return missing();
  }

  if (!item || item.mimeType === DriveFixedTerms.folder_mime_type) {
    const inside = parts.length > 1 ? path + '/' : '/';
    if (method !== 'PROPFIND') return new Response(method === 'HEAD' ? null : 'A folder.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    const self = entry(asFolder(here), parts.length > 1 ? plain(parts[parts.length - 1]) : drive.name, item);
    if (!deeper) return multistatus([self]);
    if (await locked(inside)) return new Response('This folder needs a password.', { status: 403 });
    const id = inside === '/' ? gd.root.id : await gd.findPathId(inside);
    if (!id || !(await folderAllowed(who, gd, inside))) return missing();
    const files = [];
    let token = null;
    for (let page = 0; page < 20; page++) {
      const listed = await gd._list_gdrive_files(id, token, page);
      files.push(...(listed.data?.files || []));
      token = listed.nextPageToken;
      if (!token) break;
    }
    const shown = (await withinRole(who, gd, files)).filter(file => readable(file) && !file.name.includes('/'));
    return multistatus([self, ...shown.map(file => entry(asFolder(here) + encodeURIComponent(file.name) + (file.mimeType === DriveFixedTerms.folder_mime_type ? '/' : ''), file.name, file))]);
  }

  if (method === 'PROPFIND') return multistatus([entry(here, item.name, item)]);
  if (method === 'HEAD') return new Response(null, { headers: { 'Content-Type': item.mimeType || 'application/octet-stream', 'Content-Length': String(Number(item.size) || 0), 'Accept-Ranges': 'bytes' } });
  const counted = counting(who) ? await countDownload(request, who.user, who.role.daily_downloads, item.id) : null;
  if (counted?.over) return overLimit(counted.over);
  const response = await download(item.id, request.headers.get('Range') || '', false);
  if (response.status !== 200 && response.status !== 206) await counted?.undo?.();
  else await countFile(request, item.id);
  return response;
}

// start handlerequest
async function handleRequest(request, event) {
  const region = request.headers.get('cf-ipcountry');
  const asn_servers = request.cf?.asn;
  const referer = request.headers.get("Referer");
  const user_ip = request.headers.get("CF-Connecting-IP");
  const url = new URL(request.url);
  const path = url.pathname;
  const hostname = url.hostname;
  if (path == '/logo') return logoResponse();
  if (path == '/manifest.webmanifest') return appManifest();
  if (path == '/robots.txt') return robotsTxt(url);
  if (path == '/sitemap.xml') return sitemap(url);
  if (path == '/sw.js') {
    let swResp = await fetch(cdn_base + '/sw.js');
    if (!swResp.ok) {
      return new Response('// service worker unavailable' + PUSH_WORKER, {
        status: 200,
        headers: { 'Content-Type': 'application/javascript; charset=utf-8' }
      });
    }
    const swData = await swResp.text();
    return new Response(swData + PUSH_WORKER, {
      status: 200,
      headers: {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Service-Worker-Allowed': '/',
      }
    });
  }
  // CORS preflight: players on other sites send one before they ask for a part of a file
  if (request.method === 'OPTIONS' && authConfig.enable_cors_file_down && !path.startsWith('/dav')) {
    return new Response(null, { status: 204, headers: corsFileHeaders() });
  }
  if (path == '/player') {
    // jsDelivr sends .html files as plain text, so the worker serves the page itself
    const playerResp = await fetch(player_html_file);
    if (!playerResp.ok) return new Response('Player unavailable', { status: 502 });
    return new Response(await playerResp.text(), {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Referrer-Policy': 'no-referrer',
        'X-Robots-Tag': 'noindex, nofollow',
      }
    });
  }
  if (path.startsWith('/signin/')) return signInSteps(request, url, event);
  if (isManaged()) {
    const first = path.split('/')[1] || '';
    const callback = path === '/google/callback' && /^(admin|owner)\./.test(url.searchParams.get('state') || '');
    // the settings panel is at /admin, or only at the address the admin chose
    if (callback || first === 'admin' || first === 'setup' || mayBePanel(first)) {
      const panel = await adminPath();
      if (callback || (panel !== 'admin' && first === panel)) return panelReply(request, url, panel);
      if (panel === 'admin') {
        if (path === '/setup' || path === '/admin' || path.startsWith('/admin/')) return handleAdmin(request, url);
      } else if (first === 'admin' || first === 'setup') return notFound();
    }
    if (!isConfigured()) {
      // a chosen address is not given away
      return (await adminPath()) === 'admin' ? Response.redirect(url.origin + '/admin', 302) : new Response('This site is not set up yet.', { status: 503 });
    }
  }
  if (path.startsWith('/push/image/')) return pushImage(url);
  if (path === '/telegram/webhook' && request.method === 'POST') return telegramWebhook(request, url);
  if (authConfig.browser_check && needsCheck(path)) {
    if (path === '/__check' && request.method === 'POST') return verifyBrowser(request, url);
    if (!(await hasPass(request))) return askForCheck(request, url);
  }
  await loadMembers();
  if (path === '/dav' || path.startsWith('/dav/')) return webdav(request, url, user_ip);
  if (path === '/settings') return browserSettings(request, url);
  if (path.startsWith('/p/')) return publicShare(request, url);
  if (path === '/contact') return contact(request, url);
  if (path === '/account' || path.startsWith('/account/')) return ownAccount(request, url);
  if (/^\/(signup|forgot|request)$/.test(path) || /^\/(invite|reset)\/[0-9a-f]+$/.test(path)) return accountPages(request, url);
  if (/^\/(join|pay\/back)$/.test(path)) return payPages(request, url);
  if (path == '/logout') {
    const response = new Response("", {});
    response.headers.set('Set-Cookie', `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
    forgetAdmin(response.headers);
    const logoutRedirect = authConfig.enable_login ? '/login' : '/';
    response.headers.set("Refresh", `0; url=${logoutRedirect}`);
    return response;
  }
  // /findpath is handled after gds init below
  let signedUser = '';
  if (authConfig.enable_login) {
    const login_database = authConfig.login_database.toLowerCase();
    //console.log("Login Enabled")
    if ((path.startsWith('/f/') || path.startsWith('/s/')) && !authConfig.disable_anonymous_download) {
      console.log("Anonymous Download");
    } else if (path == '/google/login' && authConfig.enable_social_login) {
      const gate = turnstileReady(url);
      if (gate) {
        if (request.method !== 'POST') return new Response('', { status: 302, headers: { Location: '/login' } });
        const form = await request.formData().catch(() => null);
        if (!(await turnstilePassed(request, form?.get('turnstile')))) return jsonReply({ ok: false, message: CHECK_FAILED }, 401);
      }
      // the state ties Google's answer to the browser that asked
      const nonce = await oauthTicket();
      const query = new URLSearchParams({ client_id: authConfig.google_client_id_for_login, redirect_uri: authConfig.redirect_domain + '/google/callback', response_type: 'code', scope: 'email profile', state: 'user.' + nonce });
      const google = 'https://accounts.google.com/o/oauth2/v2/auth?' + query;
      const cookie = `gdi_gs=${nonce}; Path=/google/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=600`;
      if (gate) return jsonReply({ ok: true, go: google }, 200, { 'Set-Cookie': cookie });
      return new Response('', { status: 302, headers: { Location: google, 'Set-Cookie': cookie } });
    } else if (path == '/google/callback' && authConfig.enable_social_login) {
      const asked = /(?:^|;\s*)gdi_gs=([0-9a-f.]+)/.exec(request.headers.get('cookie') || '');
      if (!asked || url.searchParams.get('state') !== 'user.' + asked[1] || !(await ticketHolds(asked[1]))) {
        return new Response('', { status: 302, headers: { Location: '/login?error=The+Google+sign-in+took+too+long.+Try+again.' } });
      }
      // Extract the authorization code from the query parameters
      const code = url.searchParams.get('code');
      if (!code) {
        return new Response('Missing authorization code.', {
          status: 400
        });
      }

      // Use the authorization code to obtain access token and ID token		
      const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          code,
          client_id: authConfig.google_client_id_for_login,
          client_secret: authConfig.google_client_secret_for_login,
          redirect_uri: authConfig.redirect_domain + '/google/callback',
          grant_type: 'authorization_code',
        }),
      });

      const data = await response.json();
      if (response.ok) {
        const idToken = data.id_token;
        const decodedIdToken = await decodeJwtToken(idToken);
        const username = decodedIdToken.email_verified === false ? '' : String(decodedIdToken.email || '').toLowerCase();
        let kv_key;
        let user_found = false;
        // Check if user email exist in the list
        if (username && login_database == 'local') {
          user_found = await userExists(username, true);
        } else if (login_database == 'kv') {
          kv_key = await ENV.get(username);
          user_found = kv_key !== null;
        } else if (login_database == 'd1') {
          // Requires D1 binding named DB in wrangler.toml (Workers Paid plan)
          const row = await DB.prepare('SELECT username FROM users WHERE username = ?').bind(username).first();
          user_found = row !== null;
        }
        if (!user_found) {
          if (username) event.waitUntil(tellAdmin('signins', `🙋 Tried to sign in with Google but is not on your list: ${username}\nFrom ${visitorFrom(request)}`));
          const response = new Response('', {});
          response.headers.set('Set-Cookie', `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
          response.headers.set('Refresh', '0; url=/login?error=Account+not+authorised');
          return response;
        }
        const current_time = Date.now(); // this results in a timestamp of the number of milliseconds since epoch.
        const session_time = current_time + 86400000 * authConfig.login_days;
        // kv_key is only defined when using KV database; use empty string for local/other DB modes
        const encryptedSession = `${await encryptString(username, 'session-user')}||${await encryptString(session_time.toString(), 'session-until')}|${await encryptString(String(Date.now()), 'session-at')}`;
        if (authConfig.single_session) {
          await storePut((await sealKey(username)) + '_session', encryptedSession);
        }
        if (authConfig.ip_changed_action && user_ip) {
          await storePut((await sealKey(username)) + '_ip', await sealKey(user_ip));
        }
        event.waitUntil(signedIn(username, 'Google', request));
        const headers = new Headers({ Location: '/', 'Set-Cookie': `session=${encryptedSession}; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${86400 * authConfig.login_days}` });
        // the owner is signed in to the settings too
        if (isOwnerEmail(username)) headers.append('Set-Cookie', await adminCookie());
        return new Response('', { status: 302, headers });
      } else {
        const response = new Response('', { status: 302 });
        response.headers.set('Set-Cookie', `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
        response.headers.set('Location', '/login?error=Invalid+Token');
        return response;
      }
    } else if (authConfig.enable_login && request.method === 'POST' && path === '/login') {
      console.log("POST Request for Login");
      if (!(await userLoginPossible(url))) return jsonReply({ ok: false, message: 'No Login is available.' });
      const formdata = await request.formData();
      const username = formdata.get('username');
      const password = formdata.get('password');
      // before counting: bots must not be able to use up someone's attempts
      if (turnstileReady(url) && !(await turnstilePassed(request, formdata.get('turnstile')))) {
        return new Response(JSON.stringify({ ok: false, message: CHECK_FAILED }), {
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      }
      const lock_key = lockKey('user', request);
      const attempt = await countAttempt(lock_key);
      if (attempt.fails > LOCK_AFTER) {
        return new Response(JSON.stringify({ ok: false, message: lockMessage(attempt) }), {
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      }
      let user_found = false;
      if (login_database == 'kv') {
        // the lock counters share this namespace and are not accounts
        const kv_key = String(username).startsWith(LOCK_PREFIX) ? null : await ENV.get(username);
        if (kv_key !== null) {
          user_found = kv_key == password;
        }
      } else if (login_database == 'd1') {
        // Requires D1 binding named DB in wrangler.toml (Workers Paid plan)
        const row = await DB.prepare('SELECT password FROM users WHERE username = ?').bind(username).first();
        if (row) user_found = row.password === password;
      } else { // local database
        // a member in the database is checked there, and only there
        const row = isSiteAdmin(String(username)) ? null : await memberRow(userName(username), true);
        if (row) {
          user_found = Boolean(row.hash) && activeRow(row) && await passwordMatches(row, password);
        } else {
          for (let i = 0; i < authConfig.users_list.length; i++) {
            if (authConfig.users_list[i].username == username && await passwordMatches(authConfig.users_list[i], password)) {
              user_found = true;
              break;
            }
          }
        }
      }

      if (user_found && String(username) === adminAccount()?.username && await passwordless()) user_found = false;
      if (!user_found) {
        if (attempt.fails === LOCK_AFTER) event.waitUntil(tellAdmin('signins', `🔒 ${LOCK_AFTER} wrong passwords, locked for 15 minutes. Name tried: ${String(username).slice(0, 100)}\nFrom ${visitorFrom(request)}`));
        const message = attempt.fails >= LOCK_AFTER ? lockMessage(attempt) : 'Invalid username or password.';
        return new Response(JSON.stringify({ ok: false, message }), {
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      }
      await clearAttempts(lock_key);
      const name = (await memberRow(userName(username)))?.username || String(username);
      const ownAdmin = Boolean(adminAccount()) && await adminLoginMatches(String(username), String(password));
      if (DB && await needsCode(ownerOf(name))) return jsonReply(await codeWanted(name, 'site', ownAdmin));
      event.waitUntil(signedIn(name.slice(0, 100), 'a password', request));
      const current_time = Date.now();
      const session_time = current_time + 86400000 * authConfig.login_days;
      const encryptedSession = `${await encryptString(name, 'session-user')}||${await encryptString(session_time.toString(), 'session-until')}|${await encryptString(String(Date.now()), 'session-at')}`;
      if (authConfig.single_session) {
        await storePut((await sealKey(name)) + '_session', encryptedSession);
      }
      if (authConfig.ip_changed_action && user_ip) {
        await storePut((await sealKey(name)) + '_ip', await sealKey(user_ip));
      }
      const signedInHeaders = new Headers({
        'Content-Type': 'application/json; charset=utf-8',
        'Set-Cookie': `session=${encryptedSession}; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${86400 * authConfig.login_days}`,
      });
      if (ownAdmin) signedInHeaders.append('Set-Cookie', await adminCookie());
      return new Response(JSON.stringify({ ok: true, redirect: '/' }), { status: 200, headers: signedInHeaders });
    } else if (authConfig.guest_browse && path !== '/login' && !/(?:^|;\s*)session=[^;\s]/.test(request.headers.get('cookie') || '')
      && !(/^\/[fs]\//.test(path) && authConfig.disable_anonymous_download && !allRoles().public.download)) {
      // looking around without an account: the "public" role decides what that shows
    } else {
      // Validate session for all other requests (GET, POST API calls, etc.)
      const cookie = request.headers.get('cookie');
      if (cookie && cookie.includes('session=')) {
        const sessionMatch = cookie.match(/(?:^|;\s*)session=([^;]*)/);
        const session = sessionMatch ? sessionMatch[1].trim() : null;
        if (session == 'null' || session == '' || session == null) {
          if (request.method === 'POST') {
            return new Response(JSON.stringify({ ok: false, message: 'Session expired. Please log in again.' }), {
              status: 401,
              headers: { 'Content-Type': 'application/json; charset=utf-8' }
            });
          }
          return login(url);
        }
        let username;
        try {
          username = await decryptString(session.split('|')[0], 'session-user');
        } catch (_) {
          if (request.method === 'POST') {
            return new Response(JSON.stringify({ ok: false, message: 'Invalid session. Please log in again.' }), {
              status: 401,
              headers: { 'Content-Type': 'application/json; charset=utf-8' }
            });
          }
          return login(url);
        }
        if (!(await sessionCurrent(username, session))) {
          if (request.method === 'POST') {
            return new Response(JSON.stringify({ ok: false, message: 'The password was changed. Please log in again.' }), {
              status: 401,
              headers: { 'Content-Type': 'application/json; charset=utf-8' }
            });
          }
          return login(url);
        }
        if (authConfig.single_session) {
          const kv_session = await storeGet((await sealKey(username)) + '_session');
          if (kv_session != session) {
            const response = new Response('User Logged in Someplace Else!', {
              headers: { 'Set-Cookie': `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` }
            });
            response.headers.set("Refresh", "1; url=/login?error=User+Logged+in+Someplace+Else");
            return response;
          }
        }
        if (authConfig.ip_changed_action && user_ip) {
          const kv_ip = await storeGet((await sealKey(username)) + '_ip');
          if (kv_ip != await sealKey(user_ip)) {
            const response = new Response('IP Changed! Login Required', {
              headers: { 'Set-Cookie': `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` }
            });
            response.headers.set("Refresh", "1; url=/login?error=IP+Changed+Login+Required");
            return response;
          }
        }
        let session_time;
        try {
          session_time = await decryptString(session.split('|')[2], 'session-until');
        } catch (_) {
          if (request.method === 'POST') {
            return new Response(JSON.stringify({ ok: false, message: 'Invalid session. Please log in again.' }), {
              status: 401,
              headers: { 'Content-Type': 'application/json; charset=utf-8' }
            });
          }
          return login(url);
        }
        const current_time = Date.now();
        if (!(Number(session_time) > current_time)) {
          const response = new Response('Session Expired!', {
            headers: { 'Set-Cookie': `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` }
          });
          response.headers.set("Refresh", "1; url=/login?error=Session+Expired");
          return response;
        }
        let user_found = false;
        if (login_database == 'kv') {
          const kv_key = await ENV.get(username);
          user_found = kv_key !== null && kv_key !== undefined;
        } else if (login_database == 'd1') {
          // Requires D1 binding named DB in wrangler.toml (Workers Paid plan)
          const row = await DB.prepare('SELECT username FROM users WHERE username = ?').bind(username).first();
          user_found = row !== null;
        } else { // local database
          user_found = await userExists(username);
        }
        if (!user_found) {
          const response = new Response('Invalid User! Something Wrong', {});
          response.headers.set('Set-Cookie', `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
          response.headers.set("Refresh", "1; url=/login?error=Invalid+User");
          return response;
        }
        signedUser = username;
      } else {
        if (request.method === 'POST') {
          return new Response(JSON.stringify({ ok: false, message: 'Authentication required. Please log in.' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          });
        }
        return login(url);
      }
    }
  }

  const who = await principalFor(signedUser);
  if (path === '/chat' || path.startsWith('/chat/')) return chat(request, url, signedUser);

  await loadDrives();

  let gd;

  function redirectToIndexPage() {
    return new Response('', {
      status: 302,
      headers: {
        'Location': `${url.origin}/0:/`
      }
    });
  }

  if (region && blocked_region.includes(region.toUpperCase())) {
    return new Response(asn_blocked, {
      status: 403,
      headers: {
        "content-type": "text/html;charset=UTF-8",
      },
    });
  } else if (asn_servers && blocked_asn.includes(asn_servers)) {
    return new Response(asn_blocked, {
      headers: {
        'content-type': 'text/html;charset=UTF-8'
      },
      status: 403
    });
  } else if (path == '/' && url.searchParams.has('driveid')) {
    // Cross-drive ID lookup: /?driveid=GOOGLE_DRIVE_ID[&view=true]
    const raw_id = url.searchParams.get('driveid');
    const view_param = url.searchParams.get('view') || 'false';
    if (raw_id) {
      const target = await pathForId(url.origin, raw_id, view_param === 'true' ? '?a=view' : '');
      return target && allowedAddress(who, target) ? Response.redirect(target, 302) : notFound();
    }
    return new Response(homepage(who, url), {
      status: 200,
      headers: { "content-type": "text/html;charset=UTF-8" },
    });
  } else if (path == '/findpath') {
    const id = url.searchParams.get('id');
    const view = url.searchParams.get('view') || 'false';
    if (!id) {
      return new Response(JSON.stringify({ error: 'Missing id parameter' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json;charset=UTF-8' }
      });
    }
    const target = await pathForId(url.origin, id, view === 'true' ? '?a=view' : '');
    return target && allowedAddress(who, target) ? Response.redirect(target, 302) : notFound();
  } else if (path == '/') {
    return new Response(homepage(who, url), {
      status: 200,
      headers: {
        "content-type": "text/html;charset=UTF-8",
      },
    });
  } else if (path == '/fallback') {
    return new Response(html(0, {
      is_search_page: false,
      root_type: 1
    }, who), {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8'
      }
    });
  } else if (path.startsWith('/f/')) {
    return serveLink(request, url, user_ip);
  } else if (path.startsWith('/s/')) {
    return openShortLink(request, url, gds[0], user_ip);
  }

  if (authConfig['direct_link_protection']) {
    if (referer == null) {
      return new Response(directlink, {
        headers: {
          'content-type': 'text/html;charset=UTF-8'
        },
        status: 401
      });
    } else if (referer.includes(hostname)) {
      console.log("Refer Detected");
    } else {
      return new Response(directlink, {
        headers: {
          'content-type': 'text/html;charset=UTF-8'
        },
        status: 401
      });
    }
  }


  if (path.startsWith('/upload/')) return handleUpload(request, url, signedUser, event);
  if (path === '/shares') return manageShares(request, url, signedUser);
  if ((path === '/push/subscribe' || path === '/push/unsubscribe') && request.method === 'POST') return pushSubscribe(request, url);
  const command_reg = /^\/(?<num>\d+):(?<command>[a-zA-Z0-9]+)(\/.*)?$/g;
  const match = command_reg.exec(path);
  if (match) {
    const num = match.groups.num;
    const order = Number(num);
    if (order >= 0 && order < gds.length) {
      gd = gds[order];
    } else {
      return redirectToIndexPage();
    }
    //for (const r = gd.basicAuthResponse(request); r;) return r;
    const command = match.groups.command;
    // the pages ask drive 0 for these, whatever the drive: each checks the file itself
    if (!canSee(who, gd) && !['fallback', 'details', 'shorten'].includes(command)) return command === 'search' && request.method === 'GET' ? Response.redirect(url.origin + '/', 302) : notFound();
    if (command === 'upload' && request.method === 'POST') {
      return startUpload(request, url, gd, signedUser);
    } else if (command === 'organise' && request.method === 'POST') {
      return handleOrganise(request, url, gd, signedUser);
    } else if (command === 'remove' && request.method === 'POST') {
      return handleRemove(request, url, gd, signedUser);
    } else if (command === 'search') {
      if (request.method === 'POST') {
        return handleSearch(request, gd, user_ip, false, who);
      } else {
        const params = url.searchParams;
        return new Response(html(gd.order, {
          q: (params.get("q") || '').replace(/'/g, "").replace(/"/g, ""),
          is_search_page: true,
          root_type: gd.root_type
        }, who), {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8'
          }
        });
      }
    } else if (command === 'recent') {
      if (request.method === 'POST') return handleSearch(request, gd, user_ip, true, who);
      return new Response(html(gd.order, { is_recent_page: true, root_type: gd.root_type }, who), {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    } else if (command === 'id2path' && request.method === 'POST') {
      return onlyAllowedPath(who, await handleId2Path(request, gd));
    } else if (command === 'fallback' && request.method === 'POST') {
      const formdata = await request.json();
      let id;
      try {
        id = await decryptString(formdata.id);
      } catch (_) {
        return new Response(JSON.stringify({ error: { message: 'Invalid ID' } }), {
          status: 400, headers: { 'Content-Type': 'application/json;charset=UTF-8' }
        });
      }
      const type = formdata.type;
      // an old link must not outlive the drive being hidden or removed
      const item = await gd.findItemById(id);
      if (!item || !item.id || !(await insideRole(who, gd, item))) return notFound();
      if (type && type == 'folder') {
        const page_token = formdata.page_token || null;
        const page_index = formdata.page_index || 0;
        const details = await gd._list_gdrive_files(id, page_token, page_index);
        const files = await Promise.all((await withinRole(who, gd, details?.data?.files || [])).map(async file => {
          const link = file.mimeType != 'application/vnd.google-apps.folder' ? await linkFor(who, file, user_ip) : undefined;
          return { ...(await publicFile(file, mayOpen(who, file))), link };
        }));
        return new Response(JSON.stringify({ nextPageToken: details?.nextPageToken || null, curPageIndex: Number(page_index) || 0, data: { files } }), {
          headers: { 'Content-Type': 'application/json;charset=UTF-8' }
        });
      }
      return new Response(JSON.stringify({ ...(await publicFile(item, mayOpen(who, item))), link: await linkFor(who, item, user_ip), downloads: await downloadsOf(item.id) }), {
        headers: { 'Content-Type': 'application/json;charset=UTF-8' }
      });
    } else if (command === 'details' && request.method === 'POST' && uiConfig.file_details) {
      return handleDetails(request, gd, who);
    } else if (command === 'shorten' && request.method === 'POST' && uiConfig.short_links && DB) {
      return handleShorten(request, gd, who);
    } else if (command === 'findpath' && request.method === 'GET') {
      return onlyAllowedPath(who, await findId2Path(gd, url));
    } else if (command === 'quota' && request.method === 'GET' && uiConfig.show_quota) {
      const requestOption = await gd.requestOptions();
      const res = await fetch('https://www.googleapis.com/drive/v3/about?fields=storageQuota', requestOption);
      if (!res.ok) {
        return new Response(JSON.stringify({ error: 'Failed to fetch quota' }), {
          status: res.status,
          headers: { 'Content-Type': 'application/json;charset=UTF-8' }
        });
      }
      const data = await res.json();
      return new Response(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json;charset=UTF-8' }
      });
    }
  }



  const common_reg = /^\/\d+:\/.*$/g;
  try {
    if (!path.match(common_reg)) {
      return redirectToIndexPage();
    }
    const split = path.split("/");
    const order = Number(split[1].slice(0, -1));
    if (order >= 0 && order < gds.length) {
      gd = gds[order];
    } else {
      return redirectToIndexPage();
    }
  } catch (e) {
    return redirectToIndexPage();
  }

  if (!canSee(who, gd)) return request.method === 'POST' ? notFound() : redirectHome(url);
  //path = path.replace(gd.url_path_prefix, '') || '/';
  if (request.method == 'POST') {
    return apiRequest(request, gd, user_ip, who);
  }

  const action = url.searchParams.get('a');
  if (path.slice(-1) == '/' || action != null) {
    return new Response(html(gd.order, {
      root_type: gd.root_type
    }, who, url), {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8'
      }
    });
  } else {
    /*if (path.split('/').pop().toLowerCase() == ".password") {
      return  new Response("", {
        status: 404
      });
    }*/
    console.log(path);
    const file = await gd.get_single_file(path.replace(gd.url_path_prefix, ''));
    console.log(file);
    const range = request.headers.get('Range');
    const inline = 'true' === url.searchParams.get('inline');
    if (gd.root.protect_file_link && authConfig.enable_login) return login(url);
    if (!file || !file.id) {
      return new Response(not_found, { status: 404, headers: { 'content-type': 'text/html;charset=UTF-8' } });
    }
    // a file asked for by its path is held to the same rules as its link
    if (!mayOpen(who, file) || !(await folderAllowed(who, gd, path.replace(gd.url_path_prefix, ''))) || !(await withinRole(who, gd, [file])).length) {
      return who.user ? new Response('Your account cannot download this file.', { status: 403 }) : login(url);
    }
    const counted = counting(who) ? await countDownload(request, who.user, who.role.daily_downloads, file.id) : null;
    if (counted?.over) return overLimit(counted.over);
    const response = await download(file.id, range, inline);
    if (response.status !== 200 && response.status !== 206) await counted?.undo?.();
    else await countFile(request, file.id);
    return response;

  }



}
// end handlerequest

const redirectHome = url => new Response('', { status: 302, headers: { Location: url.origin + '/' } });
const allowedAddress = (who, address) => {
  const order = /^(?:https?:\/\/[^/]+)?\/(\d+):/.exec(address)?.[1];
  return order !== undefined && Boolean(gds[order]) && canSee(who, gds[order]);
};
// a path worked out from an id must be one this role may open
async function onlyAllowedPath(who, response) {
  if (who.role.drives === 'all') return response;
  const address = response.headers.get('Location') || (await response.clone().json().catch(() => null))?.path;
  return address && !allowedAddress(who, address) ? notFound() : response;
}

function enQuery(data) {
  const ret = [];
  for (const d in data) {
    ret.push(encodeURIComponent(d) + '=' + encodeURIComponent(data[d]));
  }
  return ret.join('&');
}

async function getAccessToken() {
  if (authConfig.expires == undefined || authConfig.expires < Date.now()) {
    const obj = await fetchAccessToken();
    if (obj.access_token != undefined) {
      authConfig.accessToken = obj.access_token;
      authConfig.expires = Date.now() + 3500 * 1000;
    }
  }
  return authConfig.accessToken;
}

async function fetchAccessToken() {
  const url = "https://oauth2.googleapis.com/token";
  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded'
  };
  let post_data;
  if (authConfig.service_account && typeof authConfig.service_account_json != "undefined") {
    const jwttoken = await JSONWebToken.generateGCPToken(authConfig.service_account_json);
    post_data = {
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: jwttoken,
    };
  } else {
    post_data = {
      client_id: authConfig.client_id,
      client_secret: authConfig.client_secret,
      refresh_token: authConfig.refresh_token,
      grant_type: "refresh_token",
    };
  }

  const requestOption = {
    'method': 'POST',
    'headers': headers,
    'body': enQuery(post_data)
  };

  let response;
  for (let i = 0; i < 3; i++) {
    response = await fetch(url, requestOption);
    if (response.ok) {
      break;
    }
    await sleep(800 * (i + 1));
  }
  await noticeGoogle(response);
  if (!response.ok) {
    // Google's reason (e.g. invalid_grant); it never contains the credentials
    const reason = await response.json().catch(() => ({}));
    const detail = [reason.error, reason.error_description].filter(Boolean).join(': ');
    await alertAdmin('google-signin', `Google no longer accepts the site's sign-in (${detail || response.status}). Connect Google Drive again in Settings.`);
    throw new Error(`Google refused the sign in (${response.status}${detail ? ', ' + detail : ''}). Connect Google Drive again in Settings.`);
  }
  return await response.json();
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
// ── File links: /f/<token>/<file name> ──────────────────────────────────────
// The token is the data: version, last day, (with IP lock) a fingerprint of the
// visitor's address, and the file id, sealed with AES-GCM. The nonce is worked out
// from the contents, so a file has the same link all day and browsers can keep it.
// The name at the end is for players and download managers only, and is never read.
const DAY = 86400000;
const toBase64Url = bytes => btoa(Array.from(bytes, b => String.fromCharCode(b)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = text => Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const ipPrint = async ip => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip))).slice(0, 8);
const LINK_SEAL = new TextEncoder().encode('link');

const userPrint = async user => Uint8Array.from((await genIntegrity('link-user|' + user)).slice(0, 16).match(/../g), h => parseInt(h, 16));

// holder: { user, bound, count }. A counted link carries the name it was made for ('' for a
// visitor), so that a download manager, which sends no cookie, is still counted.
async function sealLink(file_id, user_ip, holder = {}) {
  const last_day = Math.floor(Date.now() / DAY) + Number(authConfig.file_link_expiry);
  const address = authConfig['enable_ip_lock'] && user_ip ? await ipPrint(user_ip) : null;
  const id = new TextEncoder().encode(file_id);
  const name = holder.count ? new TextEncoder().encode(holder.user || '').slice(0, 255) : null;
  const owner = !name && holder.bound && holder.user ? await userPrint(holder.user) : null;
  let extra = address ? [...address] : [];
  if (name) extra = [(address ? 1 : 0) | (holder.bound && holder.user ? 2 : 0), ...extra, name.length, ...name];
  else if (owner) extra.push(...owner);
  const data = new Uint8Array(5 + extra.length + id.length);
  data[0] = name ? 5 : (address ? 2 : 1) + (owner ? 2 : 0);
  new DataView(data.buffer).setUint32(1, last_day);
  data.set(extra, 5);
  data.set(id, data.length - id.length);
  const nonce = Uint8Array.from((await genIntegrity('link-nonce|' + toBase64Url(data))).slice(0, 24).match(/../g), h => parseInt(h, 16));
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce, additionalData: LINK_SEAL }, await aesKey('encrypt'), data));
  const token = new Uint8Array(12 + sealed.length);
  token.set(nonce);
  token.set(sealed, 12);
  return toBase64Url(token);
}

// throws when the token was changed, or was made with another key
async function openLink(token) {
  const bytes = fromBase64Url(token);
  const data = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12), additionalData: LINK_SEAL }, await aesKey('decrypt'), bytes.slice(12)));
  const last_day = new DataView(data.buffer).getUint32(1);
  const text = bytes => new TextDecoder().decode(bytes);
  if (data[0] === 5) {
    const locked = data[5] & 1;
    const at = 6 + (locked ? 8 : 0);
    const name = text(data.slice(at + 1, at + 1 + data[at]));
    return { last_day, name, bound: Boolean(data[5] & 2), user: null, address: locked ? data.slice(6, 14) : null, file: text(data.slice(at + 1 + data[at])) };
  }
  const locked = data[0] === 2 || data[0] === 4;
  const bound = data[0] > 2;
  const start = 5 + (locked ? 8 : 0) + (bound ? 8 : 0);
  return { last_day, name: null, bound, user: bound ? data.slice(start - 8, start) : null, address: locked ? data.slice(5, 13) : null, file: text(data.slice(start)) };
}

async function generateLink(file_id, user_ip, name, holder) {
  // a name of only dots would be read as part of the address
  const shown = !name || /^\.+$/.test(name) ? 'file' : name;
  const safe = encodeURIComponent(shown).replace(/['()*!]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase());
  return `/f/${await sealLink(file_id, user_ip, holder)}/${safe}`;
}

async function serveLink(request, url, user_ip) {
  const headers = { 'content-type': 'text/html;charset=UTF-8' };
  let link;
  try {
    link = await openLink(url.pathname.split('/')[2]);
  } catch (_) {
    return new Response('Invalid Request!', { status: 400, headers });
  }
  const today = Math.floor(Date.now() / DAY);
  if (today > link.last_day) return new Response('Link Expired!', { status: 401, headers });
  // made for one signed-in browser: that browser must be the one asking
  if (link.bound) {
    await loadMembers();
    const user = await cookieUser(request);
    if (!user || (link.user ? toBase64Url(link.user) !== toBase64Url(await userPrint(user)) : user !== link.name)) {
      return new Response('This link only works in the browser it was made in. Sign in on the site and take it from there.', { status: 401, headers });
    }
  }
  // a link made without the visitor's address does not pass once IP lock is on
  if (authConfig['enable_ip_lock'] && user_ip) {
    if (!link.address || toBase64Url(link.address) !== toBase64Url(await ipPrint(user_ip))) {
      return new Response('Invalid Request!', { status: 401, headers });
    }
  }
  const query = url.searchParams;
  const thumb = query.get('thumb') === '1';
  let counted = null;
  if (!thumb && link.name !== null) {
    await loadMembers();
    counted = await countDownload(request, link.name, await dailyLimit(link.name), link.file);
    if (counted.over) return overLimit(counted.over);
  }
  const response = thumb
    ? await thumbnail(link.file)
    : await download(link.file, request.headers.get('Range'), 'true' === query.get('inline'), query.get('fmt') || null);
  if (response.status !== 200 && response.status !== 206) {
    await counted?.undo?.();
    return response;
  }
  if (!thumb) await countFile(request, link.file);
  // the visitor's browser keeps the file for a day, never past the link's last day
  const kept = new Response(response.body, response);
  const left = Math.floor(((link.last_day + 1) * DAY - Date.now()) / 1000);
  kept.headers.set('Cache-Control', `private, max-age=${Math.max(0, Math.min(86400, left))}`);
  return kept;
}

// ── Short links: /s/<code>, kept in D1 ──────────────────────────────────────
// One per file, so visitors cannot fill the table with copies.
const SHORT_LETTERS = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function shortTable() {
  return DB.prepare('CREATE TABLE IF NOT EXISTS gdi_links (code TEXT PRIMARY KEY, file_id TEXT NOT NULL UNIQUE, name TEXT NOT NULL, expires INTEGER NOT NULL, hits INTEGER NOT NULL DEFAULT 0)').run();
}

async function handleShorten(request, gd, who) {
  const headers = { 'Content-Type': 'application/json;charset=UTF-8' };
  // a short link opens anywhere, so a role whose links are tied to the browser gets none
  if (!who.role.share || who.role.bound) return notFound();
  let id;
  try {
    id = await decryptString((await request.json()).id);
  } catch (_) {
    return new Response(JSON.stringify({ error: { message: 'Invalid ID' } }), { status: 400, headers });
  }
  const file = await gd.findItemById(id);
  if (!file || !file.id || file.mimeType === 'application/vnd.google-apps.folder' || !mayOpen(who, file) || !(await insideRole(who, gd, file))) return notFound();
  await shortTable();
  const code = Array.from(crypto.getRandomValues(new Uint8Array(7)), n => SHORT_LETTERS[n % SHORT_LETTERS.length]).join('');
  const expires = Date.now() + DAY * Number(authConfig.file_link_expiry);
  // asked for again: the same code, good for the full time once more
  const row = await DB.prepare('INSERT INTO gdi_links (code, file_id, name, expires) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(file_id) DO UPDATE SET name = ?3, expires = ?4 RETURNING code')
    .bind(code, file.id, file.name, expires).first();
  return new Response(JSON.stringify({ url: '/s/' + row.code }), { headers });
}

async function openShortLink(request, url, gd, user_ip) {
  const headers = { 'content-type': 'text/html;charset=UTF-8' };
  if (!uiConfig.short_links || !DB) return notFound();
  const code = url.pathname.slice(3);
  const row = await DB.prepare('SELECT file_id, expires FROM gdi_links WHERE code = ?').bind(code).first().catch(() => null);
  if (!row) return notFound();
  if (row.expires < Date.now()) return new Response('Link Expired!', { status: 401, headers });
  // a short link must not outlive the file, or its drive being taken off the site
  const file = await gd.findItemById(row.file_id);
  if (!file || !file.id || !(await insideSite(gd, file))) return notFound();
  await DB.prepare('UPDATE gdi_links SET hits = hits + 1 WHERE code = ?').bind(code).run();
  const host = uiConfig.second_domain_for_dl ? uiConfig.downloaddomain : url.origin;
  await loadMembers();
  const who = await principalFor(await cookieUser(request));
  // a short link opens for anyone, so it is not tied to this browser
  const holder = { ...holderFor(who), bound: false };
  return new Response(null, { status: 302, headers: { Location: host + await generateLink(file.id, user_ip, file.name, holder), 'Cache-Control': 'no-store' } });
}

// for a role limited to some drives: is what this path leads to inside them? A shortcut may point elsewhere.
async function folderAllowed(who, gd, path) {
  if (who.role.drives === 'all') return true;
  const id = await gd.findPathId(path.slice(0, path.lastIndexOf('/') + 1));
  if (!id) return true; // nothing there to show
  const folder = id === gd.root.id ? { id } : await gd.findItemById(id);
  return Boolean(folder) && insideRole(who, gd, folder);
}

// shortcuts in a listing that lead out of the role's drives are left out
async function withinRole(who, gd, files) {
  if (who.role.drives === 'all') return files;
  const kept = [];
  for (const file of files) {
    if (file.shortcut) {
      const target = await gd.findItemById(file.id);
      if (!target || !(await insideRole(who, gd, target))) continue;
    }
    kept.push(file);
  }
  return kept;
}

async function apiRequest(request, gd, user_ip, who) {
  const url = new URL(request.url);
  let path = url.pathname;
  path = path.replace(gd.url_path_prefix, '') || '/';
  console.log("handling apirequest: " + path);
  const option = {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*'
    }
  };

  if (!(await folderAllowed(who, gd, path))) return notFound();
  if (path.slice(-1) == '/') {
    const requestData = await request.json();
    const list_result = await gd.request_list_of_files(
      path,
      requestData.page_token || null,
      Number(requestData.page_index) || 0
    );

    if (authConfig['enable_password_file_verify']) {
      const password = await gd.password(path);
      // console.log("dir password", password);
      if (password && password.trim() !== requestData.password) {
        return new Response(JSON.stringify({ error: { code: 401, message: 'This folder needs a password.' } }), option);
      }
    }

    // a copy: the listing is cached and must keep the real ids
    const files = await Promise.all((await withinRole(who, gd, list_result.data.files)).map(async file => {
      const link = file.mimeType !== 'application/vnd.google-apps.folder' ? await linkFor(who, file, user_ip) : null;
      return { ...(await publicFile(file, mayOpen(who, file))), link };
    }));
    return new Response(JSON.stringify({ ...list_result, data: { ...list_result.data, files } }), {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json;charset=UTF-8'
      }
    });
  } else {
    const file_json = await gd.get_single_file(path);
    if (!file_json) {
      return new Response(JSON.stringify({ error: 'File not found' }), {
        status: 404,
        headers: { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json;charset=UTF-8' }
      });
    }
    if (!(await withinRole(who, gd, [file_json])).length) return notFound();
    const encryptedFile = { ...(await publicFile(file_json, mayOpen(who, file_json))), link: await linkFor(who, file_json, user_ip), downloads: await downloadsOf(file_json.id) };
    return new Response(JSON.stringify(encryptedFile), {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Content-Type': 'application/json;charset=UTF-8'
      }
    });
  }
}

// deal with search
async function handleSearch(request, gd, user_ip, recent, who) {
  const option = {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Content-Type': 'application/json;charset=UTF-8'
    }
  };
  const requestData = await request.json();
  const q = requestData.q || '';
  const pageToken = requestData.page_token || null;
  const pageIndex = Number(requestData.page_index) || 0;
  if (q == '' && !recent) return new Response(JSON.stringify({
    "nextPageToken": null,
    "curPageIndex": 0,
    "data": {
      "files": []
    }
  }), option);
  const filters = { type: String(requestData.type || ''), time: String(requestData.time || ''), sort: String(requestData.sort || ''), inside: !!requestData.inside && !recent, recent, only: !!requestData.only && !recent && Boolean(authConfig.deep_search) };
  const searchResult = await gd.searchFilesinDrive(q, pageToken, pageIndex, filters);
  if (!searchResult.data || !searchResult.data.files) {
    return new Response(JSON.stringify({ nextPageToken: null, curPageIndex: 0, data: { files: [] } }), option);
  }
  // Google also finds files outside the listed drives: those are left out
  const budget = { left: 30 };
  const listed = [];
  for (const file of searchResult.data.files) {
    if (await insideRole(who, gd, file, budget)) listed.push(file);
  }
  searchResult.data.files = await Promise.all(listed.map(async (file) => {
    // rootIdx: the listed drive the file is in; -1 means: find it through its folders
    const driveIdx = file.driveId ? drive_list.indexOf(file.driveId) : -1;
    return {
      ...(await publicFile(file, mayOpen(who, file))),
      rootIdx: driveIdx,
      link: await linkFor(who, file, user_ip),
    };
  }));
  return new Response(JSON.stringify(searchResult), option);
}

async function handleId2Path(request, gd) {
  const option = {
    status: 200,
    headers: {
      "content-type": "application/json",
      "Access-Control-Allow-Origin": authConfig.cors_domain,
      "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS",
    }
  };
  try {
    const data = await request.json();
    const id = await decryptString(data.id);
    const result = await gd.findPathById(id);
    if (!result || !result[0]) {
      return new Response(JSON.stringify({ path: null }), { status: 404, headers: option.headers });
    }
    const [path, prefix] = result;
    const jsonpath = JSON.stringify({ path: '/' + prefix + ':' + path });
    console.log(jsonpath);
    return new Response(jsonpath, option);
  } catch (error) {
    console.log(error);
    const isBadInput = error.name === 'InvalidCharacterError' || error.message?.includes('atob') || error.message?.includes('base64');
    return new Response(JSON.stringify({ message: isBadInput ? 'Invalid encrypted ID' : 'Request Failed or Path Not Found' }), {
      status: isBadInput ? 400 : 500,
      headers: {
        "content-type": "application/json",
        "Access-Control-Allow-Origin": authConfig.cors_domain,
        "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS",
      }
    });
  }
}

async function findId2Path(gd, url) {
  const id = url.searchParams.get('id');
  const view = url.searchParams.get('view') || 'false';
  if (!id) {
    return new Response(JSON.stringify({ error: 'Missing id parameter' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json;charset=UTF-8' }
    });
  }
  const target = await pathForId(url.origin, id, view === 'true' ? '?a=view' : '', gd.order);
  return target ? Response.redirect(target, 302) : notFound();
}

/*async function findItemById(gd, id) {
  console.log(id)
  const is_user_drive = this.root_type === DriveFixedTerms.gd_root_type.user_drive;
  let url = `https://www.googleapis.com/drive/v3/files/${id}?fields=${DriveFixedTerms.default_file_fields}${is_user_drive ? '' : '&supportsAllDrives=true'}`;
  let requestOption = await gd.requestOptions();
  let res = await fetch(url, requestOption);
  return await res.json();
}*/

// Only files inside a drive that the site lists are ever served. The Google
// account can usually reach far more than that.
const inside_cache = new Map(); // folder id -> inside or not

function listedRoots(roots = authConfig.roots) {
  const ids = new Set(), drives = new Set();
  for (const root of roots) {
    if (root.id === 'root' || root.type === 'root') ids.add(authConfig.user_drive_real_root_id);
    else ids.add(root.id);
    if (root.type !== 'folder' && root.type !== 'root') drives.add(root.id);
  }
  ids.delete(undefined);
  drives.delete('root');
  return { ids, drives };
}

// file needs id, driveId and parents. budget limits the lookups one request may make.
async function insideSite(gd, file, budget = { left: 40 }, roots = authConfig.roots) {
  const { ids, drives } = listedRoots(roots);
  const scope = roots.length === authConfig.roots.length ? '' : roots.map(r => r.id).join(',') + ':';
  const visited = [];
  let current = file;
  let inside = false;
  for (let depth = 0; current && depth < 30; depth++) {
    if (ids.has(current.id) || (current.driveId && drives.has(current.driveId))) { inside = true; break; }
    // a listed folder could be inside an unlisted shared drive; otherwise that settles it
    if (current.driveId && !roots.some(root => root.type === 'folder')) break;
    const parent = current.parents?.[0];
    if (!parent) break;
    if (ids.has(parent)) { inside = true; break; }
    if (inside_cache.has(scope + parent)) { inside = inside_cache.get(scope + parent); break; }
    if (budget.left-- <= 0) return false; // unknown counts as outside, and is not remembered
    visited.push(parent);
    current = await gd.findItemById(parent);
  }
  if (inside_cache.size > 5000) inside_cache.clear();
  visited.forEach(id => inside_cache.set(scope + id, inside));
  return inside;
}

// the address of a listed drive itself, or of something inside one; null for anything else
async function pathForId(origin, id, suffix, first = 0) {
  if (!/^[\w-]+$/.test(id)) return null;
  const listed = authConfig.roots.findIndex(root => root.id === id);
  if (listed >= 0) return `${origin}/${listed}:/`;
  const order = [...gds.keys()].sort((a, b) => (b === first) - (a === first));
  for (const i of order) {
    try {
      const result = await gds[i].findPathById(id);
      if (result && result[0]) return `${origin}/${result[1] ?? i}:${result[0]}${suffix}`;
    } catch (_) {}
  }
  return null;
}

const notFound = () => new Response(JSON.stringify({ error: 'File not found' }), {
  status: 404,
  headers: { 'Content-Type': 'application/json;charset=UTF-8' }
});

// what leaves the server about a file: never a Google id
async function publicFile(file, preview = true) {
  const { id, thumbnailLink, ...rest } = file;
  delete rest.driveId;
  delete rest.parents;
  delete rest.shortcutDetails;
  delete rest.trashed;
  // the drive's owner can turn downloading off; say so instead of offering a link that fails
  if (rest.capabilities?.canDownload === false) rest.blocked = true;
  delete rest.capabilities;
  if (rest.shortcutId) rest.own = await encryptString(rest.shortcutId);
  delete rest.shortcutId;
  // some Google thumbnail addresses carry the file id in them
  if (preview && thumbnailLink && !thumbnailLink.includes(id) && !/[?&]id=/.test(thumbnailLink)) rest.thumbnailLink = thumbnailLink;
  return { ...rest, id: await encryptString(id) };
}

// What the Details panel may show. Owners, editors, permissions, the original
// file name and a photo's GPS position are never asked for.
const DETAIL_FIELDS = 'id,parents,driveId,mimeType,size,createdTime,modifiedTime,description,md5Checksum,sha1Checksum,sha256Checksum,' +
  'imageMediaMetadata(width,height,rotation,time,cameraMake,cameraModel,lens,exposureTime,aperture,isoSpeed,focalLength),' +
  'videoMediaMetadata(width,height,durationMillis)';

async function handleDetails(request, gd, who) {
  const headers = { 'Content-Type': 'application/json;charset=UTF-8' };
  let id;
  try {
    id = await decryptString((await request.json()).id);
  } catch (_) {
    return new Response(JSON.stringify({ error: { message: 'Invalid ID' } }), { status: 400, headers });
  }
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=${DETAIL_FIELDS}&supportsAllDrives=true`, await gd.requestOptions());
  const file = res.ok ? await res.json() : null;
  if (!file || !file.id || !(await insideRole(who, gd, file))) return notFound();
  delete file.id;
  delete file.parents;
  delete file.driveId;
  return new Response(JSON.stringify(file), { headers });
}

// text placed inside quotes in a Drive query: backslashes first, then quotes
const queryText = text => text.replace(/\\/g, '\\\\').replace(/'/g, "\\'");

// start of class googleDrive
class googleDrive {
  constructor(authConfig, order) {
    this.order = order;
    this.root = authConfig.roots[order];
    this.root.protect_file_link = this.root.protect_file_link || false;
    this.url_path_prefix = `/${order}:`;
    this.authConfig = authConfig;
    this.paths = [];
    this.files = [];
    this.passwords = [];
    this.paths["/"] = this.root['id'];
  }
  async init() {
    await getAccessToken();
    if (authConfig.user_drive_real_root_id) return;
    const root_obj = await (gds[0] || this).findItemById('root');
    if (root_obj && root_obj.id) {
      authConfig.user_drive_real_root_id = root_obj.id;
    }
  }

  async initRootType() {
    const root_id = this.root['id'];
    const types = DriveFixedTerms.gd_root_type;
    const explicit_type = this.root.type;
    if (explicit_type === 'shared_drive') {
      this.root_type = types.share_drive;
      return;
    }
    if (explicit_type === 'root' || explicit_type === 'folder') {
      this.root_type = types.user_drive;
      return;
    }
    // fallback: auto-detect (legacy configs without explicit type)
    if (root_id === 'root' || root_id === authConfig.user_drive_real_root_id) {
      this.root_type = types.user_drive;
    } else {
      this.root_type = types.share_drive;
    }
  }


  async get_single_file(path) {
    if (typeof this.files[path] == 'undefined') {
      this.files[path] = await this.get_single_file_api(path);
    }
    return this.files[path];
  }

  async get_single_file_api(path) {
    const arr = path.split('/');
    let name = arr.pop();
    name = queryText(decodeURIComponent(name));
    const dir = arr.join('/') + '/';
    console.log("try " + name, dir);
    const parent = await this.findPathId(dir);
    console.log("try " + parent);
    let url = 'https://www.googleapis.com/drive/v3/files';
    const params = {
      'includeItemsFromAllDrives': true,
      'supportsAllDrives': true
    };
    params.q = `'${parent}' in parents and name = '${name}' and trashed = false`;
    params.fields = "files(id, name, mimeType, size ,createdTime, modifiedTime, iconLink, thumbnailLink, driveId, fileExtension, shortcutDetails, capabilities/canDownload)";
    url += '?' + enQuery(params);
    const requestOption = await this.requestOptions();
    let response;
    for (let i = 0; i < 3; i++) {
      response = await fetch(url, requestOption);
      if (response.ok) {
        break;
      }
      await sleep(800 * (i + 1));
    }
    await noticeGoogle(response);
    if (!response.ok) return undefined;
    const obj = await response.json();
    const found = obj.files && (obj.files.find(f => f.mimeType !== SHORTCUT) || obj.files[0]);
    if (!found || found.mimeType !== SHORTCUT) return found;
    const target = await this.shortcutTarget(found.shortcutDetails);
    return target ? { ...target, name: found.name, shortcut: true, shortcutId: found.id } : undefined;
  }

  async request_list_of_files(path, page_token = null, page_index = 0) {
    if (this.path_children_cache == undefined) {
      // { <path> :[ {nextPageToken:'',data:{}}, {nextPageToken:'',data:{}} ...], ...}
      this.path_children_cache = {};
    }

    if (this.path_children_cache[path] &&
      this.path_children_cache[path][page_index] &&
      this.path_children_cache[path][page_index].data
    ) {
      const child_obj = this.path_children_cache[path][page_index];
      return {
        nextPageToken: child_obj.nextPageToken || null,
        curPageIndex: page_index,
        data: child_obj.data
      };
    }

    const id = await this.findPathId(path);
    const result = await this._list_gdrive_files(id, page_token, page_index);
    const data = result.data;
    if (result.nextPageToken && data.files) {
      if (!Array.isArray(this.path_children_cache[path])) {
        this.path_children_cache[path] = [];
      }
      this.path_children_cache[path][Number(result.curPageIndex)] = {
        nextPageToken: result.nextPageToken,
        data: data
      };
    }

    return result;
  }

  // listing files usign google drive api
  async _list_gdrive_files(parent, page_token = null, page_index = 0) {

    if (parent == undefined || parent == null) {
      return { nextPageToken: null, curPageIndex: page_index, data: { files: [] } };
    }
    let obj;
    const params = {
      'includeItemsFromAllDrives': true,
      'supportsAllDrives': true
    };
    params.q = `'${parent}' in parents and trashed = false AND name !='.password' and mimeType != 'application/vnd.google-apps.form' and mimeType != 'application/vnd.google-apps.site'`;
    params.orderBy = 'folder, name, modifiedTime desc';
    params.fields = "nextPageToken, files(id, name, mimeType, size, modifiedTime, driveId, kind, fileExtension, shortcutDetails, capabilities/canDownload)";
    params.pageSize = this.authConfig.files_list_page_size;

    if (page_token) {
      params.pageToken = page_token;
    }
    let url = 'https://www.googleapis.com/drive/v3/files';
    url += '?' + enQuery(params);
    const requestOption = await this.requestOptions();
    let response;
    for (let i = 0; i < 3; i++) {
      response = await fetch(url, requestOption);
      if (response.ok) {
        break;
      }
      await sleep(800 * (i + 1));
    }
    await noticeGoogle(response);
    obj = await response.json();
    if (!obj.files) obj.files = [];
    obj.files = await this.followShortcuts(obj.files);

    return {
      nextPageToken: obj.nextPageToken || null,
      curPageIndex: page_index,
      data: obj
    };
  }

  // What a shortcut points to, only if that is inside a listed drive: a shortcut must not
  // publish anything the site does not already show. null for everything else.
  async shortcutTarget(to, budget) {
    if (!to || !to.targetId) return null;
    const target = await this.findItemById(to.targetId);
    return target && !target.trashed && await insideSite(this, target, budget) ? target : null;
  }

  // Each shortcut needs its target looked up to be checked, and a Worker may make a limited
  // number of requests: past that, and for targets that cannot be checked, it is left out.
  // One at a time, so a folder already walked is remembered for the next.
  async followShortcuts(files) {
    if (!files.some(f => f.mimeType === SHORTCUT)) return files;
    let lookups = 25;
    const budget = { left: 15 };
    const out = [];
    for (const file of files) {
      if (file.mimeType !== SHORTCUT) { out.push(file); continue; }
      const target = lookups-- > 0 ? await this.shortcutTarget(file.shortcutDetails, budget) : null;
      if (target) out.push({ id: target.id, name: file.name, mimeType: target.mimeType, size: target.size, fileExtension: target.fileExtension, modifiedTime: target.modifiedTime, capabilities: target.capabilities, shortcut: true, shortcutId: file.id });
    }
    const folder = f => f.mimeType === DriveFixedTerms.folder_mime_type ? 0 : 1;
    return out.sort((x, y) => folder(x) - folder(y));
  }

  // A shortcut in the results stands for its target, under the shortcut's name. The caller
  // still checks that the target is inside a listed drive.
  async searchShortcuts(files) {
    if (!files.some(f => f.mimeType === SHORTCUT)) return files;
    let lookups = 20;
    const budget = { left: 15 };
    const seen = new Set(files.map(f => f.id));
    const out = [];
    for (const file of files) {
      if (file.mimeType !== SHORTCUT) { out.push(file); continue; }
      const target = lookups-- > 0 ? await this.shortcutTarget(file.shortcutDetails, budget) : null;
      if (!target || seen.has(target.id)) continue;
      seen.add(target.id);
      out.push({ ...target, name: file.name, shortcut: true });
    }
    return out;
  }

  async password(path) {
    if (this.passwords[path] !== undefined) {
      return this.passwords[path];
    }

    const file = await this.get_single_file(path + '.password');
    if (file == undefined) {
      this.passwords[path] = null;
    } else {
      const url = `https://www.googleapis.com/drive/v3/files/${file.id}?alt=media`;
      const requestOption = await this.requestOptions();
      const response = await this.fetch200(url, requestOption);
      this.passwords[path] = await response.text();
    }

    return this.passwords[path];
  }

  async searchFilesinDrive(origin_keyword, page_token = null, page_index = 0, filters = {}) {
    const types = DriveFixedTerms.gd_root_type;
    const is_user_drive = this.root_type === types.user_drive;
    const is_share_drive = this.root_type === types.share_drive;
    const empty_result = {
      nextPageToken: null,
      curPageIndex: page_index,
      data: null
    };

    if (!is_user_drive && !is_share_drive) {
      return empty_result;
    }
    const keyword = SearchFunction.formatSearchKeyword(origin_keyword);
    if (!keyword && !filters.recent) {
      return empty_result;
    }
    const words = keyword.split(/\s+/);
    // "inside" also looks at the text in documents; Google then orders by relevance itself
    const field = filters.inside ? 'fullText' : 'name';
    const name_search_str = `${field} contains '${words.join(`' AND ${field} contains '`)}'`;
    const params = {};
    if (is_user_drive) {
      if (authConfig.search_all_drives) {
        params.corpora = 'allDrives';
        params.includeItemsFromAllDrives = true;
        params.supportsAllDrives = true;
      } else {
        params.corpora = 'user';
      }
    }
    // "only": one shared drive on its own, which Google searches completely
    if (filters.only && !is_share_drive) return empty_result;
    if (is_share_drive) {
      if (authConfig.search_all_drives && !filters.only) {
        params.corpora = 'allDrives';
      } else {
        params.corpora = 'drive';
        params.driveId = this.root.id;
      }
      params.includeItemsFromAllDrives = true;
      params.supportsAllDrives = true;
    }
    if (page_token) {
      params.pageToken = page_token;
    }
    params.q = `trashed = false AND mimeType != 'application/vnd.google-apps.form' and mimeType != 'application/vnd.google-apps.site' AND name !='.password' AND (${name_search_str})`;
    if (filters.recent) params.q = `trashed = false AND mimeType != '${SHORTCUT}' and mimeType != 'application/vnd.google-apps.folder' and mimeType != 'application/vnd.google-apps.form' and mimeType != 'application/vnd.google-apps.site' AND name !='.password'`;
    const kind = pick(SEARCH_TYPES, filters.type);
    if (kind) params.q += ` AND (${kind.join(' or ')})`;
    const days = pick(SEARCH_DAYS, filters.time);
    if (days) {
      // whole days, so the next page asks Google the same question as the first
      const since = new Date(Math.floor(Date.now() / 86400000 - days) * 86400000).toISOString();
      params.q += ` AND modifiedTime > '${since}'`;
    }
    params.fields = "nextPageToken, incompleteSearch, files(id, driveId, parents, name, mimeType, size , modifiedTime, createdTime, fileExtension, shortcutDetails, capabilities/canDownload)";
    params.pageSize = this.authConfig.search_result_list_page_size;
    if (filters.recent) params.orderBy = 'createdTime desc';
    else if (!filters.inside) params.orderBy = pick(SEARCH_ORDER, filters.sort) || SEARCH_ORDER.name;

    let url = 'https://www.googleapis.com/drive/v3/files';
    url += '?' + enQuery(params);
    const requestOption = await this.requestOptions();
    let response;
    for (let i = 0; i < 3; i++) {
      response = await fetch(url, requestOption);
      if (response.ok) {
        break;
      }
      await sleep(800 * (i + 1));
    }
    await noticeGoogle(response);
    if (!response.ok) {
      return { nextPageToken: null, curPageIndex: page_index, data: { files: [] } };
    }
    const res_obj = await response.json();
    res_obj.files = await this.searchShortcuts(res_obj.files || []);

    return {
      nextPageToken: res_obj.nextPageToken || null,
      curPageIndex: page_index,
      data: res_obj
    };
  }

  async findParentFilesRecursion(child_id, drive_index_no, contain_myself = true) {
    const gd = this;
    const gd_root_id = gd.root.id;
    const user_drive_real_root_id = authConfig.user_drive_real_root_id;
    const is_user_drive = gd.root_type === DriveFixedTerms.gd_root_type.user_drive;
    const target_top_id = is_user_drive && gd.root.type !== 'folder' ? user_drive_real_root_id : gd_root_id;
    const parent_files = [];
    let meet_top = false;
    async function addItsFirstParent(file_obj) {
      if (!file_obj) return;
      if (!file_obj.parents) return null;
      if (file_obj.parents.length < 1) return;
      const p_ids = file_obj.parents;
      if (p_ids && p_ids.length > 0) {
        const first_p_id = p_ids[0];
        console.log(first_p_id);
        if (drive_list.includes(first_p_id) || first_p_id === target_top_id) {
          meet_top = true;
          drive_index_no = first_p_id === target_top_id ? gd.order : drive_list.indexOf(first_p_id);
          return drive_index_no;
        }
        const p_file_obj = await gd.findItemById(first_p_id);
        if (p_file_obj && p_file_obj.id) {
          parent_files.push(p_file_obj);
          await addItsFirstParent(p_file_obj);
        }
      }
      return drive_index_no;
    }

    const child_obj = await gd.findItemById(child_id);
    if (contain_myself) {
      parent_files.push(child_obj);
    }
    await addItsFirstParent(child_obj);
    console.log("parents -- " + JSON.stringify(parent_files));
    return meet_top ? [parent_files, drive_index_no] : null;
  }

  async findPathById(child_id) {
    let p_files;
    let drive_index_no = 0;
    try {
      [p_files, drive_index_no] = await this.findParentFilesRecursion(child_id);
    } catch (error) {
      return null;
    }

    if (!p_files || p_files.length < 1) return '';

    const cache = [];
    // Cache the path and id of each level found
    p_files.forEach((value, idx) => {
      const is_folder = idx === 0 ? (p_files[idx].mimeType === DriveFixedTerms.folder_mime_type) : true;
      let path = '/' + p_files.slice(idx).map(it => encodeURIComponent(it.name)).reverse().join('/');
      if (is_folder) path += '/';
      cache.push({
        id: p_files[idx].id,
        path: path
      });
    });
    return [cache[0].path, drive_index_no];
  }

  async findItemById(id) {
    const url = `https://www.googleapis.com/drive/v3/files/${id}?fields=${DriveFixedTerms.default_file_fields}&supportsAllDrives=true`;
    const requestOption = await this.requestOptions();
    const res = await fetch(url, requestOption);
    if (!res.ok) return null;
    return await res.json();
  }

  async findPathId(path) {
    let c_path = '/';
    let c_id = this.paths[c_path];

    const arr = path.replace(/^\/+|\/+$/g, '').split('/');
    for (const name of arr) {
      c_path += name + '/';

      if (typeof this.paths[c_path] == 'undefined') {
        const id = await this._findDirId(c_id, name);
        this.paths[c_path] = id;
      }

      c_id = this.paths[c_path];
      if (c_id == undefined || c_id == null) {
        break;
      }
    }
    console.log('findPathId: ', path, c_id);
    return this.paths[path];
  }

  async _findDirId(parent, name) {
    name = queryText(decodeURIComponent(name));
    if (parent == undefined) {
      return null;
    }

    let url = 'https://www.googleapis.com/drive/v3/files';
    const params = {
      'includeItemsFromAllDrives': true,
      'supportsAllDrives': true
    };
    params.q = `'${parent}' in parents and (mimeType = 'application/vnd.google-apps.folder' or mimeType = '${SHORTCUT}') and name = '${name}'  and trashed = false`;
    params.fields = "nextPageToken, files(id, name, mimeType, shortcutDetails)";
    url += '?' + enQuery(params);
    const requestOption = await this.requestOptions();
    let response;
    for (let i = 0; i < 3; i++) {
      response = await fetch(url, requestOption);
      if (response.ok) {
        break;
      }
      await sleep(800 * (i + 1));
    }
    await noticeGoogle(response);
    if (!response.ok) return null;
    const obj = await response.json();
    if (!obj.files || obj.files[0] == undefined) {
      return null;
    }
    // a folder of that name, or a shortcut to one
    const folder = obj.files.find(f => f.mimeType === DriveFixedTerms.folder_mime_type);
    if (folder) return folder.id;
    const link = obj.files.find(f => f.shortcutDetails && f.shortcutDetails.targetMimeType === DriveFixedTerms.folder_mime_type);
    const target = link && await this.shortcutTarget(link.shortcutDetails);
    return target ? target.id : null;
  }

  /*async getAccessToken() {
    console.log("accessToken");
    if (this.authConfig.expires == undefined || this.authConfig.expires < Date.now()) {
      const obj = await fetchAccessToken();
      if (obj.access_token != undefined) {
        this.authConfig.accessToken = obj.access_token;
        this.authConfig.expires = Date.now() + 3500 * 1000;
      }
    }
    return this.authConfig.accessToken;
  }*/

  /*async fetchAccessToken() {
    console.log("fetchAccessToken");
    const url = "https://oauth2.googleapis.com/token";
    const headers = {
      'Content-Type': 'application/x-www-form-urlencoded'
    };
    var post_data;
    if (this.authConfig.service_account && typeof this.authConfig.service_account_json != "undefined") {
      const jwttoken = await JSONWebToken.generateGCPToken(this.authConfig.service_account_json);
      post_data = {
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion: jwttoken,
      };
    } else {
      post_data = {
        client_id: this.authConfig.client_id,
        client_secret: this.authConfig.client_secret,
        refresh_token: this.authConfig.refresh_token,
        grant_type: "refresh_token",
      };
    }

    let requestOption = {
      'method': 'POST',
      'headers': headers,
      'body': enQuery(post_data)
    };

    let response;
    for (let i = 0; i < 3; i++) {
      response = await fetch(url, requestOption);
      if (response.ok) {
        break;
      }
      await sleep(800 * (i + 1));
    }
    await noticeGoogle(response);
    return await response.json();
  }*/

  async fetch200(url, requestOption) {
    let response;
    for (let i = 0; i < 3; i++) {
      response = await fetch(url, requestOption);
      if (response.ok) {
        break;
      }
      await sleep(800 * (i + 1));
    }
    await noticeGoogle(response);
    return response;
  }

  async requestOptions(headers = {}, method = 'GET') {
    const Token = await this._getAccessToken();
    headers['authorization'] = 'Bearer ' + Token;
    return {
      'method': method,
      'headers': headers
    };
  }

  // Returns an access token: per-drive creds if configured, else global
  async _getAccessToken() {
    const c = this.root.client_id && this.root.client_secret && this.root.refresh_token
      ? this.root
      : (this.root.service_account && this.root.service_account_json ? this.root : null);
    if (!c) return getAccessToken();
    // Per-drive token cache stored on the instance
    if (this._token_expiry && this._token_expiry > Date.now()) return this._access_token;
    const url = 'https://oauth2.googleapis.com/token';
    const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
    let post_data;
    if (c.service_account && c.service_account_json) {
      const jwttoken = await JSONWebToken.generateGCPToken(c.service_account_json);
      post_data = { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwttoken };
    } else {
      post_data = { client_id: c.client_id, client_secret: c.client_secret, refresh_token: c.refresh_token, grant_type: 'refresh_token' };
    }
    let response;
    for (let i = 0; i < 3; i++) {
      response = await fetch(url, { method: 'POST', headers, body: enQuery(post_data) });
      if (response.ok) break;
      await sleep(800 * (i + 1));
    }
    if (!response.ok) {
      throw new Error(`Per-drive token fetch failed with status ${response.status}`);
    }
    const obj = await response.json();
    if (!obj.access_token) {
      throw new Error('Per-drive token response missing access_token');
    }
    this._access_token = obj.access_token;
    this._token_expiry = Date.now() + 3500 * 1000;
    return this._access_token;
  }


  /*sleep(ms) {
    return new Promise(function(resolve, reject) {
      let i = 0;
      setTimeout(function() {
        console.log('sleep' + ms);
        i++;
        if (i >= 2) reject(new Error('i>=2'));
        else resolve(i);
      }, ms);
    })
  }*/
}
// end of class googleDrive
let drive = null; // the first drive, used for downloads
// Headers that let other sites read file downloads (only when enable_cors_file_down is true)
function corsFileHeaders() {
  return {
    'Access-Control-Allow-Origin': authConfig.cors_domain,
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': 'Range',
    'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Content-Disposition, Accept-Ranges',
    'Access-Control-Max-Age': '86400',
  };
}

function addCorsFileHeaders(headers) {
  if (!authConfig.enable_cors_file_down) {
    // off means off: also drop any CORS header that came with the upstream answer
    for (const name of [...headers.keys()]) {
      if (name.startsWith('access-control-')) headers.delete(name);
    }
    return;
  }
  for (const [name, value] of Object.entries(corsFileHeaders())) headers.set(name, value);
}

// A file shown in the browser comes from this site's own address. Without these headers a
// stored HTML or SVG file would run its scripts here, with the visitor's sign-in.
function guardInline(headers) {
  headers.set('X-Content-Type-Options', 'nosniff');
  if (!/^application\/pdf\b/i.test(headers.get('Content-Type') || '')) headers.set('Content-Security-Policy', 'sandbox');
}

async function thumbnail(id) {
  if (!drive) drive = new googleDrive(authConfig, 0);
  const options = await drive.requestOptions();
  const meta = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?fields=thumbnailLink&supportsAllDrives=true`, options);
  const link = meta.ok && (await meta.json()).thumbnailLink;
  const image = link && await fetch(link.replace(/=s\d+$/, '=s400'), options);
  if (!image || !image.ok || !/^image\//.test(image.headers.get('Content-Type') || '')) return new Response('No thumbnail', { status: 404 });
  return new Response(image.body, {
    headers: { 'Content-Type': image.headers.get('Content-Type'), 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': 'sandbox' }
  });
}

async function download(id, range = '', inline, exportFmt = null) {
  // Short-circuit: if this is the primary domain and downloads go through a secondary domain,
  // serve the "downloads disabled" page immediately — no Google API call needed.
  if (uiConfig.second_domain_for_dl === true) {
    let res = await fetch(cdn_base + '/assets/disable_download.html');
    return new Response(await res.text(), {
      headers: { "content-type": "text/html;charset=UTF-8" },
    });
  }
  if (!drive) drive = new googleDrive(authConfig, 0);
  const requestOption = await drive.requestOptions();
  const file = await drive.findItemById(id);
  if (!file || !file.name) {
    return new Response(`{"error":"Unable to Find this File, Try Again."}`, {
      status: 404,
      headers: {
        "content-type": "application/json",
        "Access-Control-Allow-Origin": authConfig.cors_domain,
      }
    });
  }
  // Handle Google Workspace files via the export API
  const exportEntry = GDOC_EXPORT_FORMATS[file.mimeType];
  if (exportEntry) {
    const targetFmt = exportFmt
      ? exportEntry.formats.find(f => f.ext === exportFmt) || exportEntry.formats[0]
      : exportEntry.formats[0];
    const exportUrl = `https://www.googleapis.com/drive/v3/files/${id}/export?mimeType=${encodeURIComponent(targetFmt.mime)}`;
    const res = await fetch(exportUrl, requestOption);
    if (!res.ok) {
      await noticeGoogle(res);
      console.log(await res.text());
      return new Response('Google Drive could not export this file.', { status: res.status, headers: { "content-type": "text/plain;charset=UTF-8" } });
    }
    const exportRes = new Response(res.body, res);
    const exportName = `${file.name}.${targetFmt.ext}`;
    exportRes.headers.set("Content-Disposition", inline ? 'inline' : `attachment; filename*=UTF-8''${encodeURIComponent(exportName)}`);
    exportRes.headers.set("Content-Type", targetFmt.mime);
    guardInline(exportRes.headers);
    addCorsFileHeaders(exportRes.headers);
    return exportRes;
  }
  const url = `https://www.googleapis.com/drive/v3/files/${id}?alt=media`;
  if (range) requestOption.headers['Range'] = range;
  let res;
  for (let i = 0; i < 3; i++) {
    res = await fetch(url, requestOption);
    if (res.ok) {
      break;
    }
    await sleep(800 * (i + 1));
  }
  if (res.ok) {
    const {
      headers
    } = res = new Response(res.body, res);
    headers.set("Content-Disposition", `attachment; filename*=UTF-8''${encodeURIComponent(file.name)}`);
    // a partial (206) answer already carries the length of its own part
    if (res.status === 200) headers.set("Content-Length", file.size);
    addCorsFileHeaders(headers);
    inline === true && headers.set('Content-Disposition', 'inline');
    guardInline(headers);
    // lets the PDF viewer fetch only the pages being read
    headers.set('Accept-Ranges', 'bytes');
    return res;
  } else if (res.status == 404) {
    return new Response(not_found, {
      status: 404,
      headers: {
        "content-type": "text/html;charset=UTF-8",
      },
    });
  } else {
    await noticeGoogle(res);
    console.log(await res.text());
    return new Response('Google Drive could not send this file. Try again later.', {
      status: res.status,
      headers: { "content-type": "text/plain;charset=UTF-8" }
    });
  }
}


function decodeJwtToken(token) {
  const base64Url = token.split('.')[1];
  const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
  const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
  }).join(''));

  return JSON.parse(jsonPayload);
}

// ============================================================================
// MANAGED MODE — set up at /admin, settings written into this script
// ============================================================================
// A script with no Google credentials written into it is "managed":
//   - the admin fills in the setup at /admin and presses Process
//   - the Worker downloads the release, writes the settings into the
//     EMBEDDED_CONFIG line near the top, and uploads itself
//   - secrets are Worker secrets (never written into the code, never shown again)
//   - a copy of the other settings stays in D1 for the admin page, and is used
//     if a plain redeploy put a script without EMBEDDED_CONFIG back
// A script with credentials written into it (script generator, hand edited)
// ignores all of this.

const file_has_credentials = Boolean(authConfig.client_id || authConfig.refresh_token || authConfig.service_account_json);
const D1_TTL = 30 * 1000;
let d1_settings = null;
let d1_read_at = 0;
let applied_signature = '';

function isManaged() {
  return !file_has_credentials && Boolean(EMBEDDED_CONFIG || DB);
}

async function dbGet(key) {
  if (!DB) return null;
  const row = await DB.prepare('SELECT value FROM gdi_settings WHERE key = ?').bind(key).first().catch(() => null);
  return row ? row.value : null;
}

async function dbPut(key, value) {
  if (!DB) return;
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)').run();
  await DB.prepare('INSERT INTO gdi_settings (key, value) VALUES (?1, ?2) ON CONFLICT(key) DO UPDATE SET value = ?2').bind(key, value).run();
}

// Session and IP records: D1, or the KV namespace of older installs
const storeGet = key => (DB ? dbGet(key) : ENV.get(key));
const storePut = (key, value) => (DB ? dbPut(key, value) : ENV.put(key, value));

// ── Login lock ──────────────────────────────────────────────────────────────
// 5 wrong passwords lock that login for 15 minutes, counted per visitor address
// so that a stranger's guesses do not lock the owner out.
const LOCK_AFTER = 5;
const LOCK_TIME = 15 * 60 * 1000;
const LOCK_PREFIX = 'gdi_lock:';
const memory_locks = new Map(); // only for installs with neither D1 nor KV

function lockKey(kind, request) {
  let ip = request.headers.get('CF-Connecting-IP') || 'unknown';
  // one IPv6 connection owns a whole /64, so count that as one visitor
  if (ip.includes(':')) {
    const [head, tail] = ip.split('::');
    const groups = head ? head.split(':') : [];
    if (tail !== undefined) {
      const end = tail ? tail.split(':') : [];
      while (groups.length + end.length < 8) groups.push('0');
      groups.push(...end);
    }
    ip = groups.slice(0, 4).join(':');
  }
  return `${LOCK_PREFIX}${kind}:${ip}`;
}

// Counts the attempt before the password is checked, so that guesses sent at the
// same moment cannot all slip in. A right password clears the count.
async function hiddenLock(key) {
  const at = key.indexOf(':', LOCK_PREFIX.length) + 1;
  return key.slice(0, at) + await sealKey(key.slice(at));
}

async function countAttempt(lock) {
  const key = await hiddenLock(lock);
  const now = Date.now();
  if (DB) {
    await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_logins (key TEXT PRIMARY KEY, fails INTEGER NOT NULL, until INTEGER NOT NULL)').run();
    return DB.prepare(`INSERT INTO gdi_logins (key, fails, until) VALUES (?1, 1, ?3)
      ON CONFLICT(key) DO UPDATE SET
        fails = CASE WHEN until <= ?2 THEN 1 ELSE fails + 1 END,
        until = CASE WHEN until <= ?2 OR fails < ${LOCK_AFTER} THEN ?3 ELSE until END
      RETURNING fails, until`).bind(key, now, now + LOCK_TIME).first();
  }
  const kv = ENV && ENV.get ? ENV : null;
  let entry = kv ? JSON.parse((await kv.get(key)) || 'null') : memory_locks.get(key);
  if (!entry || entry.until <= now) entry = { fails: 0, until: 0 };
  entry.fails += 1;
  if (entry.fails <= LOCK_AFTER) entry.until = now + LOCK_TIME;
  if (kv) await kv.put(key, JSON.stringify(entry), { expirationTtl: LOCK_TIME / 1000 });
  else memory_locks.set(key, entry);
  return entry;
}

async function clearAttempts(lock) {
  const key = await hiddenLock(lock);
  if (DB) await DB.prepare('DELETE FROM gdi_logins WHERE key = ?').bind(key).run();
  else if (ENV && ENV.get) await ENV.delete(key);
  else memory_locks.delete(key);
}

function lockMessage(attempt) {
  const minutes = Math.max(1, Math.ceil((attempt.until - Date.now()) / 60000));
  return `Too many wrong attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`;
}

// ── Personal details are kept encrypted ─────────────────────────────────────
// Names, addresses, messages and logs are encrypted before they reach the
// database, with data_key from the secret GDI_SECRETS. Whoever sees the database
// alone cannot read them. Without that secret they cannot be read back at all.
const SEALED = 'e1:';
let data_key_now = ''; // a key just made, until the secret reaches this Worker
let data_keys = null;

async function dataKeys() {
  const secret = data_key_now || readSecrets().data_key || '';
  if (!secret) return null;
  if (data_keys?.secret !== secret) {
    const digest = use => crypto.subtle.digest('SHA-256', textBytes(secret + '|' + use));
    data_keys = {
      secret,
      aes: await crypto.subtle.importKey('raw', await digest('data'), 'AES-GCM', false, ['encrypt', 'decrypt']),
      mac: await crypto.subtle.importKey('raw', await digest('nonce'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']),
    };
  }
  return data_keys;
}

async function sealWith(text, fixed) {
  const value = String(text ?? '');
  const keys = value && await dataKeys();
  if (!keys) return value;
  const plain = textBytes(value);
  const iv = fixed ? new Uint8Array(await crypto.subtle.sign('HMAC', keys.mac, plain)).slice(0, 12) : crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, keys.aes, plain));
  return SEALED + toBase64Url(joinBytes(iv, data));
}

const seal = text => sealWith(text, false);
// the same text always gives the same result, so a row can still be found by it
const sealKey = text => sealWith(text, true);
// what to look for: sealed, and as it was written before there was a key
const either = async value => [await sealKey(value), String(value).startsWith(SEALED) ? '' : String(value)];

async function unseal(value) {
  if (typeof value !== 'string' || !value.startsWith(SEALED)) return value;
  const keys = await dataKeys();
  if (!keys) return value;
  try {
    const bytes = fromBase64Url(value.slice(SEALED.length));
    return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, keys.aes, bytes.slice(12)));
  } catch (_) {
    return value;
  }
}

// the settings that name people
const SEALED_SETTINGS = ['owner_emails', 'email_to', 'email_from', 'email_from_name', 'email_reply_to'];

async function eachSetting(settings, change) {
  const out = { ...settings };
  for (const key of SEALED_SETTINGS) {
    if (out[key]) out[key] = Array.isArray(out[key]) ? await Promise.all(out[key].map(change)) : await change(out[key]);
  }
  return out;
}

const sealSettings = settings => eachSetting(settings, value => (String(value).startsWith(SEALED) ? value : sealKey(value)));
const unsealSettings = settings => eachSetting(settings, unseal);

// encrypts what was written before there was a key, a few hundred rows at a time
async function sealStored() {
  if (!DB || !(await dataKeys())) return;
  await membersTable();
  await pushTables();
  await chatTables();
  const plain = async (table, columns, column) => (await DB.prepare(`SELECT ${columns} FROM ${table} WHERE ${column} NOT LIKE 'e1:%' LIMIT 200`).all()).results;
  const changes = [];
  for (const r of await plain('gdi_users', 'username, email, hash', 'username')) {
    changes.push(DB.prepare('UPDATE OR REPLACE gdi_users SET username = ?, low = ?, email = ?, hash = ? WHERE username = ?')
      .bind(await sealKey(r.username), await sealKey(r.username.toLowerCase()), await sealKey(String(r.email).toLowerCase()), await seal(r.hash), r.username));
  }
  for (const r of await plain('gdi_push_subs', 'id, endpoint, p256dh, auth', 'endpoint')) {
    changes.push(DB.prepare('UPDATE OR REPLACE gdi_push_subs SET endpoint = ?, p256dh = ?, auth = ? WHERE id = ?')
      .bind(await sealKey(r.endpoint), await seal(r.p256dh), await seal(r.auth), r.id));
  }
  for (const r of await plain('gdi_push_msgs', 'id, payload, image', 'payload')) {
    changes.push(DB.prepare('UPDATE gdi_push_msgs SET payload = ?, image = ? WHERE id = ?')
      .bind(await seal(r.payload), r.image ? await seal(r.image) : null, r.id));
  }
  for (const r of await plain('gdi_chat', 'id, user, body, file, file_name', 'user')) {
    changes.push(DB.prepare('UPDATE gdi_chat SET user = ?, body = ?, file = ?, file_name = ? WHERE id = ?')
      .bind(await sealKey(r.user), await seal(r.body), r.file && await seal(r.file), r.file_name && await seal(r.file_name), r.id));
  }
  for (const r of await plain('gdi_chat_ids', 'tg, user', 'user')) {
    changes.push(DB.prepare('UPDATE gdi_chat_ids SET user = ? WHERE tg = ?').bind(await sealKey(r.user), r.tg));
  }
  if (changes.length) await DB.batch(changes);
}

// What the admin page edits: the D1 copy, or what is written into the script
async function readSettings() {
  const raw = await dbGet('settings');
  return unsealSettings(raw ? JSON.parse(raw) : { ...(EMBEDDED_CONFIG || {}) });
}

async function writeSettings(settings) {
  await dbPut('settings', JSON.stringify(await sealSettings(settings)));
  d1_read_at = 0;
}

function readSecrets() {
  try {
    return JSON.parse(GDI_SECRETS || '{}');
  } catch (_) {
    return {};
  }
}

// ── Admin account ───────────────────────────────────────────────────────────
// ADMIN_USERNAME / ADMIN_PASSWORD (typed on the deploy page) only open the screen
// where the admin creates their account. The account is kept in the secret
// GDI_ADMIN; deleting that secret brings the deploy login back.

function adminAccount() {
  try {
    return GDI_ADMIN ? JSON.parse(GDI_ADMIN) : null;
  } catch (_) {
    return null;
  }
}

// The admin may move the panel from /admin to an address of their own. Deleting
// GDI_ADMIN brings /admin back.
const PANEL_NAME = /^[a-z0-9-]{4,40}$/;
const TAKEN_NAMES = new Set(['logo', 'admin', 'setup', 'login', 'logout', 'account', 'shares', 'settings', 'signin', 'signup', 'forgot', 'request', 'invite', 'reset', 'join', 'contact', 'chat', 'push', 'telegram', 'player', 'upload', 'rollback', 'fallback', 'findpath', 'google', 'search', 'download', 'assets', 'robots', 'dav']);
const mayBePanel = name => PANEL_NAME.test(name) && !TAKEN_NAMES.has(name);

async function adminPath() {
  const chosen = adminAccount() ? await dbGet('admin_path') : '';
  return chosen && mayBePanel(chosen) ? chosen : 'admin';
}

// handleAdmin knows itself as /admin: what comes in and goes out is renamed
async function panelReply(request, url, panel) {
  if (panel === 'admin') return handleAdmin(request, url);
  const callback = url.pathname === '/google/callback';
  const inner = new URL(url);
  if (!callback) inner.pathname = '/admin' + url.pathname.slice(panel.length + 1);
  const answer = await handleAdmin(request, inner);
  const headers = new Headers(answer.headers);
  const to = headers.get('Location');
  if (to) {
    // anyone can call Google's return address: a failure must not point at the panel
    if (callback && to.includes('?error=')) return new Response('The Google sign-in could not be finished. Open your settings address and try again.', { status: 400 });
    headers.set('Location', to.replace(/\/admin(?=[?/]|$)/, '/' + panel));
  }
  if (!(headers.get('Content-Type') || '').startsWith('text/html')) return new Response(answer.body, { status: answer.status, headers });
  const page = (await answer.text()).replace(/(["'`])\/admin(?=[/?"'`])/g, `$1/${panel}`);
  return new Response(page, { status: answer.status, headers });
}

// whether there is a passkey to sign in with: the button is not offered otherwise
async function hasPasskey(where) {
  if (!DB) return false;
  const anyone = where === 'site' && authConfig.account?.passkeys;
  const found = DB.prepare("SELECT 1 FROM gdi_auth WHERE kind = 'passkey'" + (anyone ? '' : ' AND who = ?'));
  return Boolean(await (anyone ? found : found.bind(await authId('admin'))).first().catch(() => null));
}

// whether anyone besides the admin could sign in on the site
async function userLoginPossible(url) {
  if (authConfig.login_database.toLowerCase() !== 'local') return true;
  if (authConfig.users_list.some(u => !isSiteAdmin(u.username)) || signupOpen() || payOpen(url) || requestsOpen(url)) return true;
  return Boolean(DB && await DB.prepare('SELECT 1 FROM gdi_users LIMIT 1').first().catch(() => null));
}

// ── /settings: what this browser keeps, and signing in ──────────────────────
// the pages of a person's own settings: id, name, icon, menu group, what it is for, and the cards on it
const MY_PAGES = [
  ['account', 'Account', 'person-circle', 'You', 'Who you are here.', ['Profile', 'Shortcuts', 'Your account', 'Email address', 'Payments']],
  ['security', 'Sign-in & security', 'shield-lock', 'You', 'Your password, two-factor codes and passkeys.', ['Password', 'Sign-in security']],
  ['alerts', 'Alerts', 'bell', 'You', 'What you are told about, on Telegram.', ['Telegram alerts']],
  ['activity', 'Activity', 'clock-history', 'You', 'What was done with your account lately.', ['Recent activity']],
  ['dav', 'TVs & apps', 'tv', 'You', 'Open the drives in a TV or a file app.', ['TVs and file apps']],
  ['look', 'Appearance', 'palette', 'This browser', 'How the site looks here.', ['Appearance']],
  ['device', 'Saved data', 'hdd', 'This browser', 'What this browser keeps, and clearing it.', ['Saved on this device']],
  ['erase', 'Delete account', 'trash3', 'Danger', 'Remove your account for good.', ['Delete my account']]
];
const MY_PAGES_JS = `
(function () {
  var pages = ${JSON.stringify(MY_PAGES)}, menu = document.getElementById('menu'), title = document.getElementById('pane_title');
  var cards = [].slice.call(document.querySelectorAll('.gdi-panes > section'));
  cards.forEach(function (card) {
    var name = card.querySelector('h2').textContent;
    var page = pages.filter(function (p) { return p[5].indexOf(name) >= 0; })[0] || pages[0];
    card.dataset.tab = page[0];
  });
  pages = pages.filter(function (p) { return cards.some(function (c) { return c.dataset.tab === p[0]; }); });
  var tab = pages[0][0];
  try { var kept = sessionStorage.getItem('gdi-my-tab'); if (pages.some(function (p) { return p[0] === kept; })) tab = kept; } catch (_) {}
  function show() {
    cards.forEach(function (card) { card.classList.toggle('gdi-tab-off', card.dataset.tab !== tab); });
    menu.querySelectorAll('button').forEach(function (b) {
      var on = b.dataset.tab === tab;
      b.setAttribute('aria-current', on ? 'page' : 'false');
      if (on && menu.scrollWidth > menu.clientWidth) menu.scrollLeft = b.offsetLeft - menu.offsetLeft - 40;
    });
    var page = pages.filter(function (p) { return p[0] === tab; })[0];
    title.querySelector('h1').textContent = page[1];
    title.querySelector('p').textContent = page[4];
  }
  var group = '';
  pages.forEach(function (page) {
    if (page[3] !== group) {
      group = page[3];
      menu.append(Object.assign(document.createElement('span'), { className: 'gdi-menu-group', textContent: group }));
    }
    var button = document.createElement('button');
    button.type = 'button';
    button.dataset.tab = page[0];
    button.innerHTML = '<i class="bi bi-' + page[2] + '" aria-hidden="true"></i>';
    button.append(page[1]);
    button.onclick = function () { tab = page[0]; try { sessionStorage.setItem('gdi-my-tab', tab); } catch (_) {} show(); };
    menu.append(button);
  });
  show();
})();
`;

async function browserSettings(request, url) {
  const user = authConfig.enable_login ? await cookieUser(request) : '';
  const card = (title, inside) => `<section class="gdi-admin-card"><h2>${title}</h2>${inside}</section>`;
  const link = (href, label, kind = 'ghost') => `<a class="gdi-btn gdi-btn-${kind}" href="${href}">${label}</a>`;
  const seg = (label, key, options) => `<div class="gdi-set-row"><span>${label}</span><div class="gdi-seg" role="group" aria-label="${label}" data-key="${key}" data-default="${options[0][0]}">${options.map(([value, text]) => `<button type="button" data-value="${value}">${text}</button>`).join('')}</div></div>`;
  const clear = (id, label, about, button = 'Clear') => `<div class="gdi-set-row"><span>${label}<small>${about}</small></span><button class="gdi-btn gdi-btn-ghost" type="button" id="${id}">${button}</button></div>`;

  let account = '', danger = '', scripts = '', dav = '';
  if (request.method === 'POST') {
    const asked = user && await principalFor(user, true);
    if (request.headers.get('origin') !== url.origin || !DB || !uiConfig.webdav || !asked?.user || !asked.role.download) return uploadFail('You are not allowed to do that.', 403);
    const { action } = await request.json().catch(() => ({}));
    if (action === 'dav-off') {
      await dbPut(await davKey(user), '');
      await logEvent(user, 'App password removed');
      return jsonReply({ ok: true });
    }
    if (action !== 'dav') return uploadFail('Unknown action.');
    const password = await newDavPassword(user);
    await logEvent(user, 'App password made');
    return jsonReply({ ok: true, password });
  }
  if (user) {
    const asked = await principalFor(user, true);
    if (DB && uiConfig.webdav && asked.role.download) {
      const has = Boolean(await dbGet(await davKey(user)).catch(() => ''));
      dav = card('TVs and file apps', `<p class="gdi-admin-help">Add a WebDAV server in the app (VLC, Kodi, nPlayer, a file manager). The drives can be read, not changed.</p>
<p class="gdi-admin-help">Address: <code>${escapeHtml(url.origin)}/dav/</code><br>Name: <code>${escapeHtml(user)}</code></p>
<p class="gdi-set-actions"><button class="gdi-btn gdi-btn-primary" type="button" id="dav_new">${has ? 'Make a new app password' : 'Make an app password'}</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="dav_off"${has ? '' : ' hidden'}>Remove it</button></p>
<p class="gdi-admin-help" id="dav_shown" role="status">${has ? 'An app password is set. It cannot be shown again: make a new one if it is lost.' : ''}</p>
<script>
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var send = function (action) { return fetch('/settings', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: action }) }).then(function (r) { return r.json(); }); };
  $('dav_new').onclick = function () {
    send('dav').then(function (d) {
      if (!d.ok) { $('dav_shown').textContent = d.message; return; }
      $('dav_shown').textContent = 'Password, shown only now: ';
      var code = document.createElement('code');
      code.textContent = d.password;
      $('dav_shown').append(code);
      $('dav_off').hidden = false;
    });
  };
  $('dav_off').onclick = function () { send('dav-off').then(function (d) { $('dav_shown').textContent = d.ok ? 'Removed. Apps using it are shut out.' : d.message; $('dav_off').hidden = d.ok; }); };
})();
</script>`);
    }
    const buttons = [];
    // the panel's address is for the admin, and for members who manage something there
    if (isManaged() && (isSiteAdmin(user) || asked.role.manage_members || asked.role.send_push)) buttons.push(link('/' + await adminPath(), 'Admin panel', 'primary'));
    if (uiFor(asked).publish) buttons.push(link('/shares', 'Public links'));
    const mine = DB && !isSiteAdmin(user);
    if (!mine) buttons.push(link('/logout', 'Sign out'));
    if (buttons.length) account = card(mine ? 'Shortcuts' : 'Your account', `${mine ? '' : `<p class="gdi-admin-help">Signed in as <b>${escapeHtml(user)}</b>.</p>`}<p class="gdi-set-actions">${buttons.join('')}</p>`);
    if (mine) {
      const who = await accountOf(user);
      const [cards, last] = await accountCards(url, who);
      account = cards + account;
      danger = last;
      scripts = `${who.account ? QR_SCRIPT : ''}<script>${PASSKEY_JS}${ACCOUNT_JS}${who.account ? SECURITY_JS + "gdiSecurity('/account');" : ''}${linksOn() ? TELEGRAM_JS + `gdiTelegram(${Boolean(who.account)});` : ''}</script>`;
    }
  } else if (authConfig.enable_login && await userLoginPossible(url)) {
    account = card('Your account', `<p class="gdi-admin-help">Sign in to see what your account may open.</p><p class="gdi-set-actions">${link('/login', 'Sign in', 'primary')}</p>`);
  }

  const head = `<header class="gdi-account-head"><h1>Settings</h1>${link('/', '<i class="bi bi-arrow-left" aria-hidden="true"></i> Files')}</header>`;
  const body = `${account}
${dav}
${card('Appearance', '<p class="gdi-admin-help">Kept in this browser.</p>'
    + seg('Theme', 'gdi-theme', [['dark', 'Dark'], ['light', 'Light']])
    + `<label class="gdi-field-label" for="gdi_lang">Language</label><select class="gdi-field-input" id="gdi_lang"><option value="">Site default</option>${LANGUAGES.map(([code, name]) => `<option value="${code}" data-no-i18n>${name}</option>`).join('')}</select>`
    + seg('Files are shown as', 'gdi-files-view', [['list', 'List'], ['grid', 'Gallery']])
    + seg('Drives are shown as', 'gdi-drives-view', [['rows', 'List'], ['grid', 'Tiles']])
    + (uiConfig.next_episode ? seg('Play the next video when one ends', 'gdi-autonext', [['on', 'Yes'], ['off', 'No']]) : ''))}
${uiConfig.pwa ? card('App', '<p class="gdi-admin-help" id="app_how">Put this site on your home screen. In your browser’s menu choose “Install app” or “Add to Home Screen” (on iPhone: the Share button, then “Add to Home Screen”).</p><p><button class="gdi-btn gdi-btn-primary" type="button" id="app_add" hidden>Install app</button></p>') : ''}
${card('Saved on this device', '<p class="gdi-admin-help" id="used">Lists, preferences and where videos stopped.</p>'
    + (uiConfig.cache_minutes ? seg('Keep lists and searches', 'gdi-cache', [['on', 'Yes'], ['off', 'No']]) : '')
    + '<h3 class="gdi-group">Clear</h3>'
    + clear('clear_lists', 'Saved lists', 'Folder lists and search results')
    + clear('clear_searches', 'Past searches', 'The words offered under the search box')
    + clear('clear_resume', 'Video positions', 'Where videos stopped')
    + clear('clear_folders', 'Folder passwords', 'Passwords of locked folders')
    + clear('clear_all', 'Everything', 'All of the above and your choices here. You stay signed in', 'Clear all')
    + '<p class="gdi-admin-help" id="said" role="status"></p>')}
<script>
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var say = function (text) { $('said').textContent = text; };
  var paints = [];
  document.querySelectorAll('.gdi-seg').forEach(function (seg) {
    var key = seg.dataset.key;
    var paint = function () {
      var now = seg.dataset.default;
      try { now = localStorage.getItem(key) || now; } catch (_) {}
      seg.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.value === now); });
      if (key === 'gdi-theme') document.documentElement.setAttribute('data-bs-theme', now);
    };
    seg.onclick = function (e) { var b = e.target.closest('button'); if (b) { try { localStorage.setItem(key, b.dataset.value); } catch (_) {} paint(); if (key === 'gdi-lang') location.reload(); if (key === 'gdi-cache' && b.dataset.value === 'off') dropLists(); } };
    paints.push(paint);
    paint();
  });
  var language = $('gdi_lang');
  try { language.value = localStorage.getItem('gdi-lang') || ''; } catch (_) {}
  language.onchange = function () { try { localStorage.setItem('gdi-lang', language.value); } catch (_) {} location.reload(); };
  function dropLists() { try { indexedDB.deleteDatabase('gdi-cache'); } catch (_) {} used(); }
  function used() {
    if (!navigator.storage || !navigator.storage.estimate) return;
    setTimeout(function () {
      navigator.storage.estimate().then(function (e) {
        $('used').textContent = 'This site is using ' + (e.usage < 1048576 ? Math.ceil(e.usage / 1024) + ' KB' : (e.usage / 1048576).toFixed(1) + ' MB') + ' on this device.';
      });
    }, 200);
  }
  function folderKeys() { return Object.keys(localStorage).filter(function (k) { return k.indexOf('password/') === 0; }); }
  $('clear_lists').onclick = function () { dropLists(); say('Saved lists cleared.'); };
  if ($('app_add')) {
    var offer = function () { $('app_add').hidden = !window.gdiInstall; };
    addEventListener('gdi-installable', offer);
    offer();
    $('app_add').onclick = function () { window.gdiInstall.prompt(); window.gdiInstall = null; offer(); };
  }
  $('clear_searches').onclick = function () { localStorage.removeItem('gdi-searches'); say('Past searches forgotten.'); };
  $('clear_resume').onclick = function () { localStorage.removeItem('gdi-resume'); Object.keys(localStorage).filter(function (k) { return k.indexOf('gdi-watching:') === 0; }).forEach(function (k) { localStorage.removeItem(k); }); say('Video positions forgotten.'); };
  $('clear_folders').onclick = function () { folderKeys().forEach(function (k) { localStorage.removeItem(k); }); say('Folder passwords forgotten.'); };
  $('clear_all').onclick = function () {
    if (!confirm('Clear everything this site has saved in this browser? You stay signed in.')) return;
    localStorage.clear();
    sessionStorage.clear();
    if (window.caches) caches.keys().then(function (names) { names.forEach(function (n) { caches.delete(n); }); });
    dropLists();
    paints.forEach(function (paint) { paint(); });
    say('Everything saved here was cleared.');
  };
  used();
})();
</script>`;
  // one page at a time beside a menu, as in the admin panel
  const laidOut = `${head}<div class="gdi-settings gdi-mine"><div class="gdi-menu-wrap"><nav class="gdi-menu" id="menu" aria-label="Settings sections"></nav></div>
<div class="gdi-panes"><div class="gdi-pane-title" id="pane_title"><h1></h1><p></p></div>${body}${danger}</div></div>${scripts}<script>${MY_PAGES_JS}</script>`;
  return new Response(adminShell(laidOut, 'Settings — ' + authConfig.siteName), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'Referrer-Policy': 'same-origin' }
  });
}

// few rounds on purpose: the free plan allows little CPU time, and a Worker secret cannot be read back
async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 10000 }, key, 256);
  return Array.from(new Uint8Array(bits), b => b.toString(16).padStart(2, '0')).join('');
}

async function passwordMatches(user, password) {
  if (user.hash) return checkintegrity(user.hash, await hashPassword(String(password), user.salt));
  return Boolean(user.password) && user.password == password;
}

function isConfigured() {
  return Boolean(authConfig.refresh_token || authConfig.service_account_json);
}

// Copy the settings and secrets over the defaults in this file
function applySettings(s, secrets) {
  const service = s.auth_mode === 'service_account' && GDI_SERVICE_ACCOUNT;
  Object.assign(authConfig, {
    siteName: s.siteName || 'gdi.js.org',
    client_id: s.client_id || '',
    client_secret: secrets.client_secret || '',
    refresh_token: service ? '' : (secrets.refresh_token || ''),
    service_account: Boolean(service),
    service_account_json: service ? JSON.parse(GDI_SERVICE_ACCOUNT) : undefined,
    enable_login: s.private !== false || Boolean(s.login_to_download),
    guest_browse: s.private === false && Boolean(s.login_to_download),
    owner_emails: s.owner_emails || [],
    enable_cors_file_down: Boolean(s.cors),
    search_all_drives: s.search_all_drives !== false,
    single_session: Boolean(s.single_session),
    ip_changed_action: Boolean(s.ip_changed_action),
    enable_ip_lock: Boolean(s.enable_ip_lock),
    disable_anonymous_download: Boolean(s.disable_anonymous_download),
    direct_link_protection: Boolean(s.direct_link_protection),
    enable_password_file_verify: Boolean(s.enable_password_file_verify),
    file_link_expiry: s.file_link_expiry || 7,
    upload_users: Boolean(s.upload_users),
    upload_links: Boolean(s.upload_links),
    public_links: Boolean(s.public_links),
    deep_search: Boolean(s.deep_search),
    remove: { files: Boolean(s.delete_files), folders: Boolean(s.delete_folders), forever: Boolean(s.delete_forever) },
    organise: Boolean(s.organise),
    upload_max_mb: s.upload_max_mb || 2048,
    upload_chunk_mb: s.upload_chunk_mb || 32,
    browser_check: Boolean(s.browser_check),
    telegram: telegramConfig(s, secrets),
    email: emailConfig(s, secrets),
    activity_log: Boolean(s.activity_log),
    // what members may do on their account page: all on until switched off
    account: { twofa: s.acc_2fa !== false, passkeys: s.acc_passkeys !== false, password: s.acc_password !== false, email: s.acc_email !== false, history: s.acc_history !== false, erase: s.acc_delete !== false },
    msg_need_contact: s.msg_need_contact !== false,
    access_requests: Boolean(s.access_requests),
    download_counter: Boolean(s.download_counter),
    push: Boolean(s.push),
    push_origin: s.push_origin || 'https://gdi.js.org',
    turnstile: s.turnstile_sitekey ? { sitekey: s.turnstile_sitekey, secret: secrets.turnstile_secret, hosts: s.turnstile_hosts || [] } : null,
    // Google sign-in for visitors uses the same OAuth client as the Drive connection
    enable_social_login: Boolean(s.google_login && s.client_id && secrets.client_secret),
    pay: s.paid ? {
      plans: parsePlans(s.paid_plans),
      razorpay: s.razorpay_key_id && secrets.razorpay_secret ? { key: s.razorpay_key_id, secret: secrets.razorpay_secret } : null,
      paypal: s.paypal_client_id && secrets.paypal_secret ? { id: s.paypal_client_id, secret: secrets.paypal_secret, sandbox: Boolean(s.paypal_sandbox) } : null,
    } : null,
    google_client_id_for_login: s.client_id || '',
    google_client_secret_for_login: secrets.client_secret || '',
    // hidden drives stay in the settings but are not part of the site
    roots: (s.roots && s.roots.length ? s.roots : [{ id: 'root', type: 'root', name: 'My Drive' }]).filter(r => !r.hidden).map(r => ({ ...r, protect_file_link: Boolean(r.protect_file_link) })),
    users_list: [
      adminAccount() || { username: ADMIN_USERNAME, password: ADMIN_PASSWORD },
      ...(secrets.users || []),
      ...(s.google_emails || []).map(username => ({ username })),
    ],
    // drop everything cached from the previous credentials
    accessToken: undefined,
    expires: undefined,
    user_drive_real_root_id: undefined,
  });
  Object.assign(uiConfig, {
    settings_link: true,
    logo_image: false,
    logo_link_name: s.siteName || 'gdi.js.org',
    // the address changes with the picture, so browsers may keep it for good
    logo: !s.logo ? '' : s.logo.startsWith('data:') ? `/logo?v=${s.logo.length}-${s.logo.slice(-12).replace(/\W/g, '')}` : s.logo,
    watermark: Boolean(s.watermark),
    next_episode: s.next_episode !== false,
    pwa: s.pwa !== false,
    webdav: Boolean(s.webdav),
    language: cleanLanguage(s.language),
    search_engines: Boolean(s.search_engines),
    block_robots: Boolean(s.block_robots),
    block_ai: Boolean(s.block_ai),
    no_image_index: Boolean(s.no_image_index),
    no_snippet: Boolean(s.no_snippet),
    company_name: s.company_name || 'gdi.js.org',
    company_link: s.company_link || 'https://gdi.js.org',
    contact_link: s.contact_link || '',
    display_size: s.display_size !== false,
    display_time: Boolean(s.display_time),
    disable_video_download: Boolean(s.disable_video_download),
    disable_audio_download: Boolean(s.disable_audio_download),
    display_download: s.display_download !== false,
    file_details: s.file_details !== false,
    uploads: s.private !== false || Boolean(s.login_to_download),
    cache_minutes: cacheMinutesOf(s.cache_minutes),
    deep_search: Boolean(s.deep_search),
    convert: Boolean(s.convert),
    short_links: Boolean(s.short_links && !s.enable_ip_lock),
    push_key: s.push && s.push_key ? s.push_key : '',
    contact_admin: Boolean(s.turnstile_sitekey && (telegramConfig(s, secrets)?.contact || emailConfig(s, secrets)?.contact)),
    chat: Boolean(s.telegram && s.tg_contact && s.tg_chat && (s.private !== false || s.login_to_download) && s.turnstile_sitekey && secrets.telegram_token && s.telegram_chat_id),
    allow_selecting_files: s.allow_selecting_files !== false,
    render_head_md: s.render_head_md !== false,
    render_readme_md: s.render_readme_md !== false,
    show_quota: s.show_quota !== false,
    hide_footer: Boolean(s.hide_footer),
    debug_mode: Boolean(s.debug_mode),
    show_logout_button: s.private !== false || Boolean(s.login_to_download),
  });
  blocked_region.splice(0, blocked_region.length, ...(s.blocked_region || []));
  blocked_asn.splice(0, blocked_asn.length, ...(s.blocked_asn || []));
  player_config.player = s.player || 'gdi';
  ownLogo = s.logo || '';
  seo = cleanSeo(s);
  if (uiConfig.logo) uiConfig.favicon = uiConfig.logo;
  crypto_key = secrets.crypto_key || crypto_base_key;
  hmac_key = secrets.hmac_key || hmac_base_key;
  drive_list = authConfig.roots.map(it => it.id);
  inside_cache.clear();
  gds.length = 0;
  drive = null;
}

async function loadSettings() {
  if (!isManaged()) return;
  let settings = EMBEDDED_CONFIG;
  if (!settings) {
    if (Date.now() - d1_read_at >= D1_TTL) {
      const raw = await dbGet('settings');
      d1_settings = raw ? JSON.parse(raw) : null;
      d1_read_at = Date.now();
    }
    settings = d1_settings;
  }
  if (!settings) return;
  const signature = JSON.stringify([settings, GDI_SECRETS, GDI_SERVICE_ACCOUNT, GDI_ADMIN]);
  if (signature === applied_signature) return;
  applySettings(await unsealSettings(settings), readSecrets());
  applied_signature = signature;
}

// ── Bot check on the sign-in pages (Cloudflare Turnstile) ───────────────────
// Every sign-in and sign-up asks for it. The widget is made by setUpTurnstile, and is only
// asked for on addresses it was made for, so a new custom domain cannot lock anyone out
// before Process has added it.
const CHECK_FAILED = 'Finish the “I am human” check, then try again.';

// keys that work on this address
function turnstileReady(url) {
  const t = authConfig.turnstile;
  return Boolean(t && t.sitekey && t.secret && t.hosts.includes(url.hostname));
}


// The widget is an invisible one. A site set up earlier has a managed one until Process is pressed
// again: that stays out of sight unless a click is needed, and follows the site's theme.
const TURNSTILE_ATTRS = 'data-size="flexible" data-appearance="interaction-only" data-before-interactive-callback="gdiAsking" data-after-interactive-callback="gdiAsked"';
// a button pressed before the hidden check has finished waits for it, ten seconds at most
const TURNSTILE_SCRIPT = `<script>(function(){
var box=document.querySelector('.cf-turnstile'),going=false,waiting=false;
box.dataset.theme=document.documentElement.getAttribute('data-bs-theme')||'dark';
window.gdiAsking=function(){box.classList.add('is-asking')};
window.gdiAsked=function(){box.classList.remove('is-asking')};
function ready(){var f=document.querySelector('[name="cf-turnstile-response"]');return f&&f.value}
function hold(e,again){
if(going||ready())return;
e.preventDefault();e.stopImmediatePropagation();
if(waiting)return;
waiting=true;
var left=50,t=setInterval(function(){if(ready()||!--left){clearInterval(t);waiting=false;going=true;again();going=false}},200);
}
addEventListener('submit',function(e){var f=e.target,b=e.submitter;hold(e,function(){f.requestSubmit(b)})},true);
addEventListener('click',function(e){var b=e.target.closest('#owner_google,#login-form .gdi-btn-google,#btn-passkey,#admin_passkey');if(b)hold(e,function(){b.click()})},true);
})()</script>`;

function turnstileWidget(url) {
  return turnstileReady(url)
    ? `<div class="cf-turnstile gdi-turnstile" data-sitekey="${escapeHtml(authConfig.turnstile.sitekey)}" ${TURNSTILE_ATTRS}></div>${TURNSTILE_SCRIPT}<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>`
    : '';
}

async function turnstilePassed(request, token) {
  if (!token) return false;
  const body = new URLSearchParams({ secret: authConfig.turnstile.secret, response: String(token) });
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) body.set('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body }).catch(() => null);
  return Boolean(res && res.ok && (await res.json()).success);
}

// Creates the widget, or adds this address to it, with the Cloudflare token.
// Returns a note for the owner when that is not possible; setup goes on without it.
async function setUpTurnstile(settings, secrets, host) {
  const base = `/accounts/${settings.cf_account_id}/challenges/widgets`;
  const hosts = [...new Set([...(settings.turnstile_hosts || []), host])];
  const request = method => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'gdi ' + settings.cf_script_name, domains: hosts, mode: 'invisible' }) });
  try {
    let widget = null;
    if (settings.turnstile_sitekey && secrets.turnstile_secret) {
      widget = await cloudflareApi(CF_API_TOKEN, `${base}/${settings.turnstile_sitekey}`, request('PUT')).catch(() => null);
    }
    if (!widget) {
      widget = await cloudflareApi(CF_API_TOKEN, base, request('POST'));
      settings.turnstile_sitekey = widget.sitekey;
      secrets.turnstile_secret = widget.secret;
    }
    settings.turnstile_hosts = hosts;
    return '';
  } catch (error) {
    return ' The bot check (Turnstile) is not on: ' + error.message + '. Give your API token the permission Account → Turnstile → Edit, then press Process again.';
  }
}

// ── Google is only opened after the bot check ──
// The callback asks for a signed ticket, which is only handed out past the check.
async function oauthTicket() {
  const body = `${Date.now() + 600000}.${randomHex(16)}`;
  return `${body}.${(await genIntegrity('google|' + body)).slice(0, 32)}`;
}

async function ticketHolds(ticket) {
  const [until, nonce, mark] = String(ticket).split('.');
  return Number(until) > Date.now() && checkintegrity((await genIntegrity(`google|${until}.${nonce}`)).slice(0, 32), String(mark));
}

// ── Telegram ────────────────────────────────────────────────────────────────
// Reports to the admin through their own bot. The bot token is a Worker secret:
// the site can use it, and can never show it again.
function telegramConfig(s, secrets) {
  if (!s.telegram || !secrets.telegram_token || !s.telegram_chat_id) return null;
  return { token: secrets.telegram_token, chat: s.telegram_chat_id, signins: Boolean(s.tg_signins), updates: Boolean(s.tg_updates), errors: Boolean(s.tg_errors), daily: Boolean(s.tg_daily), contact: Boolean(s.tg_contact), chats: Boolean(s.tg_chat), uploads: Boolean(s.tg_uploads), links: Boolean(s.tg_link), changes: true };
}

// ── Email, through the admin's own Resend account ───────────────────────────
function emailConfig(s, secrets) {
  const to = (s.email_to || []).length ? s.email_to : s.owner_emails || [];
  if (!s.email || !secrets.resend_key || !s.email_from || !to.length) return null;
  return { key: secrets.resend_key, origin: s.site_origin || s.push_origin || '', to, from: s.email_from, name: s.email_from_name || '', reply: s.email_reply_to || '', signins: Boolean(s.mail_signins), updates: Boolean(s.mail_updates), errors: Boolean(s.mail_errors), daily: Boolean(s.mail_daily), contact: Boolean(s.mail_contact), uploads: Boolean(s.mail_uploads), changes: true };
}

const MAIL_FILES = 5 * 1048576; // turning a file into text costs processor time

// what each kind of report is called, and the colour of its stripe
const MAIL_KINDS = {
  signins: ['Sign-in', '#2563eb'], updates: ['Site update', '#059669'], errors: ['Problem', '#dc2626'],
  daily: ['Daily report', '#7c3aed'], uploads: ['Upload', '#0891b2'], contact: ['New message', '#2563eb'],
  changes: ['Action needed', '#d97706'], test: ['Test', '#2563eb'], access: ['Your access', '#2563eb'],
};

// A report as a letter. Tables and inline styles, because that is what mail programs read.
// Everything is escaped: names and messages were typed by visitors.
function emailHtml(config, kind, text) {
  const [label, colour] = MAIL_KINDS[kind] || MAIL_KINDS.updates;
  const e = value => escapeHtml(String(value));
  const [first, ...rest] = text.split('\n');
  // the emoji that leads a Telegram message is left out here
  const title = first.replace(/^[^\p{L}\p{N}“"]+/u, '') || label;
  const font = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";
  const blocks = [];
  let rows = [], lines = [];
  const flushRows = () => {
    if (rows.length) blocks.push(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 16px;border:1px solid #e5e7eb;border-radius:10px;border-collapse:separate;">${rows.map(([name, value], i) => `<tr><td width="130" style="${font}padding:10px 14px;font-size:13px;color:#6b7280;white-space:nowrap;vertical-align:top;${i ? 'border-top:1px solid #e5e7eb;' : ''}">${e(name)}</td><td style="${font}padding:10px 14px;font-size:14px;color:#111827;word-break:break-word;${i ? 'border-top:1px solid #e5e7eb;' : ''}">${e(value)}</td></tr>`).join('')}</table>`);
    rows = [];
  };
  const flushLines = () => {
    if (lines.length) blocks.push(`<p style="${font}margin:0 0 16px;font-size:15px;line-height:1.6;color:#1f2937;word-break:break-word;">${lines.map(e).join('<br>')}</p>`);
    lines = [];
  };
  for (const line of rest) {
    // "Name: value" and "From …" read better as a table
    const pair = /^(From) (.+)$/.exec(line) || /^(Version) ([\d.]+)$/.exec(line) || /^([A-Z][\w -]{1,30}): (.+)$/.exec(line);
    if (pair) {
      flushLines();
      rows.push([pair[1], pair[2]]);
    } else if (line.trim() && !line.startsWith('↩️')) {
      flushRows();
      lines.push(line);
    } else {
      flushRows();
      flushLines();
    }
  }
  flushRows();
  flushLines();
  const button = config.button || (config.origin && { label: 'Open settings', url: config.origin + '/' + (config.panel || 'admin') });
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(title)}</title></head>
<body style="margin:0;padding:0;background:#f3f4f6;">
<div style="display:none;max-height:0;overflow:hidden;">${e(rest.filter(Boolean).join(' ').slice(0, 120))}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;">
<tr><td style="background:#0b1220;padding:20px 28px;${font}font-size:17px;font-weight:700;color:#ffffff;">${e(authConfig.siteName)}</td></tr>
<tr><td style="height:4px;background:${colour};font-size:0;line-height:0;">&nbsp;</td></tr>
<tr><td style="padding:28px;">
<p style="${font}margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${colour};">${e(label)}</p>
<h1 style="${font}margin:0 0 18px;font-size:21px;line-height:1.35;color:#111827;word-break:break-word;">${e(title)}</h1>
${blocks.join('\n')}
${button ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:8px;"><tr><td style="background:#2563eb;border-radius:10px;"><a href="${e(button.url)}" style="${font}display:inline-block;padding:12px 22px;font-size:14px;font-weight:600;color:#ffffff;text-decoration:none;">${e(button.label)}</a></td></tr></table>
<p style="${font}margin:14px 0 0;font-size:12px;color:#9ca3af;word-break:break-all;">${e(button.url)}</p>` : ''}
</td></tr>
<tr><td style="padding:16px 28px 22px;border-top:1px solid #e5e7eb;${font}font-size:12px;line-height:1.6;color:#9ca3af;">${config.footer ? e(config.footer) : `Sent by ${e(authConfig.siteName)} because email reports are switched on. You can change what is sent under Settings → Email.`}</td></tr>
</table>
</td></tr></table>
</body></html>`;
}

async function sendEmail(config, kind, text, files = []) {
  config = { ...config, panel: await adminPath() };
  const attached = [];
  let size = 0;
  for (const file of files) {
    size += file.size;
    if (size > MAIL_FILES) {
      text += '\n\nNot attached (over 5 MB in all): ' + file.name;
      continue;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
    attached.push({ filename: file.name || 'file', content: btoa(binary) });
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + config.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: config.name ? `${config.name} <${config.from}>` : config.from,
      to: config.to,
      subject: `${authConfig.siteName}: ${text.split('\n')[0]}`.slice(0, 150),
      // the emoji and the Telegram instruction belong to Telegram
      text: text.slice(0, 20000).replace('↩️ Use “Reply” on this message to answer.', 'Answer from Telegram, with “Reply”.') + (config.button ? '\n\n' + config.button.url : ''),
      html: emailHtml(config, kind, text.slice(0, 20000)),
      ...(config.reply ? { reply_to: config.reply } : {}),
      ...(attached.length ? { attachments: attached } : {}),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error('Resend refused: ' + (data.message || res.status));
  return data;
}

// is this kind of report wanted anywhere?
const reports = kind => Boolean(authConfig.telegram?.[kind] || authConfig.email?.[kind]);

async function telegramCall(token, method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) throw new Error('Telegram refused: ' + (data.description || res.status));
  return data.result;
}

// plain text only, so nothing a visitor typed is read as formatting; never breaks the page.
// Answers with the Telegram message when there is one (the chat needs its number).
async function tellAdmin(kind, text, config = authConfig.telegram, mail = authConfig.email, files = []) {
  let sent = false;
  if (config && config[kind]) {
    try {
      sent = await telegramCall(config.token, 'sendMessage', { chat_id: config.chat, text: `${authConfig.siteName}\n${text}`.slice(0, 4000), disable_web_page_preview: true });
    } catch (error) {
      console.log(error.message);
    }
  }
  if (mail && mail[kind]) {
    try {
      await sendEmail(mail, kind, text, files);
      sent = sent || true;
    } catch (error) {
      console.log(error.message);
    }
  }
  return sent;
}

// What a bot may upload: a photo up to 10 MB, anything else up to 50 MB
const PHOTO_LIMIT = 10 * 1048576;
const FILE_LIMIT = 50 * 1048576;
const MAX_FILES = 5;

async function sendAttachment(file, caption, config = authConfig.telegram) {
  const kind = /^image\/(jpeg|png|webp)$/.test(file.type) && file.size <= PHOTO_LIMIT ? 'Photo'
    : file.type === 'video/mp4' ? 'Video' : /^audio\/(mpeg|mp4|x-m4a)$/.test(file.type) ? 'Audio' : 'Document';
  const send = async as => {
    const form = new FormData();
    form.append('chat_id', config.chat);
    form.append('caption', caption.slice(0, 1000));
    form.append(as.toLowerCase(), file, file.name || 'file');
    const res = await fetch(`https://api.telegram.org/bot${config.token}/send${as}`, { method: 'POST', body: form });
    const data = await res.json().catch(() => ({}));
    return Boolean(data.ok) && data.result;
  };
  // a picture Telegram will not take as a photo (very wide, very tall) still goes as a file
  return (await send(kind)) || (kind !== 'Document' && send('Document'));
}

// counted for the daily report, and only when that is switched on
async function countEvent(name) {
  if (!reports('daily') || !DB) return;
  await DB.prepare("INSERT INTO gdi_settings (key, value) VALUES (?1, '1') ON CONFLICT(key) DO UPDATE SET value = CAST(value AS INTEGER) + 1").bind('tg_count:' + name).run().catch(() => {});
}

// trouble: at most one message an hour for each kind
const told = new Map();
async function alertAdmin(kind, text) {
  if (!reports('errors')) return;
  const now = Date.now();
  if (now - (told.get(kind) || 0) < 3600000) return;
  told.set(kind, now);
  try {
    if (now - Number(await dbGet('tg_last:' + kind) || 0) < 3600000) return;
    await dbPut('tg_last:' + kind, String(now));
  } catch (_) { /* the database itself may be what is failing */ }
  await countEvent('problems');
  await tellAdmin('errors', '⚠️ ' + text);
}

// Google says why it refused: limits are worth telling the admin about
async function noticeGoogle(response) {
  if (!response || (response.status !== 403 && response.status !== 429) || !reports('errors')) return;
  const why = await response.clone().text().catch(() => '');
  const found = /(userRateLimitExceeded|rateLimitExceeded|downloadQuotaExceeded|dailyLimitExceeded|sharingRateLimitExceeded|quotaExceeded)/.exec(why);
  if (found) await alertAdmin(found[1], `Google Drive refused a request: ${found[1]}. Files or folders may not open until Google lifts the limit.`);
}

const visitorFrom = request => `${request.headers.get('CF-Connecting-IP') || 'unknown address'} (${request.headers.get('cf-ipcountry') || '??'})`;

async function signedIn(username, how, request) {
  await logEvent(username, 'Signed in', `with ${how} · ${visitorFrom(request)}`);
  await countEvent('signins');
  await tellAdmin('signins', `🔑 Signed in with ${how}: ${username}\nFrom ${visitorFrom(request)}`);
  await notifyUser(username, `🔑 Signed in with ${how}\nFrom ${visitorFrom(request)}\nIf this was not you, change your password.`, 'signin');
}

// once a day: whoever's access ends between two and three days from now
async function remindExpiring() {
  if (!linksOn()) return;
  await membersTable();
  const { results } = await DB.prepare('SELECT username, expires FROM gdi_users WHERE disabled = 0 AND expires > ?1 AND expires <= ?2 LIMIT 200')
    .bind(Date.now() + 2 * DAY, Date.now() + 3 * DAY).all();
  for (const row of results) {
    const day = new Date(row.expires).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    await notifyUser(await unseal(row.username), `⏳ Your access ends on ${day}.`, 'money');
  }
}

async function dailyReport(updateNote) {
  const lines = ['📊 Daily report', 'Version ' + CDN_VERSION];
  if (updateNote) lines.push(updateNote);
  try {
    const res = await fetch('https://www.googleapis.com/drive/v3/about?fields=storageQuota', await new googleDrive(authConfig, 0).requestOptions());
    const q = (await res.json()).storageQuota;
    const gb = n => (Number(n) / 1073741824).toFixed(1) + ' GB';
    if (q) lines.push('Drive storage: ' + gb(q.usage) + (q.limit ? ' of ' + gb(q.limit) : ' used'));
  } catch (error) {
    lines.push('Google Drive could not be reached: ' + error.message);
  }
  if (DB) {
    const count = async name => Number(await dbGet('tg_count:' + name) || 0);
    lines.push(`Since the last report: ${await count('signins')} sign-ins, ${await count('messages')} messages, ${await count('problems')} problems`);
    const links = await DB.prepare('SELECT COUNT(*) AS links, SUM(hits) AS hits FROM gdi_links').first().catch(() => null);
    if (links && links.links) lines.push(`Short links: ${links.links}, opened ${links.hits || 0} times in all`);
  }
  const sent = await tellAdmin('daily', lines.join('\n'));
  if (sent && DB) await DB.prepare("DELETE FROM gdi_settings WHERE key LIKE 'tg_count:%'").run().catch(() => {});
  return sent;
}

// ── Message the admin: /contact ─────────────────────────────────────────────
const contactOpen = url => Boolean(reports('contact') && turnstileReady(url));

async function contact(request, url, user = '') {
  if (!contactOpen(url)) return new Response('Messages are not switched on.', { status: 404 });
  const who = await messenger(user || (authConfig.enable_login ? await cookieUser(request) : ''));
  if (request.method !== 'POST') {
    if (who.why) return contactBlocked(who);
    return new Response(contactPage(authConfig.turnstile.sitekey), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
  }
  if (request.headers.get('origin') !== url.origin) return jsonReply({ ok: false, message: 'Wrong origin.' }, 403);
  if (who.why) return jsonReply({ ok: false, message: who.why }, 403);
  // refused before it is read: files together may not pass the bot's limit
  if (Number(request.headers.get('Content-Length')) > FILE_LIMIT + 65536) return jsonReply({ ok: false, message: 'The files are too large. 50 MB in all at most.' }, 413);
  const form = await request.formData().catch(() => null);
  if (!form) return jsonReply({ ok: false, message: 'The message could not be read.' }, 400);
  const sent = Object.fromEntries(['name', 'reply', 'message', 'turnstile'].map(key => [key, String(form.get(key) || '')]));
  const files = form.getAll('files').filter(f => typeof f !== 'string' && f.size);
  if (files.length > MAX_FILES) return jsonReply({ ok: false, message: `Attach at most ${MAX_FILES} files.` }, 400);
  if (files.reduce((sum, f) => sum + f.size, 0) > FILE_LIMIT) return jsonReply({ ok: false, message: 'The files are too large. 50 MB in all at most.' }, 413);
  const message = sent.message.trim().slice(0, 1500);
  if (message.length < (user ? 1 : 3) && !(user && files.length)) return jsonReply({ ok: false, message: 'Write your message first.' }, 400);
  if (!(await turnstilePassed(request, sent.turnstile))) return jsonReply({ ok: false, message: CHECK_FAILED }, 401);
  const attempt = await countAttempt(lockKey('message', request));
  if (attempt.fails > (user ? CHAT_LIMIT : LOCK_AFTER)) return jsonReply({ ok: false, message: 'That is a lot of messages. Try again in 15 minutes.' }, 429);
  const line = value => String(value || '').replace(/\s+/g, ' ').trim().slice(0, 100);
  const from = who.user || line(sent.name) || 'a visitor';
  const reach = [who.email, who.linked && 'Telegram linked', line(sent.reply)].filter(Boolean).join(', ');
  const delivered = await tellAdmin('contact', user
    ? `💬 ${line(user)}\nFrom ${visitorFrom(request)}\n\n${message}\n\n↩️ Use “Reply” on this message to answer.`
    : `✉️ Message from ${line(from)}${line(sent.name) ? ` (${line(sent.name)})` : ''}${reach ? `\nReply to: ${reach}` : ''}\nFrom ${visitorFrom(request)}\n\n${message}`, authConfig.telegram, authConfig.email, files);
  if (!delivered) return jsonReply({ ok: false, message: 'The message could not be delivered. Try again later.' }, 502);
  await countEvent('messages');
  const keep = async (body, name) => {
    await DB.prepare('INSERT INTO gdi_chat (user, from_admin, body, file_name, at) VALUES (?1, 0, ?2, ?3, ?4)')
      .bind(await sealKey(user), await seal(body), name && await seal(name), Date.now()).run();
  };
  if (user) {
    await chatTables();
    if (delivered.message_id) await rememberMessage(delivered, await sealKey(user));
    if (message) await keep(message, null);
  }
  const lost = [];
  // by email they went with the message itself
  for (const [i, file] of (authConfig.telegram?.contact ? files : []).entries()) {
    const passed = await sendAttachment(file, `File ${i + 1} of ${files.length} from ${line(from)}`).catch(() => false);
    if (!passed) lost.push(file.name);
    else if (user) {
      await rememberMessage(passed, await sealKey(user));
      await keep('', String(file.name || 'file').slice(0, 200));
    }
  }
  if (lost.length) return jsonReply({ ok: false, message: 'Your message was sent, but not: ' + lost.join(', ') }, 502);
  return jsonReply({ ok: true, message: 'Sent. Thank you.' });
}

// ── Two-way chat: /chat, for signed-in users ────────────────────────────────
// A user's message goes to the admin on Telegram. The admin answers with
// Telegram's "Reply" on it; the webhook finds who it was for and keeps the
// answer in D1. A message that is not a reply names nobody, and is dropped.
const CHAT_LIMIT = 30; // messages in 15 minutes
const CHAT_KEEP = 90 * 86400000;
const chatOn = url => Boolean(DB && authConfig.enable_login && authConfig.telegram?.chats && authConfig.telegram.contact && turnstileReady(url));

async function chatTables() {
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_chat (id INTEGER PRIMARY KEY AUTOINCREMENT, user TEXT NOT NULL, from_admin INTEGER NOT NULL, body TEXT NOT NULL, file TEXT, file_name TEXT, file_type TEXT, at INTEGER NOT NULL)').run();
  // which user each message in the admin's Telegram chat belongs to
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_chat_ids (tg TEXT PRIMARY KEY, user TEXT NOT NULL, at INTEGER NOT NULL)').run();
}

const rememberMessage = (message, user) => DB.prepare('INSERT OR IGNORE INTO gdi_chat_ids (tg, user, at) VALUES (?1, ?2, ?3)')
  .bind(`${authConfig.telegram.chat}:${message.message_id}`, user, Date.now()).run();

// only Telegram knows this: it sends it back with every update
async function webhookSecret(token) {
  return toBase64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('gdi-webhook|' + token))));
}

const wantsWebhook = (config, requests) => Boolean(config && ((config.chats && config.contact) || config.links || requests));

async function setWebhook(config, origin, requests = authConfig.access_requests) {
  if (wantsWebhook(config, requests)) {
    await telegramCall(config.token, 'setWebhook', { url: origin + '/telegram/webhook', secret_token: await webhookSecret(config.token), allowed_updates: ['message', 'callback_query'] });
  }
}

async function telegramWebhook(request, url) {
  if (!(chatOn(url) || linksOn() || (authConfig.telegram && requestsOpen(url))) || request.headers.get('X-Telegram-Bot-Api-Secret-Token') !== await webhookSecret(authConfig.telegram.token)) {
    return new Response('Not found.', { status: 404 });
  }
  // anything else is answered with 200, or Telegram would send it again and again
  const done = new Response('ok');
  const { message, callback_query } = await request.json().catch(() => ({}));
  if (callback_query) {
    await telegramButton(url, callback_query);
    return done;
  }
  if (await linkMessage(message)) return done;
  if (!chatOn(url)) return done;
  const asked = message?.reply_to_message;
  if (!asked || String(message.chat.id) !== authConfig.telegram.chat) return done;
  await chatTables();
  const found = await DB.prepare('SELECT user FROM gdi_chat_ids WHERE tg = ?').bind(`${authConfig.telegram.chat}:${asked.message_id}`).first();
  if (!found) return done;
  const photo = message.photo && message.photo[message.photo.length - 1];
  const file = photo || message.document || message.video || message.audio || message.voice;
  const body = String(message.text || message.caption || '').slice(0, 4000);
  if (!body && !file) return done;
  // the same update sent twice is kept once
  if (!(await rememberMessage(message, found.user)).meta.changes) return done;
  const type = photo ? 'image/jpeg' : file?.mime_type || '';
  const name = file ? String(file.file_name || (photo ? 'photo.jpg' : message.voice ? 'voice.ogg' : 'file')).slice(0, 200) : null;
  await DB.prepare('INSERT INTO gdi_chat (user, from_admin, body, file, file_name, file_type, at) VALUES (?1, 1, ?2, ?3, ?4, ?5, ?6)')
    .bind(found.user, await seal(body), file ? await seal(file.file_id) : null, name && await seal(name), type, Date.now()).run();
  await notifyUser(await unseal(found.user), '💬 The admin answered your message. Open the site to read it.', 'reply');
  return done;
}

// a file the admin replied with, for the user it was meant for only
async function chatFile(url, user) {
  const id = Number(url.pathname.slice('/chat/file/'.length));
  const row = await DB.prepare('SELECT file, file_name, file_type FROM gdi_chat WHERE id = ?1 AND user IN (?2, ?3)').bind(id || 0, ...(await either(user))).first();
  if (!row || !row.file) return new Response('Not found.', { status: 404 });
  row.file = await unseal(row.file);
  row.file_name = await unseal(row.file_name);
  const token = authConfig.telegram.token;
  let found;
  try {
    found = await telegramCall(token, 'getFile', { file_id: row.file });
  } catch (_) {
    return new Response('This file can no longer be fetched. Files over 20 MB cannot be passed on by a bot.', { status: 502 });
  }
  const res = await fetch(`https://api.telegram.org/file/bot${token}/${found.file_path}`);
  if (!res.ok) return new Response('This file can no longer be fetched.', { status: 502 });
  const picture = /^image\/(jpeg|png|webp|gif)$/.test(row.file_type);
  return new Response(res.body, { headers: {
    'Content-Type': picture ? row.file_type : 'application/octet-stream',
    'Content-Disposition': `${picture ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(row.file_name)}`,
    'Cache-Control': 'private, max-age=86400',
    'X-Content-Type-Options': 'nosniff',
  } });
}

async function chat(request, url, user) {
  if (!user || !chatOn(url)) return new Response('Chat is not switched on.', { status: 404 });
  await chatTables();
  if (url.pathname === '/chat/messages') {
    const after = Number(url.searchParams.get('after')) || 0;
    const { results } = await DB.prepare('SELECT id, from_admin, body, file_name, file_type, at FROM gdi_chat WHERE user IN (?1, ?3) AND id > ?2 ORDER BY id DESC LIMIT 100').bind(await sealKey(user), after, (await either(user))[1]).all();
    for (const row of results) {
      row.body = await unseal(row.body);
      row.file_name = await unseal(row.file_name);
    }
    return jsonReply({ messages: results.reverse() });
  }
  if (url.pathname.startsWith('/chat/file/')) return chatFile(url, user);
  if (request.method === 'POST') return contact(request, url, user);
  const who = await messenger(user);
  if (who.why) return contactBlocked(who);
  return new Response(chatPage(authConfig.turnstile.sitekey), { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}

// the pages that stand on their own follow the theme chosen on the site
const THEME_SCRIPT = "<script>try{document.documentElement.setAttribute('data-bs-theme',localStorage.getItem('gdi-theme')||'dark')}catch(_){}</script>";

function chatPage(sitekey) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chat with the admin</title>
${THEME_SCRIPT}
<style>
html,body{margin:0;height:100%}body{display:flex;flex-direction:column;background:#0b1120;color:#e8eefc;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
h1{font-size:18px;margin:0;padding:18px 60px 14px 18px;border-bottom:1px solid #27365a}
#thread{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:14px;scrollbar-width:thin;scrollbar-color:#27365a transparent}
.empty{margin:auto;color:#9aa8c7;text-align:center;padding:0 20px}
.msg{max-width:82%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;overflow-wrap:anywhere;animation:in .25s ease}
.me{align-self:flex-end;background:#2f6fe4;color:#fff;border-bottom-right-radius:4px}.them{align-self:flex-start;background:#172340;border-bottom-left-radius:4px}
.msg img{display:block;max-width:100%;max-height:220px;border-radius:8px}.msg a{color:inherit}
time{display:block;font-size:11px;opacity:.7;text-align:right}
@keyframes in{from{opacity:0;transform:translateY(8px)}}@media (prefers-reduced-motion:reduce){.msg{animation:none}}
form{padding:10px 14px 14px;border-top:1px solid #27365a}
.row{display:flex;gap:8px;align-items:flex-end}
textarea{flex:1;min-width:0;min-height:44px;max-height:110px;box-sizing:border-box;padding:10px 12px;border:1px solid #27365a;border-radius:10px;background:#111a2e;color:inherit;font:inherit;resize:none}
textarea:focus,.clip:focus-within{outline:2px solid #4b8dff;outline-offset:1px}
button,.clip{min-height:44px;min-width:44px;border:0;border-radius:10px;background:#2f6fe4;color:#fff;font:600 15px/1 inherit;cursor:pointer;padding:0 14px}button:disabled{opacity:.6;cursor:default}
.clip{display:flex;align-items:center;justify-content:center;background:#172340;padding:0;font-size:20px;position:relative}.clip input{position:absolute;inset:0;opacity:0;cursor:pointer}
.check{margin-top:8px}#say{min-height:1.4em;margin:6px 0 0;font-size:13px;color:#9aa8c7;text-align:center;overflow-wrap:anywhere}
[data-bs-theme=light] body{background:#eef3fb;color:#0f1b30}[data-bs-theme=light] h1,[data-bs-theme=light] form{border-color:#d8e2f1}
[data-bs-theme=light] .them,[data-bs-theme=light] .clip{background:#fff;color:#0f1b30;box-shadow:0 0 0 1px #d8e2f1 inset}[data-bs-theme=light] textarea{background:#fff;border-color:#c3d2ea}
[data-bs-theme=light] .empty,[data-bs-theme=light] #say{color:#4d5c75}[data-bs-theme=light] #thread{scrollbar-color:#c3d2ea transparent}
</style></head><body>
<h1>Chat with the admin</h1>
<div id="thread" aria-live="polite"><p class="empty">Write to the admin. The answer appears here.</p></div>
<form id="form"><div class="row">
<label class="clip" title="Attach photos or files">📎<input id="files" type="file" multiple aria-label="Attach photos or files"></label>
<textarea id="message" rows="1" maxlength="1500" placeholder="Message" aria-label="Message"></textarea>
<button id="send">Send</button></div>
<div class="check"><div class="cf-turnstile" data-sitekey="${escapeHtml(sitekey)}" ${TURNSTILE_ATTRS}></div></div>
${TURNSTILE_SCRIPT}
<p id="say" role="status"></p></form>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<script>
var last = 0, busy = false;
var $ = function (id) { return document.getElementById(id); };
function add(m) {
  if (m.id <= last) return;
  last = m.id;
  var thread = $('thread'), empty = thread.querySelector('.empty');
  if (empty) empty.remove();
  var box = document.createElement('div');
  box.className = 'msg ' + (m.from_admin ? 'them' : 'me');
  if (m.file_name && m.from_admin) {
    var link = document.createElement('a');
    link.href = '/chat/file/' + m.id;
    link.target = '_blank';
    link.rel = 'noopener';
    if (/^image\\/(jpeg|png|webp|gif)$/.test(m.file_type)) {
      var img = document.createElement('img');
      img.src = link.href;
      img.alt = m.file_name;
      link.appendChild(img);
    } else {
      link.textContent = '📄 ' + m.file_name;
      link.setAttribute('download', m.file_name);
    }
    box.appendChild(link);
  }
  box.appendChild(document.createTextNode((m.file_name && !m.from_admin ? '📎 ' + m.file_name + (m.body ? String.fromCharCode(10) : '') : '') + m.body));
  var time = document.createElement('time');
  time.textContent = new Date(m.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });
  box.appendChild(time);
  thread.appendChild(box);
  thread.scrollTop = thread.scrollHeight;
}
function load() {
  if (busy || document.hidden) return;
  busy = true;
  return fetch('/chat/messages?after=' + last)
    .then(function (r) { return r.json(); })
    .then(function (res) {
      (res.messages || []).forEach(add);
      try { localStorage.setItem('gdi-chat-seen', last); } catch (_) {}
    })
    .catch(function () {})
    .then(function () { busy = false; });
}
load();
setInterval(load, 8000);
$('files').addEventListener('change', function () {
  $('say').textContent = Array.prototype.map.call(this.files, function (f) { return f.name; }).join(', ');
});
$('message').addEventListener('keydown', function (e) {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('form').requestSubmit(); }
});
$('form').addEventListener('submit', function (e) {
  e.preventDefault();
  var say = $('say'), button = $('send');
  var check = document.querySelector('[name="cf-turnstile-response"]');
  var files = Array.prototype.slice.call($('files').files);
  if (button.disabled || (!$('message').value.trim() && !files.length)) return;
  if (!check || !check.value) { say.textContent = 'Wait for the check below to finish.'; return; }
  if (files.length > 5) { say.textContent = 'Attach at most 5 files.'; return; }
  if (files.reduce(function (sum, f) { return sum + f.size; }, 0) > 50 * 1048576) { say.textContent = 'The files are too large. 50 MB in all at most.'; return; }
  var body = new FormData();
  body.append('message', $('message').value);
  body.append('turnstile', check.value);
  files.forEach(function (f) { body.append('files', f); });
  button.disabled = true;
  say.textContent = files.length ? 'Uploading…' : 'Sending…';
  fetch('/chat', { method: 'POST', body: body })
    .then(function (r) { return r.json(); })
    .then(function (res) {
      say.textContent = res.ok ? '' : res.message;
      if (res.ok) {
        $('message').value = '';
        $('files').value = '';
      }
      return load();
    })
    .catch(function () { say.textContent = 'The message could not be sent.'; })
    .then(function () { button.disabled = false; if (window.turnstile) turnstile.reset(); });
});
</script></body></html>`;
}

function contactPage(sitekey) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Message the admin</title>
${THEME_SCRIPT}
<style>
html,body{margin:0;min-height:100%}body{display:flex;justify-content:center;align-items:flex-start;padding:22px;box-sizing:border-box;background:#0b1120;color:#e8eefc;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
form{width:100%;max-width:420px}h1{font-size:19px;margin:0 0 14px}label{display:block;margin:12px 0 4px;font-size:13px;color:#9aa8c7}
input,textarea{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #27365a;border-radius:10px;background:#111a2e;color:inherit;font:inherit}
textarea{min-height:110px;resize:vertical}input:focus,textarea:focus{outline:2px solid #4b8dff;outline-offset:1px}
.check{margin:14px 0}button{width:100%;min-height:46px;border:0;border-radius:10px;background:#2f6fe4;color:#fff;font:600 15px/1 inherit;cursor:pointer}button:disabled{opacity:.6;cursor:default}
#say{min-height:1.5em;margin:10px 0 0;text-align:center}
input[type=file]{padding:8px}input::file-selector-button{margin-right:10px;padding:8px 14px;border:1px solid #27365a;border-radius:8px;background:#172340;color:inherit;font:600 14px/1.2 inherit;cursor:pointer}
input::placeholder{color:#8496b4;opacity:1}
[data-bs-theme=light] body{background:#eef3fb;color:#0f1b30}[data-bs-theme=light] label{color:#4d5c75}
[data-bs-theme=light] input,[data-bs-theme=light] textarea{background:#fff;border-color:#c3d2ea}
[data-bs-theme=light] input::placeholder{color:#63728a}[data-bs-theme=light] input::file-selector-button{background:#e2eeff;border-color:#c3d2ea}
</style></head><body>
<form id="form"><h1>Message the admin</h1>
<label for="name">Your name (optional)</label><input id="name" maxlength="100" autocomplete="name">
<label for="reply">How to reach you (optional)</label><input id="reply" maxlength="100" placeholder="Email, phone or Telegram">
<label for="message">Message</label><textarea id="message" maxlength="1500" required></textarea>
<label for="files">Photos or files (optional, up to 5, 50 MB in all)</label><input id="files" type="file" multiple>
<div class="check"><div class="cf-turnstile" data-sitekey="${escapeHtml(sitekey)}" ${TURNSTILE_ATTRS}></div></div>
${TURNSTILE_SCRIPT}
<button id="send">Send</button><p id="say" role="status"></p></form>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<script>
document.getElementById('form').addEventListener('submit', function (e) {
  e.preventDefault();
  var say = document.getElementById('say'), button = document.getElementById('send');
  var value = function (id) { return document.getElementById(id).value; };
  var check = document.querySelector('[name="cf-turnstile-response"]');
  if (!check || !check.value) { say.textContent = 'Wait for the check above to finish.'; return; }
  var files = Array.prototype.slice.call(document.getElementById('files').files);
  if (files.length > 5) { say.textContent = 'Attach at most 5 files.'; return; }
  if (files.reduce(function (sum, f) { return sum + f.size; }, 0) > 50 * 1048576) { say.textContent = 'The files are too large. 50 MB in all at most.'; return; }
  var body = new FormData();
  body.append('name', value('name'));
  body.append('reply', value('reply'));
  body.append('message', value('message'));
  body.append('turnstile', check.value);
  files.forEach(function (f) { body.append('files', f); });
  button.disabled = true;
  say.textContent = files.length ? 'Uploading…' : 'Sending…';
  fetch('/contact', { method: 'POST', body: body })
    .then(function (r) { return r.json(); })
    .then(function (res) {
      say.textContent = res.message;
      if (res.ok) {
        document.getElementById('message').value = '';
        document.getElementById('files').value = '';
      }
    })
    .catch(function () { say.textContent = 'The message could not be sent.'; })
    .then(function () { button.disabled = false; if (window.turnstile) turnstile.reset(); });
});
</script></body></html>`;
}

// ── Push notifications ──────────────────────────────────────────────────────
// Web Push done with the Worker's own keys (VAPID, RFC 8292) and encryption
// (RFC 8291): no outside service. Subscribers and messages are kept in D1, and
// the cron job sends them in small batches, within the free plan's limits.
const PUSH_BATCH = 10;
const EVERY_MINUTE = '* * * * *';
const DAILY = '17 3 * * *';
// browsers' own push services: nothing else is ever posted to
const PUSH_HOSTS = /^(fcm\.googleapis\.com|android\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w-]+\.push\.apple\.com|web\.push\.apple\.com|[\w-]+\.notify\.windows\.com)$/;
const textBytes = text => new TextEncoder().encode(text);
const joinBytes = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  parts.reduce((at, p) => { out.set(p, at); return at + p.length; }, 0);
  return out;
};

async function newVapidKeys() {
  const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
  return { publicKey: toBase64Url(new Uint8Array(await crypto.subtle.exportKey('raw', pair.publicKey))), jwk: await crypto.subtle.exportKey('jwk', pair.privateKey) };
}

async function hkdf(salt, secret, info, length) {
  const key = await crypto.subtle.importKey('raw', secret, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}

// only the subscriber's browser can read it
async function encryptPush(subscription, payload) {
  const theirs = fromBase64Url(subscription.p256dh);
  const ours = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const oursPublic = new Uint8Array(await crypto.subtle.exportKey('raw', ours.publicKey));
  const theirKey = await crypto.subtle.importKey('raw', theirs, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: theirKey }, ours.privateKey, 256));
  const secret = await hkdf(fromBase64Url(subscription.auth), shared, joinBytes(textBytes('WebPush: info\0'), theirs, oursPublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, secret, textBytes('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const nonce = await hkdf(salt, secret, textBytes('Content-Encoding: nonce\0'), 12);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, joinBytes(textBytes(payload), new Uint8Array([2]))));
  return joinBytes(salt, new Uint8Array([0, 0, 16, 0, oursPublic.length]), oursPublic, sealed);
}

async function vapidHeader(endpoint, vapid, subject, signed) {
  const audience = new URL(endpoint).origin;
  if (!signed.has(audience)) {
    const part = value => toBase64Url(textBytes(JSON.stringify(value)));
    const unsigned = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: audience, exp: Math.floor(Date.now() / 1000) + 43200, sub: subject })}`;
    const key = await crypto.subtle.importKey('jwk', vapid.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    const signature = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, textBytes(unsigned)));
    signed.set(audience, `vapid t=${unsigned}.${toBase64Url(signature)}, k=${vapid.publicKey}`);
  }
  return signed.get(audience);
}

async function pushTables() {
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_push_subs (id INTEGER PRIMARY KEY AUTOINCREMENT, endpoint TEXT NOT NULL UNIQUE, p256dh TEXT NOT NULL, auth TEXT NOT NULL, created INTEGER NOT NULL)').run();
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_push_msgs (id INTEGER PRIMARY KEY AUTOINCREMENT, payload TEXT NOT NULL, image TEXT, send_at INTEGER NOT NULL, cursor INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL DEFAULT 0, failed INTEGER NOT NULL DEFAULT 0, done INTEGER NOT NULL DEFAULT 0)').run();
}

// one batch of the oldest message that is due
async function sendDuePushes() {
  const vapid = readSecrets().vapid;
  if (!authConfig.push || !DB || !vapid) return;
  await pushTables();
  const message = await DB.prepare('SELECT id, payload, cursor FROM gdi_push_msgs WHERE done = 0 AND send_at <= ? ORDER BY send_at LIMIT 1').bind(Date.now()).first();
  if (!message) return;
  const { results } = await DB.prepare('SELECT id, endpoint, p256dh, auth FROM gdi_push_subs WHERE id > ? ORDER BY id LIMIT ?').bind(message.cursor, PUSH_BATCH).all();
  const last = results.length ? results[results.length - 1].id : message.cursor;
  // taken before sending, so two runs at once never send the same batch twice
  const taken = await DB.prepare('UPDATE gdi_push_msgs SET cursor = ?1, done = ?2 WHERE id = ?3 AND cursor = ?4 AND done = 0').bind(last, results.length < PUSH_BATCH ? 1 : 0, message.id, message.cursor).run();
  if (!taken.meta.changes) return;
  const signed = new Map();
  const payload = await unseal(message.payload);
  let sent = 0, failed = 0;
  for (const subscription of results) {
    try {
      for (const key of ['endpoint', 'p256dh', 'auth']) subscription[key] = await unseal(subscription[key]);
      const res = await fetch(subscription.endpoint, {
        method: 'POST',
        headers: { Authorization: await vapidHeader(subscription.endpoint, vapid, authConfig.push_origin, signed), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400' },
        body: await encryptPush(subscription, payload),
      });
      if (res.ok) sent++;
      else {
        failed++;
        // the browser has dropped this subscription
        if (res.status === 404 || res.status === 410) await DB.prepare('DELETE FROM gdi_push_subs WHERE id = ?').bind(subscription.id).run();
      }
    } catch (error) {
      console.log(error.message);
      failed++;
    }
  }
  await DB.prepare('UPDATE gdi_push_msgs SET sent = sent + ?1, failed = failed + ?2 WHERE id = ?3').bind(sent, failed, message.id).run();
}

async function pushSubscribe(request, url) {
  const no = (message, status = 400) => jsonReply({ ok: false, message }, status);
  if (!authConfig.push || !DB) return no('Notifications are not switched on.', 404);
  if (request.headers.get('origin') !== url.origin) return no('Wrong origin.', 403);
  const sent = await request.json().catch(() => ({}));
  let endpoint;
  try {
    endpoint = new URL(sent.endpoint);
  } catch (_) {
    return no('Not a subscription.');
  }
  if (endpoint.protocol !== 'https:' || !PUSH_HOSTS.test(endpoint.hostname) || endpoint.href.length > 1000) return no('Not a browser push service.');
  await pushTables();
  if (url.pathname === '/push/unsubscribe') {
    await DB.prepare('DELETE FROM gdi_push_subs WHERE endpoint IN (?, ?)').bind(...(await either(endpoint.href))).run();
    return jsonReply({ ok: true });
  }
  const { p256dh, auth } = sent.keys || {};
  if (!/^[\w-]{87}=?$/.test(p256dh) || !/^[\w-]{22}(==)?$/.test(auth)) return no('Not a subscription.');
  const have = await DB.prepare('SELECT COUNT(*) AS n FROM gdi_push_subs').first();
  if (have.n >= 20000) return no('No more subscribers can be taken.', 503);
  await DB.prepare('INSERT INTO gdi_push_subs (endpoint, p256dh, auth, created) VALUES (?1, ?2, ?3, ?4) ON CONFLICT(endpoint) DO UPDATE SET p256dh = ?2, auth = ?3')
    .bind(await sealKey(endpoint.href), await seal(p256dh), await seal(auth), Date.now()).run();
  // the same browser, written down before there was a key
  if (await dataKeys()) await DB.prepare('DELETE FROM gdi_push_subs WHERE endpoint = ?').bind(endpoint.href).run();
  return jsonReply({ ok: true });
}

// a picture uploaded with a notification; the push service and every subscriber must reach it
async function pushImage(url) {
  const id = Number(url.pathname.slice('/push/image/'.length));
  const row = DB && id ? await DB.prepare('SELECT image FROM gdi_push_msgs WHERE id = ?').bind(id).first().catch(() => null) : null;
  if (!row || !row.image) return new Response('Not found.', { status: 404 });
  return new Response(Uint8Array.from(atob(await unseal(row.image)), c => c.charCodeAt(0)), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff' } });
}

async function createPush(form, url) {
  const title = cleanText(form.title, 100);
  if (!title) throw new Error('Give the notification a title.');
  const link = value => {
    const text = String(value || '').trim().slice(0, 500);
    if (!text) return '';
    if (text.startsWith('/') && !text.startsWith('//')) return url.origin + text;
    if (!/^https:\/\//i.test(text)) throw new Error('Links must start with https:// or /.');
    return text;
  };
  const picture = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(form.picture || ''));
  if (picture && picture[1].length > 900000) throw new Error('That picture is too large.');
  const actions = [], links = {};
  (Array.isArray(form.buttons) ? form.buttons : []).slice(0, 2).forEach((b, i) => {
    const label = cleanText(b.label, 30);
    if (!label) return;
    actions.push({ action: 'b' + i, title: label });
    links['b' + i] = link(b.url) || url.origin + '/';
  });
  const payload = { title, body: String(form.body || '').trim().slice(0, 500), url: link(form.url) || url.origin + '/', image: link(form.image), icon: uiConfig.favicon, actions, links, sticky: Boolean(form.sticky), silent: Boolean(form.silent) };
  // a push message holds about 4 KB
  if (textBytes(JSON.stringify(payload)).length > 3000) throw new Error('Too long: shorten the message or the links.');
  const at = Number(form.at) > Date.now() ? Number(form.at) : Date.now();
  await pushTables();
  const row = await DB.prepare('INSERT INTO gdi_push_msgs (payload, image, send_at) VALUES (?1, ?2, ?3) RETURNING id').bind(await seal(JSON.stringify(payload)), picture ? await seal(picture[1]) : null, at).first();
  payload.tag = 'gdi-' + row.id;
  if (picture) payload.image = `${url.origin}/push/image/${row.id}`;
  await DB.prepare('UPDATE gdi_push_msgs SET payload = ?1 WHERE id = ?2').bind(await seal(JSON.stringify(payload)), row.id).run();
  return at;
}

// added to the service worker, so it can show what arrives
const PUSH_WORKER = `
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data.json(); } catch (_) { d = { title: 'Notification' }; }
  e.waitUntil(self.registration.showNotification(d.title, { body: d.body, icon: d.icon, image: d.image || undefined, tag: d.tag, actions: d.actions || [], requireInteraction: !!d.sticky, silent: !!d.silent, data: { url: d.url, links: d.links || {} } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var data = e.notification.data || {};
  e.waitUntil(self.clients.openWindow((data.links && data.links[e.action]) || data.url || '/'));
});
`;

// ── Members and roles ───────────────────────────────────────────────────────
// Members, roles and the signup window live in D1, so a change counts at once,
// without pressing Process. The admin account and the addresses listed as the
// owner's can do everything. Everything a role forbids is refused here, by the
// Worker; the pages only leave out what would be refused.
const FILE_KINDS = ['images', 'video', 'audio', 'documents', 'archives', 'other'];
const ROLE_FLAGS = ['download', 'upload_file', 'upload_link', 'share', 'bound', 'manage_members', 'send_push', 'remove', 'publish', 'organise'];
const ROLE_CACHE = 15000;

function builtInRoles() {
  const role = (name, on) => ({ name, drives: 'all', types: 'all', daily_downloads: 0, ...Object.fromEntries(ROLE_FLAGS.map(flag => [flag, on.includes(flag)])) });
  return {
    owner: role('Owner', ROLE_FLAGS.filter(flag => flag !== 'bound')),
    manager: role('Manager', ['download', 'upload_file', 'upload_link', 'share', 'manage_members', 'send_push']),
    // who may upload was two switches before there were roles
    member: role('Member', ['download', 'share', ...(authConfig.upload_users ? ['upload_file'] : []), ...(authConfig.upload_links ? ['upload_link'] : [])]),
    viewer: role('Viewer (names and details only)', []),
    public: role('Public (not signed in)', []),
  };
}

const BAKE_MOST = 5000; // people written into the script; the rest are read from D1
let baked_people = null;

let members_state = { at: 0, roles: {}, signup: null, people: new Map() };

async function membersTable() {
  await DB.prepare("CREATE TABLE IF NOT EXISTS gdi_users (username TEXT PRIMARY KEY, salt TEXT NOT NULL DEFAULT '', hash TEXT NOT NULL DEFAULT '', role TEXT NOT NULL, expires INTEGER NOT NULL DEFAULT 0, disabled INTEGER NOT NULL DEFAULT 0, created INTEGER NOT NULL, source TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', low TEXT NOT NULL DEFAULT '')").run();
}

// roles and the signup window as they are in D1 right now
async function storedMembers() {
  return { roles: JSON.parse(await dbGet('roles') || '{}'), signup: JSON.parse(await dbGet('signup') || 'null') };
}

// what requests are served by: the copy in the script, or D1 every few seconds
async function loadMembers() {
  if (EMBEDDED_MEMBERS) {
    members_state.roles = EMBEDDED_MEMBERS.roles;
    members_state.signup = EMBEDDED_MEMBERS.signup;
    return;
  }
  if (!DB || Date.now() - members_state.at < ROLE_CACHE) return;
  try {
    members_state = { at: Date.now(), ...(await storedMembers()), people: new Map() };
  } catch (error) {
    console.log(error.message);
  }
}

function allRoles(changed = members_state.roles) {
  const roles = builtInRoles();
  for (const [id, role] of Object.entries(changed)) {
    if (id !== 'owner') roles[id] = { ...(roles[id] || {}), ...role };
  }
  return roles;
}

// fresh: read D1 even for someone written into the script (signing in, anything that changes things)
async function memberRow(username, fresh) {
  if (!DB || !username) return null;
  if (!fresh && EMBEDDED_MEMBERS) {
    baked_people = baked_people || new Map(EMBEDDED_MEMBERS.people.map(([name, role, expires, disabled]) => [name, { username: name, role, expires, disabled }]));
    const [sealed, open] = await either(username);
    const baked = baked_people.get(sealed) || baked_people.get(open);
    if (baked && activeRow(baked)) return { ...baked, username };
  }
  const kept = members_state.people.get(username);
  if (!fresh && kept && Date.now() - kept.at < ROLE_CACHE) return kept.row;
  const found = await DB.prepare('SELECT username, salt, hash, role, expires, disabled FROM gdi_users WHERE username IN (?, ?)').bind(...(await either(username))).first().catch(() => null);
  // the password's hash is sealed too: without the key there is nothing to guess against
  const row = found && { ...found, username, hash: await unseal(found.hash) };
  if (members_state.people.size > 500) members_state.people.clear();
  members_state.people.set(username, { row, at: Date.now() });
  return row;
}

// something about members changed: remember it, and say once that the code is behind
async function membersChanged() {
  const before = Number(await dbGet('members_rev') || 0);
  await dbPut('members_rev', String(Math.max(Date.now(), before + 1)));
  members_state.at = 0;
  members_state.people.clear();
  if (EMBEDDED_MEMBERS && before <= EMBEDDED_MEMBERS.rev) {
    await tellAdmin('changes', '📝 Members or roles changed. They are written into the Worker at the next daily run, or now with “Update code” in Settings. Until then, someone removed or switched off cannot sign in again, but a browser already signed in still sees the site as before.');
  }
}

// what waits to be written into the script
async function changesWaiting(settings) {
  return {
    members: Number(await dbGet('members_rev') || 0) > Number(EMBEDDED_MEMBERS?.rev || 0),
    settings: Boolean(EMBEDDED_CONFIG && settings.rev > (EMBEDDED_CONFIG.rev || 0)),
  };
}

// read for writing into a script
async function membersSnapshot() {
  const rev = DB && Number(await dbGet('members_rev') || 0);
  if (!rev) return null;
  await membersTable();
  const { results } = await DB.prepare('SELECT username, role, expires, disabled FROM gdi_users ORDER BY created LIMIT ?').bind(BAKE_MOST).all();
  return { rev, ...(await storedMembers()), people: await Promise.all(results.map(async r => [r.username.startsWith(SEALED) ? r.username : await sealKey(r.username), r.role, r.expires, r.disabled])) };
}

const isOwnerEmail = user => authConfig.owner_emails.includes(user);
const activeRow = row => !row.disabled && (!row.expires || row.expires > Date.now());

// may this name use the site at all? A row in the database has the last word.
async function userExists(username, fresh) {
  if (isSiteAdmin(username) || isOwnerEmail(username)) return true;
  const row = await memberRow(username, fresh);
  if (row) return activeRow(row);
  return authConfig.users_list.some(u => u.username === username);
}

// who is asking, and what they may do
async function principalFor(user, fresh) {
  const roles = fresh && DB ? allRoles((await storedMembers()).roles) : allRoles();
  // a site without sign-in gives everyone what it always did
  if (!authConfig.enable_login) return { user: '', role: { ...roles.owner, upload_file: false, upload_link: false, manage_members: false, send_push: false } };
  if (!user) return { user: '', role: roles.public };
  if (isSiteAdmin(user)) return { user, owner: true, role: roles.owner };
  const row = await memberRow(user, fresh);
  if (row && !activeRow(row)) return { user: '', role: roles.public };
  // deleted, though the code still lets their browser in until it is updated
  if (!row && DB && authConfig.login_database.toLowerCase() === 'local' && !authConfig.users_list.some(u => u.username === user)) return { user: '', role: roles.public };
  // a role that is gone (an old invitation, a plan) opens no drive
  return { user, role: roles[row ? row.role : 'member'] || { ...roles.viewer, drives: [] } };
}

const canSee = (who, gd) => who.role.drives === 'all' || who.role.drives.includes(gd.root.id);
const rootsFor = who => who.role.drives === 'all' ? authConfig.roots : authConfig.roots.filter(root => who.role.drives.includes(root.id));
// inside a drive this role may open, not merely inside a listed one
const insideRole = (who, gd, file, budget) => insideSite(gd, file, budget, rootsFor(who));

function kindOf(file) {
  const mime = file.mimeType || '';
  const ext = String(file.fileExtension || String(file.name || '').split('.').pop() || '').toLowerCase();
  if (/^image\//.test(mime) || /^(jpe?g|png|gif|webp|bmp|svg|heic|avif|tiff?)$/.test(ext)) return 'images';
  if (/^video\//.test(mime) || /^(mp4|mkv|webm|mov|avi|m4v|flv|wmv|3gp|ts)$/.test(ext)) return 'video';
  if (/^audio\//.test(mime) || /^(mp3|m4a|wav|flac|ogg|aac|opus|wma)$/.test(ext)) return 'audio';
  if (/^(zip|rar|7z|tar|gz|bz2|xz|iso|apk|exe|msi|dmg)$/.test(ext)) return 'archives';
  if (/^text\//.test(mime) || /^application\/(pdf|vnd\.google-apps\.|vnd\.openxmlformats|msword|vnd\.ms-|vnd\.oasis)/.test(mime) || /^(pdf|docx?|xlsx?|pptx?|odt|ods|odp|txt|md|csv|rtf|epub)$/.test(ext)) return 'documents';
  return 'other';
}

const mayOpen = (who, file) => who.role.download && (who.role.types === 'all' || who.role.types.includes(kindOf(file)));

// the address a file is opened by, or nothing: the page then shows only its name and details
async function linkFor(who, file, user_ip) {
  return mayOpen(who, file) && file.capabilities?.canDownload !== false ? generateLink(file.id, user_ip, file.name, holderFor(who)) : null;
}

// what a page needs to know about whoever it is for
// tells one account's lists in a browser from another's; it is not a secret
const listTag = name => name ? [...name].reduce((hash, c) => Math.imul(hash ^ c.codePointAt(0), 16777619) >>> 0, 2166136261).toString(36) : '';

function uiFor(who) {
  const download = who.role.download;
  return {
    ...uiConfig,
    me: listTag(who.user),
    display_download: uiConfig.display_download && download,
    allow_selecting_files: uiConfig.allow_selecting_files && download,
    share: who.role.share && download,
    short_links: uiConfig.short_links && who.role.share && download && !who.role.bound,
    chat: uiConfig.chat && Boolean(who.user),
    contact_admin: uiConfig.contact_admin && (Boolean(who.user) || !authConfig.msg_need_contact),
    uploads: uiConfig.uploads && Boolean(who.user) && (who.role.upload_file || who.role.upload_link),
    // the new files go back up, so it needs the right to upload files, and to read what is converted
    convert: uiConfig.convert && uiConfig.uploads && Boolean(who.user) && who.role.upload_file && download,
    remove: removeRights(who),
    organise: mayOrganise(who),
    publish: maySharePublicly(who),
    show_logout_button: Boolean(who.user),
    guest: authConfig.enable_login && !who.user,
    settings_link: uiConfig.settings_link,
  };
}

// drive names keep their places, as the place is the drive's address
const driveNames = who => authConfig.roots.map(root => (who.role.drives === 'all' || who.role.drives.includes(root.id) ? root.name : null));

// A password change signs out every browser signed in before it
const since_known = new Map();
const sinceKey = async username => 'since:' + await sealKey(String(username).toLowerCase());

async function signOutOthers(username) {
  if (!DB || !username) return;
  const key = await sinceKey(username);
  const now = Date.now();
  await dbPut(key, String(now));
  await dbPut(await davKey(username), '');
  since_known.set(key, { at: now, since: now });
}

// was this cookie made after the last password change?
async function sessionCurrent(username, session) {
  if (!DB) return true;
  const key = await sinceKey(username);
  let known = since_known.get(key);
  if (!known || Date.now() - known.at > ROLE_CACHE) {
    known = { at: Date.now(), since: Number(await dbGet(key).catch(() => 0)) || 0 };
    if (since_known.size > 500) since_known.clear();
    since_known.set(key, known);
  }
  if (!known.since) return true;
  try {
    return Number(await decryptString(session.split('|')[3], 'session-at')) >= known.since;
  } catch (_) {
    return false; // made before sign-ins carried their time
  }
}

async function sessionCookie(username, user_ip) {
  const value = `${await encryptString(username, 'session-user')}||${await encryptString(String(Date.now() + 86400000 * authConfig.login_days), 'session-until')}|${await encryptString(String(Date.now()), 'session-at')}`;
  if (authConfig.single_session) await storePut((await sealKey(username)) + '_session', value);
  if (authConfig.ip_changed_action && user_ip) await storePut((await sealKey(username)) + '_ip', await sealKey(user_ip));
  return `session=${value}; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${86400 * authConfig.login_days}`;
}

// the signed-in name in the cookie, if it is still good
async function cookieUser(request) {
  const session = /(?:^|;\s*)session=([^;\s]+)/.exec(request.headers.get('cookie') || '')?.[1];
  if (!session) return '';
  try {
    const username = await decryptString(session.split('|')[0], 'session-user');
    if (!(Number(await decryptString(session.split('|')[2], 'session-until')) > Date.now())) return '';
    if (authConfig.single_session && await storeGet((await sealKey(username)) + '_session') !== session) return '';
    if (!(await sessionCurrent(username, session))) return '';
    return (await userExists(username)) ? username : '';
  } catch (_) {
    return '';
  }
}

// ── Download limits and the activity log ──
// A download is many requests: a download manager first asks for the name and size,
// then fetches pieces side by side. One file from one address counts once, however often it
// is taken again; from another address it counts once more. A request for a few bytes is
// only asking, and is not counted.
const PROBE_BYTES = 1024;
const LOG_KEEP = 90 * 86400000;
const counted_files = new Map(); // already counted: the next pieces need not ask the database
let log_ready = false;

async function logTables() {
  if (log_ready) return;
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_downloads (id INTEGER PRIMARY KEY AUTOINCREMENT, who TEXT NOT NULL, file TEXT NOT NULL, name TEXT NOT NULL, at INTEGER NOT NULL, ip TEXT, country TEXT)').run();
  await DB.prepare('CREATE INDEX IF NOT EXISTS gdi_downloads_who ON gdi_downloads (who, at)').run();
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_counts (file TEXT NOT NULL, ip TEXT NOT NULL, name TEXT NOT NULL, at INTEGER NOT NULL, PRIMARY KEY (file, ip))').run();
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_events (id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, who TEXT NOT NULL, what TEXT NOT NULL, detail TEXT NOT NULL)').run();
  log_ready = true;
}

const counting = who => Boolean(DB && (authConfig.activity_log || who.role.daily_downloads > 0));
const holderFor = who => ({ user: who.user, bound: who.role.bound, count: counting(who) });
const dailyLimit = async name => (await principalFor(name)).role.daily_downloads || 0;

// only asking about the file, not taking it
function isProbe(request) {
  const range = /^bytes=(\d+)-(\d+)$/.exec(request.headers.get('Range') || '');
  return request.method !== 'GET' || Boolean(range && Number(range[2]) - Number(range[1]) < PROBE_BYTES);
}

// the visitor's address; an IPv6 connection is its first half, the rest changes by itself
const addressOf = request => lockKey('', request).slice(LOCK_PREFIX.length + 1);

// The counter shown with a file: how many addresses have taken it. Addresses are kept scrambled.
const counted_addresses = new Set();
async function countFile(request, file_id) {
  if (!authConfig.download_counter || !DB || isProbe(request)) return;
  try {
    const ip = (await genIntegrity('count|' + addressOf(request))).slice(0, 24);
    if (counted_addresses.has(file_id + ip)) return;
    await logTables();
    const added = await DB.prepare("INSERT OR IGNORE INTO gdi_counts (file, ip, name, at) VALUES (?1, ?2, '', ?3)").bind(file_id, ip, Date.now()).run();
    if (counted_addresses.size > 2000) counted_addresses.clear();
    counted_addresses.add(file_id + ip);
    if (!added.meta.changes) return;
    if (!drive) drive = new googleDrive(authConfig, 0);
    const file = await drive.findItemById(file_id).catch(() => null);
    await DB.prepare('UPDATE gdi_counts SET name = ?1 WHERE file = ?2 AND ip = ?3').bind(String(file?.name || 'a file').slice(0, 200), file_id, ip).run();
  } catch (error) {
    console.log(error.message);
  }
}

async function downloadsOf(file_id) {
  if (!authConfig.download_counter || !DB) return undefined;
  await logTables();
  return (await DB.prepare('SELECT COUNT(*) AS n FROM gdi_counts WHERE file = ?').bind(file_id).first().catch(() => null))?.n || 0;
}

async function topDownloads() {
  await logTables();
  const { results } = await DB.prepare("SELECT MAX(name) AS name, COUNT(*) AS downloads FROM gdi_counts GROUP BY file ORDER BY downloads DESC LIMIT 50").all();
  return { ok: true, files: results };
}

// { over: limit } when this would be one file too many; undo() when nothing was sent after all
async function countDownload(request, user, limit, file_id) {
  if (!DB || isProbe(request)) return {};
  const address = addressOf(request);
  const key = (user || 'visitor') + '|' + address + '|' + file_id;
  const now = Date.now();
  if (counted_files.get(key) > now) return {};
  try {
    const who = await sealKey(user || 'visitor');
    const ip = await sealKey(address);
    await logTables();
    const since = now - DAY;
    // one statement, so that pieces arriving together cannot each count.
    // A visitor without an account is only their address, so their limit is counted by it.
    const mine = user ? 'who = ?1' : 'who = ?1 AND ip = ?4';
    const added = await DB.prepare(`INSERT INTO gdi_downloads (who, file, name, at, ip, country)
      SELECT ?1, ?2, '', ?3, ?4, ?5 WHERE NOT EXISTS (SELECT 1 FROM gdi_downloads WHERE who = ?1 AND file = ?2 AND ip = ?4)
      AND (?7 = 0 OR (SELECT COUNT(*) FROM gdi_downloads WHERE ${mine} AND at > ?6) < ?7)`)
      .bind(who, file_id, now, ip, request.headers.get('cf-ipcountry') || '', since, limit).run();
    const row = await DB.prepare('SELECT id FROM gdi_downloads WHERE who = ?1 AND file = ?2 AND ip = ?3').bind(who, file_id, ip).first();
    if (!row) return { over: limit };
    if (counted_files.size > 2000) counted_files.clear();
    counted_files.set(key, now + DAY);
    if (!added.meta.changes) return {};
    if (!drive) drive = new googleDrive(authConfig, 0);
    const file = await drive.findItemById(file_id).catch(() => null);
    await DB.prepare('UPDATE gdi_downloads SET name = ? WHERE id = ?').bind(String(file?.name || 'a file').slice(0, 200), row.id).run();
    return {
      undo: async () => {
        counted_files.delete(key);
        await DB.prepare('DELETE FROM gdi_downloads WHERE id = ?').bind(row.id).run();
      }
    };
  } catch (error) {
    console.log(error.message);
    return {}; // a database that is failing must not stop downloads
  }
}

const overLimit = limit => new Response(`You have reached the limit of ${limit} file${limit === 1 ? '' : 's'} a day. Files you already downloaded on this connection can be taken again.`, { status: 429, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });

async function logEvent(who, what, detail = '') {
  if (!authConfig.activity_log || !DB) return;
  try {
    await logTables();
    await DB.prepare('INSERT INTO gdi_events (at, who, what, detail) VALUES (?1, ?2, ?3, ?4)').bind(Date.now(), await sealKey(String(who).slice(0, 200)), what, await seal(String(detail).slice(0, 300))).run();
  } catch (error) {
    console.log(error.message);
  }
}

// Encrypted text cannot be searched by the database, so the newest entries are
// opened here and searched.
const SEARCHED = 3000;

async function activity(search) {
  await logTables();
  const { results } = await DB.prepare(`SELECT at, who, what, detail, ip, country FROM (
      SELECT at, who, 'Download' AS what, name AS detail, IFNULL(ip, '') AS ip, IFNULL(country, '') AS country FROM gdi_downloads
      UNION ALL SELECT at, who, what, detail, NULL, NULL FROM gdi_events)
    ORDER BY at DESC LIMIT ?`).bind(search ? SEARCHED : 500).all();
  const opened = new Map(); // one name or address is on many rows
  const open = async value => {
    if (!opened.has(value)) opened.set(value, await unseal(value));
    return opened.get(value);
  };
  const wanted = search.toLowerCase();
  const events = [];
  for (const row of results) {
    const detail = row.ip === null ? await open(row.detail) : `${row.detail} · ${await open(row.ip)} ${row.country}`;
    const event = { at: row.at, who: await open(row.who), what: row.what, detail };
    if (wanted && !`${event.who}\n${event.what}\n${detail}`.toLowerCase().includes(wanted)) continue;
    events.push(event);
    if (events.length === 500) break;
  }
  return { ok: true, events };
}

// ── Signup window ──
const signupOpen = (window = members_state.signup) => Boolean(DB && authConfig.enable_login && window && window.until > Date.now());
const userName = name => {
  const text = String(name || '').trim().slice(0, 100);
  return text.includes('@') ? text.toLowerCase() : text;
};

async function nameTaken(username) {
  const low = username.toLowerCase();
  if (low === (adminAccount()?.username || ADMIN_USERNAME).toLowerCase() || authConfig.owner_emails.includes(low)) return true;
  if (authConfig.users_list.some(u => String(u.username).toLowerCase() === low)) return true;
  return Boolean(await DB.prepare('SELECT username FROM gdi_users WHERE low = ?1 OR lower(username) = ?2').bind(await sealKey(low), low).first());
}

async function addMember(username, password, role, expires, source) {
  const salt = password ? randomHex(16) : '';
  await DB.prepare('INSERT INTO gdi_users (username, salt, hash, role, expires, created, source, low) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)')
    .bind(await sealKey(username), salt, password ? await seal(await hashPassword(password, salt)) : '', role, expires || 0, Date.now(), source, await sealKey(username.toLowerCase())).run();
}

// A small form in the look of the sign-in page. It posts its fields as JSON to its own
// address; the answer either says where to go or what to tell the person.
function authPage({ title, subtitle, fields, button, widget = '', back = '<a href="/login">Back to sign in</a>' }) {
  const form = `<div id="au_say" class="gdi-alert gdi-alert-error" role="alert" style="display:none;"></div>
      <form id="au" autocomplete="on">
        ${fields.map(f => `<div class="gdi-field">
          <label class="gdi-field-label" for="au_${f.id}">${escapeHtml(f.label)}</label>
          ${f.options
    ? `<select class="gdi-field-input" id="au_${f.id}" name="${f.id}">${f.options.map(([value, label]) => `<option value="${escapeHtml(String(value))}">${escapeHtml(label)}</option>`).join('')}</select>`
    : `<input class="gdi-field-input" id="au_${f.id}" name="${f.id}" type="${f.type || 'text'}" autocomplete="${f.auto || 'off'}" value="${escapeHtml(f.value || '')}" minlength="${f.min || 0}" maxlength="${f.max || 200}"${f.value ? ' readonly' : ''}${f.optional ? '' : ' required'}>`}
        </div>`).join('')}
        ${widget}
        ${button ? `<button class="gdi-btn gdi-btn-primary gdi-btn-full" type="submit">${escapeHtml(button)}</button>` : ''}
      </form>
      <p style="margin-top:14px;text-align:center">${back}</p>
      `;
  // the sign-in page, with this form where its own was, and without its script
  const page = login_html()
    .replace(/<title>Sign in/, () => '<title>' + escapeHtml(title))
    .replace('>Sign in to continue<', () => '>' + escapeHtml(subtitle) + '<')
    .replace(/<div id="error-msg"[\s\S]*?(?=<p class="gdi-login-footer")/, () => form)
    .replace(/<script>(?:(?!<\/script>)[\s\S])*?getElementById\('login-form'\)[\s\S]*?<\/script>/, '')
    .replace('</body>', () => `<script>
document.getElementById('au').addEventListener('submit', function (e) {
  e.preventDefault();
  var form = this, say = document.getElementById('au_say'), body = {};
  var show = function (text, good) { say.textContent = text; say.className = 'gdi-alert ' + (good ? 'gdi-alert-ok' : 'gdi-alert-error'); say.style.display = ''; };
  form.querySelectorAll('input[name], select[name]').forEach(function (i) { body[i.name] = i.value; });
  var check = document.querySelector('[name="cf-turnstile-response"]');
  body.turnstile = check ? check.value : '';
  say.style.display = 'none';
  fetch(location.pathname + location.search, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(function (r) { return r.json(); })
    .then(function (res) {
      if (res.go) return location.assign(res.go);
      show(res.message, res.ok);
      if (res.ok) form.style.display = 'none';
      else if (window.turnstile) turnstile.reset();
    })
    .catch(function () { show('Could not reach the site.'); });
});
</script>
</body>`);
  return new Response(page, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' } });
}

const NEW_PASSWORD = { id: 'password', label: 'Password (8 characters or more)', type: 'password', auto: 'new-password', min: 8 };
const answer = (ok, message, status = ok ? 200 : 400, headers) => jsonReply({ ok, message }, status, headers);

// ============================================================================
// PUBLIC LINKS: one file or folder, opened without signing in
// ============================================================================
// The link is /p/<token>. Opening it leaves a key in the browser (a cookie) that works for
// as long as the link does. Every request checks the link again, so removing it, its end
// date, or its maker losing the right all close it at once.
const SHARE_COOKIE_DAYS = 400; // the longest a browser keeps a cookie

const maySharePublicly = who => Boolean(DB && authConfig.enable_login && authConfig.public_links && who.user && who.role.publish && who.role.download);

async function shareTable() {
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_shares (id TEXT PRIMARY KEY, token TEXT NOT NULL, who TEXT NOT NULL, data TEXT NOT NULL, created INTEGER NOT NULL, expires INTEGER NOT NULL, max INTEGER NOT NULL, opens INTEGER NOT NULL DEFAULT 0)').run();
}

const driveItem = async (gd, id, fields) => {
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?supportsAllDrives=true&fields=${fields}`, await gd.requestOptions());
  return res.ok ? res.json() : null;
};
const SHARE_FIELDS = 'id,name,mimeType,size,parents,driveId,trashed,capabilities/canDownload';

// is the item the shared one, or somewhere inside it?
async function underShare(gd, item, root) {
  let current = item;
  for (let depth = 0; current && depth < 30; depth++) {
    if (current.id === root) return true;
    const parent = current.parents?.[0];
    if (!parent) return false;
    if (parent === root) return true;
    current = await gd.findItemById(parent);
  }
  return false;
}

// POST /shares: make or remove a link. GET /shares: the list of them.
async function manageShares(request, url, user) {
  const who = await principalFor(user, true);
  if (!DB || !who.user || !(maySharePublicly(who) || who.owner)) return notFound();
  await shareTable();
  if (request.method !== 'POST') return sharesPage(url, who);
  if (request.headers.get('origin') !== url.origin) return uploadFail('Wrong origin.', 403);
  const asked = await request.json().catch(() => ({}));

  if (asked.action === 'remove') {
    const done = await DB.prepare(who.owner ? 'DELETE FROM gdi_shares WHERE id = ?1' : 'DELETE FROM gdi_shares WHERE id = ?1 AND who = ?2')
      .bind(...[String(asked.id || ''), ...(who.owner ? [] : [await sealKey(who.user)])]).run();
    if (done.meta?.changes) await logEvent(user, 'Public link removed');
    return jsonReply({ ok: true });
  }

  if (!maySharePublicly(who)) return uploadFail('Public links are switched off for you.', 403);
  const order = Number(asked.drive);
  const gd = gds[order];
  if (!gd || !canSee(who, gd)) return uploadFail('That item was not found.', 404);
  let id;
  try {
    id = await decryptString(asked.id);
  } catch (_) {
    return uploadFail('That item was not found.', 404);
  }
  const item = await driveItem(gd, id, SHARE_FIELDS);
  const folder = item?.mimeType === DriveFixedTerms.folder_mime_type;
  if (!item || item.trashed || !(await insideRole(who, gd, item)) || (!folder && !mayOpen(who, item))) return uploadFail('That item was not found.', 404);
  if (item.name === '.password') return uploadFail('This file cannot be shared.', 403);

  const now = Date.now();
  const expires = Number(asked.expires) || 0;
  if (expires && expires <= now + 60000) return uploadFail('Choose a time in the future.');
  const max = Math.max(0, Math.min(100000, Math.floor(Number(asked.max) || 0)));
  const token = toBase64Url(crypto.getRandomValues(new Uint8Array(24)));
  const hash = await tokenHash('share|' + token);
  const password = String(asked.password || '').slice(0, 200);
  const data = { item: id, name: item.name, folder, drive: order, pass: password ? await genIntegrity(`sharepw|${hash}|${password}`) : '' };
  await DB.prepare('INSERT INTO gdi_shares (id, token, who, data, created, expires, max) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)')
    .bind(hash, await seal(token), await sealKey(who.user), await seal(JSON.stringify(data)), now, expires, max).run();
  await logEvent(user, 'Public link made', (folder ? 'Folder: ' : '') + item.name);
  return jsonReply({ ok: true, url: `${url.origin}/p/${token}` });
}

const sharePageHeaders = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' };

function sharePage(title, body, status = 200, headers = {}) {
  return new Response(`<!DOCTYPE html>
<html lang="en" data-bs-theme="dark">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  ${THEME_SCRIPT}
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.2/font/bootstrap-icons.css">
  <link rel="stylesheet" href="${css_file}">${brandStyle()}
</head>
<body><main class="gdi-share-page">${body}</main></body>
</html>`, { status, headers: { ...sharePageHeaders, ...headers } });
}

const shareClosed = () => sharePage('Link closed', '<div class="gdi-share-card"><h1>This link is closed</h1><p>It has ended, was removed, or was used as many times as it allows. Ask whoever sent it for a new one.</p></div>', 410);

const plainSize = bytes => {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let n = Number(bytes) || 0, i = 0;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return bytes === undefined ? '' : `${i ? n.toFixed(2) : n} ${units[i]}`;
};

// every address under /p/<token>
async function publicShare(request, url) {
  const [, , token, what] = url.pathname.split('/');
  if (!DB || !authConfig.public_links || !/^[A-Za-z0-9_-]{32}$/.test(token || '')) return shareClosed();
  await shareTable();
  const hash = await tokenHash('share|' + token);
  const row = await DB.prepare('SELECT * FROM gdi_shares WHERE id = ?').bind(hash).first();
  const now = Date.now();
  if (!row || (row.expires && row.expires <= now)) return shareClosed();
  const data = JSON.parse(await unseal(row.data));
  const maker = await principalFor(await unseal(row.who), true);
  const gd = gds[data.drive];
  if (!gd || !maySharePublicly(maker)) return shareClosed();

  const base = `/p/${token}`;
  const cookieName = 'gdi_p_' + hash.slice(0, 16);
  const found = new RegExp(`(?:^|;\\s*)${cookieName}=([0-9a-f]{32})\\.([0-9a-f]+)`).exec(request.headers.get('cookie') || '');
  let holds = Boolean(found) && found[2] === await genIntegrity(`share|${hash}|${found[1]}`);
  let keep = null;

  if (!holds) {
    const askFirst = data.pass || row.max;
    let wrong = '';
    if (askFirst && request.method === 'POST' && !what) {
      if (request.headers.get('origin') !== url.origin) return shareClosed();
      if (data.pass) {
        const lock = `${LOCK_PREFIX}share:${hash}`;
        const attempt = await countAttempt(lock);
        const password = String((await request.formData().catch(() => null))?.get('password') || '');
        if (attempt.fails > LOCK_AFTER) wrong = lockMessage(attempt);
        else if (await genIntegrity(`sharepw|${hash}|${password}`) !== data.pass) wrong = 'That password is not right.';
        else await clearAttempts(lock);
      }
    } else if (askFirst) {
      wrong = ' ';
    }
    if (wrong) {
      if (row.max && row.opens >= row.max) return shareClosed();
      // a button, so that a chat app previewing the link does not use up one of its openings
      return sharePage('Shared with you', `<form class="gdi-share-card" method="post" action="${base}">
  <h1><i class="bi bi-${data.folder ? 'folder-fill' : 'file-earmark'}" aria-hidden="true"></i> Shared with you</h1>
  ${data.pass ? '<label for="pw">Password</label><input class="gdi-field-input gdi-secret" id="pw" name="password" type="text" autocomplete="off" required autofocus>' : ''}
  ${wrong.trim() ? `<p class="gdi-alert gdi-alert-error" role="alert">${escapeHtml(wrong)}</p>` : ''}
  <button class="gdi-btn gdi-btn-primary" type="submit">Open</button>
</form>`, wrong.trim() ? 401 : 200);
    }
    // taken in one step, so two browsers cannot both get the last opening
    const taken = await DB.prepare('UPDATE gdi_shares SET opens = opens + 1 WHERE id = ?1 AND (max = 0 OR opens < max)').bind(hash).run();
    if (!taken.meta?.changes) return shareClosed();
    const nonce = randomHex(16);
    const age = Math.floor(Math.min(row.expires ? (row.expires - now) / 1000 : Infinity, SHARE_COOKIE_DAYS * 86400));
    keep = `${cookieName}=${nonce}.${await genIntegrity(`share|${hash}|${nonce}`)}; Path=${base}; Max-Age=${age}; HttpOnly; Secure; SameSite=Lax`;
    holds = true;
  }
  // after the button, the address is fetched again so that reloading it asks nothing
  if (request.method === 'POST') return new Response('', { status: 303, headers: { Location: base, ...(keep ? { 'Set-Cookie': keep } : {}) } });

  const root = await driveItem(gd, data.item, SHARE_FIELDS);
  if (!root || root.trashed || !(await insideRole(maker, gd, root))) return shareClosed();

  // which item inside the share is meant: the shared one unless the address names another
  let item = root;
  const asked = url.searchParams.get('f') || url.searchParams.get('in');
  if (asked) {
    let id;
    try {
      id = await decryptString(asked);
    } catch (_) {
      return shareClosed();
    }
    item = await driveItem(gd, id, SHARE_FIELDS);
    if (!item || item.trashed || item.name === '.password' || !(await underShare(gd, item, root.id))) return shareClosed();
  }
  const isFolder = item.mimeType === DriveFixedTerms.folder_mime_type;

  if (what === 'get') {
    if (isFolder || !mayOpen(maker, item) || item.capabilities?.canDownload === false) return new Response('Not available', { status: 403 });
    const inline = url.searchParams.get('inline') === '1' && /^(image\/(?!svg)|video\/|audio\/|application\/pdf$)/.test(item.mimeType);
    return download(item.id, request.headers.get('Range') || '', inline);
  }

  const headers = keep ? { 'Set-Cookie': keep } : {};
  const until = row.expires ? `<span class="gdi-share-until" data-until="${row.expires}">Link ends ${new Date(row.expires).toISOString().slice(0, 16).replace('T', ' ')} UTC</span>` : '';
  const crumb = item.id !== root.id && !isFolder ? `<a href="${base}"><i class="bi bi-arrow-left" aria-hidden="true"></i> ${escapeHtml(data.name)}</a>`
    : item.id !== root.id ? `<a href="${base}"><i class="bi bi-arrow-left" aria-hidden="true"></i> Back to ${escapeHtml(data.name)}</a>` : '';
  const head = `${crumb ? `<nav>${crumb}</nav>` : ''}<h1 data-no-i18n>${escapeHtml(item.name)}</h1>${until}`;

  if (!isFolder) {
    const source = `${base}/get?f=${encodeURIComponent(await encryptString(item.id))}`;
    const blocked = !mayOpen(maker, item) || item.capabilities?.canDownload === false;
    const view = blocked ? ''
      : /^image\/(?!svg)/.test(item.mimeType) ? `<img src="${source}&inline=1" alt="${escapeHtml(item.name)}">`
      : /^video\//.test(item.mimeType) ? `<video src="${source}&inline=1" controls playsinline preload="metadata"></video>`
      : /^audio\//.test(item.mimeType) ? `<audio src="${source}&inline=1" controls preload="metadata"></audio>`
      : item.mimeType === 'application/pdf' ? `<iframe src="${source}&inline=1" title="${escapeHtml(item.name)}"></iframe>` : '';
    return sharePage(item.name, `<div class="gdi-share-card">${head}<p>${plainSize(item.size)}</p>${view}
  ${blocked ? '<p>The owner of this file has turned off downloading.</p>' : `<a class="gdi-btn gdi-btn-primary" href="${source}"><i class="bi bi-download" aria-hidden="true"></i> Download</a>`}</div>`, 200, headers);
  }

  const query = new URLSearchParams({ q: `'${item.id}' in parents and trashed = false and name != '.password' and mimeType != 'application/vnd.google-apps.form' and mimeType != 'application/vnd.google-apps.site'`,
    orderBy: 'folder, name', pageSize: '200', fields: 'nextPageToken,files(id,name,mimeType,size,shortcutDetails)', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true' });
  if (url.searchParams.get('page')) query.set('pageToken', url.searchParams.get('page'));
  const listed = await fetch('https://www.googleapis.com/drive/v3/files?' + query, await gd.requestOptions()).then(r => r.ok ? r.json() : null);
  if (!listed) return sharePage(item.name, `<div class="gdi-share-card">${head}<p>Google Drive did not answer. Try again in a moment.</p></div>`, 502, headers);
  const rows = [];
  let lookups = 20;
  for (const file of listed.files || []) {
    let target = file;
    if (file.mimeType === SHORTCUT) {
      // only shortcuts that stay inside what was shared
      const to = lookups-- > 0 && file.shortcutDetails?.targetId ? await gd.findItemById(file.shortcutDetails.targetId) : null;
      if (!to || to.trashed || !(await underShare(gd, to, root.id))) continue;
      target = { ...to, name: file.name };
    }
    const dir = target.mimeType === DriveFixedTerms.folder_mime_type;
    const ref = encodeURIComponent(await encryptString(target.id));
    rows.push(`<li><a href="${base}?${dir ? 'in' : 'f'}=${ref}"><i class="bi bi-${dir ? 'folder-fill' : 'file-earmark'}" aria-hidden="true"></i><span>${escapeHtml(target.name)}</span><small>${dir ? '' : plainSize(target.size)}</small></a></li>`);
  }
  const more = listed.nextPageToken ? `<a class="gdi-btn gdi-btn-ghost" href="${base}?${asked ? `in=${encodeURIComponent(asked)}&` : ''}page=${encodeURIComponent(listed.nextPageToken)}">Next page</a>` : '';
  return sharePage(item.name, `<div class="gdi-share-card">${head}${rows.length ? `<ul class="gdi-share-list">${rows.join('')}</ul>` : '<p>This folder is empty.</p>'}${more}</div>`, 200, headers);
}

// the links a person made; the site's admin sees everybody's
async function sharesPage(url, who) {
  const { results } = await DB.prepare(`SELECT * FROM gdi_shares ${who.owner ? '' : 'WHERE who = ?1'} ORDER BY created DESC LIMIT 500`)
    .bind(...(who.owner ? [] : [await sealKey(who.user)])).all();
  const day = at => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const rows = [];
  for (const row of results || []) {
    const data = JSON.parse(await unseal(row.data));
    const ended = (row.expires && row.expires <= Date.now()) || (row.max && row.opens >= row.max);
    rows.push(`<li data-id="${escapeHtml(row.id)}">
  <div><strong><i class="bi bi-${data.folder ? 'folder-fill' : 'file-earmark'}" aria-hidden="true"></i> ${escapeHtml(data.name)}</strong>
  <small>${who.owner ? escapeHtml(await unseal(row.who)) + ' · ' : ''}made ${day(row.created)} · ${row.expires ? (row.expires <= Date.now() ? 'ended ' : 'ends ') + day(row.expires) : 'no end date'} · opened in ${row.opens}${row.max ? ' of ' + row.max : ''} browser${row.opens === 1 && !row.max ? '' : 's'}${data.pass ? ' · password' : ''}${ended ? ' · closed' : ''}</small></div>
  <div class="gdi-share-acts"><button class="gdi-btn gdi-btn-ghost" data-copy="${url.origin}/p/${await unseal(row.token)}">Copy</button><button class="gdi-btn gdi-btn-danger" data-drop>Remove</button></div>
</li>`);
  }
  return sharePage('Public links', `<div class="gdi-share-card"><nav><a href="/"><i class="bi bi-arrow-left" aria-hidden="true"></i> Back to the site</a></nav><h1>Public links</h1>
${rows.length ? `<ul class="gdi-share-made">${rows.join('')}</ul>` : '<p>No links yet. Use the share button beside a file or folder.</p>'}</div>
<script>
document.addEventListener('click', function (e) {
  var copy = e.target.closest('[data-copy]'), drop = e.target.closest('[data-drop]');
  if (copy) navigator.clipboard.writeText(copy.dataset.copy).then(function () { copy.textContent = 'Copied'; });
  if (drop && confirm('Remove this link? Anyone using it loses access.')) {
    var row = drop.closest('li');
    fetch('/shares', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'remove', id: row.dataset.id }) })
      .then(function (r) { if (r.ok) row.remove(); else alert('That did not work.'); });
  }
});
</script>`);
}

// ── Single-use links: invitations and password resets ──
const tokenHash = async code => toBase64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('gdi-token|' + code))));

async function accessTables() {
  await membersTable();
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_tokens (hash TEXT PRIMARY KEY, kind TEXT NOT NULL, data TEXT NOT NULL, until INTEGER NOT NULL)').run();
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_requests (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL, note TEXT NOT NULL, at INTEGER NOT NULL)').run();
}

async function makeToken(kind, data, lasts) {
  await accessTables();
  const code = randomHex(16);
  await DB.prepare('DELETE FROM gdi_tokens WHERE until < ?').bind(Date.now()).run();
  await DB.prepare('INSERT INTO gdi_tokens (hash, kind, data, until) VALUES (?1, ?2, ?3, ?4)').bind(await tokenHash(code), kind, await seal(JSON.stringify(data)), Date.now() + lasts).run();
  return code;
}

// take: it is used up by this; asked in one statement, so it cannot be used twice
async function readToken(kind, code, take) {
  if (!/^[0-9a-f]{32}$/.test(code)) return null;
  await accessTables();
  const sql = take ? 'DELETE FROM gdi_tokens WHERE hash = ?1 AND kind = ?2 AND until > ?3 RETURNING data' : 'SELECT data FROM gdi_tokens WHERE hash = ?1 AND kind = ?2 AND until > ?3';
  const row = await DB.prepare(sql).bind(await tokenHash(code), kind, Date.now()).first();
  return row ? JSON.parse(await unseal(row.data)) : null;
}

// a letter to someone who is not the admin
async function writeTo(address, text, button, link) {
  const mail = authConfig.email;
  if (!mail) return false;
  try {
    await sendEmail({ ...mail, to: [address], button: { label: button, url: link }, footer: 'If you did not expect this, you can leave it: nothing happens unless the button is used.' }, 'access', text);
    return true;
  } catch (error) {
    console.log(error.message);
    return false;
  }
}

const INVITE_DAYS = 7;

async function invite(origin, { role, email = '', expires = 0 }) {
  const link = origin + '/invite/' + await makeToken('invite', { role, email, expires }, INVITE_DAYS * DAY);
  const sent = email ? await writeTo(email, `You are invited\nYou have been invited to ${authConfig.siteName}. Choose your password to get in. The link works once, for ${INVITE_DAYS} days.`, 'Accept the invitation', link) : false;
  return { link, sent };
}

// /signup, /invite/<code>, /forgot, /reset/<code>, /request
async function accountPages(request, url) {
  if (!DB || !authConfig.enable_login) return notFound();
  const [, page, code = ''] = url.pathname.split('/');
  const post = request.method === 'POST';
  if (post && request.headers.get('origin') !== url.origin) return answer(false, 'Wrong origin.', 403);
  const form = post ? await request.json().catch(() => ({})) : {};
  const human = async () => !turnstileReady(url) || turnstilePassed(request, form.turnstile);
  const limited = async kind => (await countAttempt(lockKey(kind, request))).fails > LOCK_AFTER;
  if (page === 'signup') return signup(request, url, form, human, limited);
  if (page === 'invite') return acceptInvite(request, url, code, form, human);
  if (page === 'forgot') return forgot(url, post, form, human, limited);
  if (page === 'reset') return resetPassword(url, code, post, form, human);
  return accessRequest(url, post, form, human, limited);
}

async function signup(request, url, form, human, limited) {
  const now = await storedMembers();
  if (!signupOpen(now.signup)) return request.method === 'POST' ? answer(false, 'Signup is closed.', 403) : new Response('', { status: 302, headers: { Location: '/login?error=Signup+is+closed' } });
  if (request.method !== 'POST') {
    return authPage({ title: 'Sign up', subtitle: 'Create your account', button: 'Create account', widget: turnstileWidget(url), back: '<a href="/login">I have an account</a>', fields: [{ id: 'username', label: 'Name', auto: 'username', min: 3, max: 40 }, NEW_PASSWORD] });
  }
  if (!(await human())) return answer(false, CHECK_FAILED, 401);
  const username = String(form.username || '').trim();
  const password = String(form.password || '');
  // no addresses: nobody here has shown that an address is theirs
  if (!/^[\p{L}\p{N}._ -]{3,40}$/u.test(username)) return answer(false, 'Choose a name of 3 to 40 letters or numbers.');
  if (password.length < 8) return answer(false, 'Use a password of at least 8 characters.');
  if (await limited('signup')) return answer(false, 'Too many tries. Try again in 15 minutes.', 429);
  await membersTable();
  if (await nameTaken(username)) return answer(false, 'That name is taken.');
  if ((await DB.prepare('SELECT COUNT(*) AS n FROM gdi_users').first()).n >= 10000) return answer(false, 'No more accounts can be made.', 503);
  const role = allRoles(now.roles)[now.signup.role];
  await addMember(username, password, role && !role.manage_members && !role.send_push ? now.signup.role : 'viewer', 0, 'signup');
  return joined(request, username, 'Signed up');
}

// a new account: written down, told, and signed in
async function joined(request, username, how) {
  await membersChanged();
  await logEvent(username, how, visitorFrom(request));
  await tellAdmin('signins', `🆕 ${how}: ${username}\nFrom ${visitorFrom(request)}`);
  return jsonReply({ ok: true, go: '/' }, 200, { 'Set-Cookie': await sessionCookie(username, request.headers.get('CF-Connecting-IP')) });
}

async function acceptInvite(request, url, code, form, human) {
  const data = await readToken('invite', code);
  if (!data) return request.method === 'POST' ? answer(false, 'This invitation was used or has ended.', 410) : authPage({ title: 'Invitation', subtitle: 'This invitation was used or has ended', button: 'Ask the admin for a new one', fields: [] });
  if (request.method !== 'POST') {
    return authPage({ title: 'Invitation', subtitle: 'Choose how you sign in', button: 'Join', widget: turnstileWidget(url), fields: [data.email ? { id: 'username', label: 'Your address', value: data.email, auto: 'username' } : { id: 'username', label: 'Name', auto: 'username', min: 3, max: 40 }, NEW_PASSWORD] });
  }
  if (!(await human())) return answer(false, CHECK_FAILED, 401);
  const username = data.email || String(form.username || '').trim();
  const password = String(form.password || '');
  if (!data.email && !/^[\p{L}\p{N}._ -]{3,40}$/u.test(username)) return answer(false, 'Choose a name of 3 to 40 letters or numbers.');
  if (password.length < 8) return answer(false, 'Use a password of at least 8 characters.');
  await membersTable();
  if (await nameTaken(username)) return answer(false, data.email ? 'There is an account for this address already. Sign in with it.' : 'That name is taken.');
  if (!(await readToken('invite', code, true))) return answer(false, 'This invitation was used or has ended.', 410);
  const role = allRoles((await storedMembers()).roles)[data.role] ? data.role : 'viewer';
  await addMember(username, password, role, data.expires, 'invite');
  return joined(request, username, 'Joined by invitation');
}

const RESET_SENT = 'If that account has an email address, a link is on its way. It works for 30 minutes.';

async function forgot(url, post, form, human, limited) {
  if (!authConfig.email) return notFound();
  if (!post) return authPage({ title: 'Forgot password', subtitle: 'We send you a link to set a new one', button: 'Send the link', widget: turnstileWidget(url), fields: [{ id: 'name', label: 'Your name or email address', auto: 'username' }] });
  if (!(await human())) return answer(false, CHECK_FAILED, 401);
  if (await limited('forgot')) return answer(false, 'Too many tries. Try again in 15 minutes.', 429);
  await membersTable();
  const wanted = userName(form.name);
  const low = wanted.toLowerCase();
  const found = await DB.prepare("SELECT username, email, disabled, expires FROM gdi_users WHERE username IN (?1, ?2) OR low = ?3 OR (email != '' AND email IN (?3, ?4))")
    .bind(...(await either(wanted)), await sealKey(low), low).first();
  const row = found && { ...found, username: await unseal(found.username), email: await unseal(found.email) };
  const address = row && (row.username.includes('@') ? row.username : row.email);
  // the answer is the same whether or not there is such an account
  if (address && activeRow(row)) {
    const link = url.origin + '/reset/' + await makeToken('reset', { username: row.username }, 30 * 60000);
    await writeTo(address, `Set a new password\nSomeone asked to set a new password for “${row.username}” on ${authConfig.siteName}. The link works once, for 30 minutes.`, 'Set a new password', link);
  }
  return answer(true, RESET_SENT);
}

async function resetPassword(url, code, post, form, human) {
  const data = await readToken('reset', code);
  if (!data) return post ? answer(false, 'This link was used or has ended.', 410) : authPage({ title: 'New password', subtitle: 'This link was used or has ended', button: 'Ask for a new one', fields: [] });
  if (!post) return authPage({ title: 'New password', subtitle: 'For ' + data.username, button: 'Save password', widget: turnstileWidget(url), fields: [NEW_PASSWORD] });
  if (!(await human())) return answer(false, CHECK_FAILED, 401);
  const password = String(form.password || '');
  if (password.length < 8) return answer(false, 'Use a password of at least 8 characters.');
  if (!(await readToken('reset', code, true))) return answer(false, 'This link was used or has ended.', 410);
  const salt = randomHex(16);
  await DB.prepare('UPDATE gdi_users SET salt = ?, hash = ? WHERE username IN (?, ?)').bind(salt, await seal(await hashPassword(password, salt)), ...(await either(data.username))).run();
  await signOutOthers(data.username);
  await notifyUser(data.username, '🔐 Your password was changed.');
  return answer(true, 'Saved. You can sign in with the new password.');
}

// ── Asking for access ──
const requestsOpen = url => Boolean(DB && authConfig.enable_login && authConfig.access_requests && turnstileReady(url));

async function accessRequest(url, post, form, human, limited) {
  if (!requestsOpen(url)) return notFound();
  if (!post) return authPage({ title: 'Ask for access', subtitle: 'The admin decides, and writes to you', button: 'Send request', widget: turnstileWidget(url), fields: [{ id: 'name', label: 'Your name', max: 60 }, { id: 'email', label: 'Email address', type: 'email', auto: 'email' }, { id: 'note', label: 'Why you want in (optional)', max: 200, optional: true }] });
  if (!(await turnstilePassed({ headers: new Headers() }, form.turnstile))) return answer(false, CHECK_FAILED, 401);
  const name = cleanText(form.name, 60).replace(/\s+/g, ' ');
  const email = userName(form.email);
  const note = cleanText(form.note, 200).replace(/\s+/g, ' ');
  if (!name || !isEmail(email)) return answer(false, 'Write your name and email address.');
  if (await limited('request')) return answer(false, 'Too many tries. Try again in 15 minutes.', 429);
  await accessTables();
  const thanks = () => answer(true, 'Sent. You get a message when the admin has decided.');
  if (await DB.prepare('SELECT id FROM gdi_requests WHERE email IN (?, ?)').bind(...(await either(email))).first()) return thanks();
  if ((await DB.prepare('SELECT COUNT(*) AS n FROM gdi_requests').first()).n >= 200) return answer(false, 'Too many requests are waiting. Try another day.', 503);
  const { id } = await DB.prepare('INSERT INTO gdi_requests (name, email, note, at) VALUES (?1, ?2, ?3, ?4) RETURNING id').bind(await seal(name), await sealKey(email), await seal(note), Date.now()).first();
  const text = `🙋 Access asked for: ${name}\nEmail: ${email}${note ? '\nNote: ' + note : ''}`;
  const telegram = authConfig.telegram;
  if (telegram) {
    await telegramCall(telegram.token, 'sendMessage', { chat_id: telegram.chat, text: `${authConfig.siteName}\n${text}`, reply_markup: { inline_keyboard: [[{ text: 'Approve as member', callback_data: 'rq:member:' + id }, { text: 'Approve as viewer', callback_data: 'rq:viewer:' + id }], [{ text: 'Refuse', callback_data: 'rq:no:' + id }]] } }).catch(error => console.log(error.message));
  }
  await tellAdmin('changes', text, null);
  return thanks();
}

// role: the one to give, or nothing to refuse
async function decideRequest(origin, id, role) {
  await accessTables();
  const row = await DB.prepare('DELETE FROM gdi_requests WHERE id = ? RETURNING name, email').bind(id).first();
  if (!row) return 'That request was answered already.';
  row.name = await unseal(row.name);
  row.email = await unseal(row.email);
  if (!role) return `Refused: ${row.name}.`;
  const { link, sent } = await invite(origin, { role, email: row.email });
  return sent ? `Approved: an invitation was emailed to ${row.email}.` : `Approved. Send this link to ${row.email}: ${link}`;
}

// a button under a request, pressed in the admin's own Telegram chat
async function telegramButton(url, pressed) {
  const telegram = authConfig.telegram;
  const match = /^rq:(member|viewer|no):(\d+)$/.exec(pressed.data || '');
  if (!match || String(pressed.message?.chat?.id) !== telegram.chat) return;
  const said = await decideRequest(url.origin, Number(match[2]), match[1] === 'no' ? '' : match[1]);
  await telegramCall(telegram.token, 'answerCallbackQuery', { callback_query_id: pressed.id }).catch(() => {});
  await telegramCall(telegram.token, 'sendMessage', { chat_id: telegram.chat, text: said, disable_web_page_preview: true }).catch(() => {});
}

// ── Paid membership ─────────────────────────────────────────────────────────
// /join sells access for a time. Razorpay and PayPal are asked directly whether
// the money arrived, so nothing the browser says counts.
const ORDER_KEEP = 3 * 86400000; // an order nobody paid
const NO_CENTS = ['JPY', 'HUF', 'TWD'];

// "Monthly | 30 | 99 INR | member", one a line. 0 days means for good.
function parsePlans(text) {
  return String(text || '').split('\n').map(line => {
    const [name, days, price, role] = line.split('|').map(part => part.trim());
    const [, amount, currency] = /^(\d+(?:\.\d{1,2})?)\s*([A-Za-z]{3})$/.exec(price || '') || [];
    if (!name || !/^\d{1,4}$/.test(days || '') || !(Number(amount) > 0) || !role) return null;
    return { name: name.slice(0, 40), days: Number(days), amount: Number(amount), currency: currency.toUpperCase(), role };
  }).filter(Boolean).slice(0, 12);
}

// a plan never gives a role that manages the site
function planRole(roles, wanted) {
  const low = wanted.toLowerCase();
  return Object.keys(roles).find(id => (id === low || roles[id].name.toLowerCase() === low) && id !== 'owner' && id !== 'public' && !roles[id].manage_members && !roles[id].send_push);
}

// the ways of paying that can take this currency
function payWays(currency) {
  const pay = authConfig.pay;
  return [
    pay.razorpay && ['razorpay', 'Razorpay (cards, UPI, net banking)'],
    pay.paypal && currency !== 'INR' && ['paypal', 'PayPal'],
  ].filter(Boolean);
}

const payOpen = url => Boolean(DB && authConfig.enable_login && authConfig.pay && turnstileReady(url));
const money = plan => `${plan.amount} ${plan.currency}`;
const lasts = days => (days ? days + (days === 1 ? ' day' : ' days') : 'for good');

async function payTables() {
  await membersTable();
  await DB.prepare(`CREATE TABLE IF NOT EXISTS gdi_orders (id TEXT PRIMARY KEY, provider TEXT NOT NULL, ref TEXT NOT NULL DEFAULT '', user TEXT NOT NULL,
    renew INTEGER NOT NULL, salt TEXT NOT NULL DEFAULT '', hash TEXT NOT NULL DEFAULT '', plan TEXT NOT NULL, amount REAL NOT NULL, currency TEXT NOT NULL,
    days INTEGER NOT NULL, role TEXT NOT NULL, status TEXT NOT NULL, at INTEGER NOT NULL)`).run();
}

async function razorpay(path, body) {
  const { key, secret } = authConfig.pay.razorpay;
  const res = await fetch('https://api.razorpay.com/v1/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Basic ' + btoa(key + ':' + secret), 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error('Razorpay: ' + (data.error?.description || res.status));
  return data;
}

async function paypal(path, body) {
  const { id, secret, sandbox } = authConfig.pay.paypal;
  const host = sandbox ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com';
  const signed = await fetch(host + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + btoa(id + ':' + secret), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials'
  });
  const { access_token } = await signed.json().catch(() => ({}));
  if (!access_token) throw new Error('PayPal did not accept the Client ID and secret.');
  const res = await fetch(host + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: 'Bearer ' + access_token, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error('PayPal: ' + (data.details?.[0]?.description || data.message || res.status));
  return data;
}

// Opens the order with the provider and says where the buyer goes
async function startPayment(origin, id, way, plan) {
  const back = `${origin}/pay/back?o=${id}`;
  const about = `${authConfig.siteName}: ${plan.name}`.slice(0, 120);
  if (way === 'razorpay') {
    const link = await razorpay('payment_links', { amount: Math.round(plan.amount * 100), currency: plan.currency, description: about, reference_id: id, callback_url: back, callback_method: 'get' });
    return { ref: link.id, go: link.short_url };
  }
  if (way === 'paypal') {
    const order = await paypal('/v2/checkout/orders', {
      intent: 'CAPTURE',
      purchase_units: [{ custom_id: id, description: about, amount: { currency_code: plan.currency, value: plan.amount.toFixed(NO_CENTS.includes(plan.currency) ? 0 : 2) } }],
      payment_source: { paypal: { experience_context: { return_url: back, cancel_url: origin + '/join', user_action: 'PAY_NOW', shipping_preference: 'NO_SHIPPING' } } }
    });
    const approve = (order.links || []).find(link => link.rel === 'payer-action' || link.rel === 'approve');
    if (!approve) throw new Error('PayPal gave no page to pay on.');
    return { ref: order.id, go: approve.href };
  }
  throw new Error('Unknown way of paying.');
}

// has the money for this order arrived? Asked of the provider, never of the browser
async function paymentArrived(order) {
  if (order.provider === 'razorpay') {
    const link = await razorpay('payment_links/' + encodeURIComponent(order.ref));
    return link.status === 'paid' && link.currency === order.currency && link.amount_paid >= Math.round(order.amount * 100);
  }
  if (order.provider === 'paypal') {
    const path = '/v2/checkout/orders/' + encodeURIComponent(order.ref);
    let found = await paypal(path);
    if (found.status === 'APPROVED') found = await paypal(path + '/capture', {});
    const capture = found.purchase_units?.[0]?.payments?.captures?.[0];
    return found.status === 'COMPLETED' && capture?.status === 'COMPLETED' && capture.amount.currency_code === order.currency && Number(capture.amount.value) >= order.amount;
  }
  return false;
}

// The money is in: make the account or add the time. Only the first call does it.
async function fulfil(id) {
  await payTables();
  const order = await DB.prepare("UPDATE gdi_orders SET status = 'paid' WHERE id = ? AND status = 'pending' RETURNING *").bind(id).first();
  if (!order) return false;
  let username = await unseal(order.user);
  const roles = allRoles((await storedMembers()).roles);
  const role = roles[order.role] ? order.role : 'viewer';
  const row = order.renew ? await memberRow(username, true) : null;
  if (row) {
    const forGood = !order.days || !row.expires;
    const expires = forGood ? 0 : Math.max(Date.now(), row.expires) + order.days * DAY;
    // someone who helps manage the site keeps that role
    const keep = roles[row.role]?.manage_members || roles[row.role]?.send_push;
    await DB.prepare('UPDATE gdi_users SET expires = ?, role = ? WHERE username IN (?, ?)').bind(expires, keep ? row.role : role, ...(await either(username))).run();
  } else {
    // someone else may have taken the name while this was being paid
    const wanted = username;
    for (let n = 2; await nameTaken(username); n++) username = `${wanted}-${n}`;
    await addMember(username, '', role, order.days ? Date.now() + order.days * DAY : 0, 'paid');
    await DB.prepare('UPDATE gdi_users SET salt = ?, hash = ? WHERE username IN (?, ?)').bind(order.salt, order.hash, ...(await either(username))).run();
    if (username !== wanted) await DB.prepare('UPDATE gdi_orders SET user = ? WHERE id = ?').bind(await sealKey(username), id).run();
  }
  await membersChanged();
  await logEvent(username, 'Paid', `${order.plan}: ${order.amount} ${order.currency} by ${order.provider}`);
  await notifyUser(username, `💰 Payment received: ${order.amount} ${order.currency} for ${order.plan}. Thank you.`, 'money');
  await tellAdmin('changes', `💰 ${username} paid ${order.amount} ${order.currency} for ${order.plan} (${order.provider}).`);
  // a renewal is read from the script until the old time runs out: write it in now
  if (row && EMBEDDED_MEMBERS && CF_API_TOKEN) await applyChanges().catch(error => console.log(error.message));
  return true;
}

async function settleOrder(order) {
  try {
    if (order.status === 'pending' && await paymentArrived(order)) await fulfil(order.id);
  } catch (error) {
    console.log(error.message);
  }
}

// the daily run: buyers who paid and closed the page before coming back
async function settlePayments() {
  if (!DB || !authConfig.pay) return;
  await payTables();
  const { results } = await DB.prepare("SELECT * FROM gdi_orders WHERE status = 'pending' ORDER BY at DESC LIMIT 15").all();
  for (const order of results) await settleOrder(order);
  await DB.prepare("DELETE FROM gdi_orders WHERE status = 'pending' AND at < ?").bind(Date.now() - ORDER_KEEP).run();
}

const orderById = async id => (/^[0-9a-f]{32}$/.test(id || '') ? DB.prepare('SELECT * FROM gdi_orders WHERE id = ?').bind(id).first() : null);

// /join and /pay/back?o=
async function payPages(request, url) {
  if (!payOpen(url)) return notFound();
  const post = request.method === 'POST';
  if (post && request.headers.get('origin') !== url.origin) return answer(false, 'Wrong origin.', 403);
  const form = post ? await request.json().catch(() => ({})) : {};
  if (post && !(await turnstilePassed(request, form.turnstile))) return answer(false, CHECK_FAILED, 401);
  await payTables();
  if (url.pathname === '/join') return joinPage(request, url, post, form);
  const order = await orderById(url.searchParams.get('o'));
  if (!order) return notFound();
  await settleOrder(order);
  const now = await orderById(order.id);
  const paid = now.status === 'paid';
  return authPage({
    title: paid ? 'Paid' : 'Payment',
    subtitle: paid ? `Thank you. Sign in as ${await unseal(now.user)}.` : 'The payment is not confirmed yet. If you paid, wait a moment and reload this page.',
    button: '', fields: [], back: paid ? '<a href="/login">Sign in</a>' : '<a href="/join">Start again</a>'
  });
}

async function joinPage(request, url, post, form) {
  const roles = allRoles((await storedMembers()).roles);
  const plans = authConfig.pay.plans.map(plan => ({ ...plan, role: planRole(roles, plan.role) })).filter(plan => plan.role && payWays(plan.currency).length);
  const session = await cookieUser(request);
  const signedIn = session && !isSiteAdmin(session) && await memberRow(session, true) ? session : '';
  if (!post) {
    if (!plans.length) return authPage({ title: 'Buy access', subtitle: 'Nothing is on sale just now', button: '', fields: [] });
    const ways = [...new Map(plans.flatMap(plan => payWays(plan.currency))).entries()];
    return authPage({
      title: 'Buy access', subtitle: signedIn ? 'Add time to ' + signedIn : 'Choose a plan. An account you already have gets more time.', button: 'Continue to payment', widget: turnstileWidget(url),
      fields: [
        { id: 'plan', label: 'Plan', options: plans.map((plan, i) => [i, `${plan.name}: ${money(plan)}, ${lasts(plan.days)}`]) },
        { id: 'way', label: 'Pay with', options: ways },
        ...(signedIn ? [] : [{ id: 'username', label: 'Name', auto: 'username', min: 3, max: 40 }, { id: 'password', label: 'Password (8 characters or more)', type: 'password', auto: 'current-password', min: 8 }]),
      ]
    });
  }
  const plan = plans[Number(form.plan)];
  if (!plan) return answer(false, 'Choose a plan.');
  if (!payWays(plan.currency).some(([way]) => way === form.way)) return answer(false, `That way of paying does not take ${plan.currency}. Choose another.`);
  if ((await countAttempt(lockKey('pay', request))).fails > LOCK_AFTER * 2) return answer(false, 'Too many tries. Try again in 15 minutes.', 429);
  let username = signedIn, renew = Boolean(signedIn), salt = '', hash = '';
  if (!username) {
    username = userName(form.username);
    const password = String(form.password || '');
    if (password.length < 8) return answer(false, 'Use a password of at least 8 characters.');
    const row = await memberRow(username, true);
    if (row) {
      if (row.disabled || !(await passwordMatches(row, password))) return answer(false, 'That name is taken, or the password is wrong.', 401);
      renew = true;
    } else {
      if (!/^[\p{L}\p{N}._ -]{3,40}$/u.test(username)) return answer(false, 'Choose a name of 3 to 40 letters or numbers.');
      if (await nameTaken(username)) return answer(false, 'That name is taken.');
      salt = randomHex(16);
      hash = await seal(await hashPassword(password, salt));
    }
  }
  if ((await DB.prepare("SELECT COUNT(*) AS n FROM gdi_orders WHERE status != 'paid'").first()).n >= 500) return answer(false, 'Too many payments are waiting. Try again later.', 503);
  const id = randomHex(16);
  let started;
  try {
    started = await startPayment(url.origin, id, form.way, plan);
  } catch (error) {
    console.log(error.message);
    await tellAdmin('errors', '⚠️ A payment could not be started. ' + error.message);
    return answer(false, 'The payment could not be started. Try another way, or later.', 502);
  }
  await DB.prepare("INSERT INTO gdi_orders (id, provider, ref, user, renew, salt, hash, plan, amount, currency, days, role, status, at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, 'pending', ?13)")
    .bind(id, form.way, started.ref, await sealKey(username), renew ? 1 : 0, salt, hash, plan.name, plan.amount, plan.currency, plan.days, plan.role, Date.now()).run();
  return jsonReply({ ok: true, go: started.go });
}

// what the settings page lists: the latest payments
async function paymentsList() {
  await payTables();
  const { results } = await DB.prepare("SELECT provider, user, plan, amount, currency, at FROM gdi_orders WHERE status = 'paid' ORDER BY at DESC LIMIT 100").all();
  for (const row of results) row.user = await unseal(row.user);
  return results;
}

// ── Second factor and passkeys ──────────────────────────────────────────────
// Both are chosen by each person for their own account. "admin" is the admin
// account; "u:name" a member. Recreating the admin account (after GDI_ADMIN is
// deleted in Cloudflare) clears the admin's, so nobody is locked out for good.
const CODE_DIGITS = 8;
const CODE_PERIOD = 30000;

async function authTable() {
  await DB.prepare('CREATE TABLE IF NOT EXISTS gdi_auth (kind TEXT NOT NULL, id TEXT NOT NULL, who TEXT NOT NULL, data TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL, PRIMARY KEY (kind, id))').run();
}

const authId = who => genIntegrity('auth|' + who);

// whose password sign-in this is
const ownerOf = username => (username === (adminAccount()?.username || ADMIN_USERNAME) ? 'admin' : 'u:' + username);

async function authRow(kind, id) {
  if (!DB) return null;
  await authTable();
  return DB.prepare('SELECT * FROM gdi_auth WHERE kind = ? AND id = ?').bind(kind, id).first();
}

// two-factor codes and passkeys only: the linked Telegram stays
async function forgetSecondSteps(who) {
  await authTable();
  await DB.prepare("DELETE FROM gdi_auth WHERE kind IN ('totp', 'passkey') AND who = ?").bind(await authId(who)).run();
}

async function forgetSecurity(who) {
  if (!DB) return;
  await authTable();
  await DB.prepare('DELETE FROM gdi_auth WHERE who = ?').bind(await authId(who)).run();
}

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
function toBase32(bytes) {
  const bits = Array.from(bytes, b => b.toString(2).padStart(8, '0')).join('');
  return (bits.match(/.{1,5}/g) || []).map(five => BASE32[parseInt(five.padEnd(5, '0'), 2)]).join('');
}
function fromBase32(text) {
  const bits = Array.from(text, c => BASE32.indexOf(c).toString(2).padStart(5, '0')).join('');
  return new Uint8Array((bits.match(/.{8}/g) || []).map(eight => parseInt(eight, 2)));
}

// RFC 6238, as authenticator apps do it
async function codeAt(secret, counter) {
  const key = await crypto.subtle.importKey('raw', fromBase32(secret), { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const message = new Uint8Array(8);
  new DataView(message.buffer).setUint32(4, counter);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, message));
  const from = mac[mac.length - 1] & 15;
  const number = new DataView(mac.buffer).getUint32(from) & 0x7fffffff;
  return String(number % 10 ** CODE_DIGITS).padStart(CODE_DIGITS, '0');
}

// the step a code belongs to, a step either side for clocks that differ
async function codeStep(secret, code) {
  const now = Math.floor(Date.now() / CODE_PERIOD);
  for (const step of [now, now - 1, now + 1]) {
    if (await checkintegrity(await codeAt(secret, step), code)) return step;
  }
  return 0;
}

const recoveryHash = code => genIntegrity('recovery|' + code);

// a code from the app, or one of the recovery codes; each works once
async function secondFactorPassed(who, given) {
  const row = await authRow('totp', await authId(who));
  if (!row) return false;
  const kept = JSON.parse(await unseal(row.data));
  const code = String(given || '').replace(/[\s-]/g, '').toLowerCase();
  if (new RegExp(`^\\d{${CODE_DIGITS}}$`).test(code)) {
    const step = await codeStep(kept.secret, code);
    if (!step) return false;
    const used = await DB.prepare("UPDATE gdi_auth SET n = ?1 WHERE kind = 'totp' AND id = ?2 AND n < ?1").bind(step, row.id).run();
    return Boolean(used.meta.changes);
  }
  const hash = await recoveryHash(code);
  if (!kept.codes.includes(hash)) return false;
  kept.codes = kept.codes.filter(other => other !== hash);
  const used = await DB.prepare("UPDATE gdi_auth SET data = ?1 WHERE kind = 'totp' AND id = ?2 AND data = ?3").bind(await seal(JSON.stringify(kept)), row.id, row.data).run();
  return Boolean(used.meta.changes);
}

const needsCode = async who => Boolean(await authRow('totp', await authId(who)));

// signed in: the cookies for this person
// owner: these were the admin account's own password or passkey, which open the settings too
async function welcome(request, username, where, how, ctx, owner = false) {
  let headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  if (where === 'admin') {
    headers = await adminSignedIn(request);
  } else {
    headers.append('Set-Cookie', await sessionCookie(username, request.headers.get('CF-Connecting-IP')));
    if (owner) headers.append('Set-Cookie', await adminCookie());
    ctx.waitUntil(signedIn(username.slice(0, 100), how, request));
  }
  return new Response(JSON.stringify({ ok: true, redirect: where === 'admin' ? '/' + await adminPath() : '/' }), { headers });
}

// the password was right: hand out a ticket for the second step
const codeWanted = async (username, where, owner = false) => ({ ok: false, code: await makeToken('2fa', { username, where, owner }, 5 * 60000), message: `Enter the ${CODE_DIGITS}-digit code from your authenticator app, or a recovery code.` });

async function sha256(bytes) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
}

// what the browser signed over: the kind of request, our challenge and our address
function clientFacts(clientData, type, origin) {
  const facts = JSON.parse(new TextDecoder().decode(fromBase64Url(clientData)));
  if (facts.type !== type || facts.origin !== origin) throw new Error('This passkey answer is for another page.');
  return new TextDecoder().decode(fromBase64Url(facts.challenge));
}

// made for this site, with the person there and verified (fingerprint, face or PIN)
async function deviceData(authData, host) {
  const bytes = fromBase64Url(authData);
  const site = await sha256(textBytes(host));
  if (bytes.length < 37 || site.some((b, i) => bytes[i] !== b) || (bytes[32] & 0x05) !== 0x05) throw new Error('This passkey answer is not for this site, or you were not verified.');
  return bytes;
}

// authenticators give ECDSA signatures as DER; Web Crypto wants the two numbers side by side
function plainSignature(der) {
  const out = new Uint8Array(64);
  let at = 2 + (der[1] & 0x80 ? der[1] & 0x7f : 0);
  for (const half of [0, 32]) {
    const length = der[at + 1];
    let number = der.subarray(at + 2, at + 2 + length);
    while (number.length > 32) number = number.subarray(1);
    out.set(number, half + 32 - number.length);
    at += 2 + length;
  }
  return out;
}

const PASSKEY_KINDS = {
  '-7': { load: { name: 'ECDSA', namedCurve: 'P-256' }, check: { name: 'ECDSA', hash: 'SHA-256' }, signature: plainSignature },
  '-257': { load: { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, check: { name: 'RSASSA-PKCS1-v1_5' }, signature: bytes => bytes },
};

const loadKey = (key, alg) => crypto.subtle.importKey('spki', fromBase64Url(key), PASSKEY_KINDS[alg].load, false, ['verify']);

// Sign-in steps that need no account yet: the code, and passkeys
async function signInSteps(request, url, ctx) {
  const no = (message, status = 401) => jsonReply({ ok: false, message }, status);
  if (!DB || (!authConfig.enable_login && !url.searchParams.has('admin'))) return no('Not available.', 404);
  if (request.method !== 'POST' || request.headers.get('origin') !== url.origin) return no('Wrong origin.', 403);
  const sent = await request.json().catch(() => ({}));
  await accessTables();
  await loadMembers();

  if (url.pathname === '/signin/code') {
    const ticket = await readToken('2fa', String(sent.ticket || ''));
    if (!ticket) return no('That took too long. Sign in again.');
    // counted for the account, so that guesses from many addresses count together
    const lock = `${LOCK_PREFIX}user:${ownerOf(ticket.username)}`;
    const attempt = await countAttempt(lock);
    if (attempt.fails > LOCK_AFTER) return no(lockMessage(attempt), 429);
    if (!(await secondFactorPassed(ownerOf(ticket.username), sent.code))) return no('That code is not right, or was used already.');
    await clearAttempts(lock);
    await readToken('2fa', sent.ticket, true);
    return welcome(request, ticket.username, ticket.where, 'a password and code', ctx, ticket.owner);
  }

  if (url.pathname === '/signin/passkey/options') {
    if (turnstileReady(url) && !(await turnstilePassed(request, sent.turnstile))) return no(CHECK_FAILED);
    return jsonReply({ ok: true, challenge: await makeToken('pk', {}, 5 * 60000), rpId: url.hostname });
  }

  if (url.pathname === '/signin/passkey') {
    try {
      const challenge = clientFacts(String(sent.clientData), 'webauthn.get', url.origin);
      if (!(await readToken('pk', challenge, true))) return no('That took too long. Try again.');
      const row = await authRow('passkey', String(sent.id));
      if (!row) return no('That passkey is not known here.');
      const kept = JSON.parse(await unseal(row.data));
      const authData = await deviceData(String(sent.authData), url.hostname);
      const signed = joinBytes(authData, await sha256(fromBase64Url(String(sent.clientData))));
      const kind = PASSKEY_KINDS[kept.alg];
      if (!(await crypto.subtle.verify(kind.check, await loadKey(kept.key, kept.alg), kind.signature(fromBase64Url(String(sent.signature))), signed))) return no('That passkey did not check out.');
      const admin = kept.who === 'admin';
      const username = admin ? adminAccount()?.username : kept.who.slice(2);
      if (!username || (!admin && !(await userExists(username, true)))) return no('That account cannot sign in.');
      if (!admin && !authConfig.account.passkeys) return no('Passkeys are switched off on this site.');
      const where = sent.where === 'admin' ? 'admin' : 'site';
      if (where === 'admin' && !admin) return no('That passkey is not for the admin account. Sign in on the site.');
      return welcome(request, username, where, 'a passkey', ctx, admin);
    } catch (error) {
      console.log(error.message);
      return no('That passkey did not check out.');
    }
  }
  return no('Not found.', 404);
}

// Turning the second factor and passkeys on and off, for the signed-in person.
// Each change asks for the password again: a borrowed browser must not be enough.
async function securityAction(request, url, who, name, passwordRight, refusal = 'Write your current password.') {
  const reply = data => jsonReply({ ok: true, ...data });
  const fail = message => jsonReply({ ok: false, message }, 400);
  if (!DB) return fail('This needs a D1 database.');
  if (request.headers.get('origin') !== url.origin) return jsonReply({ ok: false, message: 'Wrong origin.' }, 403);
  const sent = await request.json().catch(() => ({}));
  await accessTables();
  await authTable();
  const sealed = await authId(who);
  // the admin's own are always available
  const allow = who === 'admin' ? { codes: true, keys: true } : { codes: authConfig.account.twofa, keys: authConfig.account.passkeys };
  if (sent.action === 'status') {
    const totp = await authRow('totp', sealed);
    const { results } = await DB.prepare("SELECT id, data, at FROM gdi_auth WHERE kind = 'passkey' AND who = ? ORDER BY at").bind(sealed).all();
    return reply({
      name: name.replace(/^u:/, ''), allow, passwordless: who === 'admin' ? { on: await passwordless(), can: ownerGoogleReady() || results.length > 0 } : null, totp: Boolean(totp), recovery: totp ? JSON.parse(await unseal(totp.data)).codes.length : 0,
      passkeys: await Promise.all(results.map(async r => ({ id: r.id, at: r.at, name: JSON.parse(await unseal(r.data)).name })))
    });
  }

  if ((!allow.codes && /^totp-(start|enable)$/.test(sent.action)) || (!allow.keys && /^passkey-(options|add)$/.test(sent.action))) return fail('The admin has switched this off.');

  if (['totp-start', 'totp-disable', 'passkey-options', 'passkey-remove', 'passwordless'].includes(sent.action)) {
    const lock = lockKey('account', request);
    const attempt = await countAttempt(lock);
    if (attempt.fails > LOCK_AFTER) return fail(lockMessage(attempt));
    if (!(await passwordRight(String(sent.password || '')))) return fail(refusal);
    await clearAttempts(lock);
  }

  if (sent.action === 'passwordless' && who === 'admin') {
    const on = Boolean(sent.on);
    if (on && !ownerGoogleReady() && !(await hasPasskey('admin'))) return fail('Add a passkey, or your Google address as an owner, first.');
    await dbPut('passwordless', on ? '1' : '0');
    await logEvent(name, on ? 'Password sign-in off' : 'Password sign-in on');
    await notifyUser(name, on ? '🔐 Your password no longer signs you in.' : '🔐 Your password signs you in again.');
    return reply({});
  }

  if (sent.action === 'totp-start') {
    const secret = toBase32(crypto.getRandomValues(new Uint8Array(20)));
    const label = encodeURIComponent(authConfig.siteName) + ':' + encodeURIComponent(name);
    const uri = `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(authConfig.siteName)}&digits=${CODE_DIGITS}&period=30&algorithm=SHA1`;
    return reply({ secret, uri, ticket: await makeToken('totp', { who, secret }, 10 * 60000) });
  }
  if (sent.action === 'totp-enable') {
    const pending = await readToken('totp', String(sent.ticket || ''));
    if (!pending || pending.who !== who) return fail('That took too long. Start again.');
    // switched on only once the app has shown a right code, so nobody is locked out
    const step = await codeStep(pending.secret, String(sent.code || '').replace(/\s/g, ''));
    if (!step) return fail(`That code is not right. The app must show ${CODE_DIGITS} digits; try one that does (Aegis, 2FAS, Google Authenticator).`);
    const codes = Array.from({ length: 8 }, () => randomHex(5));
    const data = JSON.stringify({ secret: pending.secret, codes: await Promise.all(codes.map(recoveryHash)) });
    await DB.prepare("INSERT OR REPLACE INTO gdi_auth (kind, id, who, data, n, at) VALUES ('totp', ?1, ?1, ?2, ?3, ?4)").bind(sealed, await seal(data), step, Date.now()).run();
    await readToken('totp', sent.ticket, true);
    await logEvent(name, 'Two-factor on');
    await notifyUser(name, '🔐 Two-factor sign-in was switched on.');
    return reply({ codes });
  }
  if (sent.action === 'totp-disable') {
    await DB.prepare("DELETE FROM gdi_auth WHERE kind = 'totp' AND id = ?").bind(sealed).run();
    await logEvent(name, 'Two-factor off');
    await notifyUser(name, '🔐 Two-factor sign-in was switched off.');
    return reply({});
  }

  if (sent.action === 'passkey-options') {
    const { results } = await DB.prepare("SELECT id FROM gdi_auth WHERE kind = 'passkey' AND who = ?").bind(sealed).all();
    if (results.length >= 10) return fail('10 passkeys at most. Remove one first.');
    return reply({
      challenge: await makeToken('pk-new', { who }, 5 * 60000), rpId: url.hostname, rpName: authConfig.siteName, userName: name,
      userId: toBase64Url((await sha256(textBytes('gdi-passkey|' + who))).slice(0, 32)), exclude: results.map(r => r.id)
    });
  }
  if (sent.action === 'passkey-add') {
    try {
      const challenge = clientFacts(String(sent.clientData), 'webauthn.create', url.origin);
      const pending = await readToken('pk-new', challenge, true);
      if (!pending || pending.who !== who) return fail('That took too long. Start again.');
      await deviceData(String(sent.authData), url.hostname);
      const alg = String(sent.alg);
      const id = String(sent.id);
      if (!PASSKEY_KINDS[alg] || !/^[\w-]{16,1024}$/.test(id)) return fail('This kind of passkey is not supported.');
      await loadKey(String(sent.publicKey), alg);
      const data = JSON.stringify({ who, alg, key: String(sent.publicKey), name: cleanText(sent.name, 40) || 'Passkey' });
      await DB.prepare("INSERT INTO gdi_auth (kind, id, who, data, at) VALUES ('passkey', ?1, ?2, ?3, ?4)").bind(id, sealed, await seal(data), Date.now()).run();
      await logEvent(name, 'Passkey added');
      await notifyUser(name, '🔐 A passkey was added to your account.');
      return reply({});
    } catch (error) {
      console.log(error.message);
      return fail('The passkey could not be added.');
    }
  }
  if (sent.action === 'passkey-remove') {
    await DB.prepare("DELETE FROM gdi_auth WHERE kind = 'passkey' AND id = ? AND who = ?").bind(String(sent.id), sealed).run();
    await logEvent(name, 'Passkey removed');
    await notifyUser(name, '🔐 A passkey was removed from your account.');
    return reply({});
  }
  return fail('Unknown action.');
}

// shared by the pages that sign in or manage passkeys
const PASSKEY_JS = String.raw`
var pkOut = function (buf) { return btoa(String.fromCharCode.apply(null, new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
var pkIn = function (text) { return Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), function (c) { return c.charCodeAt(0); }); };
var pkPost = function (path, body) { return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json(); }); };
async function passkeySignIn(where, say) {
  try {
    var check = document.querySelector('[name="cf-turnstile-response"]');
    var o = await pkPost('/signin/passkey/options' + (where === 'admin' ? '?admin' : ''), { turnstile: check ? check.value : '' });
    if (window.turnstile) turnstile.reset();
    if (!o.ok) return say(o.message);
    var got = await navigator.credentials.get({ publicKey: { challenge: new TextEncoder().encode(o.challenge), rpId: o.rpId, userVerification: 'required' } });
    var done = await pkPost('/signin/passkey' + (where === 'admin' ? '?admin' : ''), { where: where, id: got.id, clientData: pkOut(got.response.clientDataJSON), authData: pkOut(got.response.authenticatorData), signature: pkOut(got.response.signature) });
    if (!done.ok) return say(done.message);
    location.assign(done.redirect);
  } catch (error) {
    say(error.name === 'NotAllowedError' ? 'The passkey was not used.' : 'This browser or address cannot use a passkey here.');
  }
}
`;

// fills #gdi-security: two-factor codes and passkeys of whoever is signed in
const SECURITY_JS = String.raw`
function gdiSecurity(endpoint) {
  var box = document.getElementById('gdi-security');
  var el = function (tag, props) { var e = Object.assign(document.createElement(tag), props || {}); [].slice.call(arguments, 2).forEach(function (c) { if (c) e.append(c); }); return e; };
  // Enter in here must not send the settings form around it
  box.addEventListener('keydown', function (e) { if (e.key === 'Enter') e.preventDefault(); });
  var say = el('p', { className: 'gdi-admin-msg' });
  say.setAttribute('role', 'alert');
  var password = el('input', { className: 'gdi-field-input', type: 'password', autocomplete: 'current-password' });
  password.id = 'sec_password';
  var owner = el('input', { type: 'text', autocomplete: 'username', hidden: true, readOnly: true });
  var area = el('div');
  var call = function (body) { say.textContent = ''; return pkPost(endpoint, body).then(function (r) { if (!r.ok) say.textContent = r.message; return r; }); };
  var button = function (text, kind, click) { return el('button', { type: 'button', className: 'gdi-btn gdi-btn-' + kind, textContent: text, onclick: click }); };
  async function draw() {
    var s = await call({ action: 'status' });
    if (!s.ok) return;
    owner.value = s.name;
    area.textContent = '';
    // what is already switched on stays manageable when the admin stops offering it
    if (s.allow.codes || s.totp) area.append(el('h3', { textContent: 'Two-factor codes' }));
    if (s.totp) {
      area.append(el('p', { className: 'gdi-admin-help', textContent: 'On. ' + s.recovery + ' recovery codes left.' }),
        button('Switch off', 'ghost', async function () { if ((await call({ action: 'totp-disable', password: password.value })).ok) draw(); }));
    } else if (s.allow.codes) {
      area.append(el('p', { className: 'gdi-admin-help', textContent: 'After your password, an 8-digit code from an app on your phone is asked for.' }),
        button('Set up', 'primary', setUp));
    }
    if (s.allow.keys || s.passkeys.length) area.append(el('h3', { textContent: 'Passkeys' }), el('p', { className: 'gdi-admin-help', textContent: 'Sign in with your fingerprint, face, screen lock or security key, without a password. A passkey works on the address you add it on.' }));
    s.passkeys.forEach(function (p) {
      var added = new Date(p.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
      area.append(el('div', { className: 'gdi-passkey' }, el('i', { className: 'bi bi-fingerprint' }),
        el('div', {}, el('b', { textContent: p.name }), el('small', { textContent: 'Added ' + added })),
        button('Remove', 'ghost', async function () { if ((await call({ action: 'passkey-remove', id: p.id, password: password.value })).ok) draw(); })));
    });
    if (s.allow.keys) area.append(button('Add a passkey', 'primary', addPasskey));
    var none = s.passwordless;
    label.hidden = password.hidden = Boolean(none && none.on);
    if (!none) return;
    area.append(el('h3', { textContent: 'Passwordless' }), el('p', { className: 'gdi-admin-help', textContent: none.on
      ? 'On: your password does not sign you in. Use a passkey or your owner Google account. If both are removed, the password works again.'
      : none.can ? 'Off: your password still signs you in. Switch it off to sign in only with a passkey or your owner Google account.'
        : 'Add a passkey, or your Google address under Security, to be able to switch your password off.' }));
    if (none.on || none.can) area.append(button(none.on ? 'Use a password again' : 'Switch my password off', 'ghost', async function () {
      if (!none.on && !confirm('Switch your password off? Make sure your passkey or Google sign-in works on your devices.')) return;
      if ((await call({ action: 'passwordless', on: !none.on, password: password.value })).ok) draw();
    }));
  }
  async function setUp() {
    var s = await call({ action: 'totp-start', password: password.value });
    if (!s.ok) return;
    area.textContent = '';
    var qr = el('div', { className: 'gdi-qr' });
    if (window.qrcode) { var q = qrcode(0, 'M'); q.addData(s.uri); q.make(); qr.innerHTML = q.createImgTag(5, 12); }
    var code = el('input', { className: 'gdi-field-input', inputMode: 'numeric', autocomplete: 'one-time-code', maxLength: 9 });
    code.setAttribute('aria-label', 'Code from the app'); code.placeholder = '8-digit code'; code.style.marginBottom = '12px';
    area.append(el('p', { className: 'gdi-admin-help', textContent: 'Scan this with your authenticator app, or type the key in. Then write the code it shows.' }), qr,
      el('p', { className: 'gdi-admin-help' }, el('code', { textContent: s.secret.replace(/(.{4})/g, '$1 ') })), code,
      button('Switch on', 'primary', async function () {
        var r = await call({ action: 'totp-enable', ticket: s.ticket, code: code.value });
        if (!r.ok) return;
        area.textContent = '';
        area.append(el('p', { className: 'gdi-admin-help', textContent: 'Two-factor is on. Keep these recovery codes somewhere safe: each works once, if you lose your phone. They are not shown again.' }),
          el('pre', { textContent: r.codes.join('\n') }), button('I have saved them', 'primary', draw));
      }));
  }
  async function addPasskey() {
    var o = await call({ action: 'passkey-options', password: password.value });
    if (!o.ok) return;
    try {
      var made = await navigator.credentials.create({ publicKey: {
        challenge: new TextEncoder().encode(o.challenge), rp: { id: o.rpId, name: o.rpName },
        user: { id: pkIn(o.userId), name: o.userName, displayName: o.userName },
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { residentKey: 'required', userVerification: 'required' }, attestation: 'none',
        excludeCredentials: o.exclude.map(function (id) { return { type: 'public-key', id: pkIn(id) }; })
      } });
      var r = made.response;
      var name = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || 'Passkey';
      if ((await call({ action: 'passkey-add', id: made.id, clientData: pkOut(r.clientDataJSON), authData: pkOut(r.getAuthenticatorData()), publicKey: pkOut(r.getPublicKey()), alg: r.getPublicKeyAlgorithm(), name: name })).ok) draw();
    } catch (error) {
      say.textContent = error.name === 'NotAllowedError' ? 'No passkey was made.' : error.name === 'InvalidStateError' ? 'This device has a passkey for you already.' : 'This browser or address cannot make a passkey.';
    }
  }
  var label = el('label', { className: 'gdi-field-label', textContent: 'Current password (asked before any change)' });
  label.htmlFor = 'sec_password';
  box.append(el('form', { onsubmit: function (e) { e.preventDefault(); } }, owner, label, password), say, area);
  draw();
}
`;

const QR_SCRIPT = '<script src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js"></script>';

// /account: a member's own two-factor codes and passkeys
const dayOf = at => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const timeOf = at => new Date(at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC';

// '' when the password is the right one, else what to tell the person
async function wrongPassword(request, account, password) {
  const lock = lockKey('account', request);
  if ((await countAttempt(lock)).fails > LOCK_AFTER) return 'Too many tries. Try again in 15 minutes.';
  if (!(await passwordMatches(account, String(password || '')))) return 'Write your current password.';
  await clearAttempts(lock);
  return '';
}

// the link sent to a new address: opening it asks, pressing the button saves
async function confirmEmail(request, url) {
  const code = url.pathname.slice('/account/email/'.length);
  const post = request.method === 'POST';
  if (post && request.headers.get('origin') !== url.origin) return answer(false, 'Wrong origin.', 403);
  const data = DB && await readToken('email', code, post);
  if (!data) return post ? answer(false, 'This link was used or has ended.', 410) : authPage({ title: 'Email address', subtitle: 'This link was used or has ended', button: '', fields: [], back: '<a href="/settings">Your account</a>' });
  if (!post) return authPage({ title: 'Confirm your email', subtitle: `${data.address} for the account ${data.user}`, button: 'Confirm', fields: [], back: '<a href="/settings">Your account</a>' });
  await membersTable();
  await DB.prepare('UPDATE gdi_users SET email = ? WHERE username IN (?, ?)').bind(await seal(data.address), ...(await either(data.user))).run();
  await logEvent(data.user, 'Email confirmed');
  await notifyUser(data.user, '✉️ Your email address was changed.');
  return answer(true, 'Saved. This address is on your account now.');
}

// everything kept about one person, gone for good
async function eraseAccount(username) {
  await membersTable();
  await accessTables();
  await chatTables();
  await logTables();
  await payTables();
  const person = await either(username);
  await notifyUser(username, '👋 Your account was deleted.');
  await forgetSecurity('u:' + username);
  for (const sql of ['DELETE FROM gdi_users WHERE username IN (?, ?)', 'DELETE FROM gdi_chat WHERE user IN (?, ?)', 'DELETE FROM gdi_chat_ids WHERE user IN (?, ?)', 'DELETE FROM gdi_events WHERE who IN (?, ?)', 'DELETE FROM gdi_downloads WHERE who IN (?, ?)']) {
    await DB.prepare(sql).bind(...person).run();
  }
  // payments stay for the books, without the name
  await DB.prepare('UPDATE gdi_orders SET user = ?1 WHERE user IN (?2, ?3)').bind(await sealKey('(deleted account)'), ...person).run();
  await membersChanged();
  await tellAdmin('changes', `🗑️ ${username} deleted their account.`);
  if (EMBEDDED_MEMBERS && CF_API_TOKEN) await applyChanges().catch(error => console.log(error.message));
}

async function accountAction(sent, request, url, who) {
  const { user, row, account, fixed } = who;
  const no = (message, status = 400) => jsonReply({ ok: false, message }, status);
  const ok = data => jsonReply({ ok: true, ...data });
  const action = String(sent.action || '');
  if (action.startsWith('tg-')) {
    if (!linksOn()) return no('Linking Telegram is not switched on.', 404);
    // a borrowed browser must not be able to send this account's news elsewhere
    if (account && action !== 'tg-status') {
      const wrong = await wrongPassword(request, account, sent.password);
      if (wrong) return no(wrong);
    }
    return telegramAction(sent, user);
  }
  if (action === 'prefs') {
    await saveAlerts(user, Array.isArray(sent.alerts) ? sent.alerts.map(String) : []);
    return ok({ message: 'Saved.' });
  }
  const off = { password: !authConfig.account.password, email: !authConfig.account.email, delete: !authConfig.account.erase };
  if (off[action]) return no('The admin has switched this off.');
  if (action === 'password') {
    if (!row?.hash) return no('This password cannot be changed here. Ask the admin.');
    const wrong = await wrongPassword(request, row, sent.password);
    if (wrong) return no(wrong);
    const next = String(sent.next || '');
    if (next.length < 8) return no('Use a password of at least 8 characters.');
    const salt = randomHex(16);
    await DB.prepare('UPDATE gdi_users SET salt = ?, hash = ? WHERE username IN (?, ?)').bind(salt, await seal(await hashPassword(next, salt)), ...(await either(user))).run();
    members_state.people.delete(user);
    await membersChanged();
    await signOutOthers(user);
    await logEvent(user, 'Password changed');
    await notifyUser(user, '🔐 Your password was changed.');
    // the browser making the change stays signed in
    return jsonReply({ ok: true, message: 'Your password was changed. Other browsers are signed out.' }, 200, { 'Set-Cookie': await sessionCookie(user, request.headers.get('CF-Connecting-IP')) });
  }
  if (action === 'email') {
    if (!row || isEmail(user) || !authConfig.email) return no('The address cannot be changed here. Ask the admin.');
    const address = String(sent.email || '').trim().toLowerCase();
    if (!isEmail(address) || address.length > 200) return no('Write an email address.');
    if (row.hash) {
      const wrong = await wrongPassword(request, row, sent.password);
      if (wrong) return no(wrong);
    }
    if ((await countAttempt(lockKey('email', request))).fails > LOCK_AFTER) return no('Too many tries. Try again in 15 minutes.', 429);
    const link = `${url.origin}/account/email/${await makeToken('email', { user, address }, 30 * 60000)}`;
    const sentOut = await writeTo(address, `Confirm that this is your email address on ${authConfig.siteName}. The link works for 30 minutes.`, 'Confirm this address', link);
    return sentOut ? ok({ message: 'A link was sent to ' + address + '. Open it to confirm.' }) : no('The email could not be sent. Try again later.', 502);
  }
  if (action === 'delete') {
    if (!row || fixed) return no('This account cannot be deleted here. Ask the admin.');
    if (String(sent.name || '').trim() !== user) return no('Write your account name exactly as shown.');
    if (row.hash) {
      const wrong = await wrongPassword(request, row, sent.password);
      if (wrong) return no(wrong);
    }
    await eraseAccount(user);
    return jsonReply({ ok: true, redirect: '/login' }, 200, { 'Set-Cookie': 'session=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax' });
  }
  if (!account) return no('This account signs in with Google: protect it in your Google account.');
  return null;
}

async function accountCards(url, who) {
  const { user, row, account, fixed } = who;
  const card = (title, inside, extra = '') => `<section class="gdi-admin-card${extra}"><h2>${title}</h2>${inside}</section>`;
  const help = text => `<p class="gdi-admin-help">${text}</p>`;
  const field = (id, label, type, auto) => `<label class="gdi-field-label" for="${id}">${label}</label><input class="gdi-field-input" id="${id}" type="${type}" autocomplete="${auto}">`;
  const button = (id, text, kind = 'primary') => `<p><button type="button" class="gdi-btn gdi-btn-${kind}" id="${id}">${text}</button></p><p class="gdi-admin-msg" id="${id}_say" role="status"></p>`;
  const facts = list => `<dl class="gdi-facts">${list.map(([name, value]) => `<dt>${name}</dt><dd>${value}</dd>`).join('')}</dl>`;
  const roles = allRoles((await storedMembers()).roles);
  const email = await emailOf(user);
  const role = roles[row ? row.role : 'member'];
  const out = [];

  out.push(card('Profile', facts([['Name', escapeHtml(user)], ['Role', escapeHtml(role?.name || 'Member')],
    ['Access', row?.expires ? 'Until ' + dayOf(row.expires) : 'No end date'], ['Email', email ? escapeHtml(email) : 'None']])
    + `<p>${payOpen(url) && row ? '<a class="gdi-btn gdi-btn-primary" href="/join">Add more time</a> ' : ''}<a class="gdi-btn gdi-btn-ghost" href="/logout">Sign out</a></p>`));

  if (row && !isEmail(user) && authConfig.account.email) {
    out.push(card('Email address', authConfig.email
      ? help('Lets you get links by email and message the admin. We send a link to confirm it.') + field('em_address', email ? 'New address' : 'Your address', 'email', 'email') + (row.hash ? field('em_password', 'Current password', 'password', 'current-password') : '') + button('em_save', 'Send confirmation link')
      : help('This site does not send email. Ask the admin to add your address.')));
  }
  if (row?.hash && authConfig.account.password) {
    out.push(card('Password', field('pw_old', 'Current password', 'password', 'current-password') + field('pw_new', 'New password (8 characters or more)', 'password', 'new-password') + field('pw_again', 'New password again', 'password', 'new-password') + button('pw_save', 'Change password')));
  }

  if (linksOn()) {
    const muted = await mutedAlerts(user);
    out.push(card('Telegram alerts', '<div id="gdi-telegram"></div><span class="gdi-field-label">Send me</span><div id="alerts">'
      + Object.entries(ALERTS).map(([kind, label]) => `<label class="gdi-check"><input type="checkbox" value="${kind}"${muted.includes(kind) ? '' : ' checked'}> ${label}</label>`).join('') + '</div><p class="gdi-admin-msg" id="alerts_say" role="status"></p>'));
  }

  const secured = authConfig.account.twofa || authConfig.account.passkeys || Boolean(await DB.prepare("SELECT 1 FROM gdi_auth WHERE kind IN ('totp', 'passkey') AND who = ?").bind(await authId('u:' + user)).first().catch(() => null));
  if (secured) out.push(card('Sign-in security', account ? '<div id="gdi-security"></div>' : help('You sign in with Google. Two-factor sign-in and passkeys are set in your Google account.')));

  if (authConfig.activity_log && authConfig.account.history) {
    await logTables();
    const { results } = await DB.prepare('SELECT at, what, detail FROM gdi_events WHERE who IN (?, ?) ORDER BY id DESC LIMIT 15').bind(...(await either(user))).all();
    const lines = await Promise.all(results.map(async r => `<li><b>${escapeHtml(r.what)}</b><span>${escapeHtml(await unseal(r.detail))}</span><time>${timeOf(r.at)}</time></li>`));
    out.push(card('Recent activity', lines.length ? `<ul class="gdi-history">${lines.join('')}</ul>` : help('Nothing yet.')));
  }

  await payTables();
  const paid = (await DB.prepare("SELECT plan, amount, currency, at FROM gdi_orders WHERE status = 'paid' AND user IN (?, ?) ORDER BY at DESC LIMIT 20").bind(...(await either(user))).all()).results;
  if (paid.length) out.push(card('Payments', `<ul class="gdi-history">${paid.map(r => `<li><b>${escapeHtml(r.plan)}</b><span>${escapeHtml(`${r.amount} ${r.currency}`)}</span><time>${dayOf(r.at)}</time></li>`).join('')}</ul>`));

  // apart, so that it comes last on the page
  let danger = '';
  if (row && !fixed && authConfig.account.erase) {
    danger = card('Delete my account', help(`This removes your account, messages, activity, passkeys and linked Telegram for good. It cannot be undone${row.expires > Date.now() ? ', and the time left on your access is lost' : ''}. Payment records are kept without your name.`)
      + field('del_name', `Write <b>${escapeHtml(user)}</b> to confirm`, 'text', 'off') + (row.hash ? field('del_password', 'Current password', 'password', 'current-password') : '') + button('del_go', 'Delete my account permanently', 'danger'), ' gdi-danger');
  }
  return [out.join(''), danger];
}

const ACCOUNT_JS = String.raw`
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var send = function (id, body, after) {
    var button = $(id), say = $(id + '_say');
    button.disabled = true;
    pkPost('/account', body).then(function (r) {
      say.textContent = r.message || '';
      if (r.ok && after) after(r);
    }).catch(function () { say.textContent = 'The site could not be reached. Try again.'; }).finally(function () { button.disabled = false; });
  };
  var on = function (id, go) { if ($(id)) $(id).onclick = go; };
  on('em_save', function () { send('em_save', { action: 'email', email: $('em_address').value, password: ($('em_password') || {}).value }); });
  on('pw_save', function () {
    if ($('pw_new').value !== $('pw_again').value) { $('pw_save_say').textContent = 'The two new passwords are not the same.'; return; }
    send('pw_save', { action: 'password', password: $('pw_old').value, next: $('pw_new').value }, function () { $('pw_old').value = $('pw_new').value = $('pw_again').value = ''; });
  });
  on('del_go', function () {
    if (!confirm('Delete your account for good?')) return;
    send('del_go', { action: 'delete', name: $('del_name').value, password: ($('del_password') || {}).value }, function (r) { location.assign(r.redirect); });
  });
  if ($('alerts')) $('alerts').onchange = function () {
    var wanted = Array.from($('alerts').querySelectorAll('input:checked'), function (i) { return i.value; });
    pkPost('/account', { action: 'prefs', alerts: wanted }).then(function (r) { $('alerts_say').textContent = r.message || ''; });
  };
})();
`;

async function ownAccount(request, url) {
  if (url.pathname.startsWith('/account/email/')) return confirmEmail(request, url);
  if (url.pathname !== '/account') return notFound();
  const user = authConfig.enable_login ? await cookieUser(request) : '';
  if (!user) return new Response('', { status: 302, headers: { Location: '/login' } });
  if (request.method !== 'POST' || isSiteAdmin(user)) return new Response('', { status: 302, headers: { Location: '/settings' } });
  if (!DB) return notFound();
  const who = await accountOf(user);
  {
    if (request.headers.get('origin') !== url.origin) return jsonReply({ ok: false, message: 'Wrong origin.' }, 403);
    const sent = await request.clone().json().catch(() => ({}));
    const done = await accountAction(sent, request, url, who);
    return done || securityAction(request, url, 'u:' + user, user, password => passwordMatches(who.account, password));
  }
}

async function accountOf(user) {
  const row = await memberRow(user, true);
  const listed = authConfig.users_list.find(u => u.username === user);
  return { user, row, account: row?.hash ? row : (!row && listed) || null, fixed: isOwnerEmail(user) };
}

// ── Linked Telegram accounts ────────────────────────────────────────────────
// A member links their own Telegram to hear about their account. It is never a
// way to sign in. The person opens the bot with a one-time code and presses
// Start; the bot's webhook then knows which chat is theirs.
const linksOn = () => Boolean(DB && authConfig.enable_login && authConfig.telegram?.links);

async function linkedChat(username) {
  if (!DB || !username) return '';
  const row = await authRow('tg', await authId('u:' + username));
  return row ? JSON.parse(await unseal(row.data)).chat : '';
}

async function unlinkTelegram(who) {
  await authTable();
  await DB.prepare("DELETE FROM gdi_auth WHERE kind IN ('tg', 'tgchat') AND who = ?").bind(who).run();
}

const chatId = chat => genIntegrity('tgchat|' + chat);

// one account to a chat, and one chat to an account
async function linkTelegram(username, chat) {
  const who = await authId('u:' + username);
  const id = await chatId(chat);
  const before = await authRow('tgchat', id);
  if (before) await unlinkTelegram(before.who);
  await unlinkTelegram(who);
  const data = await seal(JSON.stringify({ chat }));
  await DB.prepare("INSERT INTO gdi_auth (kind, id, who, data, at) VALUES ('tg', ?1, ?1, ?2, ?3)").bind(who, data, Date.now()).run();
  await DB.prepare("INSERT INTO gdi_auth (kind, id, who, data, at) VALUES ('tgchat', ?1, ?2, '', ?3)").bind(id, who, Date.now()).run();
}

const ALERTS = { signin: 'Sign-ins to my account', account: 'Changes to my account and its security', reply: 'Answers from the admin', money: 'Payments and the end of my access' };

async function mutedAlerts(username) {
  const row = await authRow('prefs', await authId('u:' + username));
  return row ? JSON.parse(await unseal(row.data)).mute : [];
}

async function saveAlerts(username, wanted) {
  const who = await authId('u:' + username);
  const mute = Object.keys(ALERTS).filter(kind => !wanted.includes(kind));
  await authTable();
  await DB.prepare("INSERT OR REPLACE INTO gdi_auth (kind, id, who, data, at) VALUES ('prefs', ?1, ?1, ?2, ?3)").bind(who, await seal(JSON.stringify({ mute })), Date.now()).run();
}

// something happened to this account; never breaks what caused it
async function notifyUser(username, text, kind = 'account') {
  if (!linksOn()) return;
  try {
    const chat = await linkedChat(username);
    if (chat && !(await mutedAlerts(username)).includes(kind)) await telegramCall(authConfig.telegram.token, 'sendMessage', { chat_id: chat, text: `${authConfig.siteName}\n${text}`.slice(0, 4000), disable_web_page_preview: true });
  } catch (error) {
    console.log(error.message);
  }
}

// what people write to the bot that is about linking; true when it was one of these
async function linkMessage(message) {
  if (!linksOn() || message?.chat?.type !== 'private' || typeof message.text !== 'string') return false;
  const chat = String(message.chat.id);
  const reply = text => telegramCall(authConfig.telegram.token, 'sendMessage', { chat_id: chat, text: `${authConfig.siteName}\n${text}` }).catch(error => console.log(error.message));
  const start = /^\/start ([0-9a-f]{32})$/.exec(message.text);
  if (start) {
    const data = await readToken('tglink', start[1], true);
    if (data) {
      await linkTelegram(data.user, chat);
      await logEvent(data.user, 'Telegram linked');
    }
    await reply(data ? `✅ Linked to the account ${data.user}. News about it will arrive here. Send /stop to unlink.` : 'That link has ended. Press “Link Telegram account” on the site again.');
    return true;
  }
  if (message.text === '/stop') {
    const row = await authRow('tgchat', await chatId(chat));
    if (row) await unlinkTelegram(row.who);
    await reply(row ? 'Unlinked. Nothing more will be sent here.' : 'This chat is not linked to an account.');
    return Boolean(row) || chat !== authConfig.telegram.chat;
  }
  return false;
}

async function telegramAction(sent, username) {
  const reply = data => jsonReply({ ok: true, ...data });
  if (sent.action === 'tg-status') return reply({ linked: Boolean(await linkedChat(username)) });
  if (sent.action === 'tg-unlink') {
    await unlinkTelegram(await authId('u:' + username));
    await logEvent(username, 'Telegram unlinked');
    return reply({});
  }
  const bot = await telegramCall(authConfig.telegram.token, 'getMe');
  return reply({ url: `https://t.me/${bot.username}?start=${await makeToken('tglink', { user: username }, 10 * 60000)}` });
}

const TELEGRAM_JS = String.raw`
function gdiTelegram(withPassword) {
  var box = document.getElementById('gdi-telegram');
  var el = function (tag, props) { var e = Object.assign(document.createElement(tag), props || {}); return e; };
  var say = el('p', { className: 'gdi-admin-msg' }), area = el('div');
  say.setAttribute('role', 'alert');
  var call = function (action) {
    var password = withPassword && document.getElementById('sec_password');
    return pkPost('/account', { action: action, password: password ? password.value : '' }).then(function (r) { say.textContent = r.ok ? '' : r.message; return r; });
  };
  var waiting = 0;
  var button = function (text, kind, click) { return el('button', { type: 'button', className: 'gdi-btn gdi-btn-' + kind, textContent: text, onclick: click }); };
  async function draw() {
    clearInterval(waiting);
    var s = await pkPost('/account', { action: 'tg-status' });
    area.textContent = '';
    if (s.linked) {
      area.append(el('p', { className: 'gdi-admin-help', textContent: 'Linked. Sign-ins, changes to your account and answers from the admin are sent to you there.' }),
        button('Unlink', 'ghost', async function () { if ((await call('tg-unlink')).ok) draw(); }));
      return;
    }
    area.append(el('p', { className: 'gdi-admin-help', textContent: 'Get news about your account on Telegram. This does not sign you in with Telegram.' }),
      button('Link Telegram account', 'primary', async function () {
        var r = await call('tg-link');
        if (!r.ok) return;
        area.textContent = '';
        area.append(el('p', { className: 'gdi-admin-help', textContent: 'Open the bot and press Start. This page notices it by itself.' }),
          el('a', { className: 'gdi-btn gdi-btn-primary', textContent: 'Open Telegram', href: r.url, target: '_blank', rel: 'noopener' }));
        var tries = 0;
        waiting = setInterval(async function () {
          if (++tries > 200) return draw();
          if ((await pkPost('/account', { action: 'tg-status' })).linked) draw();
        }, 3000);
      }));
  }
  box.append(say, area);
  draw();
}
`;

// an account that can be written back to: an email address, or a linked Telegram
async function emailOf(user) {
  if (isEmail(user)) return user;
  if (!DB) return '';
  await membersTable();
  const row = await DB.prepare('SELECT email FROM gdi_users WHERE username IN (?, ?)').bind(...(await either(user))).first();
  return row?.email ? unseal(row.email) : '';
}

// who is writing to the admin, or the reason they may not
async function messenger(user) {
  if (!authConfig.msg_need_contact) return user && (await userExists(user, true)) ? { user, email: await emailOf(user), linked: Boolean(await linkedChat(user)) } : { user: '' };
  if (!user || !(await userExists(user, true))) return { user: '', why: 'Sign in to message the admin.' };
  const email = await emailOf(user);
  const linked = Boolean(await linkedChat(user));
  if (email || linked || isSiteAdmin(user) || isOwnerEmail(user)) return { user, email, linked };
  return { user, why: linksOn() ? 'So the admin can answer you, link your Telegram account first.' : 'So the admin can answer you, your account needs an email address. Ask the admin to add it.' };
}

function contactBlocked(who) {
  const link = !who.user ? ['/login', 'Sign in'] : linksOn() ? ['/settings', 'Link Telegram account'] : null;
  return new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Message the admin</title>${THEME_SCRIPT}
<style>body{margin:0;padding:48px 24px;background:#0b1120;color:#e8eefc;font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center}
h1{font-size:19px;margin:0 0 10px}p{margin:0 auto 20px;max-width:320px;color:#9aa8c7}a{display:inline-block;padding:11px 20px;border-radius:10px;background:#1f6fe0;color:#fff;font-weight:600;text-decoration:none}
[data-bs-theme=light] body{background:#eef3fb;color:#0f1b30}[data-bs-theme=light] p{color:#4d5c75}</style></head>
<body><h1>Message the admin</h1><p>${escapeHtml(who.why)}</p>${link ? `<a href="${link[0]}" target="_top">${link[1]}</a>` : ''}</body></html>`, { status: 403, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}

// ── Undoing an update ───────────────────────────────────────────────────────
// After an update the admin is sent a link that goes back to the version before.
const ROLLBACK_LASTS = 7 * DAY;

async function offerRollback(settings, from, to) {
  const origin = settings.site_origin || settings.push_origin;
  const secrets = readSecrets();
  const telegram = telegramConfig(settings, secrets);
  const mail = emailConfig(settings, secrets);
  if (!DB || !origin || !(telegram || mail) || isNewerRelease(FIRST_UPDATABLE, from)) return;
  try {
    const link = `${origin}/rollback/${await makeToken('rollback', { from, to }, ROLLBACK_LASTS)}`;
    const dashboard = `https://dash.cloudflare.com/${settings.cf_account_id}/workers/services/view/${settings.cf_script_name}/production/deployments`;
    const text = `↩️ Updated from ${from} to ${to}\nIf something is wrong, undo it here (works once, for 7 days): ${link}\nAn older version may not have every protection of this one.\nIf that page does not open, roll back in Cloudflare: ${dashboard}`;
    await tellAdmin('changes', text, telegram, mail && { ...mail, button: { label: 'Undo this update', url: link } });
  } catch (error) {
    console.log(error.message);
  }
}

// kept apart from the rest of the site, so that it works when other things do not
async function rollbackPage(request) {
  const url = new URL(request.url);
  const page = (title, inside, status = 200) => new Response(`<!DOCTYPE html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>
<body style="font:16px/1.6 system-ui,sans-serif;background:#0b1220;color:#e6edf7;max-width:420px;margin:12vh auto;padding:0 20px"><h1 style="font-size:22px">${title}</h1>${inside}`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } });
  const code = url.pathname.slice('/rollback/'.length);
  try {
    const data = DB && await readToken('rollback', code);
    if (!data) return page('This link was used or has ended', '<p>Roll back from Settings → Account &amp; system → Software update.</p>', 410);
    // opening the link only asks: mail scanners open links by themselves
    if (request.method !== 'POST') {
      return page(`Go back to ${escapeHtml(data.from)}?`, `<p>This site was updated to ${escapeHtml(data.to)}. Automatic updates are switched off until you turn them on again.</p><form method="post"><button style="font:inherit;padding:10px 20px;border:0;border-radius:10px;background:#3a8cff;color:#fff;cursor:pointer">Undo the update</button></form>`);
    }
    const message = await rollBack(data.from);
    await readToken('rollback', code, true);
    return page('Done', `<p>${escapeHtml(message)}</p><p><a style="color:#7ab4ff" href="/">Open the site</a></p>`);
  } catch (error) {
    console.log(error.message);
    return page('That did not work', `<p>${escapeHtml(error.message)}</p>`, 500);
  }
}

// ── Members, as the settings page manages them ──
async function membersList(manager) {
  await accessTables();
  const now = await storedMembers();
  const requests = (await DB.prepare('SELECT id, name, email, note, at FROM gdi_requests ORDER BY at DESC LIMIT 200').all()).results;
  const { results } = await DB.prepare('SELECT username, role, expires, disabled, source, created FROM gdi_users ORDER BY created DESC LIMIT 2000').all();
  const roles = allRoles(now.roles);
  for (const row of results) row.username = await unseal(row.username);
  for (const row of requests) {
    for (const key of ['name', 'email', 'note']) row[key] = await unseal(row[key]);
  }
  return {
    ok: true,
    manager,
    waiting: await changesWaiting(await readSettings()),
    members: results,
    requests,
    payments: manager ? [] : await paymentsList(),
    roles,
    signup: signupOpen(now.signup) ? now.signup : null,
    drives: authConfig.roots.map(root => ({ id: root.id, name: root.name })),
    // still kept in the old places until Process moves them
    older: authConfig.users_list.slice(1).map(u => u.username).filter(name => !results.some(r => r.username === name)),
  };
}

async function membersChange(form, manager, origin) {
  await membersTable();
  const now = await storedMembers();
  const roles = allRoles(now.roles);
  // a manager gives and takes only the roles that manage nothing
  const allowed = id => id !== 'owner' && id !== 'public' && roles[id] && (!manager || (!roles[id].manage_members && !roles[id].send_push));
  const expires = Math.max(Number(form.expires) || 0, 0);
  const done = async (message, changed = true) => {
    if (changed) await membersChanged();
    return { ok: true, message };
  };
  if (form.action === 'add') {
    if (!allowed(form.role)) throw new Error('You cannot give that role.');
    const lines = String(form.names || '').split(/[\n,]+/).map(line => line.trim()).filter(Boolean).slice(0, 100);
    if (!lines.length) throw new Error('Write at least one address or name:password.');
    const added = [], left = [];
    for (const line of lines) {
      const at = line.indexOf(':');
      const username = userName(cleanText(at < 0 ? line : line.slice(0, at), 100));
      const password = at < 0 ? '' : line.slice(at + 1);
      if (!username || (!password && !username.includes('@'))) left.push(`${line.split(':')[0]} (a name needs a password: name:password)`);
      else if (password && password.length < 8) left.push(`${username} (password under 8 characters)`);
      else if (await nameTaken(username)) left.push(`${username} (already there)`);
      else {
        await addMember(username, password, form.role, expires, 'admin');
        added.push(username);
      }
    }
    return done(`${added.length} added.${left.length ? ' Not added: ' + left.join(', ') : ''}`, added.length > 0);
  }
  if (form.action === 'invite') {
    if (!allowed(form.role)) throw new Error('You cannot give that role.');
    const email = userName(form.email);
    if (email && !isEmail(email)) throw new Error('That is not an email address.');
    if (email && await nameTaken(email)) throw new Error('There is an account for that address already.');
    const { link, sent } = await invite(origin, { role: form.role, email, expires });
    return { ok: true, link, message: sent ? 'Invitation emailed to ' + email + '.' : 'Invitation made. Send this link: ' + link };
  }
  if (form.action === 'request') {
    if (form.role && !allowed(form.role)) throw new Error('You cannot give that role.');
    return { ok: true, message: await decideRequest(origin, Number(form.id) || 0, form.role || '') };
  }
  if (form.action === 'update' || form.action === 'remove') {
    const names = (Array.isArray(form.usernames) ? form.usernames : []).map(String).slice(0, 100);
    for (const username of names) {
      const person = await either(username);
      const row = await DB.prepare('SELECT role FROM gdi_users WHERE username IN (?, ?)').bind(...person).first();
      if (!row) continue;
      if (manager && !allowed(row.role)) throw new Error('Only the owner can change ' + username + '.');
      // told while the link is still there
      const news = [form.action === 'remove' && 'Your account was removed.', form.resetSecurity && 'The admin switched off your two-factor sign-in and passkeys.', form.password && 'The admin changed your password.',
        form.role !== undefined && 'Your role changed.', form.expires !== undefined && 'The end date of your access changed.', form.disabled !== undefined && (form.disabled ? 'Your account was switched off.' : 'Your account was switched on again.')].filter(Boolean);
      if (news.length) await notifyUser(username, '👤 ' + news.join('\n'));
      if (form.action === 'remove') await signOutOthers(username);
      if (form.action === 'remove') await forgetSecurity('u:' + username);
      else if (form.resetSecurity) await forgetSecondSteps('u:' + username);
      if (form.action === 'remove') await DB.prepare('DELETE FROM gdi_users WHERE username IN (?, ?)').bind(...person).run();
      else {
        if (form.role !== undefined) {
          if (!allowed(form.role)) throw new Error('You cannot give that role.');
          await DB.prepare('UPDATE gdi_users SET role = ? WHERE username IN (?, ?)').bind(form.role, ...person).run();
        }
        if (form.expires !== undefined) await DB.prepare('UPDATE gdi_users SET expires = ? WHERE username IN (?, ?)').bind(expires, ...person).run();
        if (form.disabled !== undefined) await DB.prepare('UPDATE gdi_users SET disabled = ? WHERE username IN (?, ?)').bind(form.disabled ? 1 : 0, ...person).run();
        if (form.password) {
          if (String(form.password).length < 8) throw new Error('Use a password of at least 8 characters.');
          const salt = randomHex(16);
          await DB.prepare('UPDATE gdi_users SET salt = ?, hash = ? WHERE username IN (?, ?)').bind(salt, await seal(await hashPassword(String(form.password), salt)), ...person).run();
          await signOutOthers(username);
        }
      }
    }
    return done(form.action === 'remove' ? 'Removed.' : 'Saved.');
  }
  if (manager) throw new Error('Only the owner can do that.');
  if (form.action === 'signup') {
    const hours = Math.min(Math.max(Number(form.hours) || 0, 0), 720);
    if (hours && !allowed(form.role)) throw new Error('Choose the role new people get.');
    if (hours && (roles[form.role].manage_members || roles[form.role].send_push)) throw new Error('New people cannot get a role that manages the site.');
    await dbPut('signup', JSON.stringify(hours ? { until: Date.now() + hours * 3600000, role: form.role } : null));
    return done(hours ? 'Signup is open.' : 'Signup is closed.');
  }
  if (form.action === 'role') {
    const given = form.role || {};
    let id = String(form.id || '');
    if (!id) id = 'custom-' + randomHex(4);
    if (id === 'owner' || (!builtInRoles()[id] && !/^custom-[0-9a-f]{8}$/.test(id))) throw new Error('That role cannot be changed.');
    const role = { name: builtInRoles()[id]?.name || cleanText(given.name, 40) };
    if (!role.name) throw new Error('Give the role a name.');
    for (const flag of ROLE_FLAGS) role[flag] = Boolean(given[flag]) && !(id === 'public' && flag !== 'download');
    role.daily_downloads = Math.min(Math.max(parseInt(given.daily_downloads) || 0, 0), 100000);
    role.drives = Array.isArray(given.drives) ? given.drives.map(d => cleanText(d, 100)).filter(Boolean) : 'all';
    role.types = Array.isArray(given.types) ? given.types.filter(k => FILE_KINDS.includes(k)) : 'all';
    await dbPut('roles', JSON.stringify({ ...now.roles, [id]: role }));
    return done('Role saved.');
  }
  if (form.action === 'role-delete') {
    const rest = { ...now.roles };
    if (!builtInRoles()[form.id] && Array.isArray(rest[form.id]?.drives)) {
      // they would become viewers, who see the names in every drive
      const held = await DB.prepare('SELECT COUNT(*) AS n FROM gdi_users WHERE role = ?').bind(String(form.id)).first();
      if (held.n) throw new Error(`This role keeps ${held.n === 1 ? 'one person' : held.n + ' people'} to certain drives. Give them another role first, so that deleting it does not open more to them.`);
    }
    delete rest[form.id];
    await dbPut('roles', JSON.stringify(rest));
    // people of a role that is gone see names only, until given another
    if (!builtInRoles()[form.id]) await DB.prepare("UPDATE gdi_users SET role = 'viewer' WHERE role = ?").bind(String(form.id)).run();
    return done(builtInRoles()[form.id] ? 'Role set back to how it was.' : 'Role deleted. Its people are now viewers.');
  }
  throw new Error('Unknown action.');
}

// a signed-in site user whose role lets them into part of the settings page
async function managerFor(request) {
  if (!authConfig.enable_login || !DB) return null;
  await loadMembers();
  const user = await cookieUser(request);
  if (!user || isSiteAdmin(user)) return null;
  const who = await principalFor(user, true);
  return who.role.manage_members || who.role.send_push ? who : null;
}

// Process moves the extra users and Google addresses into the database
async function moveUsers(settings, secrets) {
  await membersTable();
  for (const { username, password } of secrets.users || []) {
    if (!(await DB.prepare('SELECT username FROM gdi_users WHERE username IN (?, ?)').bind(...(await either(username))).first())) await addMember(username, String(password), 'member', 0, 'moved');
  }
  for (const address of settings.google_emails || []) {
    if (!(await DB.prepare('SELECT username FROM gdi_users WHERE username IN (?, ?)').bind(...(await either(address))).first())) await addMember(address, '', 'member', 0, 'moved');
  }
  if (secrets.users) secrets.users = [];
  settings.google_emails = [];
  settings.user_names = [];
  await membersChanged();
}

// ── Owner signs in with Google ──
const ownerGoogleReady = () => Boolean(authConfig.owner_emails.length && authConfig.google_client_id_for_login && authConfig.google_client_secret_for_login);

async function ownerGoogleStart(request, url) {
  if (!ownerGoogleReady()) return Response.redirect(url.origin + '/admin', 302);
  const gate = turnstileReady(url);
  if (gate) {
    if (request.method !== 'POST') return Response.redirect(url.origin + '/admin', 302);
    const sent = await request.json().catch(() => ({}));
    if (!(await turnstilePassed(request, sent.turnstile))) return jsonReply({ ok: false, message: CHECK_FAILED }, 401);
  }
  const nonce = await oauthTicket();
  const query = new URLSearchParams({ client_id: authConfig.google_client_id_for_login, redirect_uri: googleRedirect(url), response_type: 'code', scope: 'email profile', state: 'owner.' + nonce, prompt: 'select_account' });
  const google = 'https://accounts.google.com/o/oauth2/v2/auth?' + query;
  const cookie = `gdi_ow=${nonce}; Path=/google/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=600`;
  if (gate) return jsonReply({ ok: true, go: google }, 200, { 'Set-Cookie': cookie });
  return new Response('', { status: 302, headers: { Location: google, 'Set-Cookie': cookie } });
}

async function ownerGoogleBack(request, url) {
  const back = text => Response.redirect(url.origin + '/admin?error=' + encodeURIComponent(text), 302);
  const asked = /(?:^|;\s*)gdi_ow=([0-9a-f.]+)/.exec(request.headers.get('cookie') || '');
  if (!ownerGoogleReady() || !asked || url.searchParams.get('state') !== 'owner.' + asked[1] || !(await ticketHolds(asked[1]))) return back('The Google sign-in took too long. Try again.');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: enQuery({ code: url.searchParams.get('code') || '', client_id: authConfig.google_client_id_for_login, client_secret: authConfig.google_client_secret_for_login, redirect_uri: googleRedirect(url), grant_type: 'authorization_code' })
  });
  const data = await res.json().catch(() => ({}));
  const who = res.ok ? await decodeJwtToken(data.id_token) : {};
  const email = who.email_verified === false ? '' : String(who.email || '').toLowerCase();
  if (!email || !isOwnerEmail(email)) return back('That Google account is not an owner of this site.');
  await signedIn(email, 'Google (owner)', request);
  const headers = new Headers({ Location: url.origin + '/admin' });
  headers.append('Set-Cookie', await adminCookie());
  headers.append('Set-Cookie', await sessionCookie(email, request.headers.get('CF-Connecting-IP')));
  return new Response('', { status: 302, headers });
}

// ── Uploads ─────────────────────────────────────────────────────────────────
// Google Drive's resumable upload, a chunk at a time through this Worker. A
// chunk is streamed straight on, so it costs almost no CPU or memory; it only
// has to stay under Cloudflare's request limit (100 MB on Free and Pro).
// Uploading "from a link", the Worker fetches each chunk from the link itself.
/* global FixedLengthStream */
const UPLOAD_MB = 1048576;
const CHUNK_MOST = 90; // MB, safely under the request limit
const UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files';
// files that change how a folder behaves are the admin's alone
const RESERVED_NAMES = /^(\.password|head\.md|readme\.md)$/i;

const isSiteAdmin = user => Boolean(user) && (user === (adminAccount()?.username || ADMIN_USERNAME) || authConfig.owner_emails.includes(user));

function uploadRights(who) {
  const admin = Boolean(who.owner);
  return {
    admin,
    file: Boolean(who.user) && who.role.upload_file,
    link: Boolean(who.user) && who.role.upload_link,
    max: admin ? 0 : authConfig.upload_max_mb * UPLOAD_MB,
    chunk: authConfig.upload_chunk_mb * UPLOAD_MB,
  };
}

// ── Deleting. Off until the admin switches it on, and only for roles with the right ──
function removeRights(who) {
  const on = (authConfig.enable_login && who.user && who.role.remove && authConfig.remove) || {};
  return { files: Boolean(on.files), folders: Boolean(on.folders), forever: Boolean(on.forever && (on.files || on.folders)) };
}

// what was remembered about folders and files may no longer be true
function forgetListings() {
  for (const each of gds) {
    each.path_children_cache = {};
    each.files = [];
    each.passwords = [];
    each.paths = [];
    each.paths['/'] = each.root.id;
  }
  inside_cache.clear();
}

// ── New folder, rename and move. Off until the admin switches it on, and only for roles with the right ──
const mayOrganise = who => Boolean(authConfig.enable_login && who.user && who.role.organise && authConfig.organise);

async function handleOrganise(request, url, gd, user) {
  if (request.headers.get('origin') !== url.origin) return uploadFail('Wrong origin.', 403);
  const who = await principalFor(user, true);
  if (!mayOrganise(who)) return uploadFail('You are not allowed to do that.', 403);
  const asked = await request.json().catch(() => ({}));
  const missing = () => uploadFail('That item was not found.', 404);

  // a folder of this drive that this person may open; null otherwise, or a reply asking for its password
  const folderAt = async (path, password) => {
    if (!path.startsWith('/') || !path.endsWith('/')) return { reply: uploadFail('Open the folder first.') };
    if (authConfig.enable_password_file_verify) {
      const wanted = await gd.password(path);
      if (wanted && wanted.trim() !== password) return { reply: uploadFail('This folder needs a password. Open it once, then try again.', 401) };
    }
    let id = path === '/' ? gd.root.id : await gd.findPathId(path);
    if (id === 'root') id = authConfig.user_drive_real_root_id;
    if (!id || !(await folderAllowed(who, gd, path))) return { reply: uploadFail('That folder was not found.', 404) };
    return { id };
  };
  const here = await folderAt(String(asked.path || ''), asked.password);
  if (here.reply) return here.reply;

  const options = await gd.requestOptions();
  const json = { ...options.headers, 'Content-Type': 'application/json' };
  const addressOf = id => 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?supportsAllDrives=true';
  const read = (id, fields) => fetch(addressOf(id) + '&fields=' + fields, options).then(r => r.ok ? r.json() : null);
  const taken = async (parent, name) => {
    const query = new URLSearchParams({ q: `'${parent}' in parents and name = '${queryText(name)}' and trashed = false`, fields: 'files(id)', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true' });
    return Boolean((await fetch('https://www.googleapis.com/drive/v3/files?' + query, options).then(r => r.json()).catch(() => ({}))).files?.length);
  };
  const done = async (res, what, detail) => {
    if (!res.ok) return uploadFail(await googleWhy(res), 502);
    forgetListings();
    await logEvent(user, what, detail);
    return jsonReply({ ok: true });
  };
  const goodName = name => name && name !== '.' && name !== '..' && (who.owner || !RESERVED_NAMES.test(name));

  if (asked.action === 'folder') {
    const name = uploadName(asked.name);
    if (!goodName(name)) return uploadFail('Choose another name.');
    if (await taken(here.id, name)) return uploadFail('Something here already has that name.', 409);
    const res = await fetch('https://www.googleapis.com/drive/v3/files?supportsAllDrives=true', { method: 'POST', headers: json, body: JSON.stringify({ name, mimeType: DriveFixedTerms.folder_mime_type, parents: [here.id] }) });
    return done(res, 'Folder made', name);
  }

  let id;
  try {
    id = await decryptString(asked.id);
  } catch (_) {
    return missing();
  }
  const item = await read(id, 'name,mimeType,parents,capabilities(canRename,canMoveItemWithinDrive)');
  // only what is in the folder that was open: an id from elsewhere cannot be used here
  if (!item || item.parents?.[0] !== here.id) return missing();
  if (authConfig.roots.some(root => root.id === id)) return uploadFail('This folder is one of the site\'s drives.', 403);
  if (!who.owner && RESERVED_NAMES.test(item.name)) return uploadFail('Only the admin can change a file with this name.', 403);
  const allowed = item.capabilities || {};
  const no = () => uploadFail('Google does not let this account do that here. It needs more rights on the drive.', 403);

  if (asked.action === 'rename') {
    const name = uploadName(asked.name);
    if (!goodName(name)) return uploadFail('Choose another name.');
    if (name === item.name) return jsonReply({ ok: true });
    if (allowed.canRename === false) return no();
    if (await taken(here.id, name)) return uploadFail('Something here already has that name.', 409);
    return done(await fetch(addressOf(id), { method: 'PATCH', headers: json, body: JSON.stringify({ name }) }), 'Renamed', `${item.name} → ${name}`);
  }

  if (asked.action === 'move') {
    const there = await folderAt(String(asked.to || ''), asked.toPassword);
    if (there.reply) return there.reply;
    if (there.id === here.id) return uploadFail('It is in that folder already.');
    // a folder cannot go into itself
    for (let at = there.id, depth = 0; at && depth < 40; depth++) {
      if (at === id) return uploadFail('A folder cannot be moved into itself.');
      if (at === gd.root.id) break;
      at = (await gd.findItemById(at))?.parents?.[0];
    }
    if (allowed.canMoveItemWithinDrive === false) return no();
    if (await taken(there.id, item.name)) return uploadFail('That folder already has something with this name.', 409);
    const res = await fetch(addressOf(id) + `&addParents=${encodeURIComponent(there.id)}&removeParents=${encodeURIComponent(here.id)}`, { method: 'PATCH', headers: json, body: '{}' });
    return done(res, 'Moved', `${item.name} → ${String(asked.to)}`);
  }
  return uploadFail('Unknown action.');
}

// action: 'trash' (Google keeps it 30 days), 'restore' (from the trash) or 'forever'
async function handleRemove(request, url, gd, user) {
  if (request.headers.get('origin') !== url.origin) return uploadFail('Wrong origin.', 403);
  const who = await principalFor(user, true);
  const rights = removeRights(who);
  if (!rights.files && !rights.folders) return uploadFail('You are not allowed to delete.', 403);
  const asked = await request.json().catch(() => ({}));
  const action = ['trash', 'restore', 'forever'].includes(asked.action) ? asked.action : 'trash';
  if (action === 'forever' && !rights.forever) return uploadFail('Deleting for good is switched off.', 403);
  const path = String(asked.path || '');
  if (!path.startsWith('/') || !path.endsWith('/')) return uploadFail('Open the folder first.');
  if (authConfig.enable_password_file_verify) {
    const password = await gd.password(path);
    if (password && password.trim() !== asked.password) return uploadFail('This folder needs a password.', 401);
  }
  let parent = path === '/' ? gd.root.id : await gd.findPathId(path);
  if (parent === 'root') parent = authConfig.user_drive_real_root_id;
  if (!parent || !(await folderAllowed(who, gd, path))) return uploadFail('That folder was not found.', 404);
  let id;
  try {
    id = await decryptString(asked.id);
  } catch (_) {
    return uploadFail('That item was not found.', 404);
  }

  const options = await gd.requestOptions();
  const address = 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?supportsAllDrives=true';
  const item = await fetch(address + '&fields=name,mimeType,parents,trashed,capabilities(canTrash,canDelete,canUntrash)', options).then(r => r.ok ? r.json() : null);
  // only what is in the folder that was open: an id from elsewhere cannot be used here
  if (!item || item.parents?.[0] !== parent) return uploadFail('That item was not found.', 404);
  // a shortcut counts as a file: only the shortcut goes, never what it points to
  const folder = item.mimeType === DriveFixedTerms.folder_mime_type;
  if (!(folder ? rights.folders : rights.files)) return uploadFail(folder ? 'Deleting folders is switched off.' : 'Deleting files is switched off.', 403);
  if (authConfig.roots.some(root => root.id === id)) return uploadFail('This folder is one of the site\'s drives.', 403);
  if (!who.owner && RESERVED_NAMES.test(item.name)) return uploadFail('Only the admin can delete a file with this name.', 403);
  const allowed = item.capabilities || {};
  if (!(action === 'forever' ? allowed.canDelete : action === 'restore' ? allowed.canUntrash : allowed.canTrash)) {
    return uploadFail('Google does not let this account do that here. It needs more rights on the drive.', 403);
  }

  const res = await fetch(address, action === 'forever'
    ? { method: 'DELETE', headers: options.headers }
    : { method: 'PATCH', headers: { ...options.headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ trashed: action === 'trash' }) });
  if (!res.ok) return uploadFail(await googleWhy(res), 502);
  forgetListings();
  await logEvent(user, action === 'forever' ? 'Deleted for good' : action === 'restore' ? 'Restored from trash' : 'Moved to trash', (folder ? 'Folder: ' : '') + item.name);
  return jsonReply({ ok: true });
}

const uploadName = name => String(name || '').replace(/[\p{Cc}/\\]/gu, ' ').trim().slice(0, 200);
const uploadFail = (message, status = 400) => jsonReply({ ok: false, message }, status);

// the link a file is taken from, and what is known about it
async function linkSource(address, own) {
  let source;
  try {
    source = new URL(String(address).trim());
  } catch (_) {
    throw new Error('That is not a link.');
  }
  if (!/^https?:$/.test(source.protocol) || source.username || source.password || source.hostname === own) throw new Error('Give an http or https link to the file.');
  const res = await fetch(source.href, { headers: { Range: 'bytes=0-0', 'Accept-Encoding': 'identity' } }).catch(() => null);
  if (!res || !res.ok) throw new Error('The link could not be opened' + (res ? ` (answered ${res.status}).` : '.'));
  res.body?.cancel().catch(() => {});
  const total = /\/(\d+)\s*$/.exec(res.headers.get('Content-Range') || '');
  const size = res.status === 206 && total ? Number(total[1]) : Number(res.headers.get('Content-Length') || NaN);
  if (!Number.isFinite(size)) throw new Error('The server of that link does not say how large the file is.');
  const disposition = res.headers.get('Content-Disposition') || '';
  let name = (/filename\*=UTF-8''([^;]+)/i.exec(disposition) || [])[1] || (/filename="?([^";]+)"?/i.exec(disposition) || [])[1] || new URL(res.url || source.href).pathname.split('/').pop();
  try {
    name = decodeURIComponent(name);
  } catch (_) { /* a stray % is part of the name */ }
  return { url: source.href, size, name, ranges: res.status === 206 };
}

// POST /<n>:upload — check who, where and how large, then open a Drive session
async function startUpload(request, url, gd, user) {
  if (request.headers.get('origin') !== url.origin) return uploadFail('Wrong origin.', 403);
  const who = await principalFor(user, true);
  const rights = uploadRights(who);
  const asked = await request.json().catch(() => ({}));
  const fromLink = Boolean(asked.url);
  if (!(fromLink ? rights.link : rights.file)) return uploadFail('You are not allowed to upload.', 403);
  const path = String(asked.path || '');
  if (!path.startsWith('/') || !path.endsWith('/')) return uploadFail('Open the folder to upload into first.');
  if (authConfig.enable_password_file_verify) {
    const password = await gd.password(path);
    if (password && password.trim() !== asked.password) return uploadFail('This folder needs a password.', 401);
  }
  const parent = path === '/' ? gd.root.id : await gd.findPathId(path);
  if (!parent || !(await folderAllowed(who, gd, path))) return uploadFail('That folder was not found.', 404);

  let source = null;
  if (fromLink) {
    try {
      source = await linkSource(asked.url, url.hostname);
    } catch (error) {
      return uploadFail(error.message);
    }
    if (!source.ranges && source.size > rights.chunk) return uploadFail('The server of that link cannot send the file in parts, so only files up to ' + authConfig.upload_chunk_mb + ' MB can be taken from it.');
  }
  const size = source ? source.size : Number(asked.size);
  if (!Number.isInteger(size) || size < 0) return uploadFail('The size of the file is not known.');
  if (rights.max && size > rights.max) return uploadFail(`Too large: ${authConfig.upload_max_mb} MB at most.`, 413);
  let name = uploadName(asked.name) || uploadName(source?.name) || 'file';
  if (!rights.admin && RESERVED_NAMES.test(name)) return uploadFail('Only the admin can upload a file with this name.', 403);

  const options = await gd.requestOptions();
  // asked first, so that a refusal is known before anything is sent
  const room = await driveItem(gd, parent, 'capabilities/canAddChildren');
  if (room && room.capabilities?.canAddChildren === false) return uploadFail(NO_ADD, 403);
  // two files of one name cannot both be opened here, so the newer one is renamed
  const query = new URLSearchParams({ q: `'${parent}' in parents and name = '${queryText(name)}' and trashed = false`, fields: 'files(id)', supportsAllDrives: 'true', includeItemsFromAllDrives: 'true' });
  const taken = await fetch('https://www.googleapis.com/drive/v3/files?' + query, options).then(r => r.json()).catch(() => ({}));
  if (taken.files?.length) {
    const dot = name.lastIndexOf('.') > 0 ? name.lastIndexOf('.') : name.length;
    name = `${name.slice(0, dot)} (${new Date().toISOString().slice(0, 19).replace(/[T:]/g, '-')})${name.slice(dot)}`;
  }
  const res = await fetch(UPLOAD_URL + '?uploadType=resumable&supportsAllDrives=true', {
    method: 'POST',
    headers: { ...options.headers, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Length': String(size) },
    body: JSON.stringify({ name, parents: [parent] }),
  });
  const session = res.headers.get('Location');
  const id = res.headers.get('X-GUploader-UploadID') || (session && new URL(session).searchParams.get('upload_id'));
  if (!res.ok || !id) {
    return uploadFail(await googleWhy(res), res.status === 403 ? 403 : 502);
  }
  // sealed, so the browser can neither read the session nor change who, what or how large
  const ticket = await encryptString(JSON.stringify({ o: gd.order, i: id, s: size, u: user, n: name, p: path, f: source?.url, e: Date.now() + 6 * 86400000 }), 'upload');
  const upload = JSON.parse(await decryptString(ticket, 'upload'));
  if (!size) return driveState(await sendPart(upload, null, 0, -1), upload, request);
  return jsonReply({ ok: true, ticket, name, size, chunk: rights.chunk, offset: 0 });
}

// one PUT to the Drive session: a part of the file, or with no body a question about it
async function sendPart(upload, body, from, to) {
  const options = await gds[upload.o].requestOptions();
  const headers = { ...options.headers };
  if (upload.s) headers['Content-Range'] = body ? `bytes ${from}-${to}/${upload.s}` : `bytes */${upload.s}`;
  if (body) {
    const fixed = new FixedLengthStream(to - from + 1);
    body.pipeTo(fixed.writable).catch(() => {});
    body = fixed.readable;
  }
  return fetch(`${UPLOAD_URL}?uploadType=resumable&supportsAllDrives=true&upload_id=${encodeURIComponent(upload.i)}`, { method: 'PUT', headers, body });
}

// Why Google said no, in words that say what to do. Anything not listed keeps Google's own.
const NO_ADD = 'The connected Google account cannot add files to this folder. It needs to be a Contributor or above on the drive (Editor on a folder of My Drive).';
const GOOGLE_REASONS = {
  insufficientFilePermissions: NO_ADD,
  insufficientPermissions: 'The connected Google account was not given access to change Drive. Connect it again under Settings.',
  cannotAddChildren: NO_ADD,
  appNotAuthorizedToFile: NO_ADD,
  forbidden: NO_ADD,
  domainPolicy: 'The Google Workspace of this drive does not allow it.',
  sharedDriveMembershipRequired: 'The connected Google account is not a member of this shared drive.',
  teamDriveMembershipRequired: 'The connected Google account is not a member of this shared drive.',
  storageQuotaExceeded: 'There is no storage space left. A service account has only its own 15 GB outside shared drives.',
  teamDriveFileLimitExceeded: 'This shared drive is full: it holds as many items as Google allows.',
  teamDriveHierarchyTooDeep: 'This folder is too deep inside the drive for Google to add to it.',
  numChildrenInNonRootLimitExceeded: 'This folder holds as many items as Google allows.',
  uploadLimitExceeded: 'This account reached Google\'s daily upload limit (750 GB). Try again tomorrow.',
  dailyLimitExceeded: 'Google\'s daily limit was reached. Try again tomorrow.',
  userRateLimitExceeded: 'Google is asking the site to slow down, or the daily upload limit was reached. Try again later.',
  rateLimitExceeded: 'Google is asking the site to slow down. Try again in a few minutes.',
  authError: 'The site\'s sign-in to Google has stopped working. The admin needs to connect it again.',
  notFound: 'That folder is no longer there, or the connected account cannot see it.',
  invalidSharingRequest: 'Google does not allow this here.',
};

async function googleWhy(res) {
  await noticeGoogle(res);
  const error = (await res.json().catch(() => ({}))).error || {};
  return GOOGLE_REASONS[error.errors?.[0]?.reason] || (res.status >= 500 ? 'Google Drive is having trouble. Try again in a moment.' : `Google Drive refused: ${error.message || res.status}`);
}

async function driveState(res, upload, request, event) {
  if (res.status === 308) {
    const got = /bytes=0-(\d+)/.exec(res.headers.get('Range') || '');
    return jsonReply({ ok: true, offset: got ? Number(got[1]) + 1 : 0 });
  }
  if (res.ok) {
    const gd = gds[upload.o];
    // listings kept in memory would not show the new file
    if (gd.path_children_cache) delete gd.path_children_cache[upload.p];
    delete gd.files[upload.p + encodeURIComponent(upload.n)];
    await logEvent(upload.u, 'Upload', `${upload.n} · ${gd.root.name}${upload.p}`);
    const told = tellAdmin('uploads', `💾 Uploaded by ${upload.u}: ${upload.n} (${(upload.s / UPLOAD_MB).toFixed(1)} MB)\nIn ${gd.root.name}${upload.p}\nFrom ${visitorFrom(request)}`);
    if (event) event.waitUntil(told);
    else await told;
    return jsonReply({ ok: true, done: true, offset: upload.s, name: upload.n });
  }
  if (res.status === 404 || res.status === 410) return uploadFail('This upload has expired. Start it again.', 410);
  // 403 tells the page that trying the same part again will not help
  const refused = res.status === 403;
  return uploadFail(await googleWhy(res), refused ? 403 : 502);
}

// /upload/...: what the signed-in user may do, and the parts of a started upload
async function handleUpload(request, url, user, event) {
  const rights = uploadRights(await principalFor(user, true));
  if (url.pathname === '/upload/can') return jsonReply(rights);
  if (request.method === 'OPTIONS' || request.headers.get('origin') !== url.origin) return uploadFail('Wrong origin.', 403);
  const direct = url.pathname === '/upload/chunk';
  const asked = direct ? {} : await request.json().catch(() => ({}));
  let upload;
  try {
    upload = JSON.parse(await decryptString(direct ? request.headers.get('X-GDI-Upload') : asked.ticket, 'upload'));
  } catch (_) {
    return uploadFail('This upload is not known. Start it again.', 410);
  }
  if (upload.u !== user || upload.e < Date.now() || !gds[upload.o] || !(upload.f ? rights.link : rights.file)) return uploadFail('You are not allowed to upload.', 403);

  if (url.pathname === '/upload/status') return driveState(await sendPart(upload, null), upload, request, event);

  if (direct && request.method === 'PUT') {
    const range = /^bytes (\d+)-(\d+)\/(\d+)$/.exec(request.headers.get('Content-Range') || '');
    const [from, to, total] = range ? range.slice(1).map(Number) : [];
    const length = to - from + 1;
    if (!range || total !== upload.s || to >= total || length < 1 || length > CHUNK_MOST * UPLOAD_MB || Number(request.headers.get('Content-Length')) !== length) return uploadFail('That part of the file does not fit.');
    return driveState(await sendPart(upload, request.body, from, to), upload, request, event);
  }

  if (url.pathname === '/upload/pull' && upload.f) {
    const from = Number(asked.from);
    const chunk = Math.min(Math.max(Math.floor(Number(asked.chunk) / UPLOAD_MB) || 1, 1), CHUNK_MOST) * UPLOAD_MB;
    if (!Number.isInteger(from) || from < 0 || from >= upload.s) return uploadFail('That part of the file does not fit.');
    const to = Math.min(from + chunk, upload.s) - 1;
    const part = await fetch(upload.f, { headers: { Range: `bytes=${from}-${to}`, 'Accept-Encoding': 'identity' } }).catch(() => null);
    // the whole file in one answer is as good, when the whole file was asked for
    const whole = part?.status === 200 && from === 0 && to === upload.s - 1;
    if (!part || (!whole && !(part.status === 206 && (part.headers.get('Content-Range') || '').startsWith(`bytes ${from}-${to}/`)))) {
      part?.body?.cancel().catch(() => {});
      return uploadFail('The link stopped giving the file' + (part ? ` (answered ${part.status}).` : '.'), 502);
    }
    try {
      return await driveState(await sendPart(upload, part.body, from, to), upload, request, event);
    } catch (error) {
      console.log(error.message);
      return uploadFail('The link sent less than it promised. Trying again.', 502);
    }
  }
  return uploadFail('Not found.', 404);
}

// ── Browser check ───────────────────────────────────────────────────────────
// Before the site is shown, the browser solves a small sum (proof of work) and
// sends what it is. It gets a signed pass for 30 days, tied to that browser.
// File links are never checked: players and download managers must open them.
// If the sum does not work out, Turnstile (when set up) lets a person through.
const PASS_DAYS = 30;
const CHECK_BITS = 15; // about a second of work for a browser
const AUTOMATED = /headless|bot\b|crawl|spider|curl|wget|python|scrapy|httpclient|go-http|node-fetch|axios/i;
const needsCheck = path => !/^\/(f\/|s\/|p\/|push\/image\/|player$|sw\.js$|logo$|logout$|google\/callback$|favicon\.ico$|robots\.txt$|sitemap\.xml$|manifest\.webmanifest$|dav(\/|$))/.test(path);

const passMac = (request, expires, print) => genIntegrity(`pass|${expires}|${print}|${request.headers.get('User-Agent') || ''}`);

async function hasPass(request) {
  const found = /(?:^|;\s*)gdi_pass=(\d+)\.([0-9a-f]{64})\.([0-9a-f]{64})/.exec(request.headers.get('cookie') || '');
  if (!found || Number(found[1]) < Date.now()) return false;
  return checkintegrity(found[3], await passMac(request, found[1], found[2]));
}

async function verifyBrowser(request, url) {
  const no = message => jsonReply({ ok: false, message }, 403);
  if (request.headers.get('origin') !== url.origin) return no('Wrong origin.');
  const sent = await request.json().catch(() => ({}));
  const print = /^[0-9a-f]{64}$/.test(sent.print) ? sent.print : '0'.repeat(64);
  if (sent.turnstile) {
    if (!turnstileReady(url) || !(await turnstilePassed(request, sent.turnstile))) return no('The Cloudflare check did not pass.');
  } else {
    const [expires, random, mac] = String(sent.challenge || '').split('.');
    if (!(Number(expires) > Date.now()) || !(await checkintegrity(mac, await genIntegrity(`check|${expires}|${random}`)))) return no('The check took too long.');
    if (sent.automated || AUTOMATED.test(request.headers.get('User-Agent') || '')) return no('This looks like an automated browser.');
    const sum = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${sent.challenge}.${print}.${Number(sent.nonce)}`)));
    if (new DataView(sum.buffer).getUint32(0) >>> (32 - CHECK_BITS) !== 0) return no('The answer is wrong.');
  }
  const until = Date.now() + DAY * PASS_DAYS;
  return jsonReply({ ok: true }, 200, { 'Set-Cookie': `gdi_pass=${until}.${print}.${await passMac(request, until, print)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${PASS_DAYS * 86400}` });
}

async function askForCheck(request, url) {
  if (request.method !== 'GET' || !(request.headers.get('Accept') || '').includes('text/html')) {
    return jsonReply({ error: { code: 403, message: 'Open the site in a browser first.' } }, 403, { 'X-GDI-Check': '1' });
  }
  const expires = Date.now() + 5 * 60 * 1000;
  const random = randomHex(16);
  const challenge = `${expires}.${random}.${await genIntegrity(`check|${expires}|${random}`)}`;
  return new Response(checkPage(challenge, turnstileReady(url) ? authConfig.turnstile.sitekey : ''), {
    status: 403,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }
  });
}

function checkPage(challenge, sitekey) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Checking your browser</title>
${THEME_SCRIPT}
<style>
html,body{margin:0;height:100%}
body{display:flex;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;overflow:hidden;background:radial-gradient(circle at 50% 38%,#13213f 0,#070b14 62%);color:#e8eefc;font:16px/1.6 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:center}
main{width:100%;max-width:360px;animation:rise .6s cubic-bezier(.2,.9,.3,1.2) backwards}
h1{font-size:20px;margin:26px 0 6px}p{margin:0;color:#9aa8c7;font-size:14px}
.badge{position:relative;width:132px;height:132px;margin:0 auto}
.badge i{position:absolute;border-radius:50%;border:3px solid transparent}
.badge .r1{inset:0;border-top-color:#4b8dff;border-right-color:rgba(75,141,255,.25);animation:turn 1.3s linear infinite}
.badge .r2{inset:13px;border-bottom-color:#8b6bff;border-left-color:rgba(139,107,255,.25);animation:turn 1.9s linear infinite reverse}
.badge .wave{inset:26px;border:2px solid rgba(75,141,255,.55);animation:wave 2s ease-out infinite}
.badge .wave+.wave{animation-delay:1s}
.core{position:absolute;inset:26px;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:50%;background:linear-gradient(145deg,#2f6fe4,#1440a8);box-shadow:0 10px 36px -6px rgba(75,141,255,.65);animation:breathe 1.8s ease-in-out infinite;transition:background .35s,box-shadow .35s}
.core svg{width:46px;height:46px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.cloud{fill:#fff!important;stroke:none!important}
.tick{display:none;stroke-width:3!important;stroke-dasharray:30;stroke-dashoffset:30}
.scan{position:absolute;left:0;right:0;height:22px;background:linear-gradient(transparent,rgba(255,255,255,.45),transparent);animation:scan 1.5s ease-in-out infinite}
.dots{display:flex;justify-content:center;gap:7px;margin-top:18px}
.dots b{width:7px;height:7px;border-radius:50%;background:#4b8dff;animation:hop 1.1s ease-in-out infinite}
.dots b:nth-child(2){animation-delay:.15s}.dots b:nth-child(3){animation-delay:.3s}
#person{margin-top:18px}
/* passed */
.ok .badge i{border-color:#2fce7f;animation:none;transition:border-color .35s}
.ok .badge .wave{animation:wave .8s ease-out 1}
.ok .core{background:linear-gradient(145deg,#2fce7f,#12864d);box-shadow:0 10px 40px -4px rgba(47,206,127,.7);animation:pop .5s cubic-bezier(.2,.9,.3,1.6)}
.ok .cloud,.ok .scan,.ok .dots,.stuck .scan,.stuck .dots,.stuck .wave{display:none}
.ok .tick{display:block;animation:draw .45s ease .1s forwards}
/* waiting for the visitor */
.stuck .badge i{animation:none;border-color:rgba(245,176,66,.45)}
.stuck .core{background:linear-gradient(145deg,#f5b042,#b9740f);box-shadow:0 10px 36px -6px rgba(245,176,66,.55);animation:none}
@keyframes turn{to{transform:rotate(360deg)}}
@keyframes wave{from{transform:scale(1);opacity:1}to{transform:scale(1.75);opacity:0}}
@keyframes breathe{50%{transform:scale(1.07)}}
@keyframes scan{0%{top:-24px}100%{top:100%}}
@keyframes hop{40%{transform:translateY(-7px);opacity:.5}}
@keyframes pop{from{transform:scale(.6)}}
@keyframes draw{to{stroke-dashoffset:0}}
@keyframes rise{from{opacity:0;transform:translateY(18px)}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.ok .tick{stroke-dashoffset:0}}
[data-bs-theme=light] body{background:radial-gradient(circle at 50% 38%,#dbe9ff 0,#eef3fb 62%);color:#0f1b30}[data-bs-theme=light] p{color:#4d5c75}
</style></head><body>
<main><div class="badge" aria-hidden="true"><i class="wave"></i><i class="wave"></i><i class="r1"></i><i class="r2"></i>
<div class="core"><svg viewBox="0 0 24 24"><path class="cloud" d="M7 18a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 9.6 4.2 4.2 0 0 1 17.4 18Z"/><path class="tick" d="M5 12.5l4.5 4.5L19 7.5"/></svg><span class="scan"></span></div></div>
<h1 id="head">Checking your browser</h1><p id="say" role="status">This takes a moment, and only now and then.</p><div class="dots" aria-hidden="true"><b></b><b></b><b></b></div><div id="person"></div>
<noscript><p>Switch JavaScript on to open this site.</p></noscript></main>
<script>
(function () {
  var challenge = '${challenge}', bits = ${CHECK_BITS}, sitekey = '${escapeHtml(sitekey || '')}';
  var done = false, asked = false;
  var say = function (text) { document.getElementById('say').textContent = text; };
  var digest = function (text) { return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)); };
  var hex = function (buffer) { return Array.from(new Uint8Array(buffer), function (b) { return b.toString(16).padStart(2, '0'); }).join(''); };

  function facts() {
    var canvas = document.createElement('canvas');
    var pen = canvas.getContext('2d');
    if (pen) { pen.font = '16px serif'; pen.fillStyle = '#369'; pen.fillText('gdi browser check', 2, 18); }
    return [navigator.userAgent, navigator.language, screen.width, screen.height, screen.colorDepth,
      Intl.DateTimeFormat().resolvedOptions().timeZone, navigator.hardwareConcurrency, pen ? canvas.toDataURL() : ''].join('|');
  }

  function stop(text) {
    document.body.className = 'stuck';
    say(text);
  }

  // the way through for a person when the check is stuck or has refused
  function askPerson(text) {
    if (done || asked) return;
    asked = true;
    if (!sitekey) return stop(text + ' Reload the page to try again.');
    stop(text + ' Please confirm below that you are a person.');
    var script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.onload = function () {
      turnstile.render('#person', { sitekey: sitekey, theme: document.documentElement.getAttribute('data-bs-theme') || 'dark', callback: function (token) { send({ turnstile: token }); } });
    };
    script.onerror = function () { stop('The Cloudflare check could not be loaded. Reload the page to try again.'); };
    document.head.appendChild(script);
  }

  var print = '';
  function send(answer) {
    answer.print = print;
    return fetch('/__check', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(answer) })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res.ok) return askPerson(res.message);
        // back here within seconds of passing: the browser is not keeping the cookie
        var last = Number(sessionStorage.getItem('gdi-passed') || 0);
        if (Date.now() - last < 10000) return stop('Allow cookies for this site, then reload the page.');
        sessionStorage.setItem('gdi-passed', String(Date.now()));
        done = true;
        // the tick is shown, then the site opens
        document.body.className = 'ok';
        document.getElementById('head').textContent = 'You are in';
        say('Opening the site…');
        document.getElementById('person').textContent = '';
        setTimeout(function () { location.reload(); }, 800);
      })
      .catch(function () { askPerson('The check could not reach the site.'); });
  }

  async function solve() {
    print = hex(await digest(facts()));
    for (var start = 0; !done && !asked; start += 400) {
      var sums = [];
      for (var i = 0; i < 400; i++) sums.push(digest(challenge + '.' + print + '.' + (start + i)));
      var found = (await Promise.all(sums)).findIndex(function (sum) { return new DataView(sum).getUint32(0) >>> (32 - bits) === 0; });
      if (found >= 0) return send({ challenge: challenge, nonce: start + found, automated: navigator.webdriver === true });
    }
  }

  setTimeout(function () { askPerson('This is taking longer than it should.'); }, 12000);
  if (window.crypto && crypto.subtle) solve().catch(function () { askPerson('The check did not work in this browser.'); });
  else askPerson('The check does not work in this browser.');
})();
</script></body></html>`;
}

// ── Admin session ───────────────────────────────────────────────────────────

// signs admin cookies: changes with the account, which signs everyone else out
const adminKey = () => adminAccount()?.session_key || ADMIN_PASSWORD;

async function adminMac(text) {
  return genIntegrity('admin|' + text, adminKey());
}

// The admin may switch their password off. It counts only while a passkey or an owner's
// Google sign-in is there, so the last way in cannot be lost; deleting GDI_ADMIN ends it too.
async function passwordless() {
  if (!adminAccount() || (await dbGet('passwordless')) !== '1') return false;
  if (ownerGoogleReady() || await hasPasskey('admin')) return true;
  // the last way in is gone: the switch goes off, so adding a passkey later does not flip it back
  await dbPut('passwordless', '0');
  return false;
}

// signed in to the panel within the last ten minutes: what stands in for the password
function signedInLately(request) {
  const until = Number(/(?:^|;\s*)gdi_admin=(\d+)\./.exec(request.headers.get('cookie') || '')?.[1]);
  return until - 12 * 3600 * 1000 > Date.now() - 10 * 60 * 1000;
}

async function adminLoginMatches(username, password) {
  const account = adminAccount();
  if (account && await passwordless()) return false;
  if (account) return username === account.username && passwordMatches(account, password);
  const given = await genIntegrity(`${username}\n${password}`, 'login');
  return checkintegrity(given, await genIntegrity(`${ADMIN_USERNAME}\n${ADMIN_PASSWORD}`, 'login'));
}

async function adminCookie() {
  const until = Date.now() + 12 * 3600 * 1000;
  // on every path, so that the cookie does not say where the panel is
  return `gdi_admin=${until}.${await adminMac(until)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=43200`;
}

function forgetAdmin(headers) {
  // /admin: cookies given by earlier versions
  for (const path of ['/', '/admin']) headers.append('Set-Cookie', `gdi_admin=; Path=${path}; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}

// the admin's own sign-in on the panel opens the site too
async function adminSignedIn(request) {
  const headers = new Headers({ 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  headers.append('Set-Cookie', await adminCookie());
  if (adminAccount() && isConfigured() && authConfig.enable_login) {
    headers.append('Set-Cookie', await sessionCookie(adminAccount().username, request.headers.get('CF-Connecting-IP')));
  }
  return headers;
}

async function isAdmin(request) {
  const m = /(?:^|;\s*)gdi_admin=(\d+)\.([0-9a-f]+)/.exec(request.headers.get('cookie') || '');
  if (!m || Number(m[1]) < Date.now()) return false;
  return checkintegrity(m[2], await adminMac(m[1]));
}

function jsonReply(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }
  });
}

function randomHex(bytes) {
  return Array.from(crypto.getRandomValues(new Uint8Array(bytes)), b => b.toString(16).padStart(2, '0')).join('');
}

// how long a browser may keep lists; 0 is not at all
const cacheMinutesOf = value => (value === undefined || value === '' || !Number.isFinite(Number(value)) ? 10 : Math.min(Math.max(Math.round(Number(value)), 0), 1440));

// ── Settings from the admin form ────────────────────────────────────────────

// Names end up inside pages, so characters that could form markup are removed
const cleanText = (v, max = 120) => String(v || '').replace(/[<>"`\\]/g, '').trim().slice(0, max);
const cleanLink = v => (/^(https?:\/\/|mailto:)[^\s<>"'`\\]+$/i.test(String(v || '').trim()) ? String(v).trim() : '');

const cleanLanguage = value => (LANGUAGES.some(([code]) => code === value) ? value : 'auto');
const FEATURE_SWITCHES = ['webdav', 'organise', 'next_episode', 'pwa', 'search_engines', 'block_robots', 'block_ai', 'no_image_index', 'no_snippet', 'watermark', 'search_all_drives', 'google_login', 'single_session', 'ip_changed_action', 'enable_ip_lock', 'disable_anonymous_download', 'direct_link_protection', 'push', 'telegram', 'tg_link', 'acc_2fa', 'acc_passkeys', 'acc_password', 'acc_email', 'acc_history', 'acc_delete', 'msg_need_contact', 'convert', 'delete_files', 'delete_folders', 'delete_forever', 'public_links', 'deep_search', 'tg_signins', 'tg_updates', 'tg_errors', 'tg_daily', 'tg_contact', 'tg_chat', 'tg_uploads', 'email', 'mail_signins', 'mail_updates', 'mail_errors', 'mail_daily', 'mail_contact', 'mail_uploads', 'activity_log', 'download_counter', 'access_requests', 'paid', 'paypal_sandbox', 'login_to_download', 'browser_check', 'short_links', 'disable_audio_download', 'display_download', 'file_details', 'allow_selecting_files', 'render_head_md', 'render_readme_md', 'show_quota', 'hide_footer', 'debug_mode', 'enable_password_file_verify'];
const listOf = value => String(value || '').split(/[\s,]+/).filter(Boolean);

// Returns the settings to keep (not secret) and the secrets to replace
const isEmail = text => /^[^\s@<>,"]+@[^\s@<>,"]+\.[^\s@<>,"]+$/.test(text);

function fromForm(form, old, secrets) {
  const s = {
    ...old,
    siteName: cleanText(form.siteName) || 'gdi.js.org',
    client_id: cleanText(form.client_id, 300),
    private: Boolean(form.private),
    cors: Boolean(form.cors),
    logo: cleanLogo(form.logo),
    language: cleanLanguage(form.language),
    ...cleanSeo(form),
    player: ['gdi', 'videojs', 'plyr', 'dplayer'].includes(form.player) ? form.player : 'gdi',
    company_name: cleanText(form.company_name),
    company_link: cleanLink(form.company_link),
    contact_link: cleanLink(form.contact_link),
    telegram_chat_id: /^-?\d{4,20}$/.test(cleanText(form.telegram_chat_id, 40)) ? cleanText(form.telegram_chat_id, 40) : '',
    display_size: Boolean(form.display_size),
    display_time: Boolean(form.display_time),
    disable_video_download: Boolean(form.disable_video_download),
    auto_update: Boolean(form.auto_update),
    file_link_expiry: Math.min(Math.max(parseInt(form.file_link_expiry) || 7, 1), 365),
    upload_max_mb: Math.min(Math.max(parseInt(form.upload_max_mb) || 2048, 1), 5000000),
    cache_minutes: cacheMinutesOf(form.cache_minutes),
    upload_chunk_mb: Math.min(Math.max(parseInt(form.upload_chunk_mb) || 32, 8), CHUNK_MOST),
    email_to: listOf(form.email_to).map(x => cleanText(x, 200)).filter(isEmail).slice(0, 10),
    email_from: cleanText(form.email_from, 200),
    email_from_name: cleanText(form.email_from_name, 100).replace(/[<>"]/g, ''),
    email_reply_to: cleanText(form.email_reply_to, 200),
    paid_plans: cleanText(form.paid_plans, 1500),
    razorpay_key_id: cleanText(form.razorpay_key_id, 100),
    paypal_client_id: cleanText(form.paypal_client_id, 200),
    owner_emails: listOf(form.owner_emails).map(x => cleanText(x, 200).toLowerCase()).filter(x => x.includes('@')).slice(0, 10),
    google_emails: listOf(form.google_emails).map(x => cleanText(x, 200).toLowerCase()).filter(x => x.includes('@')),
    blocked_region: listOf(form.blocked_region).map(x => x.toUpperCase()).filter(x => /^[A-Z]{2}$/.test(x)),
    blocked_asn: listOf(form.blocked_asn).map(Number).filter(x => x > 0),
  };
  for (const key of FEATURE_SWITCHES) s[key] = Boolean(form[key]);
  s.roots = (Array.isArray(form.roots) ? form.roots : [])
    .map(r => {
      const id = cleanText(r.id, 100) || 'root';
      const type = id === 'root' ? 'root' : (r.type === 'folder' ? 'folder' : 'shared_drive');
      return { id, type, name: cleanText(r.name), protect_file_link: Boolean(r.protect_file_link), hidden: Boolean(r.hidden) };
    })
    .filter(r => r.name);
  if (!s.roots.length) throw new Error('Add at least one drive with a name.');
  if (s.roots.every(r => r.hidden)) throw new Error('Every drive is hidden. Show at least one.');

  // A secret field left empty keeps what is stored
  const next = { ...secrets };
  let serviceAccount = '';
  if (form.client_secret) next.client_secret = String(form.client_secret).trim();
  if (form.telegram_token) {
    const token = String(form.telegram_token).trim();
    if (!/^\d+:[\w-]{30,}$/.test(token)) throw new Error('That is not a Telegram bot token. BotFather gives one like 123456789:AA…');
    next.telegram_token = token;
  }
  if (form.refresh_token) {
    next.refresh_token = String(form.refresh_token).trim();
    s.auth_mode = 'oauth';
  }
  if (form.service_account_json) {
    const sa = JSON.parse(form.service_account_json);
    if (!sa.client_email || !sa.private_key) throw new Error('That is not a service account key file.');
    serviceAccount = JSON.stringify(sa);
    s.auth_mode = 'service_account';
  }
  if (s.telegram && !(next.telegram_token && s.telegram_chat_id)) {
    throw new Error('To switch on Telegram, fill in both the bot token and the chat ID (digits), or untick “Send reports to Telegram”.');
  }
  if (form.resend_key) next.resend_key = String(form.resend_key).trim();
  if (form.razorpay_secret) next.razorpay_secret = String(form.razorpay_secret).trim();
  if (form.paypal_secret) next.paypal_secret = String(form.paypal_secret).trim();
  if (s.paid) {
    const lines = s.paid_plans.split('\n').filter(line => line.trim()).length;
    if (!lines || parsePlans(s.paid_plans).length !== lines) throw new Error('Write each plan as “Name | days | price | role”, for example “Monthly | 30 | 99 INR | member” (12 plans at most).');
    if (!((s.razorpay_key_id && next.razorpay_secret) || (s.paypal_client_id && next.paypal_secret))) throw new Error('To sell access, fill in Razorpay or PayPal, or untick “Sell access”.');
  }
  if (s.email) {
    if (!next.resend_key) throw new Error('To switch on email, fill in the Resend API key, or untick “Send reports by email”.');
    if (!isEmail(s.email_from)) throw new Error('Write the address the emails are sent from.');
    if (s.email_reply_to && !isEmail(s.email_reply_to)) throw new Error('The reply-to address is not an email address.');
    if (!s.email_to.length && !s.owner_emails.length) throw new Error('Write the address the reports are sent to.');
  }
  const lines = String(form.users || '').split('\n').map(line => line.trim()).filter(Boolean);
  if (lines.length) {
    next.users = lines.map(line => {
      const at = line.indexOf(':');
      const username = cleanText(line.slice(0, at), 200);
      const password = line.slice(at + 1);
      if (at < 1 || !username || !password) throw new Error('Write each extra user as name:password.');
      return { username, password };
    }).filter(u => u.username !== adminAccount()?.username);
  }
  if (form.remove_users) next.users = [];
  s.user_names = (next.users || []).map(u => u.username);
  return { settings: s, secrets: next, serviceAccount };
}

// ── Self update ─────────────────────────────────────────────────────────────

const PACKAGE_NAME = '@googledrive/index';

async function cloudflareApi(token, path, init = {}) {
  const res = await fetch('https://api.cloudflare.com/client/v4' + path, {
    ...init,
    headers: { Authorization: 'Bearer ' + token, ...(init.headers || {}) }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) {
    throw new Error(data.errors?.[0]?.message || 'Cloudflare answered ' + res.status);
  }
  return data.result;
}

// Only newer releases of the same major version are installed on their own
function isNewerRelease(candidate, current) {
  if (!/^\d+\.\d+\.\d+$/.test(candidate)) return false;
  const a = candidate.split('.').map(Number);
  const b = current.split('.').map(Number);
  if (a[0] !== b[0]) return false;
  return a[1] !== b[1] ? a[1] > b[1] : a[2] > b[2];
}

async function putSecret(settings, name, text) {
  if (!CF_API_TOKEN || !settings.cf_account_id) throw new Error(TOKEN_MISSING);
  await cloudflareApi(CF_API_TOKEN, `/accounts/${settings.cf_account_id}/workers/scripts/${settings.cf_script_name}/secrets`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, text, type: 'secret_text' })
  });
}

// Store secrets. rev lets the admin page see when the new ones are live.
async function saveSecrets(settings, secrets, serviceAccount) {
  const next = {
    ...secrets,
    crypto_key: secrets.crypto_key || randomHex(16),
    hmac_key: secrets.hmac_key || randomHex(32),
    data_key: secrets.data_key || randomHex(32),
    rev: Date.now(),
  };
  if (serviceAccount) await putSecret(settings, 'GDI_SERVICE_ACCOUNT', serviceAccount);
  await putSecret(settings, 'GDI_SECRETS', JSON.stringify(next));
  data_key_now = next.data_key; // only once it is safely kept
  await dbPut('secrets_rev', String(next.rev));
}

async function secretsArePending() {
  return Number(await dbGet('secrets_rev') || 0) > Number(readSecrets().rev || 0);
}

async function latestVersion() {
  const res = await fetch(`https://registry.npmjs.org/${PACKAGE_NAME}/latest`, { cf: { cacheTtl: 0 } });
  if (!res.ok) throw new Error('Could not read the latest version (npm answered ' + res.status + ').');
  return (await res.json()).version;
}

// Download a release, write the settings into it and replace this Worker's code
async function buildAndUpload(version, settings) {
  if (!CF_API_TOKEN || !settings.cf_account_id) throw new Error(TOKEN_MISSING);
  const res = await fetch(`https://cdn.jsdelivr.net/npm/${PACKAGE_NAME}@${version}/src/worker.js`);
  if (!res.ok) throw new Error(`Could not download version ${version} (${res.status}).`);
  const source = await res.text();
  const marker = /^const EMBEDDED_CONFIG = .*; \/\/ GDI:CONFIG\r?$/m;
  // refuse anything that is not a complete script able to do this again
  if (!source.includes(`const CDN_VERSION = '${version}';`) || !source.includes('export default') || !source.includes('async function buildAndUpload(') || !marker.test(source)) {
    throw new Error(`Version ${version} is not a script this install can switch to.`);
  }
  const sealed = await sealSettings(settings);
  let code = source.replace(marker, () => `const EMBEDDED_CONFIG = ${JSON.stringify(sealed)}; // GDI:CONFIG`);
  // older releases have no place for members: they are left as they are in D1
  const people = /^const EMBEDDED_MEMBERS = .*; \/\/ GDI:MEMBERS\r?$/m;
  const snapshot = people.test(code) ? await membersSnapshot() : null;
  if (snapshot) code = code.replace(people, () => `const EMBEDDED_MEMBERS = ${JSON.stringify(snapshot)}; // GDI:MEMBERS`);
  else if (version === CDN_VERSION && EMBEDDED_MEMBERS) throw new Error('The published ' + version + ' cannot hold the members of this script.');

  const form = new FormData();
  form.append('metadata', JSON.stringify({ main_module: 'worker.js' }));
  form.append('worker.js', new Blob([code], { type: 'application/javascript+module' }), 'worker.js');
  // the /content address replaces the code only: bindings, secrets and triggers stay
  await cloudflareApi(CF_API_TOKEN, `/accounts/${settings.cf_account_id}/workers/scripts/${settings.cf_script_name}/content`, { method: 'PUT', body: form });
}

async function runUpdate(settings) {
  const latest = await latestVersion();
  if (!isNewerRelease(latest, CDN_VERSION)) return `No update: running ${CDN_VERSION}, latest is ${latest}.`;
  await buildAndUpload(latest, settings);
  return `Updated from ${CDN_VERSION} to ${latest}.`;
}

async function updateAndRecord(settings) {
  let message;
  try {
    message = await runUpdate(settings);
  } catch (error) {
    message = 'Update failed: ' + error.message;
  }
  await dbPut('last_update', JSON.stringify({ at: new Date().toISOString(), message }));
  if (!message.startsWith('No update')) await tellAdmin('updates', '🔄 ' + message);
  const moved = /^Updated from (\S+) to (\S+)\.$/.exec(message);
  if (moved) await offerRollback(settings, moved[1], moved[2]);
  return message;
}

// write what changed since the last time into the running version
async function applyChanges() {
  const settings = await readSettings();
  await buildAndUpload(CDN_VERSION, settings);
  const message = 'Members and settings were written into the Worker (version ' + CDN_VERSION + ').';
  await tellAdmin('updates', '🔄 ' + message);
  return message;
}

// ── Going back to an older release ──────────────────────────────────────────
// 2.6.0 is the first release that can update itself, so from any version after
// it there is a way forward again.
const FIRST_UPDATABLE = '2.6.0';

async function olderVersions() {
  const res = await fetch(`https://registry.npmjs.org/${PACKAGE_NAME}`, { headers: { Accept: 'application/vnd.npm.install-v1+json' }, cf: { cacheTtl: 0 } });
  if (!res.ok) throw new Error('Could not read the list of versions (npm answered ' + res.status + ').');
  const newer = (a, b) => isNewerRelease(a, b);
  return Object.keys((await res.json()).versions || {})
    .filter(v => (v === FIRST_UPDATABLE || newer(v, FIRST_UPDATABLE)) && newer(CDN_VERSION, v))
    .sort((a, b) => (newer(a, b) ? -1 : 1));
}

async function rollBack(version) {
  if (!(await olderVersions()).includes(version)) throw new Error('Choose one of the listed versions.');
  const old = await readSettings();
  // or tomorrow's update would bring the newer version straight back
  const settings = { ...old, auto_update: false, rev: Date.now() };
  await buildAndUpload(version, settings);
  await writeSettings(settings);
  let note = '';
  // what only newer versions understand is switched off outside the script too
  if (settings.push) {
    await cloudflareApi(CF_API_TOKEN, `/accounts/${settings.cf_account_id}/workers/scripts/${settings.cf_script_name}/schedules`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([{ cron: DAILY }])
    }).catch(error => { note = ' The cron job could not be set back to daily: ' + error.message; });
  }
  const token = readSecrets().telegram_token;
  if (token && (settings.tg_chat || settings.tg_link || settings.access_requests)) await telegramCall(token, 'deleteWebhook').catch(() => {});
  const message = `Rolled back from ${CDN_VERSION} to ${version}. Automatic updates are now off.`;
  await dbPut('last_update', JSON.stringify({ at: new Date().toISOString(), message }));
  await tellAdmin('updates', '↩️ ' + message);
  return message + note;
}

async function handleScheduled() {
  if (!isManaged()) return;
  const settings = await readSettings();
  // an install that updated itself has no key for the database yet
  const stored = readSecrets();
  if (DB && CF_API_TOKEN && settings.cf_account_id && stored.crypto_key && !stored.data_key && !(await secretsArePending())) {
    await saveSecrets(settings, stored).catch(error => console.log(error.message));
  }
  await sealStored().catch(error => console.log(error.message));
  let note = settings.auto_update && CF_API_TOKEN ? await updateAndRecord(settings) : '';
  // a new version carries the changes with it; otherwise write them into this one
  if (CF_API_TOKEN && settings.cf_account_id && !note.startsWith('Updated')) {
    const waiting = await changesWaiting(settings);
    if (waiting.members || waiting.settings) {
      const applied = await applyChanges().catch(async error => {
        const failed = 'Members and settings could not be written into the Worker: ' + error.message + ' Press “Update code” in Settings.';
        await tellAdmin('changes', '⚠️ ' + failed);
        return failed;
      });
      note = note ? note + '\n' + applied : applied;
    }
  }
  await settlePayments().catch(error => console.log(error.message));
  await remindExpiring().catch(error => console.log(error.message));
  if (reports('daily')) await dailyReport(note);
  if (DB) {
    for (const table of ['gdi_chat', 'gdi_chat_ids']) {
      await DB.prepare(`DELETE FROM ${table} WHERE at < ?`).bind(Date.now() - CHAT_KEEP).run().catch(() => {});
    }
    for (const table of ['gdi_downloads', 'gdi_events']) {
      await DB.prepare(`DELETE FROM ${table} WHERE at < ?`).bind(Date.now() - LOG_KEEP).run().catch(() => {});
    }
  }
}

// The Process button: save everything, then write it into the newest script
async function processSetup(form, url) {
  if (await secretsArePending()) throw new Error('The last secrets are still being applied. Try again in a few seconds.');
  const old = await readSettings();
  const stored = readSecrets();
  const { settings, secrets, serviceAccount } = fromForm(form, old, stored);
  Object.assign(settings, await findTarget(url));
  settings.site_origin = url.origin; // for the links in emails, which the daily run sends too
  const hasAccount = settings.auth_mode === 'service_account'
    ? Boolean(serviceAccount || GDI_SERVICE_ACCOUNT)
    : Boolean(settings.client_id && secrets.client_secret && secrets.refresh_token);
  if (!hasAccount) throw new Error('Connect Google Drive first.');

  if (settings.paid) {
    if (!DB) throw new Error('Selling access needs a D1 database.');
    const roles = allRoles((await storedMembers()).roles);
    const bad = parsePlans(settings.paid_plans).find(plan => !planRole(roles, plan.role));
    if (bad) throw new Error(`Plan “${bad.name}”: there is no role “${bad.role}” that can be sold.`);
  }

  // check new credentials before anything is replaced
  let note = await setUpTurnstile(settings, secrets, url.hostname);
  if (settings.push) {
    if (!secrets.vapid) secrets.vapid = await newVapidKeys();
    settings.push_key = secrets.vapid.publicKey;
    settings.push_origin = url.origin;
  }
  const changed = serviceAccount || form.client_secret || form.refresh_token || settings.client_id !== old.client_id;
  if (changed) {
    Object.assign(authConfig, {
      client_id: settings.client_id,
      client_secret: secrets.client_secret,
      refresh_token: secrets.refresh_token,
      service_account: settings.auth_mode === 'service_account',
      service_account_json: settings.auth_mode === 'service_account' ? JSON.parse(serviceAccount || GDI_SERVICE_ACCOUNT) : undefined,
      expires: undefined,
    });
    applied_signature = ''; // put the stored ones back on the next request
    await getAccessToken().catch(() => { throw new Error('Google rejected these credentials.'); });
  }

  if (DB && ((secrets.users || []).length || (settings.google_emails || []).length)) await moveUsers(settings, secrets);

  if (!stored.crypto_key || !stored.data_key || serviceAccount || JSON.stringify(secrets) !== JSON.stringify(stored)) {
    await saveSecrets(settings, secrets, serviceAccount);
  }
  await sealStored();
  settings.rev = Date.now();
  await writeSettings(settings);

  const latest = await latestVersion();
  // with automatic updates off (as after a roll back) Process keeps the version that is running
  const version = settings.auto_update && isNewerRelease(latest, CDN_VERSION) ? latest : CDN_VERSION;
  await buildAndUpload(version, settings);
  if (version !== CDN_VERSION) await offerRollback(settings, CDN_VERSION, version);
  // notifications need the cron job every minute; one trigger does the daily work too
  if (settings.push || old.push) {
    await cloudflareApi(CF_API_TOKEN, `/accounts/${settings.cf_account_id}/workers/scripts/${settings.cf_script_name}/schedules`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify([{ cron: settings.push ? EVERY_MINUTE : DAILY }])
    }).catch(error => { note += ' The schedule for notifications could not be set: ' + error.message; });
  }
  // Process looks for a newer release too, so the settings page's "Last check" line must say so
  const checked = version !== CDN_VERSION ? `Updated from ${CDN_VERSION} to ${version}.`
    : `${!settings.auto_update && isNewerRelease(latest, CDN_VERSION) ? 'Automatic updates are off' : 'No update'}: running ${version}, latest is ${latest}.`;
  await dbPut('last_update', JSON.stringify({ at: new Date().toISOString(), message: checked }));
  const telegram = telegramConfig(settings, secrets);
  if (wantsWebhook(telegram, settings.access_requests && settings.private !== false)) {
    await setWebhook(telegram, url.origin, true).catch(error => { note += ' The chat could not be connected: ' + error.message; });
  } else if ((old.tg_chat || old.tg_link || old.access_requests) && secrets.telegram_token) {
    await telegramCall(secrets.telegram_token, 'deleteWebhook').catch(() => {});
  }
  await tellAdmin('updates', '🔄 Site updated: settings saved, running version ' + version + '.', telegramConfig(settings, secrets), emailConfig(settings, secrets));
  return { rev: settings.rev, message: 'Done. Your settings are now part of the Worker (version ' + version + ').' + note };
}

const TOKEN_MISSING = 'Add the secret CF_API_TOKEN to this Worker (Cloudflare dashboard → your Worker → Settings → Variables and Secrets), then reload this page.';

// Which account and Worker is this? Worked out from the token and the address.
async function findTarget(url) {
  if (!CF_API_TOKEN) throw new Error(TOKEN_MISSING);
  const accounts = await cloudflareApi(CF_API_TOKEN, '/accounts?per_page=50');
  const label = url.hostname.endsWith('.workers.dev') ? url.hostname.split('.')[0] : '';
  for (const { id } of accounts) {
    let script = label;
    if (!script) {
      const domains = await cloudflareApi(CF_API_TOKEN, `/accounts/${id}/workers/domains?hostname=${url.hostname}`).catch(() => []);
      script = domains?.[0]?.service || 'gdi';
    }
    const found = await cloudflareApi(CF_API_TOKEN, `/accounts/${id}/workers/scripts/${script}/settings`).then(() => true, () => false);
    if (found) return { cf_account_id: id, cf_script_name: script };
  }
  throw new Error('The API token cannot reach this Worker. Create it with the “Edit Cloudflare Workers” template (add Account → Turnstile → Edit for the bot check) for the account this Worker is in.');
}

async function createAccount(form, url) {
  const username = cleanText(form.username, 100);
  const password = String(form.password || '');
  if (!username || username.includes(':')) throw new Error('Choose a username without “:”.');
  if (password.length < 8) throw new Error('Use a password of at least 8 characters.');
  const settings = { ...(await readSettings()), ...(await findTarget(url)) };
  const salt = randomHex(16);
  if (!adminAccount()) await forgetSecurity('admin');
  await dbPut('passwordless', '0');
  const account = { username, salt, hash: await hashPassword(password, salt), session_key: randomHex(32) };
  await writeSettings(settings);
  await putSecret(settings, 'GDI_ADMIN', JSON.stringify(account));
  if (adminAccount()) await signOutOthers(adminAccount().username);
}

// ── Google sign-in for the Drive owner ──────────────────────────────────────

const googleRedirect = url => url.origin + '/google/callback';

const oauthCookie = (value, age) => `gdi_oauth=${value}; Path=/google/callback; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;

async function passwordKey() {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('oauth|' + adminKey()));
  return crypto.subtle.importKey('raw', hash, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

async function sealCookie(value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await passwordKey(), new TextEncoder().encode(JSON.stringify(value))));
  return btoa(String.fromCharCode(...iv, ...data));
}

async function openCookie(text) {
  const bytes = Uint8Array.from(atob(text), c => c.charCodeAt(0));
  const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, await passwordKey(), bytes.slice(12));
  return JSON.parse(new TextDecoder().decode(data));
}

// Answers with the Google address to visit
async function googleStart(request, url) {
  const form = await request.json();
  const clientId = cleanText(form.client_id, 300);
  const clientSecret = String(form.client_secret || '').trim() || readSecrets().client_secret;
  if (!clientId || !clientSecret) throw new Error('Enter the Client ID and Client Secret first.');
  const until = String(Date.now() + 10 * 60 * 1000);
  const query = enQuery({
    client_id: clientId,
    redirect_uri: googleRedirect(url),
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/drive',
    access_type: 'offline',
    prompt: 'consent',
    state: `admin.${until}.${await adminMac(until)}`,
  });
  return jsonReply({ ok: true, url: 'https://accounts.google.com/o/oauth2/v2/auth?' + query }, 200, {
    'Set-Cookie': oauthCookie(await sealCookie({ clientId, clientSecret }), 600)
  });
}

async function googleCallback(request, url) {
  const back = (key, text) => new Response('', { status: 302, headers: { Location: `${url.origin}/admin?${key}=${encodeURIComponent(text)}`, 'Set-Cookie': oauthCookie('', 0) } });
  const [, until, mac] = (url.searchParams.get('state') || '').split('.');
  const cookie = /(?:^|;\s*)gdi_oauth=([^;]+)/.exec(request.headers.get('cookie') || '');
  if (!cookie || !(Number(until) > Date.now()) || !(await checkintegrity(mac, await adminMac(until)))) {
    return back('error', 'The Google sign-in took too long. Try again.');
  }
  const { clientId, clientSecret } = await openCookie(cookie[1]);
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: enQuery({
      code: url.searchParams.get('code') || '',
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: googleRedirect(url),
      grant_type: 'authorization_code',
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!data.refresh_token) return back('error', 'Google did not return access: ' + (data.error_description || data.error || res.status));
  const settings = { ...(await readSettings()), client_id: clientId, auth_mode: 'oauth', ...(await findTarget(url)) };
  await saveSecrets(settings, { ...readSecrets(), client_secret: clientSecret, refresh_token: data.refresh_token }, '');
  await writeSettings(settings);
  return back('ok', 'Google Drive is connected. Press Process to finish.');
}

async function listSharedDrives() {
  const token = await getAccessToken();
  const drives = [];
  let page = '';
  do {
    const res = await fetch('https://www.googleapis.com/drive/v3/drives?pageSize=100' + (page && '&pageToken=' + encodeURIComponent(page)), { headers: { Authorization: 'Bearer ' + token } });
    if (!res.ok) throw new Error('Google Drive answered ' + res.status);
    const data = await res.json();
    drives.push(...(data.drives || []));
    page = data.nextPageToken || '';
  } while (page);
  return drives;
}

// Finds what each ID is. A Worker may only call out about 50 times per request
// on the free plan, so the page sends a few at a time.
const NAMES_PER_REQUEST = 20;

async function namesOfIds(ids) {
  const token = await getAccessToken();
  const ask = path => fetch('https://www.googleapis.com/drive/v3/' + path, { headers: { Authorization: 'Bearer ' + token } });
  const found = [], failed = [];
  for (let i = 0; i < ids.length; i += 5) {
    await Promise.all(ids.slice(i, i + 5).map(async id => {
      let res = await ask('drives/' + encodeURIComponent(id));
      if (res.ok) return found.push({ id, name: (await res.json()).name, type: 'shared_drive' });
      // not a shared drive: it may be a folder
      if (res.status === 404) res = await ask('files/' + encodeURIComponent(id) + '?supportsAllDrives=true&fields=name,mimeType');
      if (!res.ok) return failed.push({ id, reason: res.status === 404 ? 'not found, or this account has no access' : 'Google answered ' + res.status + ', try again' });
      const file = await res.json();
      if (file.mimeType !== 'application/vnd.google-apps.folder') return failed.push({ id, reason: 'is a file, not a drive or folder' });
      found.push({ id, name: file.name, type: 'folder' });
    }));
  }
  return { found, failed };
}

// ── /admin ──────────────────────────────────────────────────────────────────

// sending and listing notifications, for the owner and for roles that may
async function pushApi(request, url, path) {
  const post = request.method === 'POST';
  if (path === '/admin/api/push') {
    if (!DB) throw new Error('Notifications need a D1 database.');
    // for a message sent from here, before the next request has read the settings
    if (post) {
      const settings = await readSettings();
      if (!settings.push || !settings.push_key) throw new Error('Tick “Push notifications” and press Process first.');
      const at = await createPush(await request.json(), url);
      if (at <= Date.now()) await sendDuePushes();
      return jsonReply({ ok: true, message: at <= Date.now() ? 'Sending now.' : 'Scheduled.' });
    }
    await pushTables();
    const people = await DB.prepare('SELECT COUNT(*) AS n FROM gdi_push_subs').first();
    const { results } = await DB.prepare('SELECT id, payload, send_at, sent, failed, done FROM gdi_push_msgs ORDER BY id DESC LIMIT 30').all();
    const messages = await Promise.all(results.map(async m => ({ id: m.id, title: JSON.parse(await unseal(m.payload)).title, at: m.send_at, sent: m.sent, failed: m.failed, done: Boolean(m.done) })));
    return jsonReply({ ok: true, subscribers: people.n, messages });
  }
  if (path === '/admin/api/push-delete' && post) {
    const { id } = await request.json();
    if (DB) await DB.prepare('DELETE FROM gdi_push_msgs WHERE id = ?').bind(Number(id) || 0).run();
    return jsonReply({ ok: true });
  }
  return new Response('Not found.', { status: 404 });
}

async function handleAdmin(request, url) {
  if (!adminKey()) {
    return new Response(adminShell('<h1>One step left</h1><p>Add a secret named <code>ADMIN_PASSWORD</code> to this Worker (Cloudflare dashboard → your Worker → Settings → Variables and Secrets), then reload this page.</p>'), {
      status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' }
    });
  }
  const path = url.pathname;
  const post = request.method === 'POST';
  // forms of other sites must not be able to act as the admin
  if (post && request.headers.get('origin') !== url.origin) return jsonReply({ ok: false, message: 'Wrong origin.' }, 403);

  if (post && path === '/admin/api/login') {
    const { username, password, turnstile } = await request.json().catch(() => ({}));
    // not for the deploy login: removing GDI_ADMIN must always let the owner back in
    if (adminAccount() && turnstileReady(url) && !(await turnstilePassed(request, turnstile))) {
      return jsonReply({ ok: false, message: CHECK_FAILED }, 401);
    }
    const lock_key = lockKey('admin', request);
    const attempt = await countAttempt(lock_key);
    if (attempt.fails > LOCK_AFTER) return jsonReply({ ok: false, message: lockMessage(attempt) }, 429);
    if (!(await adminLoginMatches(String(username || ''), String(password || '')))) {
      await sleep(1000);
      if (attempt.fails >= LOCK_AFTER) return jsonReply({ ok: false, message: lockMessage(attempt) }, 429);
      return jsonReply({ ok: false, message: 'Wrong username or password.' }, 401);
    }
    await clearAttempts(lock_key);
    if (adminAccount() && DB && await needsCode('admin')) return jsonReply(await codeWanted(String(username), 'admin'), 401);
    return new Response(JSON.stringify({ ok: true }), { headers: await adminSignedIn(request) });
  }

  // Google comes back here without the admin cookie: the sealed cookie that only a signed-in
  // admin receives, and the signed state, are the proof
  if (path === '/admin/google') return ownerGoogleStart(request, url);
  if (path === '/google/callback') {
    try {
      if ((url.searchParams.get('state') || '').startsWith('owner.')) return await ownerGoogleBack(request, url);
      return await googleCallback(request, url);
    } catch (_) {
      return Response.redirect(url.origin + '/admin?error=' + encodeURIComponent('The Google sign-in could not be finished. Try again.'), 302);
    }
  }

  const admin = await isAdmin(request);
  // a signed-in member whose role manages people or notifications gets those parts only
  const manager = admin ? null : await managerFor(request);
  if (path === '/admin' || path === '/setup') {
    const sign_in = admin_login.replace('<!--hint-->', adminAccount() ? 'Sign in with your admin account.' : 'Sign in with the name and password from the deploy page. You then create your admin account.')
      .replace('<!--turnstile-->', adminAccount() ? turnstileWidget(url) : '')
      .replace('<!--google-->', ownerGoogleReady() ? `<a class="gdi-btn gdi-btn-google" href="/admin/google" id="owner_google" style="margin-top:10px">${GOOGLE_G}<span>Sign in with Google (owner)</span></a>` : '');
    const keyed = admin || manager || await hasPasskey('admin');
    let door = sign_in.replace('id="admin_passkey"', keyed ? '$&' : '$& data-none');
    if (!admin && !manager && await passwordless()) {
      door = door.replace('Sign in with your admin account.', 'This account signs in without a password.')
        .replace('<div id="pw_fields">', '<div id="pw_fields" hidden>').replace(/ required( autofocus)?>/g, '>')
        .replace('type="submit">Continue', 'type="submit" hidden>Continue');
    }
    return new Response(adminShell(admin || manager ? admin_form : door), {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'same-origin' }
    });
  }
  if (!admin) {
    if (manager) {
      try {
        const { manage_members, send_push } = manager.role;
        if (path === '/admin/api/settings' && !post) return jsonReply({ ok: true, has_account: true, manager: { manage_members, send_push }, admin_name: manager.user, has_token: true, ready: true });
        if (path === '/admin/api/members' && manage_members) return jsonReply(post ? await membersChange(await request.json(), true, url.origin) : await membersList(true));
        if ((path === '/admin/api/push' || path === '/admin/api/push-delete') && send_push) return await pushApi(request, url, path);
        if (path === '/admin/api/logout' && post) return jsonReply({ ok: true }, 200, { 'Set-Cookie': 'session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' });
      } catch (error) {
        return jsonReply({ ok: false, message: error.message }, 400);
      }
    }
    return path.startsWith('/admin/api/') ? jsonReply({ ok: false, message: 'Sign in again.' }, 401) : Response.redirect(url.origin + '/admin', 302);
  }

  // signed in with the deploy login: only the account can be created
  if (!adminAccount() && path.startsWith('/admin/') && !['/admin/api/account', '/admin/api/settings', '/admin/api/logout'].includes(path)) {
    return jsonReply({ ok: false, message: 'Create your admin account first.' }, 403);
  }
  try {
    if (path === '/admin/api/security' && post) {
      const account = adminAccount();
      const without = await passwordless();
      return await securityAction(request, url, 'admin', account.username, password => (without ? signedInLately(request) : passwordMatches(account, password)),
        without ? 'Sign out, sign in again, and make this change within ten minutes.' : undefined);
    }
    if (path === '/admin/api/address' && post) {
      if (!DB) throw new Error('Choosing the address needs a D1 database.');
      const wanted = String((await request.json()).address || '').trim().toLowerCase().replace(/^\/+|\/+$/g, '') || 'admin';
      if (wanted !== 'admin' && !mayBePanel(wanted)) throw new Error('Use 4 to 40 small letters, numbers or dashes, and a name the site does not use already.');
      await dbPut('admin_path', wanted);
      return jsonReply({ ok: true, address: wanted }, 200, { 'Set-Cookie': await adminCookie() });
    }
    if (path === '/admin/api/account' && post) {
      await createAccount(await request.json(), url);
      return jsonReply({ ok: true });
    }
    if (path === '/admin/api/google' && post) return await googleStart(request, url);
    if (path === '/admin/api/settings' && !post) {
      if (!adminAccount()) return jsonReply({ ok: true, has_account: false, has_token: Boolean(CF_API_TOKEN) });
      const settings = await readSettings();
      const secrets = readSecrets();
      const last = await dbGet('last_update');
      return jsonReply({
        ok: true,
        has_account: true,
        admin_name: adminAccount().username,
        settings,
        saved: {
          client_secret: Boolean(secrets.client_secret),
          refresh_token: Boolean(secrets.refresh_token),
          telegram_token: Boolean(secrets.telegram_token),
          resend_key: Boolean(secrets.resend_key),
          razorpay_secret: Boolean(secrets.razorpay_secret),
          paypal_secret: Boolean(secrets.paypal_secret),
          service_account_json: Boolean(GDI_SERVICE_ACCOUNT),
        },
        connected: settings.auth_mode === 'service_account' ? Boolean(GDI_SERVICE_ACCOUNT) : Boolean(secrets.refresh_token),
        pending: await secretsArePending(),
        applied_rev: EMBEDDED_CONFIG?.rev || 0,
        waiting: await changesWaiting(settings),
        ready: isConfigured(),
        panel: await adminPath(),
        redirect_uri: googleRedirect(url),
        version: CDN_VERSION,
        has_token: Boolean(CF_API_TOKEN),
        last_update: last ? JSON.parse(last) : null,
      });
    }
    if (path === '/admin/api/settings') return new Response('Not found.', { status: 404 });
    if (path === '/admin/api/process' && post) return jsonReply({ ok: true, ...(await processSetup(await request.json(), url)) });
    if ((path === '/admin/api/drives' || path === '/admin/api/names') && post) {
      if (!isConfigured()) {
        // before the first Process: use the stored credentials
        applySettings(await readSettings(), readSecrets());
        applied_signature = '';
      }
      if (!isConfigured()) {
        if (await secretsArePending()) throw new Error('Your Google sign in is still being applied. Try again in a few seconds.');
        throw new Error('Google Drive is not connected yet. Press "Sign in with Google" first, or fill in a refresh token or service account and press Process.');
      }
      if (path === '/admin/api/names') {
        const { ids } = await request.json();
        const wanted = (Array.isArray(ids) ? ids : []).map(String).filter(id => /^[\w-]{8,100}$/.test(id));
        return jsonReply({ ok: true, ...(await namesOfIds(wanted.slice(0, NAMES_PER_REQUEST))) });
      }
      return jsonReply({ ok: true, drives: await listSharedDrives() });
    }
    if (path === '/admin/api/versions' && !post) return jsonReply({ ok: true, versions: await olderVersions() });
    if (path === '/admin/api/rollback' && post) return jsonReply({ ok: true, message: await rollBack(String((await request.json()).version || '')) });
    if (path === '/admin/api/members') {
      if (!DB) throw new Error('Members need a D1 database.');
      return jsonReply(post ? await membersChange(await request.json(), false, url.origin) : await membersList(false));
    }
    if (path === '/admin/api/push' || path === '/admin/api/push-delete') return await pushApi(request, url, path);
    if (path === '/admin/api/activity') {
      if (!DB) throw new Error('The log needs a D1 database.');
      if (url.searchParams.get('top')) return jsonReply(await topDownloads());
      return jsonReply(await activity(String(url.searchParams.get('q') || '').slice(0, 100)));
    }
    if (path === '/admin/api/apply' && post) return jsonReply({ ok: true, message: await applyChanges() });
    if (path === '/admin/api/email' && post) {
      const sent = await request.json();
      const list = listOf(sent.to).filter(isEmail).slice(0, 10);
      const config = {
        key: String(sent.key || '').trim() || readSecrets().resend_key,
        from: cleanText(sent.from, 200),
        name: cleanText(sent.name, 100).replace(/[<>"]/g, ''),
        reply: cleanText(sent.reply, 200),
        to: list.length ? list : listOf(sent.owners).filter(isEmail).slice(0, 10),
      };
      if (!config.key || !isEmail(config.from) || !config.to.length) throw new Error('Fill in the API key, the from address and where to send.');
      if (config.reply && !isEmail(config.reply)) throw new Error('The reply-to address is not an email address.');
      await sendEmail({ ...config, origin: url.origin }, 'test', 'Email reports are working\nThis is how reports from your site will look.\n\nSent to: ' + config.to.join(', '));
      return jsonReply({ ok: true, message: 'Test email sent to ' + config.to.join(', ') + '.' });
    }
    if (path === '/admin/api/telegram' && post) {
      const sent = await request.json();
      // the token typed now, or the saved one; it is used here and never sent back
      const token = String(sent.token || '').trim() || readSecrets().telegram_token;
      if (!token || !/^\d+:[\w-]{30,}$/.test(token)) throw new Error('Enter the bot token from BotFather first.');
      if (sent.action === 'find') {
        await telegramCall(token, 'deleteWebhook');
        const updates = await telegramCall(token, 'getUpdates', { limit: 50 }).finally(async () => {
          await setWebhook(authConfig.telegram, url.origin).catch(error => console.log(error.message));
        });
        const chat = updates.map(u => (u.message || u.channel_post || u.my_chat_member)?.chat).filter(Boolean).pop();
        if (!chat) throw new Error('No chat yet. Open your bot in Telegram, send it any message, then try again.');
        return jsonReply({ ok: true, chat: String(chat.id), message: 'Found: ' + (chat.title || chat.username || chat.first_name || chat.id) });
      }
      const chat = String(sent.chat || '').trim() || (await readSettings()).telegram_chat_id;
      if (!chat) throw new Error('Fill in the chat ID first.');
      if (sent.action === 'report') {
        const config = { token, chat, daily: true };
        authConfig.telegram = { ...(authConfig.telegram || {}), ...config };
        if (!(await dailyReport(''))) throw new Error('The report could not be sent. Check the token and chat ID.');
        return jsonReply({ ok: true, message: 'Report sent.' });
      }
      await telegramCall(token, 'sendMessage', { chat_id: chat, text: `${authConfig.siteName}\n✅ Telegram is connected.` });
      return jsonReply({ ok: true, message: 'Test message sent.' });
    }
    if (path === '/admin/api/links' && !post) {
      if (DB) await shortTable();
      const found = DB ? await DB.prepare('SELECT code, name, expires, hits FROM gdi_links ORDER BY expires DESC LIMIT 500').all() : { results: [] };
      return jsonReply({ ok: true, links: found.results });
    }
    if (path === '/admin/api/unlink' && post) {
      const { code } = await request.json();
      if (DB) await DB.prepare('DELETE FROM gdi_links WHERE code = ?').bind(String(code || '')).run();
      return jsonReply({ ok: true });
    }
    if (path === '/admin/api/unlock' && post) {
      if (DB) await DB.prepare("DELETE FROM gdi_logins WHERE key LIKE 'gdi_lock:user:%'").run().catch(() => {});
      memory_locks.clear();
      return jsonReply({ ok: true, message: 'Visitor logins are unlocked.' });
    }
    if (path === '/admin/api/update' && post) {
      const message = await updateAndRecord({ ...(await readSettings()), ...(await findTarget(url)) });
      return jsonReply({ ok: !message.startsWith('Update failed'), message });
    }
    if (path === '/admin/api/logout' && post) {
      const out = jsonReply({ ok: true }, 200, { 'Set-Cookie': 'session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0' });
      forgetAdmin(out.headers);
      return out;
    }
  } catch (error) {
    console.log(error);
    return jsonReply({ ok: false, message: error.message }, 400);
  }
  return new Response('Not found.', { status: 404 });
}

// Browsers and password managers offer saved logins on any box near a password box. Every box that
// is not for signing in says so; secrets are text boxes drawn as dots, so no password box is near.
const NOFILL_JS = `<script>(function(){
var real=/^(username|current-password|new-password|one-time-code|email|name)$/,dots=window.CSS&&CSS.supports('-webkit-text-security','disc');
function mark(n){
if(n.matches('[type=checkbox],[type=radio],[type=file],[type=range],[type=hidden]')||real.test(n.getAttribute('autocomplete')||''))return;
n.setAttribute('autocomplete','off');n.setAttribute('data-lpignore','true');n.setAttribute('data-1p-ignore','');n.setAttribute('data-bwignore','');n.setAttribute('data-form-type','other');
if(!dots&&n.classList.contains('gdi-secret'))n.type='password';
}
function scan(el){if(el.matches&&el.matches('input,textarea'))mark(el);if(el.querySelectorAll)el.querySelectorAll('input,textarea').forEach(mark)}
addEventListener('DOMContentLoaded',function(){scan(document);new MutationObserver(function(list){list.forEach(function(m){m.addedNodes.forEach(scan)})}).observe(document.body,{childList:true,subtree:true})});
})()</script>`;

function adminShell(body, title = 'Settings — gdi.js.org') {
  return `<!DOCTYPE html>
<html lang="en"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>${escapeHtml(title)}</title>
  <link rel="icon" href="${uiConfig.favicon}" sizes="32x32">
  <script>try{document.documentElement.setAttribute('data-bs-theme',localStorage.getItem('gdi-theme')||'dark')}catch(_){}</script>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.2/font/bootstrap-icons.css">
  <link rel="stylesheet" href="${css_file}">${brandStyle()}
  <script src="${motion_js_file}"></script>
  ${busy_script}
  ${NOFILL_JS}
</head><body><main class="gdi-admin">${body}</main></body></html>`;
}

const admin_login = `
<form id="f" class="gdi-admin-card gdi-admin-signin">
  <span class="gdi-brand" aria-hidden="true"></span>
  <h1>gdi.js.org</h1>
  <p class="gdi-admin-help"><!--hint--></p>
  <div id="pw_fields">
  <label class="gdi-field-label" for="username">Admin username</label>
  <input class="gdi-field-input" id="username" autocomplete="username" required autofocus>
  <label class="gdi-field-label" for="password">Admin password</label>
  <input class="gdi-field-input" id="password" type="password" autocomplete="current-password" required>
  </div>
  <div id="code_field" hidden>
    <label class="gdi-field-label" for="code">Code from your authenticator app</label>
    <input class="gdi-field-input" id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="12">
  </div>
  <!--turnstile-->
  <p id="msg" class="gdi-admin-msg" role="alert"></p>
  <button class="gdi-btn gdi-btn-primary gdi-btn-full" type="submit">Continue</button>
  <button class="gdi-btn gdi-btn-ghost gdi-btn-full" type="button" id="admin_passkey" style="margin-top:10px" hidden>Sign in with a passkey</button>
  <!--google-->
</form>
<script>
${PASSKEY_JS}
let ticket = '';
const tell = text => { document.getElementById('msg').textContent = text; };
if (window.PublicKeyCredential && !document.getElementById('admin_passkey').hasAttribute('data-none')) {
  const key = document.getElementById('admin_passkey');
  key.hidden = false;
  key.onclick = () => passkeySignIn('admin', tell);
}
const refused = new URLSearchParams(location.search).get('error');
if (refused) document.getElementById('msg').textContent = refused;
if (location.search === '?created=1') {
  document.getElementById('msg').textContent = 'Account created. Sign in with it.';
  if (window.gdiDone) gdiDone('Account saved');
}
const ownerGoogle = document.getElementById('owner_google');
if (ownerGoogle && document.querySelector('.gdi-turnstile')) ownerGoogle.onclick = async e => {
  e.preventDefault();
  const check = document.querySelector('[name="cf-turnstile-response"]');
  busy('Opening Google…');
  try {
    const r = await (await fetch('/admin/google', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ turnstile: check ? check.value : '' }) })).json();
    if (r.go) return location.assign(r.go);
    document.getElementById('msg').textContent = r.message;
    if (window.turnstile) turnstile.reset();
  } catch (error) {
    document.getElementById('msg').textContent = 'Could not reach the site. Check your connection and try again.';
  }
  busy();
};
document.getElementById('f').onsubmit = async e => {
  e.preventDefault();
  if (ticket) {
    const done = await pkPost('/signin/code?admin', { ticket, code: document.getElementById('code').value });
    return done.ok ? location.reload() : tell(done.message);
  }
  const check = document.querySelector('[name="cf-turnstile-response"]');
  const body = JSON.stringify({ username: document.getElementById('username').value.trim(), password: document.getElementById('password').value, turnstile: check ? check.value : '' });
  document.getElementById('msg').textContent = '';
  busy('Signing in…');
  try {
    const r = await fetch('/admin/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    if (r.ok) return location.reload();
    const said = await r.json();
    document.getElementById('msg').textContent = said.message;
    if (said.code) {
      ticket = said.code;
      document.getElementById('pw_fields').hidden = true;
      document.querySelectorAll('#pw_fields input').forEach(el => { el.required = false; });
      document.getElementById('code_field').hidden = false;
      document.getElementById('code').focus();
    } else if (window.turnstile) turnstile.reset(); // a token works once
  } catch (error) {
    document.getElementById('msg').textContent = 'Could not reach the site. Check your connection and try again.';
  }
  busy();
};
</script>`;

const admin_form = `
<header class="gdi-admin-head"><h1><a href="/admin"><span class="gdi-brand gdi-brand-sm" aria-hidden="true"></span> Settings</a></h1><span><a class="gdi-btn gdi-btn-ghost" href="/" id="openindex" hidden>Open index</a> <button class="gdi-btn gdi-btn-ghost" type="button" id="logout">Sign out</button></span></header>
<p id="msg" class="gdi-admin-msg" role="status"></p>
<div id="waiting" class="gdi-admin-card" hidden>
  <p class="gdi-admin-help">Members, roles or settings changed since the Worker’s code was last updated. New members can sign in already; other changes to members and roles count after the update. It happens by itself at the daily run.</p>
  <p><button class="gdi-btn gdi-btn-primary" type="button" id="apply">Update code now</button></p>
</div>
<form id="accountform" class="gdi-admin-card" hidden>
  <h2>Create your admin account</h2>
  <p class="gdi-admin-help">From now on you sign in with this account. The name and password from the deploy page stop working.</p>
  <label class="gdi-field-label" for="new_username">Username</label>
  <input class="gdi-field-input" id="new_username" autocomplete="username" required>
  <label class="gdi-field-label" for="new_password">Password (8 characters or more)</label>
  <input class="gdi-field-input" id="new_password" type="password" autocomplete="new-password" minlength="8" required>
  <p><button class="gdi-btn gdi-btn-primary gdi-btn-full" type="submit" id="create">Create account</button></p>
</form>
<p class="gdi-admin-card gdi-admin-help" id="notoken" hidden>The secret <code>CF_API_TOKEN</code> is missing. It is normally filled in on Cloudflare’s deploy page. Add it under your Worker → Settings → Variables and Secrets (a token made with the <a href="https://dash.cloudflare.com/profile/api-tokens" target="_blank" rel="noopener">“Edit Cloudflare Workers” template</a>; add Account → Turnstile → Edit for the bot check on the sign-in pages), then reload this page.</p>
<div id="tools" class="gdi-admin-card gdi-tools" hidden>
  <input class="gdi-field-input" id="settings_q" type="search" placeholder="Search all settings and drives" aria-label="Search all settings and drives" autocomplete="off">
  <p class="gdi-admin-help" id="no_match" hidden>Nothing matches your search.</p>
</div>
<div class="gdi-settings">
<div class="gdi-menu-wrap">
<button type="button" class="gdi-menu-arrow gdi-menu-prev" id="menu_prev" aria-label="Show earlier sections"><i class="bi bi-chevron-left"></i></button>
<nav class="gdi-menu" id="menu" aria-label="Settings sections" hidden></nav>
<button type="button" class="gdi-menu-arrow gdi-menu-next" id="menu_next" aria-label="Show more sections"><i class="bi bi-chevron-right"></i></button>
</div>
<div class="gdi-panes">
<div class="gdi-pane-title" id="pane_title" hidden></div>
<form id="f" novalidate hidden>
  <section class="gdi-admin-card" id="s-connect">
    <h2>Connect Google Drive</h2>
    <ol class="gdi-admin-help">
      <li>In <a href="https://console.cloud.google.com/apis/library/drive.googleapis.com" target="_blank" rel="noopener">Google Cloud</a>, enable the Google Drive API.</li>
      <li>Under <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">Credentials</a>, create an OAuth client of type <b>Web application</b> and add this redirect URI:<br><code id="redirect_uri"></code></li>
      <li>Paste the two values here, then press <b>Sign in with Google</b>.</li>
    </ol>
    <label class="gdi-field-label" for="client_id">Client ID</label>
    <input class="gdi-field-input" id="client_id" autocomplete="off">
    <label class="gdi-field-label" for="client_secret">Client Secret</label>
    <input class="gdi-field-input gdi-secret" id="client_secret" type="text" autocomplete="off" spellcheck="false" autocapitalize="none">
    <p><button class="gdi-btn gdi-btn-google gdi-btn-google-inline" type="button" id="connect">${GOOGLE_G}<span>Sign in with Google</span></button> <span id="connected" class="gdi-admin-help"></span></p>
    <details><summary>Other ways: refresh token or service account</summary>
      <label class="gdi-field-label" for="refresh_token">Refresh token you already have</label>
      <input class="gdi-field-input gdi-secret" id="refresh_token" type="text" autocomplete="off" spellcheck="false" autocapitalize="none">
      <label class="gdi-field-label" for="service_account_json">Service account key (contents of the .json file)</label>
      <textarea class="gdi-field-input" id="service_account_json" rows="4" spellcheck="false"></textarea>
    </details>
  </section>

  <section class="gdi-admin-card" id="s-drives">
    <h2>Drives to show</h2>
    <p class="gdi-admin-help">Use <code>root</code> for My Drive, or the ID of a shared drive or folder (the last part of its address in Google Drive).</p>
    <div class="gdi-admin-bar">
      <input class="gdi-field-input" id="drive_q" type="search" placeholder="Search by name or ID" aria-label="Search drives by name or ID" autocomplete="off">
      <select class="gdi-field-input" id="drive_view" aria-label="Which drives to list"><option value="all">All drives</option><option value="shown">On the site</option><option value="hidden">Hidden</option><option value="locked">Need sign-in</option><option value="duplicate">Duplicates</option></select>
    </div>
    <label class="gdi-picker-item gdi-picker-all"><input type="checkbox" id="drive_all"><span id="drive_count"></span></label>
    <div class="gdi-admin-bar" id="bulk">
      <button class="gdi-btn gdi-btn-ghost" type="button" data-bulk="hide">Hide</button>
      <button class="gdi-btn gdi-btn-ghost" type="button" data-bulk="show">Show</button>
      <button class="gdi-btn gdi-btn-ghost" type="button" data-bulk="lock">Need sign-in</button>
      <button class="gdi-btn gdi-btn-ghost" type="button" data-bulk="unlock">No sign-in</button>
      <button class="gdi-btn gdi-btn-ghost" type="button" data-bulk="remove">Remove</button>
      <button class="gdi-btn gdi-btn-ghost" type="button" id="sort">Sort A–Z</button>
    </div>
    <div id="roots" class="gdi-roots"></div>
    <p><button class="gdi-btn gdi-btn-ghost" type="button" id="add">Add drive</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="import">Find from my shared drives</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="import_ids">Import a list of IDs</button></p>
  </section>

  <section class="gdi-admin-card" id="s-site">
    <h2>Site</h2>
    <h3 class="gdi-group">General</h3>
    <label class="gdi-field-label" for="language">Language of the visitor pages (this panel stays in English)</label>
    <select class="gdi-field-input" id="language"><option value="auto">The visitor’s own browser language</option>${LANGUAGES.map(([code, name, english]) => `<option value="${code}">${name}${english ? ` (${english})` : ''}</option>`).join('')}</select>
    <label class="gdi-field-label" for="siteName">Site name</label>
    <input class="gdi-field-input" id="siteName">
    <label class="gdi-field-label" for="logo_url">Logo</label>
    <div class="gdi-logo-row">
      <img id="logo_preview" alt="Current logo">
      <button class="gdi-btn gdi-btn-ghost" type="button" id="logo_pick">Upload a picture</button>
      <button class="gdi-btn gdi-btn-ghost" type="button" id="logo_default">Use the default</button>
    </div>
    <input type="hidden" id="logo">
    <input type="file" id="logo_file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" hidden>
    <input class="gdi-field-input" id="logo_url" type="url" placeholder="or the https:// address of a picture">
    <p class="gdi-admin-help">A square picture works best. It is used in the header, on the sign-in page and as the browser tab icon. Press Process to apply.</p>
    <label class="gdi-check"><input type="checkbox" id="watermark"> Show the logo as a faint watermark behind every page</label>
    <label class="gdi-check"><input type="checkbox" id="next_episode"> When a video ends, play the next one in its folder (each visitor can switch it off under Settings)</label>
    <label class="gdi-check"><input type="checkbox" id="webdav"> WebDAV: TVs and file apps can open the drives, to read only, at <code>/dav/</code>. Each person makes an app password under Settings</label>
    <label class="gdi-check"><input type="checkbox" id="pwa"> Let visitors install the site as an app on phones and computers</label>
    <label class="gdi-field-label" for="player">Video player</label>
    <select class="gdi-field-input" id="player"><option value="gdi">GDI Player</option><option value="videojs">Video.js</option><option value="plyr">Plyr</option><option value="dplayer">DPlayer</option></select>
    <h3 class="gdi-group">Who can get in</h3>
    <label class="gdi-check"><input type="checkbox" id="private"> Require sign-in to see the files (your admin name and password work)</label>
    <label class="gdi-check"><input type="checkbox" id="login_to_download"> Open site: anyone can look around, signing in is needed to download (leave “Require sign-in” off)</label>
    <p class="gdi-admin-help">What visitors who are not signed in see and may do is the “Public” role, under Members.</p>
    <label class="gdi-check"><input type="checkbox" id="access_requests"> “Ask for access” on the sign-in page: you approve under Members or from Telegram</label>
    <div hidden>
    <label class="gdi-field-label" for="users">More users, one <code>name:password</code> per line</label>
    <textarea class="gdi-field-input" id="users" rows="2" spellcheck="false" autocomplete="off"></textarea>
    <p class="gdi-admin-help" id="user_names"></p>
    <label class="gdi-check" id="remove_users_row"><input type="checkbox" id="remove_users"> Remove all extra users</label>
    </div>
    <h3 class="gdi-group">File pages and downloads</h3>
    <label class="gdi-check"><input type="checkbox" id="display_download"> Show download icons</label>
    <label class="gdi-check"><input type="checkbox" id="disable_video_download"> Hide the download buttons under videos</label>
    <label class="gdi-check"><input type="checkbox" id="disable_audio_download"> Hide the download button on audio</label>
    <label class="gdi-check"><input type="checkbox" id="file_details"> Details panel on file pages: dates, checksums, camera information</label>
    <label class="gdi-check"><input type="checkbox" id="display_size"> Show file sizes</label>
    <label class="gdi-check"><input type="checkbox" id="display_time"> Show modified time</label>
    <label class="gdi-check"><input type="checkbox" id="allow_selecting_files"> Allow selecting several files</label>
    <h3 class="gdi-group">Search and folders</h3>
    <label class="gdi-check"><input type="checkbox" id="search_all_drives"> Search all drives at once</label>
    <label class="gdi-check"><input type="checkbox" id="deep_search"> Offer “Deep search” beside the results, which searches each listed drive on its own: it finds what Google leaves out of a search across all drives, at one request per drive</label>
    <label class="gdi-check"><input type="checkbox" id="render_head_md"> Show HEAD.md above folders</label>
    <label class="gdi-check"><input type="checkbox" id="render_readme_md"> Show README.md below folders</label>
    <label class="gdi-field-label" for="cache_minutes">Browsers keep lists and searches for, in minutes (0 keeps nothing)</label>
    <input class="gdi-field-input" id="cache_minutes" type="number" min="0" max="1440">
    <h3 class="gdi-group">Page layout</h3>
    <label class="gdi-check"><input type="checkbox" id="show_quota"> Show the storage usage bar</label>
    <label class="gdi-check"><input type="checkbox" id="hide_footer"> Hide the footer</label>
    <details><summary>Footer and contact</summary>
      <label class="gdi-field-label" for="company_name">Name in the footer</label>
      <input class="gdi-field-input" id="company_name">
      <label class="gdi-field-label" for="company_link">Footer link</label>
      <input class="gdi-field-input" id="company_link" type="url">
      <label class="gdi-field-label" for="contact_link">Contact link</label>
      <input class="gdi-field-input" id="contact_link" type="url">
    </details>
    <h3 class="gdi-group">Advanced</h3>
    <label class="gdi-check"><input type="checkbox" id="cors"> CORS: let players on other sites read file links</label>
  </section>

  <section class="gdi-admin-card" id="s-seo">
    <h2>SEO</h2>
    <p class="gdi-admin-help">For the home page, folders and the sign-in page. Admin, account and other management pages are always kept out. Search engines see what a visitor who is not signed in sees: on a private site, only the sign-in page. “Check the browser” under Security keeps them, and link previews, out. Press Process to apply.</p>
    <h3 class="gdi-group">Search engines and robots</h3>
    <label class="gdi-check"><input type="checkbox" id="search_engines"> Let search engines list this site (adds a sitemap)</label>
    <label class="gdi-check"><input type="checkbox" id="block_robots"> Ask all robots not to visit at all (robots.txt)</label>
    <label class="gdi-check"><input type="checkbox" id="block_ai"> Ask AI crawlers not to visit (GPTBot, ClaudeBot, Google-Extended and others)</label>
    <label class="gdi-check"><input type="checkbox" id="no_image_index"> Keep pictures out of image search</label>
    <label class="gdi-check"><input type="checkbox" id="no_snippet"> No text snippets under search results</label>
    <p class="gdi-admin-help"><a href="/robots.txt" target="_blank" rel="noopener">See robots.txt</a> · <a href="/sitemap.xml" target="_blank" rel="noopener">See the sitemap</a></p>
    <label class="gdi-field-label" for="robots_extra">More lines for robots.txt</label>
    <textarea class="gdi-field-input" id="robots_extra" rows="3" spellcheck="false" placeholder="Disallow: /0:/drafts/"></textarea>
    <h3 class="gdi-group">How it looks in results and shared links</h3>
    <p class="gdi-admin-help">Description, Open Graph and Twitter tags are added for you from these. Leave any empty to use the site name.</p>
    <label class="gdi-field-label" for="seo_title">Title (up to 70 characters)</label>
    <input class="gdi-field-input" id="seo_title" spellcheck="false">
    <label class="gdi-field-label" for="seo_description">Description (up to 300 characters)</label>
    <input class="gdi-field-input" id="seo_description" spellcheck="false">
    <label class="gdi-field-label" for="seo_keywords">Keywords, separated by commas</label>
    <input class="gdi-field-input" id="seo_keywords" spellcheck="false">
    <label class="gdi-field-label" for="seo_image">Preview picture (https address of a PNG or JPG, 1200×630 is best)</label>
    <input class="gdi-field-input" id="seo_image" spellcheck="false" placeholder="https://…">
    <label class="gdi-field-label" for="seo_twitter">X (Twitter) name</label>
    <input class="gdi-field-input" id="seo_twitter" spellcheck="false" placeholder="@yourname">
    <label class="gdi-field-label" for="seo_url">Main address of the site, if it answers on more than one</label>
    <input class="gdi-field-input" id="seo_url" spellcheck="false" placeholder="https://files.example.com">
    <h3 class="gdi-group">Prove the site is yours</h3>
    <p class="gdi-admin-help">Paste the code, or the whole meta tag, that each service gives you.</p>
    <label class="gdi-field-label" for="verify_google">Google Search Console</label>
    <input class="gdi-field-input" id="verify_google" spellcheck="false">
    <label class="gdi-field-label" for="verify_bing">Bing Webmaster Tools</label>
    <input class="gdi-field-input" id="verify_bing" spellcheck="false">
    <label class="gdi-field-label" for="verify_yandex">Yandex Webmaster</label>
    <input class="gdi-field-input" id="verify_yandex" spellcheck="false">
    <label class="gdi-field-label" for="verify_baidu">Baidu</label>
    <input class="gdi-field-input" id="verify_baidu" spellcheck="false">
    <label class="gdi-field-label" for="verify_pinterest">Pinterest</label>
    <input class="gdi-field-input" id="verify_pinterest" spellcheck="false">
    <label class="gdi-field-label" for="verify_facebook">Facebook (Meta) domain</label>
    <input class="gdi-field-input" id="verify_facebook" spellcheck="false">
    <h3 class="gdi-group">Your own meta tags</h3>
    <label class="gdi-field-label" for="meta_tags">One per line</label>
    <textarea class="gdi-field-input" id="meta_tags" rows="5" spellcheck="false" placeholder="&lt;meta name=&quot;author&quot; content=&quot;Your name&quot;&gt;"></textarea>
    <p class="gdi-admin-help">Only &lt;meta&gt; tags with a name, property or itemprop are kept. One with the same name as an automatic tag replaces it.</p>
  </section>
  <section class="gdi-admin-card" id="s-selfservice">
    <h2>What members can do</h2>
    <p class="gdi-admin-help">Each part of a member’s Account page. Linking Telegram is under Telegram. You yourself always have two-factor codes and passkeys.</p>
    <label class="gdi-check"><input type="checkbox" id="acc_password"> Change their password</label>
    <label class="gdi-check"><input type="checkbox" id="acc_email"> Add or change their email address (needs Email switched on)</label>
    <label class="gdi-check"><input type="checkbox" id="acc_2fa"> Set up two-factor codes</label>
    <label class="gdi-check"><input type="checkbox" id="acc_passkeys"> Add passkeys and sign in with them</label>
    <label class="gdi-check"><input type="checkbox" id="acc_history"> See their recent activity (needs the activity log)</label>
    <label class="gdi-check"><input type="checkbox" id="acc_delete"> Delete their own account for good</label>
    <label class="gdi-check"><input type="checkbox" id="msg_need_contact"> Only members with an email address or a linked Telegram may message you</label>
  </section>
  <section class="gdi-admin-card" id="s-upload">
    <h2>Uploads</h2>
    <p class="gdi-admin-help">Signed in with your admin name, you can always upload into the folder you are in: any file, any size. Uploads need “Require sign-in”.</p>
    <p class="gdi-admin-help">Who else may upload is set by their role, under Members.</p>
    <div hidden><input type="checkbox" id="upload_users" aria-label="Members upload files"><input type="checkbox" id="upload_links" aria-label="Members upload links"></div>
    <label class="gdi-check"><input type="checkbox" id="convert"> Offer “Convert” to those who may upload: pictures, PDFs, documents, sheets, sound and zips are converted in their browser and can be uploaded back</label>
    <h3 class="gdi-group">Size limits</h3>
    <label class="gdi-field-label" for="upload_max_mb">Largest file a user may upload, in MB (1024 is 1 GB)</label>
    <input class="gdi-field-input" id="upload_max_mb" type="number" min="1">
    <label class="gdi-field-label" for="upload_chunk_mb">Upload in parts of, in MB (8 to 90)</label>
    <input class="gdi-field-input" id="upload_chunk_mb" type="number" min="8" max="90">
    <p class="gdi-admin-help">Cloudflare takes at most 100 MB in one request on the Free and Pro plans, so files are sent in parts; 32 suits most connections, and a part that fails is retried smaller. Each part is one request of your daily 100,000. Google allows 750 GB of uploads a day. Uploading from a link works only while the page stays open.</p>
  </section>

  <section class="gdi-admin-card" id="s-delete">
    <h2>Organising and deleting</h2>
    <p class="gdi-admin-help">All off to begin with. Besides you, only people whose role has “Delete” ticked under Members can delete. Deleted items go to the Drive trash, where Google keeps them for 30 days.</p>
    <label class="gdi-check"><input type="checkbox" id="organise"> New folder, rename and move, for you and for roles with that right</label>
    <label class="gdi-check"><input type="checkbox" id="delete_files"> Delete files and shortcuts</label>
    <label class="gdi-check"><input type="checkbox" id="delete_folders"> Delete folders, with everything inside them</label>
    <label class="gdi-check"><input type="checkbox" id="delete_forever"> Also offer “Delete for good”, which skips the trash and cannot be undone</label>
    <p class="gdi-admin-help">A shared drive lets the Google account you connected move items to the trash only as Content manager or above, and delete for good only as Manager.</p>
  </section>

  <section class="gdi-admin-card" id="s-public">
    <h2>Public links</h2>
    <p class="gdi-admin-help">A link to one file or folder that opens without signing in. Each has its own end date (or none), a limit on how many browsers may open it, and a password if wanted. Needs “Require sign-in”.</p>
    <label class="gdi-check"><input type="checkbox" id="public_links"> Allow public links</label>
    <p class="gdi-admin-help">You can always make them; others need “Make public links” ticked in their role. Switching this off closes every link. <a href="/shares">See the links made so far</a></p>
  </section>

  <section class="gdi-admin-card" id="s-push">
    <h2>Push notifications</h2>
    <label class="gdi-check"><input type="checkbox" id="push"> Push notifications to visitors</label>
    <p class="gdi-admin-help">Visitors get a bell button to subscribe. Press Process to switch it on: it also sets the Worker's cron job to run every minute. Then write messages under Send a notification, below.</p>
  </section>

  <section class="gdi-admin-card" id="s-telegram">
    <h2>Telegram</h2>
    <h3 class="gdi-group">Connection</h3>
    <label class="gdi-check"><input type="checkbox" id="telegram"> Send reports to Telegram</label>
    <p class="gdi-admin-help">In Telegram, make a bot with <a href="https://t.me/BotFather" target="_blank" rel="noopener">@BotFather</a>, paste its token below, send your new bot any message, then press Find my chat ID. Press Process to switch it on.</p>
    <label class="gdi-field-label" for="telegram_token">Bot token</label>
    <input class="gdi-field-input gdi-secret" id="telegram_token" type="text" autocomplete="off" spellcheck="false" autocapitalize="none">
    <label class="gdi-field-label" for="telegram_chat_id">Chat ID</label>
    <input class="gdi-field-input" id="telegram_chat_id" inputmode="numeric">
    <p><button class="gdi-btn gdi-btn-ghost" type="button" id="tg_find">Find my chat ID</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="tg_test">Send a test message</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="tg_report">Send a report now</button></p>
    <h3 class="gdi-group">Send me</h3>
    <label class="gdi-check"><input type="checkbox" id="tg_signins"> Sign-ins, refused sign-ins and locked logins</label>
    <label class="gdi-check"><input type="checkbox" id="tg_updates"> Site updated or settings saved</label>
    <label class="gdi-check"><input type="checkbox" id="tg_errors"> Problems: Google limits, lost Google sign-in, errors (at most one an hour each)</label>
    <label class="gdi-check"><input type="checkbox" id="tg_uploads"> Files uploaded to the site</label>
    <label class="gdi-check"><input type="checkbox" id="tg_daily"> Daily report</label>
    <h3 class="gdi-group">Visitors and members</h3>
    <label class="gdi-check"><input type="checkbox" id="tg_contact"> “Message the admin” button for visitors, protected by Turnstile</label>
    <label class="gdi-check"><input type="checkbox" id="tg_chat"> Two-way chat for signed-in users (needs the button above and a site with sign-in): answer with “Reply” in Telegram</label>
    <label class="gdi-check"><input type="checkbox" id="tg_link"> Members may link their Telegram account (on their Account page) to get news about it; it is not a way to sign in</label>
  </section>

  <section class="gdi-admin-card" id="s-email">
    <h2>Email</h2>
    <h3 class="gdi-group">Connection</h3>
    <label class="gdi-check"><input type="checkbox" id="email"> Send reports by email</label>
    <p class="gdi-admin-help">Uses your own <a href="https://resend.com" target="_blank" rel="noopener">Resend</a> account: verify your domain there, make an API key and paste it below. Send a test, then press Process.</p>
    <label class="gdi-field-label" for="resend_key">Resend API key</label>
    <input class="gdi-field-input gdi-secret" id="resend_key" type="text" autocomplete="off" spellcheck="false" autocapitalize="none">
    <label class="gdi-field-label" for="email_from">From address (on your verified domain)</label>
    <input class="gdi-field-input" id="email_from" type="email" autocomplete="off">
    <label class="gdi-field-label" for="email_from_name">From name</label>
    <input class="gdi-field-input" id="email_from_name" maxlength="100">
    <label class="gdi-field-label" for="email_reply_to">Reply-to address (optional)</label>
    <input class="gdi-field-input" id="email_reply_to" type="email" autocomplete="off">
    <label class="gdi-field-label" for="email_to">Send reports to (empty: the owner’s Google addresses)</label>
    <input class="gdi-field-input" id="email_to" autocomplete="off">
    <p><button class="gdi-btn gdi-btn-ghost" type="button" id="mail_test">Send a test email</button></p>
    <h3 class="gdi-group">Send me</h3>
    <label class="gdi-check"><input type="checkbox" id="mail_signins"> Sign-ins, refused sign-ins and locked logins</label>
    <label class="gdi-check"><input type="checkbox" id="mail_updates"> Site updated or settings saved</label>
    <label class="gdi-check"><input type="checkbox" id="mail_errors"> Problems: Google limits, lost Google sign-in, errors (at most one an hour each)</label>
    <label class="gdi-check"><input type="checkbox" id="mail_uploads"> Files uploaded to the site</label>
    <label class="gdi-check"><input type="checkbox" id="mail_daily"> Daily report</label>
    <h3 class="gdi-group">Visitors</h3>
    <label class="gdi-check"><input type="checkbox" id="mail_contact"> “Message the admin” button for visitors, protected by Turnstile (files up to 5 MB are attached)</label>
    <p class="gdi-admin-help">Resend’s free plan sends 100 emails a day, so sign-in reports can use it up on a busy site. Chat answers still go through Telegram.</p>
  </section>

  <section class="gdi-admin-card" id="s-pay">
    <h2>Payments</h2>
    <h3 class="gdi-group">Plans</h3>
    <label class="gdi-check"><input type="checkbox" id="paid"> Sell access (a “Buy access” page at /join)</label>
    <p class="gdi-admin-help"><b>New and not yet tried with real money.</b> Make a small payment yourself before you offer it, and tell the project if something is wrong. Needs sign-in, a D1 database and the bot check. Sell only what you have the right to share.</p>
    <label class="gdi-field-label" for="paid_plans">Plans, one a line: Name | days | price | role (0 days means for good)</label>
    <textarea class="gdi-field-input" id="paid_plans" rows="3" spellcheck="false" placeholder="Monthly | 30 | 99 INR | member"></textarea>
    <h3 class="gdi-group">Razorpay</h3>
    <label class="gdi-field-label" for="razorpay_key_id">Razorpay Key ID</label>
    <input class="gdi-field-input" id="razorpay_key_id" autocomplete="off">
    <label class="gdi-field-label" for="razorpay_secret">Razorpay Key Secret</label>
    <input class="gdi-field-input gdi-secret" id="razorpay_secret" type="text" autocomplete="off" spellcheck="false" autocapitalize="none">
    <h3 class="gdi-group">PayPal</h3>
    <label class="gdi-field-label" for="paypal_client_id">PayPal Client ID (not for plans in INR)</label>
    <input class="gdi-field-input" id="paypal_client_id" autocomplete="off">
    <label class="gdi-field-label" for="paypal_secret">PayPal secret</label>
    <input class="gdi-field-input gdi-secret" id="paypal_secret" type="text" autocomplete="off" spellcheck="false" autocapitalize="none">
    <label class="gdi-check"><input type="checkbox" id="paypal_sandbox"> PayPal test mode (sandbox keys)</label>
    <p class="gdi-admin-help">Razorpay also takes UPI. The latest payments are listed under Members.</p>
  </section>

  <section class="gdi-admin-card" id="s-security">
    <h2>Sign-in and security</h2>
    <h3 class="gdi-group">Bot checks</h3>
    <p class="gdi-admin-help"><b>Bot check (Cloudflare Turnstile).</b> Every sign-in and sign-up asks for it, Google included. It is set up for you when you press Process; your API token needs the permission Account → Turnstile → Edit. Until the check is set up for an address, sign-in works there without it.</p>
    <label class="gdi-check"><input type="checkbox" id="browser_check"> Check the browser before showing the site</label>
    <p class="gdi-admin-help">A short automatic check against scraping scripts, asked once in 30 days. File links are not checked, so players and download managers keep working. If the check gets stuck, visitors can pass with Turnstile instead: press Process so it gets set up (same API token permission as above).</p>
    <h3 class="gdi-group">Google sign-in</h3>
    <label class="gdi-check"><input type="checkbox" id="google_login"> Also offer “Sign in with Google” to visitors</label>
    <p class="gdi-admin-help">Add <code id="google_uri"></code> to the redirect URIs of your OAuth client.</p>
    <p class="gdi-admin-help">Add their addresses under Members.</p>
    <div hidden><textarea id="google_emails" aria-label="Google addresses"></textarea></div>
    <label class="gdi-field-label" for="owner_emails">Owner’s Google addresses, one per line</label>
    <textarea class="gdi-field-input" id="owner_emails" rows="2" spellcheck="false"></textarea>
    <p class="gdi-admin-help">These Google accounts can do everything you can, settings included: “Sign in with Google” on the settings page. Needs the Client ID and Secret under Google Drive, and the redirect URI above. Press Process to apply.</p>
    <h3 class="gdi-group">Sessions</h3>
    <label class="gdi-check"><input type="checkbox" id="single_session"> One sign-in per user at a time</label>
    <label class="gdi-check"><input type="checkbox" id="ip_changed_action"> Sign out when the visitor’s IP address changes</label>
    <h3 class="gdi-group">File links</h3>
    <label class="gdi-field-label" for="file_link_expiry">File links expire after (days)</label>
    <input class="gdi-field-input" id="file_link_expiry" type="number" min="1" max="365">
    <label class="gdi-check"><input type="checkbox" id="enable_ip_lock"> Tie file links to the visitor’s IP address</label>
    <label class="gdi-check"><input type="checkbox" id="disable_anonymous_download"> File links need sign-in (breaks external players and download managers)</label>
    <label class="gdi-check"><input type="checkbox" id="direct_link_protection"> Show a page instead of the file when a link is opened directly</label>
    <label class="gdi-check"><input type="checkbox" id="short_links"> Offer short links (/s/…) on file pages</label>
    <p class="gdi-admin-help">One per file, stored in your database. You can see how often each was opened, and delete it, under Short links below. Not offered while file links are tied to the IP address. A short link lasts as long as the days set here.</p>
    <label class="gdi-check"><input type="checkbox" id="enable_password_file_verify"> Ask for a password in folders that hold a .password file</label>
    <h3 class="gdi-group">Blocking</h3>
    <label class="gdi-field-label" for="blocked_region">Blocked countries (two-letter codes, e.g. US, CN)</label>
    <input class="gdi-field-input" id="blocked_region">
    <label class="gdi-field-label" for="blocked_asn">Blocked networks (ASN numbers)</label>
    <input class="gdi-field-input" id="blocked_asn">
    <h3 class="gdi-group">Records</h3>
    <label class="gdi-check"><input type="checkbox" id="download_counter"> Count downloads and show the number on file pages</label>
    <p class="gdi-admin-help">One per address and file: taking it again does not add to it, another address does. Addresses are kept scrambled.</p>
    <label class="gdi-check"><input type="checkbox" id="activity_log"> Keep an activity log: sign-ins, downloads and uploads, for 90 days</label>
    <p class="gdi-admin-help">Stores the name, time, file and IP address in your database. Read it under Activity. Say so to your members if the law where you are asks for it.</p>
    <h3 class="gdi-group">Troubleshooting</h3>
    <label class="gdi-check"><input type="checkbox" id="debug_mode"> Show the debug panel (for finding problems)</label>
  </section>
  <div class="gdi-savebar">
    <p class="gdi-savenote">Saved secrets stay unless you type a new one.</p>
    <button class="gdi-btn gdi-btn-primary gdi-btn-full" type="submit" id="process">Process</button>
  </div>
</form>

<div id="more" hidden>
<section class="gdi-admin-card" id="s-account">
  <h2>Account</h2>
    <h3 class="gdi-group">Your account</h3>
  <p class="gdi-admin-help">Signed in as <b id="admin_name"></b>.</p>
  <p><button class="gdi-btn gdi-btn-ghost" type="button" id="changeaccount">Change username or password</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="unlock">Unlock visitor logins</button></p>
  <p class="gdi-admin-help">5 wrong passwords lock a visitor out for 15 minutes.</p>
  <div id="gdi-security"></div>
  <p class="gdi-admin-help">The Cloudflare API token is the Worker secret <code>CF_API_TOKEN</code>. This site cannot show or change it: edit the secret in the Cloudflare dashboard. For the bot check it also needs the permission Account → Turnstile → Edit.</p>
</section>

<section class="gdi-admin-card" id="s-address">
  <h2>Panel address</h2>
  <p class="gdi-admin-help">These settings open at <code id="panel_now"></code>. Move them to a name only you know, and <code>/admin</code> stops answering. Write it down: the site links to it nowhere. If you lose it, delete the secret <code>GDI_ADMIN</code> in the Cloudflare dashboard, and <code>/admin</code> comes back.</p>
  <label class="gdi-field-label" for="panel_address">Address after your domain (4 to 40 letters, numbers or dashes)</label>
  <input class="gdi-field-input" id="panel_address" autocomplete="off" spellcheck="false" autocapitalize="none" maxlength="40">
  <p><button class="gdi-btn gdi-btn-primary" type="button" id="save_address">Save address</button></p>
</section>

<section class="gdi-admin-card" id="s-members">
  <h2>Members</h2>
  <p class="gdi-admin-help">People who can sign in besides you. A Google address signs in with “Sign in with Google”; a name needs a password. No Process needed: new people can sign in at once, and other changes count after the next code update.</p>
    <h3 class="gdi-group">Add people</h3>
  <label class="gdi-field-label" for="m_names">Add, one per line: name@gmail.com, or name:password</label>
  <textarea class="gdi-field-input" id="m_names" rows="3" spellcheck="false" autocomplete="off"></textarea>
  <label class="gdi-field-label" for="m_role">Role</label><select class="gdi-field-input" id="m_role"></select>
  <label class="gdi-field-label" for="m_until">Access until (empty: no end)</label><input class="gdi-field-input" id="m_until" type="date">
  <p><button class="gdi-btn gdi-btn-primary" type="button" id="m_add">Add members</button></p>
  <p class="gdi-admin-help" id="m_older"></p>
    <h3 class="gdi-group">Invite by link</h3>
  <label class="gdi-field-label" for="i_email">Or invite by link: their email address (empty: you send the link yourself)</label>
  <input class="gdi-field-input" id="i_email" type="email" autocomplete="off">
  <p><button class="gdi-btn gdi-btn-ghost" type="button" id="i_make">Make an invitation with the role above</button></p>
  <p class="gdi-admin-help" id="i_link"></p>
    <h3 class="gdi-group">Your members</h3>
  <div id="requests" aria-live="polite"></div>
  <div id="payments" aria-live="polite"></div>
  <label class="gdi-field-label" for="m_q">Find a member</label><input class="gdi-field-input" id="m_q" type="search" autocomplete="off">
  <div id="members" aria-live="polite"></div>
  <div id="signup_box">
    <h3 class="gdi-group">Open signup</h3>
    <label class="gdi-field-label" for="su_role">Signup window: new people get the role</label><select class="gdi-field-input" id="su_role"></select>
    <label class="gdi-field-label" for="su_hours">Open for (hours)</label><input class="gdi-field-input" id="su_hours" type="number" min="1" max="720" value="24">
    <p><button class="gdi-btn gdi-btn-ghost" type="button" id="su_open">Open signup</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="su_close">Close signup</button></p>
    <p class="gdi-admin-help" id="su_state"></p>
  </div>
</section>

<section class="gdi-admin-card" id="s-roles">
  <h2>Roles</h2>
  <p class="gdi-admin-help">What each kind of person may see and do, drive by drive. Without “Download and preview” they see names and details only.</p>
  <p class="gdi-admin-help">To lock someone to one folder: add the folder under Drives (kind “Folder”), make a role with only it ticked, and give them that role. Nothing above or beside it opens for them. Then press “Update code now”, so that it counts at once.</p>
  <div id="roles"></div>
  <p><button class="gdi-btn gdi-btn-ghost" type="button" id="r_new">New role</button></p>
</section>

<section class="gdi-admin-card" id="s-activity">
  <h2>Activity</h2>
  <p class="gdi-admin-help">A download is listed once per person, file and address. Switch the log and the download counter on under Security, then press Process.</p>
  <label class="gdi-field-label" for="a_q">Search by name, file or address</label><input class="gdi-field-input" id="a_q" type="search" autocomplete="off">
  <p><button class="gdi-btn gdi-btn-ghost" type="button" id="a_show">Show activity</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="a_save">Download as CSV</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="a_top">Most downloaded</button></p>
  <div id="activity" aria-live="polite"></div>
</section>

<section class="gdi-admin-card" id="s-notify">
  <h2>Send a notification</h2>
  <p class="gdi-admin-help">Subscribers: <b id="push_count">–</b>. Sent 10 a minute, so a large list takes a while.</p>
    <h3 class="gdi-group">Message</h3>
  <label class="gdi-field-label" for="n_title">Title</label><input class="gdi-field-input" id="n_title" maxlength="100">
  <label class="gdi-field-label" for="n_body">Message</label><textarea class="gdi-field-input" id="n_body" rows="3" maxlength="500"></textarea>
  <label class="gdi-field-label" for="n_url">Opens this link when clicked (https://… or /…)</label><input class="gdi-field-input" id="n_url">
    <h3 class="gdi-group">Picture and buttons</h3>
  <label class="gdi-field-label" for="n_picture">Picture (upload)</label><input class="gdi-field-input" id="n_picture" type="file" accept="image/*">
  <label class="gdi-field-label" for="n_image">or the address of a picture</label><input class="gdi-field-input" id="n_image">
  <label class="gdi-field-label" for="n_b1">Button 1: text and link</label><input class="gdi-field-input" id="n_b1" maxlength="30"><input class="gdi-field-input" id="n_b1u" aria-label="Button 1 link">
  <label class="gdi-field-label" for="n_b2">Button 2: text and link</label><input class="gdi-field-input" id="n_b2" maxlength="30"><input class="gdi-field-input" id="n_b2u" aria-label="Button 2 link">
    <h3 class="gdi-group">Delivery</h3>
  <label class="gdi-field-label" for="n_at">Send at (empty: now)</label><input class="gdi-field-input" id="n_at" type="datetime-local">
  <label class="gdi-check"><input type="checkbox" id="n_sticky"> Stay on screen until dismissed</label>
  <label class="gdi-check"><input type="checkbox" id="n_silent"> No sound</label>
  <p><button class="gdi-btn gdi-btn-primary" type="button" id="n_send">Send notification</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="n_list">Show sent and scheduled</button></p>
  <div id="pushes" aria-live="polite"></div>
</section>

<section class="gdi-admin-card" id="s-links">
  <h2>Short links</h2>
  <p><button class="gdi-btn gdi-btn-ghost" type="button" id="showlinks">Show short links</button></p>
  <div id="links" aria-live="polite"></div>
</section>

<section class="gdi-admin-card" id="s-backup">
  <h2>Backup</h2>
  <p class="gdi-admin-help">Saves your drives and settings to a file. Passwords, keys and tokens are not in it.</p>
  <p><button class="gdi-btn gdi-btn-ghost" type="button" id="export">Download backup</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="restore">Restore from file</button></p>
  <input type="file" id="restore_file" accept="application/json,.json" hidden>
</section>

<section class="gdi-admin-card" id="s-update">
  <h2>Software update</h2>
  <p class="gdi-admin-help">Version <b id="version"></b>. Once a day the Worker looks for a newer release, writes your settings into it and installs it.</p>
  <label class="gdi-check"><input type="checkbox" id="auto_update" form="f"> Update automatically every day (press Process to apply)</label>
  <p><button class="gdi-btn gdi-btn-ghost" type="button" id="update">Update software</button></p>
  <p class="gdi-admin-help" id="last"></p>
  <details>
    <summary>Roll back to an older version</summary>
    <p class="gdi-admin-help">If a new version gives you trouble. Automatic updates are switched off and stay off until you turn them on; newer features stop until you update again. Members added under Members cannot sign in on a version that does not have roles. Versions before 2.6.9 install the newest release when you press Process, so do not press it there until you want it. To come forward, press Update software.</p>
    <p><button class="gdi-btn gdi-btn-ghost" type="button" id="versions">Show older versions</button></p>
    <div id="old_box" hidden>
      <label class="gdi-field-label" for="old_version">Version to go back to</label>
      <select class="gdi-field-input" id="old_version"></select>
      <p><button class="gdi-btn gdi-btn-ghost" type="button" id="rollback">Roll back</button></p>
    </div>
  </details>
</section>
</div>
</div>
</div>

<script src="https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js"></script>
<script>
${PASSKEY_JS}
${SECURITY_JS}
const $ = id => document.getElementById(id);
const texts = ['language', 'meta_tags', 'robots_extra', 'seo_title', 'seo_description', 'seo_keywords', 'seo_image', 'seo_url', 'seo_twitter', 'verify_google', 'verify_bing', 'verify_yandex', 'verify_baidu', 'verify_pinterest', 'verify_facebook', 'logo', 'siteName', 'client_id', 'player', 'company_name', 'company_link', 'contact_link', 'telegram_chat_id', 'file_link_expiry', 'upload_max_mb', 'cache_minutes', 'upload_chunk_mb', 'email_to', 'email_from', 'email_from_name', 'email_reply_to', 'paid_plans', 'razorpay_key_id', 'paypal_client_id', 'owner_emails', 'google_emails', 'blocked_region', 'blocked_asn'];
const secrets = ['client_secret', 'telegram_token', 'resend_key', 'razorpay_secret', 'paypal_secret', 'refresh_token', 'service_account_json', 'users'];
const checks = ['private', 'display_size', 'display_time', 'disable_video_download', 'cors', 'auto_update', ${FEATURE_SWITCHES.map(k => `'${k}'`).join(', ')}];
// switched on in a new setup; the others restrict something and start off
const onByDefault = ['next_episode', 'pwa', 'acc_2fa', 'acc_passkeys', 'acc_password', 'acc_email', 'acc_history', 'acc_delete', 'msg_need_contact', 'private', 'display_size', 'display_time', 'auto_update', 'search_all_drives', 'display_download', 'file_details', 'allow_selecting_files', 'render_head_md', 'render_readme_md', 'show_quota', 'tg_signins', 'tg_updates', 'tg_errors', 'tg_daily', 'tg_contact', 'tg_chat', 'tg_uploads', 'mail_updates', 'mail_errors', 'mail_daily', 'mail_contact'];
const sleep = ms => new Promise(done => setTimeout(done, ms));

function say(text, ok) {
  $('msg').textContent = text;
  $('msg').classList.toggle('ok', !!ok);
  $('msg').scrollIntoView({ block: 'nearest' });
}

// Runs a task under the loading screen. A task that leaves the page returns true to keep it up.
async function during(text, task) {
  busy(text);
  let leaving = false;
  try {
    leaving = await task();
  } catch (error) {
    say('Something went wrong: ' + error.message);
  }
  if (leaving !== true) busy();
}

async function api(path, body) {
  const r = await fetch('/admin/api/' + path, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await r.json().catch(() => ({ ok: false, message: 'The server answered ' + r.status }));
  if (r.status === 401) location.reload();
  return data;
}

const rows = () => [...document.querySelectorAll('.gdi-root-row')];
const field = (row, key) => row.querySelector('[data-k="' + key + '"]');
const plural = n => n + (n === 1 ? ' drive' : ' drives');
const matches = (text, wanted) => text.toLowerCase().includes(wanted.trim().toLowerCase());

function addRoot(r) {
  const row = document.createElement('div');
  row.className = 'gdi-root-row';
  row.innerHTML = '<input type="checkbox" class="gdi-root-pick" aria-label="Select drive">'
    + '<input class="gdi-field-input" data-k="name" placeholder="Name shown" aria-label="Drive name">'
    + '<input class="gdi-field-input" data-k="id" placeholder="root or ID" aria-label="Drive or folder ID">'
    + '<select class="gdi-field-input" data-k="type" aria-label="Kind"><option value="shared_drive">Shared drive</option><option value="folder">Folder</option><option value="root">My Drive</option></select>'
    + '<button type="button" class="gdi-btn gdi-btn-ghost" data-act="remove" aria-label="Remove drive">✕</button>'
    + '<div class="gdi-root-extra">'
    + '<label class="gdi-check"><input type="checkbox" data-k="hidden"> Hidden from the site</label>'
    + '<label class="gdi-check"><input type="checkbox" data-k="protect_file_link"> File links need sign-in</label>'
    + '<span class="gdi-root-acts">'
    + '<button type="button" class="gdi-btn gdi-btn-ghost" data-act="top" title="Move to the top">⤒</button>'
    + '<button type="button" class="gdi-btn gdi-btn-ghost" data-act="up" title="Move up">↑</button>'
    + '<button type="button" class="gdi-btn gdi-btn-ghost" data-act="down" title="Move down">↓</button>'
    + '<button type="button" class="gdi-btn gdi-btn-ghost" data-act="copy">Copy ID</button>'
    + '<a class="gdi-btn gdi-btn-ghost" target="_blank" rel="noopener">Open in Drive</a>'
    + '</span></div>';
  row.querySelectorAll('[data-k]').forEach(el => {
    if (el.type === 'checkbox') el.checked = !!r[el.dataset.k];
    else el.value = r[el.dataset.k] || (el.dataset.k === 'type' ? 'shared_drive' : '');
  });
  $('roots').append(row);
}

const roots = () => rows().map(row => Object.fromEntries([...row.querySelectorAll('[data-k]')].map(el => [el.dataset.k, el.type === 'checkbox' ? el.checked : el.value])));

// Applies the drive search and filter, and keeps the counts and marks right
function showDrives() {
  const wanted = $('drive_q').value;
  const view = $('drive_view').value;
  const all = rows();
  const seen = {};
  all.forEach(row => { const id = field(row, 'id').value.trim(); if (id) seen[id] = (seen[id] || 0) + 1; });
  let shown = 0, picked = 0, hidden = 0;
  all.forEach(row => {
    const id = field(row, 'id').value.trim();
    const off = field(row, 'hidden').checked;
    const duplicate = seen[id] > 1;
    const inView = view === 'all' || (view === 'shown' && !off) || (view === 'hidden' && off)
      || (view === 'locked' && field(row, 'protect_file_link').checked) || (view === 'duplicate' && duplicate);
    row.hidden = !(inView && (matches(field(row, 'name').value, wanted) || matches(id, wanted)));
    row.classList.toggle('gdi-root-off', off);
    row.classList.toggle('gdi-root-dup', duplicate);
    row.querySelector('a').href = 'https://drive.google.com/drive/' + (id === 'root' || !id ? 'my-drive' : 'folders/' + encodeURIComponent(id));
    if (off) hidden++;
    if (!row.hidden) { shown++; if (row.querySelector('.gdi-root-pick').checked) picked++; }
  });
  $('drive_all').checked = shown > 0 && picked === shown;
  $('drive_count').textContent = (picked ? picked + ' selected, ' : '') + (shown === all.length ? plural(all.length) : shown + ' of ' + plural(all.length))
    + (hidden ? ', ' + hidden + ' hidden' : '');
  document.querySelectorAll('[data-bulk]').forEach(b => { b.disabled = !picked; });
}
// the drives that are both ticked and visible, so that nothing out of sight changes
const selected = () => rows().filter(row => !row.hidden && row.querySelector('.gdi-root-pick').checked);

// What Process would send. Compared with what was loaded to spot unsaved changes.
function collect() {
  const form = { roots: roots() };
  texts.concat(secrets).forEach(id => { form[id] = $(id).value; });
  checks.concat('remove_users').forEach(id => { form[id] = $(id).checked; });
  return form;
}
let saved_form = '';
let leaving_page = false;
const unsaved = () => saved_form !== '' && JSON.stringify(collect()) !== saved_form;
function changed() {
  showDrives();
  $('process').textContent = unsaved() ? 'Process — you have unsaved changes' : 'Process';
}
window.addEventListener('beforeunload', e => { if (!leaving_page && unsaved()) e.preventDefault(); });

// ── Choosing from the shared drives. The list is kept in this browser. ──
const CACHE = 'gdi-shared-drives';
const forgetDrives = () => { try { localStorage.removeItem(CACHE); } catch (_) {} };

async function findDrives(refresh) {
  let list;
  try { list = JSON.parse(localStorage.getItem(CACHE)); } catch (_) {}
  if (refresh || !list || list.client !== $('client_id').value) {
    list = null;
    await during('Fetching your shared drives…', async () => {
      const d = await api('drives', {});
      if (!d.ok) return say(d.message);
      list = { client: $('client_id').value, at: Date.now(), drives: d.drives.map(x => ({ id: x.id, name: x.name })) };
      try { localStorage.setItem(CACHE, JSON.stringify(list)); } catch (_) {}
    });
  }
  // opened after the loading screen is gone, so that it can be used
  if (list) pickDrives(list);
}

function pickDrives(list) {
  const have = new Set(roots().map(r => r.id));
  const box = document.createElement('dialog');
  box.className = 'gdi-dialog gdi-picker';
  box.setAttribute('aria-labelledby', 'pick-title');
  box.innerHTML = '<h2 id="pick-title">Your shared drives</h2><p></p>'
    + '<input class="gdi-field-input" type="search" placeholder="Search by name or ID" aria-label="Search shared drives" autocomplete="off">'
    + '<div class="gdi-picker-first"><span>Select first</span><input class="gdi-field-input" type="number" min="1" value="50" aria-label="How many drives to select"><button type="button" class="gdi-btn gdi-btn-ghost" data-do="first">Select</button><button type="button" class="gdi-btn gdi-btn-ghost" data-do="refresh">Refresh list</button></div>'
    + '<label class="gdi-picker-item gdi-picker-all"><input type="checkbox"><span></span></label>'
    + '<div class="gdi-picker-list"></div>'
    + '<div class="gdi-picker-actions"><button type="button" class="gdi-btn gdi-btn-ghost" data-do="cancel">Close</button><button type="button" class="gdi-btn gdi-btn-primary" data-do="add"></button></div>';
  const added = list.drives.filter(d => have.has(d.id)).length;
  box.querySelector('p').textContent = plural(list.drives.length) + ', ' + added + ' already added. Fetched ' + when(list.at) + '.';
  const search = box.querySelector('input[type="search"]');
  const count = box.querySelector('input[type="number"]');
  const all = box.querySelector('.gdi-picker-all input');
  const button = name => box.querySelector('[data-do="' + name + '"]');
  const items = [...list.drives].sort((a, b) => a.name.localeCompare(b.name)).map(drive => {
    const label = document.createElement('label');
    label.className = 'gdi-picker-item';
    const tick = document.createElement('input');
    tick.type = 'checkbox';
    tick.checked = tick.disabled = have.has(drive.id);
    const name = document.createElement('span');
    name.textContent = drive.name;
    const id = document.createElement('small');
    id.textContent = tick.disabled ? 'Added · ' + drive.id : drive.id;
    name.append(id);
    label.append(tick, name);
    box.querySelector('.gdi-picker-list').append(label);
    return { drive, label, tick };
  });
  const open = () => items.filter(i => !i.label.hidden && !i.tick.disabled);
  const ticked = () => items.filter(i => i.tick.checked && !i.tick.disabled);
  // ticks stay when the search hides a drive, so the button counts all of them
  const refresh = () => {
    const visible = open();
    all.checked = visible.length > 0 && visible.every(i => i.tick.checked);
    all.disabled = !visible.length;
    all.nextElementSibling.textContent = visible.length ? 'Select all ' + visible.length + ' shown' : 'Nothing to select here';
    const n = ticked().length;
    button('add').disabled = !n;
    button('add').textContent = n ? 'Add ' + plural(n) : 'Add drives';
  };
  search.oninput = () => {
    items.forEach(i => { i.label.hidden = !(matches(i.drive.name, search.value) || matches(i.drive.id, search.value)); });
    refresh();
  };
  all.onchange = () => { open().forEach(i => { i.tick.checked = all.checked; }); refresh(); };
  box.querySelector('.gdi-picker-list').onchange = refresh;
  button('first').onclick = () => { open().forEach((i, n) => { i.tick.checked = n < Number(count.value); }); refresh(); };
  button('refresh').onclick = () => { box.close(); findDrives(true); };
  button('cancel').onclick = () => box.close();
  button('add').onclick = () => {
    const chosen = ticked();
    chosen.forEach(i => addRoot({ name: i.drive.name, id: i.drive.id, type: 'shared_drive' }));
    box.close();
    changed();
    say(plural(chosen.length) + ' added. Press Process to keep them.', true);
    if (window.gdiDone) gdiDone(plural(chosen.length) + ' added');
  };
  box.onclose = () => box.remove();
  refresh();
  document.body.append(box);
  box.showModal();
  search.focus();
}

// ── Adding drives from a list of IDs or links ──
// Each line is an ID or a Drive link, with an optional name after it ("ID NAME").
// Several IDs on one line, separated by spaces or commas, work too.
function readIds(text) {
  const names = new Map(), bad = [];
  const idOf = word => {
    const link = /(?:folders\\/|[?&]id=)([\\w-]+)/.exec(word);
    const id = (link ? link[1] : word).replace(/^["']+|["']+$/g, '');
    return id === 'root' || /^[\\w-]{8,100}$/.test(id) ? id : '';
  };
  // a long word with digits, or a link, is another ID and not a name
  const another = word => /[\\/?=]/.test(word) || (/^[\\w-]{19,}$/.test(word) && /\\d/.test(word));
  const add = (id, name) => names.set(id, name || names.get(id) || '');
  text.split('\\n').map(line => line.trim()).filter(Boolean).forEach(line => {
    if (/^id[\\s,;]+name$/i.test(line)) return; // a header line
    const [, first, rest] = /^([^\\s,;]+)[\\s,;]*(.*)$/.exec(line) || [];
    if (!first || !idOf(first)) return bad.push(line);
    const words = rest.split(/[\\s,;]+/).filter(Boolean);
    if (words.length && words.every(another)) {
      [first, ...words].forEach(word => (idOf(word) ? add(idOf(word)) : bad.push(word)));
    } else add(idOf(first), rest.replace(/^["']+|["']+$/g, '').trim());
  });
  return { entries: [...names].map(([id, name]) => ({ id, name })), bad };
}

function listIds(text, problems) {
  const box = document.createElement('dialog');
  box.className = 'gdi-dialog gdi-picker';
  box.setAttribute('aria-labelledby', 'ids-title');
  box.innerHTML = '<h2 id="ids-title">Import drive IDs</h2>'
    + '<p>One shared drive or folder ID or link per line. Add a name after it to use your own (ID NAME); otherwise the name is looked up.</p>'
    + '<textarea class="gdi-field-input" rows="8" spellcheck="false" aria-label="Drive IDs or links" placeholder="ID NAME&#10;0AAbc123… Movies&#10;0ADef456…"></textarea>'
    + '<p class="gdi-picker-problems"></p>'
    + '<input type="file" accept=".txt,.csv,text/plain" hidden>'
    + '<div class="gdi-picker-first"><button type="button" class="gdi-btn gdi-btn-ghost">Choose a .txt file</button></div>'
    + '<div class="gdi-picker-actions"><button type="button" class="gdi-btn gdi-btn-ghost">Close</button><button type="button" class="gdi-btn gdi-btn-primary">Find and add</button></div>';
  const area = box.querySelector('textarea');
  const file = box.querySelector('input[type="file"]');
  const [choose, cancel, go] = box.querySelectorAll('button');
  const note = box.querySelector('.gdi-picker-problems');
  area.value = text || '';
  note.textContent = problems || '';
  note.hidden = !problems;
  choose.onclick = () => file.click();
  file.onchange = async () => {
    if (file.files[0]) area.value = (area.value.trim() + '\\n' + await file.files[0].text()).trim();
    file.value = '';
  };
  cancel.onclick = () => box.close();
  go.onclick = () => {
    if (!area.value.trim()) return area.focus();
    box.close();
    importIds(area.value);
  };
  box.onclose = () => box.remove();
  document.body.append(box);
  box.showModal();
  area.focus();
}

async function importIds(text) {
  const { entries, bad } = readIds(text);
  const have = new Map(rows().map(row => [field(row, 'id').value, row]));
  const wanted = entries.filter(e => !have.has(e.id));
  const failed = bad.map(line => ({ line, reason: 'does not start with an ID or a Drive link' }));
  const fail = (entry, reason) => failed.push({ line: (entry.id + ' ' + entry.name).trim(), id: entry.id, reason });
  const found = [];
  await during('Looking up your drives…', async () => {
    const names = new Map();
    if (wanted.length) {
      // the list of shared drives answers for most of them in one go
      const listed = await api('drives', {});
      if (!listed.ok) return say(listed.message);
      listed.drives.forEach(d => names.set(d.id, d.name));
    }
    const others = new Map();
    wanted.forEach(e => {
      if (e.id === 'root') found.push({ id: e.id, name: e.name || 'My Drive', type: 'root' });
      else if (names.has(e.id)) found.push({ id: e.id, name: e.name || names.get(e.id), type: 'shared_drive' });
      else others.set(e.id, e);
    });
    const ids = [...others.keys()];
    for (let i = 0; i < ids.length; i += 20) {
      busy('Looking up ' + Math.min(i + 20, ids.length) + ' of ' + ids.length + '…');
      const d = await api('names', { ids: ids.slice(i, i + 20) });
      if (!d.ok) { ids.slice(i).forEach(id => fail(others.get(id), d.message)); break; }
      d.found.forEach(x => found.push({ ...x, name: others.get(x.id).name || x.name }));
      d.failed.forEach(x => fail(others.get(x.id), x.reason));
    }
    // keep the order of the list that was pasted
    const order = wanted.map(e => e.id);
    found.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id)).forEach(addRoot);
    // a name given for a drive that is already there renames it
    let renamed = 0;
    entries.forEach(e => {
      const row = have.get(e.id);
      if (row && e.name && field(row, 'name').value !== e.name) { field(row, 'name').value = e.name; renamed++; }
    });
    changed();
    const kept = entries.length - wanted.length - renamed;
    say(plural(found.length) + ' added' + (renamed ? ', ' + renamed + ' renamed' : '') + (kept ? ', ' + kept + ' already there' : '')
      + (failed.length ? ', ' + failed.length + ' not added' : '') + '.' + (found.length || renamed ? ' Press Process to keep them.' : ''), !failed.length);
  });
  // what could not be added stays in the box, with the reason
  if (failed.length) listIds(failed.map(f => f.line).join('\\n'), failed.map(f => (f.id || f.line) + ': ' + f.reason).join('\\n'));
}

// ── The menu: one part of the settings at a time ──
// id, name, cards, icon, menu group, what the page is for
const TABS = [
  ['drive', 'Google Drive', ['s-connect'], 'google', 'Files', 'Connect the Google account whose files you show.'],
  ['drives', 'Drives', ['s-drives'], 'hdd-stack', 'Files', 'Choose which drives and folders appear, and in what order.'],
  ['uploads', 'Uploads', ['s-upload', 's-delete'], 'cloud-arrow-up', 'Files', 'Uploading, converting, organising and deleting.'],
  ['site', 'Site', ['s-site'], 'window', 'Your site', 'Name, access, what visitors see and how search works.'],
  ['seo', 'SEO', ['s-seo'], 'search', 'Your site', 'Search engines, robots.txt and how shared links look.'],
  ['security', 'Security', ['s-security', 's-links', 's-public', 's-address'], 'shield-lock', 'Your site', 'Bot checks, sign-in, file links and the panel address.'],
  ['members', 'Members', ['s-members', 's-roles', 's-selfservice'], 'people', 'People', 'Who can sign in and what they may do.'],
  ['pay', 'Payments', ['s-pay'], 'credit-card', 'People', 'Sell access with Razorpay or PayPal.'],
  ['activity', 'Activity', ['s-activity'], 'clock-history', 'People', 'Sign-ins, downloads and uploads.'],
  ['email', 'Email', ['s-email'], 'envelope', 'Messages', 'Reports by email, sent through Resend.'],
  ['telegram', 'Telegram', ['s-telegram'], 'telegram', 'Messages', 'Reports and chat through your own bot.'],
  ['push', 'Notifications', ['s-push', 's-notify'], 'bell', 'Messages', 'Push notifications to visitors’ devices.'],
  ['system', 'Account & system', ['s-account', 's-backup', 's-update'], 'gear', 'System', 'Your sign-in, backups and updates.'],
];
let tab = 'drive';
try {
  const kept = sessionStorage.getItem('gdi-settings-tab');
  if (TABS.some(x => x[0] === kept)) tab = kept;
} catch (_) {}
let menuGroup = '';
TABS.forEach(([id, name, sections, icon, group]) => {
  if (group !== menuGroup) {
    menuGroup = group;
    $('menu').append(Object.assign(document.createElement('span'), { className: 'gdi-menu-group', textContent: group }));
  }
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.tab = id;
  button.innerHTML = '<i class="bi bi-' + icon + '" aria-hidden="true"></i>';
  button.append(name);
  button.onclick = () => {
    tab = id;
    try { sessionStorage.setItem('gdi-settings-tab', id); } catch (_) {}
    // choosing from the menu ends a search
    if ($('settings_q').value) {
      $('settings_q').value = '';
      searchSettings();
    } else showSection();
    if ($('menu').getBoundingClientRect().top < 0) $('menu').scrollIntoView();
  };
  $('menu').append(button);
  sections.forEach(section => { $(section).dataset.tab = id; $(section).querySelector('h2').dataset.in = name; });
});

// on narrower screens the menu is one row: arrows for those who do not swipe or scroll
function menuArrows() {
  const menu = $('menu');
  // measured against the whole bar, so that showing the arrows cannot undo the need for them
  menu.parentElement.classList.toggle('has-more', menu.scrollWidth > menu.parentElement.clientWidth - 11);
  $('menu_prev').disabled = menu.scrollLeft < 4;
  $('menu_next').disabled = menu.scrollLeft > menu.scrollWidth - menu.clientWidth - 4;
}
[['menu_prev', -1], ['menu_next', 1]].forEach(([id, way]) => {
  $(id).onclick = () => $('menu').scrollBy({ left: way * $('menu').clientWidth * .6, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
$('menu').addEventListener('scroll', menuArrows, { passive: true });
new ResizeObserver(menuArrows).observe($('menu'));

// while searching, every match shows, whichever part it is in
function showSection() {
  const searching = Boolean($('settings_q').value.trim());
  document.body.classList.toggle('gdi-searching', searching);
  document.querySelectorAll('#f section, #more section').forEach(section => {
    section.classList.toggle('gdi-tab-off', !searching && section.dataset.tab !== tab);
  });
  const now = TABS.find(x => x[0] === tab);
  $('pane_title').hidden = searching;
  $('pane_title').replaceChildren(Object.assign(document.createElement('h1'), { textContent: now[1] }), Object.assign(document.createElement('p'), { textContent: now[5] }));
  $('menu').querySelectorAll('button').forEach(button => {
    const on = !searching && button.dataset.tab === tab;
    button.setAttribute('aria-current', on ? 'page' : 'false');
    button.classList.toggle('is-empty', searching && !document.querySelector('section[data-tab="' + button.dataset.tab + '"]:not(.gdi-off)'));
    if (on && $('menu').scrollWidth > $('menu').clientWidth) $('menu').scrollLeft = button.offsetLeft - $('menu').offsetLeft - 40;
  });
}

// ── Search across the settings ──
function searchSettings() {
  const wanted = $('settings_q').value.trim().toLowerCase();
  const textOf = el => (el.textContent + ' ' + [el, ...el.querySelectorAll('[id]')].map(x => x.id + ' ' + (x.placeholder || '')).join(' ')).toLowerCase();
  const driveHit = wanted && roots().some(r => matches(r.name, wanted) || matches(r.id, wanted));
  let found = 0;
  document.querySelectorAll('#f section, #more section').forEach(section => {
    const whole = !wanted || textOf(section.querySelector('h2')).includes(wanted) || (section.id === 's-drives' && driveHit);
    // a label and what follows it, up to the next label, is one setting
    const groups = [];
    const walk = parent => [...parent.children].forEach(el => {
      if (el.tagName === 'H2' || el.tagName === 'SUMMARY') return;
      if (el.matches('.gdi-group')) return groups.push([]);
      if (el.tagName === 'DETAILS') { groups.push([]); return walk(el); }
      if (!groups.length || el.matches('label.gdi-field-label, label.gdi-check')) groups.push([]);
      groups[groups.length - 1].push(el);
    });
    walk(section);
    let any = whole;
    groups.forEach(group => {
      const hit = whole || group.some(el => textOf(el).includes(wanted));
      group.forEach(el => el.classList.toggle('gdi-off', !hit));
      any = any || hit;
    });
    section.querySelectorAll('.gdi-group').forEach(head => {
      const named = whole || head.textContent.toLowerCase().includes(wanted);
      let shown = false;
      for (let el = head.nextElementSibling; el && !el.matches('.gdi-group'); el = el.nextElementSibling) {
        if (named) el.classList.remove('gdi-off');
        shown = shown || !el.classList.contains('gdi-off');
      }
      head.classList.toggle('gdi-off', !shown);
      any = any || shown;
    });
    section.querySelectorAll('details').forEach(details => {
      const visible = [...details.children].some(el => el.tagName !== 'SUMMARY' && !el.classList.contains('gdi-off'));
      details.classList.toggle('gdi-off', !visible);
      if (wanted) details.open = visible;
    });
    section.classList.toggle('gdi-off', !any);
    if (any) found++;
  });
  $('no_match').hidden = !wanted || found > 0;
  showSection();
  if (driveHit || $('drive_q').dataset.from === 'settings') {
    $('drive_q').value = driveHit ? wanted : '';
    $('drive_q').dataset.from = driveHit ? 'settings' : '';
    showDrives();
  }
}

// ── Members and roles: saved as they are changed ──
const ROLE_TICKS = [['download', 'Download and preview'], ['share', 'Short links and sharing'], ['upload_file', 'Upload files'], ['upload_link', 'Upload from links'], ['remove', 'Delete (switched on under Uploads)'], ['publish', 'Make public links (switched on under Security)'], ['organise', 'New folder, rename and move (switched on under Uploads)'], ['bound', 'Links work only in their signed-in browser (no download managers)'], ['manage_members', 'Manage members'], ['send_push', 'Send notifications']];
const KINDS = [['images', 'Images'], ['video', 'Video'], ['audio', 'Audio'], ['documents', 'Documents'], ['archives', 'Archives and programs'], ['other', 'Everything else']];
let people = null;
const make = (tag, props, ...inside) => {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...inside);
  return el;
};
const tick = (label, on, key) => {
  const box = make('input', { type: 'checkbox', checked: on });
  box.dataset.key = key;
  return make('label', { className: 'gdi-check' }, box, ' ' + label);
};
const dayOf = time => {
  if (!time) return '';
  const d = new Date(time);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
const endOfDay = day => day ? new Date(day + 'T23:59:59').getTime() : 0;
const givable = () => Object.entries(people.roles).filter(([id, role]) => id !== 'owner' && id !== 'public' && !(people.manager && (role.manage_members || role.send_push)));
function fillRoles(select, chosen) {
  select.textContent = '';
  givable().forEach(([id, role]) => select.add(new Option(role.name, id)));
  if (chosen) select.value = chosen;
}
async function showMembers() {
  const d = await api('members');
  if (!d.ok) return say(d.message);
  people = d;
  showWaiting(d.waiting);
  fillRoles($('m_role'), $('m_role').value || 'member');
  fillRoles($('su_role'), d.signup ? d.signup.role : $('su_role').value || 'viewer');
  $('signup_box').hidden = d.manager;
  $('su_state').textContent = d.signup ? 'Open until ' + when(d.signup.until) + '. The link: ' + location.origin + '/signup' : 'Signup is closed.';
  $('m_older').textContent = d.older.length ? 'Also allowed, from before: ' + d.older.join(', ') + '. Press Process once to manage them here.' : '';
  listMembers();
  listRequests();
  listPayments();
  if (!d.manager) showRoles();
}
function showWaiting(waiting) {
  if (people && people.manager) return;
  $('waiting').hidden = !(waiting && (waiting.members || waiting.settings));
}
$('apply').onclick = () => during('Writing the changes into the Worker…', async () => {
  const d = await api('apply', {});
  if (!d.ok) return say(d.message);
  // Cloudflare needs a few seconds before the new code answers
  await waitFor(x => !x.waiting || !(x.waiting.members || x.waiting.settings));
  await load();
  say(d.message, true);
});
$('mail_test').onclick = () => during('Sending…', async () => {
  const d = await api('email', { key: $('resend_key').value, from: $('email_from').value, name: $('email_from_name').value, reply: $('email_reply_to').value, to: $('email_to').value, owners: $('owner_emails').value });
  return say(d.message, d.ok);
});
async function change(body) {
  const d = await api('members', body);
  if (d.ok) await showMembers();
  say(d.message, d.ok);
  return d.ok;
}
function listMembers() {
  const wanted = $('m_q').value.trim().toLowerCase();
  const found = people.members.filter(m => !wanted || m.username.toLowerCase().includes(wanted) || m.role.toLowerCase().includes(wanted));
  const box = $('members');
  box.textContent = found.length ? '' : 'No members yet.';
  found.slice(0, 100).forEach(m => {
    const one = { action: 'update', usernames: [m.username] };
    const locked = people.manager && !givable().some(([id]) => id === m.role);
    const name = make('b', { textContent: m.username + (m.disabled ? ' (switched off)' : m.expires && m.expires < Date.now() ? ' (ended)' : '') });
    const role = make('select', { className: 'gdi-field-input', disabled: locked });
    role.setAttribute('aria-label', 'Role of ' + m.username);
    fillRoles(role, m.role);
    if (locked) role.add(new Option((people.roles[m.role] || {}).name || m.role, m.role, true, true));
    role.onchange = () => change({ ...one, role: role.value });
    const until = make('input', { className: 'gdi-field-input', type: 'date', value: dayOf(m.expires), disabled: locked });
    until.setAttribute('aria-label', 'Access of ' + m.username + ' until');
    until.onchange = () => change({ ...one, expires: endOfDay(until.value) });
    const button = (text, run) => make('button', { type: 'button', className: 'gdi-btn gdi-btn-ghost', textContent: text, disabled: locked, onclick: run });
    const off = button(m.disabled ? 'Switch on' : 'Switch off', () => change({ ...one, disabled: !m.disabled }));
    const pass = button('Set password', () => {
      const password = prompt('New password for ' + m.username + ' (8 characters or more)');
      if (password) change({ ...one, password: password });
    });
    const gone = button('Delete', () => {
      if (confirm('Delete ' + m.username + '?')) change({ action: 'remove', usernames: [m.username] });
    });
    const extras = button('Reset 2FA', () => {
      if (confirm('Switch off two-factor codes and remove the passkeys of ' + m.username + '?')) change({ ...one, resetSecurity: true });
    });
    box.append(make('div', { className: 'gdi-member' }, name, make('div', { className: 'gdi-member-acts' }, role, until, off, pass, extras, gone)));
  });
  if (found.length > 100) box.append(make('p', { className: 'gdi-admin-help', textContent: 'Showing 100 of ' + found.length + '. Search to find the others.' }));
}
function listPayments() {
  const box = $('payments');
  box.textContent = '';
  if (people.payments.length) box.append(make('b', { textContent: 'Payments' }));
  people.payments.forEach(p => {
    box.append(make('div', { className: 'gdi-member' }, make('div', { textContent: p.user + ' · ' + p.amount + ' ' + p.currency + ' · ' + p.plan + ' · ' + p.provider + ' · ' + when(p.at) })));
  });
}
function listRequests() {
  const box = $('requests');
  box.textContent = '';
  if (people.requests.length) box.append(make('b', { textContent: 'Asking for access' }));
  people.requests.forEach(r => {
    const role = make('select', { className: 'gdi-field-input' });
    role.setAttribute('aria-label', 'Role for ' + r.name);
    fillRoles(role, 'member');
    const yes = make('button', { type: 'button', className: 'gdi-btn gdi-btn-primary', textContent: 'Approve', onclick: () => during('Approving…', () => change({ action: 'request', id: r.id, role: role.value })) });
    const no = make('button', { type: 'button', className: 'gdi-btn gdi-btn-ghost', textContent: 'Refuse', onclick: () => during('Refusing…', () => change({ action: 'request', id: r.id })) });
    box.append(make('div', { className: 'gdi-member' }, make('div', { textContent: r.name + ' · ' + r.email + (r.note ? ' · ' + r.note : '') }), make('div', { className: 'gdi-member-acts' }, role, yes, no)));
  });
}
$('i_make').onclick = () => during('Making the invitation…', async () => {
  const d = await api('members', { action: 'invite', email: $('i_email').value, role: $('m_role').value, expires: endOfDay($('m_until').value) });
  if (!d.ok) return say(d.message);
  $('i_email').value = '';
  $('i_link').textContent = d.link;
  say(d.message, true);
});
function roleCard(id, role) {
  const builtIn = ['manager', 'member', 'viewer', 'public'].includes(id);
  const card = make('details', { className: 'gdi-role' }, make('summary', { textContent: role.name || 'New role' }));
  const name = make('input', { className: 'gdi-field-input', value: role.name || '', maxLength: 40, disabled: builtIn, placeholder: 'Name of the role' });
  name.setAttribute('aria-label', 'Name of the role');
  if (!builtIn) card.append(name);
  const flags = make('div', {});
  ROLE_TICKS.filter(([key]) => id !== 'public' || key === 'download').forEach(([key, label]) => flags.append(tick(label, !!role[key], key)));
  // a list of boxes under one "all" box
  const some = (title, value, options) => {
    const list = make('div', { className: 'gdi-role-some' });
    const all = tick(title, value === 'all', 'all');
    options.forEach(([key, label]) => list.append(tick(label, value === 'all' || value.includes(key), key)));
    list.hidden = value === 'all';
    all.querySelector('input').onchange = e => { list.hidden = e.target.checked; };
    const read = () => all.querySelector('input').checked ? 'all' : [...list.querySelectorAll('input:checked')].map(x => x.dataset.key);
    card.append(all, list);
    return read;
  };
  card.append(flags);
  const limit = make('input', { className: 'gdi-field-input', type: 'number', min: 0, value: role.daily_downloads || 0 });
  limit.id = 'limit_' + (id || 'new');
  card.append(make('label', { className: 'gdi-field-label', htmlFor: limit.id, textContent: 'Files a day (0: no limit)' }), limit);
  const drives = some('All drives', role.drives || 'all', people.drives.map(x => [x.id, x.name]));
  const types = some('All kinds of files', role.types || 'all', KINDS);
  const save = make('button', { type: 'button', className: 'gdi-btn gdi-btn-primary', textContent: 'Save role' });
  save.onclick = () => {
    const given = { name: name.value, drives: drives(), types: types(), daily_downloads: limit.value };
    flags.querySelectorAll('input').forEach(box => { given[box.dataset.key] = box.checked; });
    change({ action: 'role', id: id, role: given });
  };
  const acts = make('p', {}, save);
  if (id) {
    const gone = make('button', { type: 'button', className: 'gdi-btn gdi-btn-ghost', textContent: builtIn ? 'Set back to default' : 'Delete role' });
    gone.onclick = () => { if (confirm(builtIn ? 'Set ' + role.name + ' back to how it was?' : 'Delete the role ' + role.name + '?')) change({ action: 'role-delete', id: id }); };
    acts.append(' ', gone);
  }
  card.append(acts);
  return card;
}
function showRoles() {
  const open = new Set([...$('roles').querySelectorAll('details[open] > summary')].map(x => x.textContent));
  $('roles').textContent = '';
  Object.entries(people.roles).filter(([id]) => id !== 'owner').forEach(([id, role]) => {
    const card = roleCard(id, role);
    card.open = open.has(role.name);
    $('roles').append(card);
  });
}
$('m_q').oninput = () => { if (people) listMembers(); };
$('m_add').onclick = () => during('Adding…', async () => {
  if (await change({ action: 'add', names: $('m_names').value, role: $('m_role').value, expires: endOfDay($('m_until').value) })) $('m_names').value = '';
});
$('su_open').onclick = () => during('Opening signup…', () => change({ action: 'signup', hours: Number($('su_hours').value), role: $('su_role').value }));
$('su_close').onclick = () => during('Closing signup…', () => change({ action: 'signup', hours: 0 }));
$('r_new').onclick = () => {
  if (!people) return;
  const card = roleCard('', { drives: 'all', types: 'all', download: true });
  card.open = true;
  $('roles').append(card);
  card.querySelector('input').focus();
};

let shown_activity = [];
async function showActivity() {
  const d = await api('activity?q=' + encodeURIComponent($('a_q').value.trim()));
  if (!d.ok) return say(d.message);
  shown_activity = d.events;
  const box = $('activity');
  box.textContent = d.events.length ? '' : 'Nothing yet.';
  d.events.slice(0, 200).forEach(x => box.append(make('div', { className: 'gdi-member' },
    make('b', { textContent: x.what + ' · ' + x.who }), make('div', { className: 'gdi-admin-help', textContent: when(x.at) + ' · ' + x.detail }))));
  if (d.events.length > 200) box.append(make('p', { className: 'gdi-admin-help', textContent: 'The CSV file holds the latest ' + d.events.length + '.' }));
}
$('a_top').onclick = () => during('Counting…', async () => {
  const d = await api('activity?top=1');
  if (!d.ok) return say(d.message);
  const box = $('activity');
  box.textContent = d.files.length ? '' : 'Nothing counted yet.';
  d.files.forEach(f => box.append(make('div', { className: 'gdi-member' }, make('b', { textContent: f.name }), make('div', { className: 'gdi-admin-help', textContent: f.downloads + (f.downloads === 1 ? ' download' : ' downloads') }))));
});
$('a_show').onclick = () => during('Reading the log…', showActivity);
$('a_save').onclick = () => during('Reading the log…', async () => {
  await showActivity();
  // a cell starting with = + - @ would be run as a formula by a spreadsheet
  const cell = value => '"' + String(value).replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"';
  const rows = [['Time', 'Who', 'What', 'Detail']].concat(shown_activity.map(x => [new Date(x.at).toISOString(), x.who, x.what, x.detail]));
  const link = make('a', { href: URL.createObjectURL(new Blob([rows.map(r => r.map(cell).join(',')).join('\\n')], { type: 'text/csv' })), download: 'activity.csv' });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

// someone whose role manages people or notifications sees those parts, and nothing else
async function managerView(d) {
  const allowed = [].concat(d.manager.manage_members ? ['s-members'] : [], d.manager.send_push ? ['s-notify'] : []);
  document.querySelectorAll('#f section, #more section').forEach(section => { if (!allowed.includes(section.id)) section.remove(); });
  [...$('menu').children].forEach(button => { if (!document.querySelector('section[data-tab="' + button.dataset.tab + '"]')) button.remove(); });
  tab = $('menu').firstElementChild.dataset.tab;
  $('more').hidden = $('menu').hidden = false;
  $('openindex').hidden = false;
  showSection();
  if (d.manager.manage_members) await showMembers();
}

// 27 Dec 2026, 2:13 PM, the same in every browser language
const when = time => {
  const date = new Date(time);
  return date.getDate() + ' ' + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[date.getMonth()] + ' ' + date.getFullYear()
    + ', ' + date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

// ── The logo: shown at once, saved with Process ──
const defaultLogo = css => css.replace(/[^/]*$/, 'logo.svg');
function showLogo() {
  const value = $('logo').value;
  $('logo_preview').src = value || defaultLogo(document.querySelector('link[href*="gdi"][rel="stylesheet"]').href);
  $('logo_url').value = value.startsWith('data:') ? '' : value;
  $('logo_default').hidden = !value;
}
function setLogo(value) {
  $('logo').value = value;
  showLogo();
  changed();
}
const asData = file => new Promise((done, fail) => {
  const reader = new FileReader();
  reader.onload = () => done(reader.result);
  reader.onerror = fail;
  reader.readAsDataURL(file);
});
// pictures are scaled down here, so that the settings stay small
async function smallLogo(file) {
  if (file.type === 'image/svg+xml' && file.size <= 100000) return asData(file);
  const picture = await createImageBitmap(file);
  for (const most of [384, 256, 160]) {
    const scale = Math.min(1, most / Math.max(picture.width, picture.height));
    const canvas = Object.assign(document.createElement('canvas'), { width: Math.round(picture.width * scale) || 1, height: Math.round(picture.height * scale) || 1 });
    canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/png');
    if (data.length <= 200000) return data;
  }
  throw new Error('that picture is too detailed to use as a logo');
}
$('logo_pick').onclick = () => $('logo_file').click();
$('logo_default').onclick = () => setLogo('');
$('logo_url').onchange = () => {
  const value = $('logo_url').value.trim();
  if (value && !/^https:\\/\\/[^\\s"'()<>]+$/.test(value)) return say('The logo address must start with https://');
  setLogo(value);
};
$('logo_file').onchange = async () => {
  const file = $('logo_file').files[0];
  $('logo_file').value = '';
  if (!file) return;
  try { setLogo(await smallLogo(file)); } catch (error) { say('Could not use that picture: ' + error.message); }
};

async function load() {
  const d = await api('settings');
  if (!d.ok) return say(d.message);
  if (d.manager) {
    await managerView(d);
    return d;
  }
  $('notoken').hidden = d.has_token;
  $('openindex').hidden = !d.ready;
  if (!d.has_account) { $('accountform').hidden = false; return d; }
  $('f').hidden = $('more').hidden = $('tools').hidden = $('menu').hidden = false;
  showSection();
  $('admin_name').textContent = d.admin_name;
  $('panel_address').value = d.panel;
  $('panel_now').textContent = location.origin + '/' + d.panel;
  if (!$('gdi-security').children.length) gdiSecurity('/admin/api/security');
  const s = d.settings;
  const first = !s.roots;
  texts.forEach(id => { $(id).value = [].concat(s[id] || ($(id).tagName === 'SELECT' ? 'gdi' : '')).join('\\n'); }); if ($('player').selectedIndex < 0) $('player').selectedIndex = 0;
  showLogo();
  $('file_link_expiry').value = s.file_link_expiry || 7;
  $('upload_max_mb').value = s.upload_max_mb || 2048;
  $('cache_minutes').value = s.cache_minutes ?? 10;
  $('upload_chunk_mb').value = s.upload_chunk_mb || 32;
  $('google_uri').textContent = location.origin + '/google/callback';
  checks.forEach(id => { $(id).checked = s[id] === undefined ? onByDefault.includes(id) : !!s[id]; });
  secrets.forEach(id => { $(id).value = ''; });
  $('remove_users').checked = false;
  Object.entries(d.saved).forEach(([id, saved]) => { if (saved) $(id).placeholder = 'Saved and hidden — type only to replace'; });
  const names = s.user_names || [];
  $('user_names').textContent = names.length ? 'Saved users: ' + names.join(', ') + '. Typing here replaces the whole list.' : '';
  $('remove_users_row').hidden = !names.length;
  $('connected').textContent = d.pending ? 'Applying secrets…' : d.connected ? '✓ Google Drive is connected' : 'Not connected yet';
  $('redirect_uri').textContent = d.redirect_uri;
  $('roots').textContent = '';
  (s.roots || [{ name: 'My Drive', id: 'root', type: 'root' }]).forEach(addRoot);
  $('version').textContent = d.version;
  $('last').textContent = d.last_update ? 'Last check ' + when(d.last_update.at) + ': ' + d.last_update.message : '';
  saved_form = JSON.stringify(collect());
  changed();
  await showMembers();
  return d;
}

// Cloudflare needs a few seconds to make new secrets and code live
async function waitFor(test) {
  for (let i = 0; i < 20; i++) {
    const d = await api('settings');
    if (d.ok && test(d)) return true;
    await sleep(1500);
  }
  return false;
}

$('f').onsubmit = e => {
  e.preventDefault();
  const form = collect();
  if (form.client_secret || form.refresh_token || form.service_account_json) forgetDrives();
  during('Processing your settings. This takes a few seconds…', async () => {
    const d = await api('process', form);
    if (!d.ok) return say(d.message);
    busy('Waiting for Cloudflare to apply the changes…');
    const live = await waitFor(x => x.applied_rev === d.rev && !x.pending);
    await load();
    say(live ? d.message : d.message + ' It can take another minute to show everywhere.', true);
    if (window.gdiDone) gdiDone('Saved');
  });
};
// a new account signs everyone out as soon as Cloudflare has applied it
$('accountform').onsubmit = e => {
  e.preventDefault();
  during('Saving your account…', async () => {
    const d = await api('account', { username: $('new_username').value, password: $('new_password').value });
    if (!d.ok) return say(d.message);
    leaving_page = true;
    busy('Account saved. Waiting for Cloudflare to apply it…');
    for (let i = 0; i < 30; i++) {
      const r = await fetch('/admin/api/settings');
      if (r.status === 401) break;
      await sleep(1500);
    }
    location.assign('/admin?created=1');
    return true;
  });
};
async function showLinks() {
  const d = await api('links');
  if (!d.ok) return say(d.message);
  const box = $('links');
  box.textContent = d.links.length ? '' : 'No short links yet.';
  d.links.forEach(l => {
    const row = document.createElement('p');
    row.style.cssText = 'display:flex;gap:10px;align-items:center';
    const text = document.createElement('span');
    text.style.cssText = 'flex:1;min-width:0;overflow-wrap:anywhere';
    const day = new Date(l.expires).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    text.textContent = '/s/' + l.code + ' · ' + l.name + ' · opened ' + l.hits + (l.hits === 1 ? ' time' : ' times') + ' · until ' + day;
    const gone = document.createElement('button');
    gone.type = 'button';
    gone.className = 'gdi-btn gdi-btn-ghost';
    gone.textContent = 'Delete';
    gone.onclick = async () => {
      const r = await api('unlink', { code: l.code });
      if (!r.ok) return say(r.message);
      showLinks();
    };
    row.append(text, gone);
    box.append(row);
  });
}
async function telegram(action) {
  const d = await api('telegram', { action: action, token: $('telegram_token').value, chat: $('telegram_chat_id').value });
  if (d.ok && d.chat) {
    $('telegram_chat_id').value = d.chat;
    changed();
  }
  return say(d.message);
}
$('tg_find').onclick = () => during('Asking Telegram…', () => telegram('find'));
$('tg_test').onclick = () => during('Sending…', () => telegram('test'));
$('tg_report').onclick = () => during('Sending…', () => telegram('report'));
// an uploaded picture is made small enough to keep and to show
function smallPicture(file) {
  return new Promise((done, failed) => {
    if (!file) return done('');
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 1024 / img.width, 1024 / img.height);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      done(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => failed(new Error('That file is not a picture.'));
    img.src = URL.createObjectURL(file);
  });
}
async function showPushes() {
  const d = await api('push');
  if (!d.ok) return say(d.message);
  $('push_count').textContent = d.subscribers;
  const box = $('pushes');
  box.textContent = d.messages.length ? '' : 'No notifications yet.';
  d.messages.forEach(m => {
    const row = document.createElement('p');
    row.style.cssText = 'display:flex;gap:10px;align-items:center';
    const text = document.createElement('span');
    text.style.cssText = 'flex:1;min-width:0;overflow-wrap:anywhere';
    const when = new Date(m.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });
    const state = m.done ? 'sent to ' + m.sent + (m.failed ? ', ' + m.failed + ' failed' : '') : m.at > Date.now() ? 'scheduled' : 'sending, ' + m.sent + ' so far';
    text.textContent = m.title + ' · ' + when + ' · ' + state;
    const gone = document.createElement('button');
    gone.type = 'button';
    gone.className = 'gdi-btn gdi-btn-ghost';
    gone.textContent = m.done ? 'Delete' : 'Cancel';
    gone.onclick = async () => {
      const r = await api('push-delete', { id: m.id });
      if (!r.ok) return say(r.message);
      showPushes();
    };
    row.append(text, gone);
    box.append(row);
  });
}
$('n_list').onclick = () => during('Loading…', showPushes);
$('n_send').onclick = () => during('Sending…', async () => {
  let picture;
  try {
    picture = await smallPicture($('n_picture').files[0]);
  } catch (error) {
    return say(error.message);
  }
  const d = await api('push', {
    title: $('n_title').value, body: $('n_body').value, url: $('n_url').value, image: $('n_image').value, picture: picture,
    buttons: [{ label: $('n_b1').value, url: $('n_b1u').value }, { label: $('n_b2').value, url: $('n_b2u').value }],
    sticky: $('n_sticky').checked, silent: $('n_silent').checked, at: $('n_at').value ? new Date($('n_at').value).getTime() : 0
  });
  if (d.ok) await showPushes();
  return say(d.message, d.ok);
});
$('showlinks').onclick = () => during('Loading the short links…', showLinks);
$('save_address').onclick = () => during('Saving…', async () => {
  const r = await api('address', { address: $('panel_address').value });
  if (!r.ok) return say(r.message);
  location.assign('/' + r.address);
  return true;
});
$('changeaccount').onclick = () => { $('accountform').hidden = false; $('new_username').value = $('admin_name').textContent; $('accountform').scrollIntoView(); };
$('connect').onclick = () => during('Opening Google sign-in…', async () => {
  const d = await api('google', { client_id: $('client_id').value, client_secret: $('client_secret').value });
  if (!d.ok) return say(d.message);
  forgetDrives(); // it may be another Google account
  leaving_page = true;
  location.assign(d.url);
  return true;
});
$('add').onclick = () => {
  addRoot({});
  $('drive_q').value = '';
  $('drive_view').value = 'all';
  changed();
  field(rows().pop(), 'name').focus();
};
$('import').onclick = () => findDrives(false);
$('import_ids').onclick = () => listIds();
$('roots').onclick = e => {
  const button = e.target.closest('[data-act]');
  if (!button) return;
  const row = button.closest('.gdi-root-row');
  const act = button.dataset.act;
  if (act === 'copy') {
    return navigator.clipboard.writeText(field(row, 'id').value).then(() => { if (window.gdiDone) gdiDone('ID copied'); }, () => say('The browser did not allow copying.'));
  }
  if (act === 'remove') row.remove();
  if (act === 'top') $('roots').prepend(row);
  if (act === 'up' && row.previousElementSibling) row.previousElementSibling.before(row);
  if (act === 'down' && row.nextElementSibling) row.nextElementSibling.after(row);
  changed();
};
document.querySelectorAll('[data-bulk]').forEach(button => {
  button.onclick = () => {
    const list = selected();
    const act = button.dataset.bulk;
    if (act === 'remove' && !confirm('Remove ' + plural(list.length) + ' from the list?')) return;
    list.forEach(row => {
      if (act === 'remove') return row.remove();
      if (act === 'hide' || act === 'show') field(row, 'hidden').checked = act === 'hide';
      else field(row, 'protect_file_link').checked = act === 'lock';
    });
    changed();
  };
});
$('sort').onclick = () => {
  rows().sort((a, b) => field(a, 'name').value.localeCompare(field(b, 'name').value)).forEach(row => $('roots').append(row));
  changed();
};
$('drive_all').onchange = () => {
  rows().filter(row => !row.hidden).forEach(row => { row.querySelector('.gdi-root-pick').checked = $('drive_all').checked; });
  showDrives();
};
$('drive_q').oninput = () => { $('drive_q').dataset.from = ''; showDrives(); };
$('drive_view').onchange = showDrives;
$('settings_q').oninput = searchSettings;
// the same switch as in Security, repeated beside Process
// Enter in a search box must not press Process
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.type === 'search') e.preventDefault(); });
['input', 'change'].forEach(type => document.addEventListener(type, e => {
  if (e.target.closest('#f, #s-update') && !['drive_q', 'drive_view', 'drive_all', 'old_version'].includes(e.target.id)) changed();
}));

$('export').onclick = () => {
  const form = collect();
  secrets.concat('remove_users').forEach(id => delete form[id]);
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify({ gdi_backup: 1, ...form }, null, 2)], { type: 'application/json' }));
  link.download = 'gdi-settings.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
$('restore').onclick = () => $('restore_file').click();
$('restore_file').onchange = async () => {
  const file = $('restore_file').files[0];
  $('restore_file').value = '';
  if (!file) return;
  let data;
  try { data = JSON.parse(await file.text()); } catch (_) {}
  if (!data || data.gdi_backup !== 1 || !Array.isArray(data.roots)) return say('That file is not a settings backup.');
  texts.forEach(id => { if (typeof data[id] === 'string') $(id).value = data[id]; });
  checks.forEach(id => { if (typeof data[id] === 'boolean') $(id).checked = data[id]; });
  $('roots').textContent = '';
  data.roots.forEach(r => addRoot(r || {}));
  changed();
  say('Backup loaded. Check it, then press Process to keep it.', true);
};
$('unlock').onclick = () => during('Unlocking…', async () => {
  const d = await api('unlock', {});
  say(d.message, d.ok);
});
$('update').onclick = () => during('Checking for a newer version…', async () => {
  const d = await api('update', {});
  const updated = d.ok && /^Updated from .+ to (.+)\\.$/.exec(d.message);
  if (!updated) {
    say(d.message, d.ok);
    if (d.ok && window.gdiDone) gdiDone('Up to date');
    return;
  }
  return installed(updated[1], d.message);
});
// reload only when Cloudflare serves the other code, a few answers in a row
async function installed(version, message) {
  busy('Installing version ' + version + '. The page reloads by itself…');
  let seen = 0;
  for (let i = 0; i < 40 && seen < 3; i++) {
    await sleep(1500);
    const s = await api('settings').catch(() => ({}));
    seen = s.version === version ? seen + 1 : 0;
  }
  const note = seen < 3 ? ' It can take another minute to show; reload then.' : '';
  leaving_page = true;
  location.replace('/admin?ok=' + encodeURIComponent(message + note));
  return true;
}
$('versions').onclick = () => during('Reading the list of versions…', async () => {
  const d = await api('versions');
  if (!d.ok) return say(d.message);
  $('old_version').textContent = '';
  d.versions.forEach(v => $('old_version').add(new Option(v, v)));
  if (!d.versions.length) return say('There is no older version to go back to.');
  $('old_box').hidden = false;
  $('versions').hidden = true;
});
$('rollback').onclick = () => {
  const version = $('old_version').value;
  if (!version) return say('Choose a version first.');
  if (!confirm('Go back to version ' + version + '? Automatic updates will be switched off.')) return;
  during('Rolling back…', async () => {
    const d = await api('rollback', { version: version });
    if (!d.ok) return say(d.message);
    return installed(version, d.message);
  });
};
$('logout').onclick = () => during('Signing out…', async () => { await api('logout', {}); forgetDrives(); location.reload(); return true; });

const q = new URLSearchParams(location.search);
during('Loading your settings…', async () => {
  const d = await load();
  if (q.get('error')) say(q.get('error'));
  if (q.get('ok')) say(q.get('ok'), true);
  if ((q.get('ok') || '').startsWith('Updated') && window.gdiDone) gdiDone('Updated');
  if (d && d.pending) {
    busy('Waiting for Cloudflare to apply the changes…');
    if (await waitFor(x => !x.pending)) await load();
  }
  if (q.size) history.replaceState(null, '', '/admin');
});
</script>`;

// ============================================================================
// ENTRY POINTS
// ============================================================================
async function prepare(env, request) {
  ({ ENV, DB, ADMIN_PASSWORD, CF_API_TOKEN, GDI_SECRETS, GDI_SERVICE_ACCOUNT, GDI_ADMIN } = env);
  ADMIN_USERNAME = env.ADMIN_USERNAME || 'admin';
  uiConfig.copyright_year = new Date().getFullYear(); // there is no clock while the script loads
  await loadSettings();
  // a script with its own credentials and no keys: derive stable ones from the credentials
  if (!crypto_key || !hmac_key) {
    const seed = authConfig.client_secret + authConfig.refresh_token + JSON.stringify(authConfig.service_account_json || '') + (ADMIN_PASSWORD || '');
    const digest = async label => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(label + seed))), b => b.toString(16).padStart(2, '0')).join('');
    crypto_key = crypto_key || (await digest('crypto|')).slice(0, 32);
    hmac_key = hmac_key || await digest('hmac|');
  }
  if (request && (!authConfig.redirect_domain || authConfig.auto_redirect_domain)) {
    authConfig.redirect_domain = new URL(request.url).origin;
    authConfig.auto_redirect_domain = true;
  }
}

export default {
  async fetch(request, env, ctx) {
    try {
      if (new URL(request.url).pathname.startsWith('/rollback/')) {
        await prepare(env, request).catch(error => console.log(error.message));
        return await rollbackPage(request);
      }
      await prepare(env, request);
      return robotsHeader(await handleRequest(request, ctx), new URL(request.url).pathname);
    } catch (err) {
      console.error(err.stack);
      ctx.waitUntil(alertAdmin('crash', 'The site hit an error: ' + String(err.message).slice(0, 300)));
      return new Response('Internal Server Error', { status: 500 });
    }
  },
  async scheduled(event, env, ctx) {
    await prepare(env);
    if (event.cron === EVERY_MINUTE) {
      await sendDuePushes();
      const now = new Date(event.scheduledTime);
      if (now.getUTCHours() !== 3 || now.getUTCMinutes() !== 17) return;
    }
    ctx.waitUntil(handleScheduled());
  }
};
