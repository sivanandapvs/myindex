// Software: GDI-JS
// Version: 2.6.0
// Website: https://gdi.js.org

// add multiple serviceaccounts as {}, {}, {}, random account will be selected by each time app is opened.

const environment = 'production'; // 'production', or 'local' to load app.js and assets from http://127.0.0.1:5500

// Bindings and secrets of this Worker, filled in on every request (see the export at the end)
let ENV, DB, ADMIN_USERNAME, ADMIN_PASSWORD, CF_API_TOKEN, GDI_SECRETS, GDI_SERVICE_ACCOUNT, GDI_ADMIN;

// Settings written here by the Process button at /admin (no secrets). Leave this line as it is.
const EMBEDDED_CONFIG = null; // GDI:CONFIG

const serviceaccounts = [];
const randomserviceaccount = serviceaccounts[Math.floor(Math.random() * serviceaccounts.length)]; // DO NOT TOUCH THIS
const domains_for_dl = ['']; // add multiple cloudflare addresses to balance the load on download/stream servers, eg. ['https://testing.fetchgoogleapi.workers.dev', 'https://testing2.fetchgoogleapi2.workers.dev']
const domain_for_dl = domains_for_dl[Math.floor(Math.random() * domains_for_dl.length)]; // DO NOT TOUCH THIS
const blocked_region = []; // add regional codes seperated by comma, eg. ['IN', 'US', 'PK']
const blocked_asn = []; // add ASN numbers from http://www.bgplookingglass.com/list-of-autonomous-system-numbers, eg. [16509, 12345]
const CDN_VERSION = '2.6.6'; // auto-updated by npm run build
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
const player_html_file = environment === 'local' ? 'http://127.0.0.1:5500/assets/player.html' : cdn_base + '/assets/player.html';

const escapeHtml = text => String(text).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Safely embed any object as JSON inside a <script> tag.
// JSON.stringify alone does not escape "</script>", which allows an attacker
// to break out of the script block by including it in a user-controlled value.
function htmlSafeJSON(obj) {
  // the result sits inside a single-quoted string: JSON.parse('…')
  return JSON.stringify(JSON.stringify(obj)).slice(1, -1).replace(/'/g, "\\'").replace(/</g, '\\u003c');
}

function html(current_drive_order = 0, model = {}) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0"/>
  <title>${authConfig.siteName}</title>
  <meta name="robots" content="noindex" />
  <link rel="icon" href="${uiConfig.favicon}" sizes="32x32">
  <script>try{document.documentElement.setAttribute('data-bs-theme',localStorage.getItem('gdi-theme')||'dark')}catch(_){}</script>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css" rel="stylesheet" crossorigin="anonymous">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.2/font/bootstrap-icons.css">
  <link rel="stylesheet" href="${css_file}">
  <script src="${motion_js_file}"></script>
  <script>
  window.drive_names = JSON.parse('${htmlSafeJSON(authConfig.roots.map(it => it.name))}');
  window.MODEL = JSON.parse('${htmlSafeJSON(model)}');
  window.current_drive_order = ${current_drive_order};
  window.UI = JSON.parse('${htmlSafeJSON(uiConfig)}');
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

const homepage = () => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <title>${authConfig.siteName}</title>
  <meta name="robots" content="noindex">
  <link rel="icon" href="${uiConfig.favicon}" sizes="32x32">
  <script>try{document.documentElement.setAttribute('data-bs-theme',localStorage.getItem('gdi-theme')||'dark')}catch(_){}</script>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css" rel="stylesheet" crossorigin="anonymous">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.2/font/bootstrap-icons.css">
  <link rel="stylesheet" href="${css_file}">
  <script>
    window.drive_names = JSON.parse('${htmlSafeJSON(authConfig.roots.map(it => it.name))}');
    window.UI = JSON.parse('${htmlSafeJSON(uiConfig)}');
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
          <input class="gdi-search-input" name="q" type="search" placeholder="Search…" aria-label="Search files" required>
          <button class="gdi-search-btn" type="submit" aria-label="Search"><i class="bi bi-search"></i></button>
        </form>
      </div>
      <div class="gdi-nav-actions">
        <button id="theme-toggle" class="gdi-nav-btn" onclick="toggleThemeHP()" title="Toggle theme" aria-label="Toggle theme">
          <i class="bi bi-moon-stars" id="theme-icon"></i>
        </button>
        ${uiConfig.contact_link ? `<a class="gdi-nav-btn" href="${escapeHtml(uiConfig.contact_link)}" target="_blank" rel="noopener" title="Contact" aria-label="Contact"><i class="bi bi-envelope"></i></a>` : ''}
        ${uiConfig.settings_link ? '<a class="gdi-nav-btn" href="/admin" title="Settings" aria-label="Settings"><i class="bi bi-gear"></i></a>' : ''}
        ${uiConfig.show_logout_button ? `<a class="gdi-nav-btn" href="/logout" title="Logout" aria-label="Logout"><i class="bi bi-box-arrow-right"></i></a>` : ''}
      </div>
    </div>
  </nav>

  <div id="content">
    <div class="gdi-wrap">
      <div class="gdi-drives-header">${authConfig.siteName}</div>
      ${authConfig.roots.length > 8 ? '<input class="gdi-field-input gdi-drives-search" id="drive-search" type="search" placeholder="Search drives" aria-label="Search drives" autocomplete="off">' : ''}
      <div id="list" class="gdi-drives-grid">${authConfig.roots.map((it, i) => `
        <a href="/${i}:/" class="gdi-drive-card">
          <span class="gdi-drive-card-icon"><i class="bi bi-folder-fill" aria-hidden="true"></i></span>
          <span class="gdi-drive-card-name">${escapeHtml(it.name)}</span>
        </a>`).join('')}</div>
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

const login_html = () => `<!DOCTYPE html>
<html><head>
  <meta charset="UTF-8">
  <title>Sign in \u2014 ${authConfig.siteName}</title>
  <meta name="robots" content="noindex, nofollow">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0">
  <link rel="icon" href="${uiConfig.favicon}" sizes="32x32">
  <script>try{document.documentElement.setAttribute('data-bs-theme',localStorage.getItem('gdi-theme')||'dark')}catch(_){}</script>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.9/dist/css/bootstrap.min.css" rel="stylesheet" crossorigin="anonymous">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.13.2/font/bootstrap-icons.css">
  <link rel="stylesheet" href="${css_file}">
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
        <button id="btn-login" type="submit" class="gdi-btn gdi-btn-primary gdi-btn-full">
          <i class="bi bi-box-arrow-in-right"></i> Sign in
        </button>
      </form>
      ${authConfig.enable_social_login && authConfig.google_client_id_for_login ? `
      <div class="gdi-login-divider"><span>or</span></div>
      <a href="https://accounts.google.com/o/oauth2/v2/auth?client_id=${authConfig.google_client_id_for_login}&redirect_uri=${encodeURIComponent(authConfig.redirect_domain + '/google_callback')}&response_type=code&scope=email%20profile&access_type=offline"
         class="gdi-btn gdi-btn-google">
        <svg viewBox="0 0 24 24" width="18" height="18" style="flex-shrink:0">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
        </svg>
        Sign in with Google
      </a>` : ''}
      <p class="gdi-login-footer">&copy; ${uiConfig.copyright_year} ${authConfig.siteName}</p>
      </div>
    </div>
  </div>
  <script>
    document.getElementById('login-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const btn = document.getElementById('btn-login');
      btn.disabled = true;
      busy('Signing in…');
      const body = new URLSearchParams({
        username: document.getElementById('username').value.trim(),
        password: document.getElementById('password').value
      });
      fetch('/login', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
        .then(function(r) { return r.json(); })
        .then(function(data) {
          if (!data.ok) {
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

const DriveFixedTerms = new(class {
  default_file_fields = 'parents,id,name,mimeType,modifiedTime,createdTime,fileExtension,size';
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
// v2.4.0+: random IV prepended to ciphertext (16 bytes IV || ciphertext → base64)
async function encryptString(string) {
  const iv = crypto.getRandomValues(new Uint8Array(16));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(crypto_key),
    "AES-CBC",
    false,
    ["encrypt"]
  );
  const encryptedData = await crypto.subtle.encrypt(
    { name: "AES-CBC", iv },
    key,
    new TextEncoder().encode(string)
  );
  const encryptedBytes = new Uint8Array(encryptedData);
  const combined = new Uint8Array(iv.length + encryptedBytes.length);
  combined.set(iv);
  combined.set(encryptedBytes, iv.length);
  return btoa(Array.from(combined, b => String.fromCharCode(b)).join(""));
}

async function decryptString(encryptedString) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(crypto_key),
    "AES-CBC",
    false,
    ["decrypt"]
  );
  const combined = Uint8Array.from(atob(encryptedString), c => c.charCodeAt(0));

  const iv = combined.slice(0, 16);
  const ciphertext = combined.slice(16);
  const decryptedData = await crypto.subtle.decrypt({ name: "AES-CBC", iv }, key, ciphertext);
  return new TextDecoder().decode(decryptedData);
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

function login() {
  return new Response(login_html(), {
    status: 401,
    headers: {
      'Content-Type': 'text/html; charset=utf-8'
    }
  });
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
  if (path == '/sw.js') {
    let swResp = await fetch(cdn_base + '/sw.js');
    if (!swResp.ok) {
      return new Response('// service worker unavailable', {
        status: 200,
        headers: { 'Content-Type': 'application/javascript; charset=utf-8' }
      });
    }
    const swData = await swResp.text();
    return new Response(swData, {
      status: 200,
      headers: {
        'Content-Type': 'application/javascript; charset=utf-8',
        'Cache-Control': 'no-cache',
        'Service-Worker-Allowed': '/',
      }
    });
  }
  // CORS preflight: players on other sites send one before they ask for a part of a file
  if (request.method === 'OPTIONS' && authConfig.enable_cors_file_down) {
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
  if (isManaged()) {
    if (path === '/setup' || path === '/admin' || path.startsWith('/admin/')) return handleAdmin(request, url);
    if (!isConfigured()) return Response.redirect(url.origin + '/admin', 302);
  }
  if (path == '/logout') {
    const response = new Response("", {});
    response.headers.set('Set-Cookie', `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
    const logoutRedirect = authConfig.enable_login ? '/login' : '/';
    response.headers.set("Refresh", `0; url=${logoutRedirect}`);
    return response;
  }
  // /findpath is handled after gds init below
  if (authConfig.enable_login) {
    const login_database = authConfig.login_database.toLowerCase();
    //console.log("Login Enabled")
    if (path == '/download.aspx' && !authConfig.disable_anonymous_download) {
      console.log("Anonymous Download");
    } else if (path == '/google_callback') {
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
          redirect_uri: authConfig.redirect_domain + '/google_callback',
          grant_type: 'authorization_code',
        }),
      });

      const data = await response.json();
      if (response.ok) {
        const idToken = data.id_token;
        const decodedIdToken = await decodeJwtToken(idToken);
        const username = decodedIdToken.email;
        let kv_key;
        let user_found = false;
        // Check if user email exist in the list
        if (login_database == 'kv') {
          kv_key = await ENV.get(username);
          user_found = kv_key !== null;
        } else if (login_database == 'd1') {
          // Requires D1 binding named DB in wrangler.toml (Workers Paid plan)
          const row = await DB.prepare('SELECT username FROM users WHERE username = ?').bind(username).first();
          user_found = row !== null;
        } else { // local database
          for (let i = 0; i < authConfig.users_list.length; i++) {
            if (authConfig.users_list[i].username == username) {
              user_found = true;
              console.log("User Found");
              break;
            }
          }
        }
        if (!user_found) {
          const response = new Response('', {});
          response.headers.set('Set-Cookie', `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
          response.headers.set('Refresh', '0; url=/login?error=Account+not+authorised');
          return response;
        }
        const current_time = Date.now(); // this results in a timestamp of the number of milliseconds since epoch.
        const session_time = current_time + 86400000 * authConfig.login_days;
        // kv_key is only defined when using KV database; use empty string for local/other DB modes
        const encryptedSession = `${await encryptString(username)}|${await encryptString(kv_key || '')}|${await encryptString(session_time.toString())}`;
        if (authConfig.single_session) {
          await storePut(username + '_session', encryptedSession);
        }
        if (authConfig.ip_changed_action && user_ip) {
          await storePut(username + '_ip', user_ip);
        }
        const response = new Response('', {
          status: 302,
          headers: {
            'Location': '/',
            'Set-Cookie': `session=${encryptedSession}; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${86400 * authConfig.login_days}`,
          }
        });
        return response;
      } else {
        const response = new Response('', { status: 302 });
        response.headers.set('Set-Cookie', `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
        response.headers.set('Location', '/login?error=Invalid+Token');
        return response;
      }
    } else if (authConfig.enable_login && request.method === 'POST' && path === '/login') {
      console.log("POST Request for Login");
      const formdata = await request.formData();
      const username = formdata.get('username');
      const password = formdata.get('password');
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
        for (let i = 0; i < authConfig.users_list.length; i++) {
          if (authConfig.users_list[i].username == username && await passwordMatches(authConfig.users_list[i], password)) {
            user_found = true;
            break;
          }
        }
      }

      if (!user_found) {
        const message = attempt.fails >= LOCK_AFTER ? lockMessage(attempt) : 'Invalid username or password.';
        return new Response(JSON.stringify({ ok: false, message }), {
          status: 200,
          headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
      }
      await clearAttempts(lock_key);
      const current_time = Date.now();
      const session_time = current_time + 86400000 * authConfig.login_days;
      const encryptedSession = `${await encryptString(username)}|${await encryptString(password)}|${await encryptString(session_time.toString())}`;
      if (authConfig.single_session) {
        await storePut(username + '_session', encryptedSession);
      }
      if (authConfig.ip_changed_action && user_ip) {
        await storePut(username + '_ip', user_ip);
      }
      return new Response(JSON.stringify({ ok: true, redirect: '/' }), {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Set-Cookie': `session=${encryptedSession}; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${86400 * authConfig.login_days}`,
        }
      });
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
          return login();
        }
        let username;
        try {
          username = await decryptString(session.split('|')[0]);
        } catch (_) {
          if (request.method === 'POST') {
            return new Response(JSON.stringify({ ok: false, message: 'Invalid session. Please log in again.' }), {
              status: 401,
              headers: { 'Content-Type': 'application/json; charset=utf-8' }
            });
          }
          return login();
        }
        if (authConfig.single_session) {
          const kv_session = await storeGet(username + '_session');
          if (kv_session != session) {
            const response = new Response('User Logged in Someplace Else!', {
              headers: { 'Set-Cookie': `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` }
            });
            response.headers.set("Refresh", "1; url=/login?error=User+Logged+in+Someplace+Else");
            return response;
          }
        }
        if (authConfig.ip_changed_action && user_ip) {
          const kv_ip = await storeGet(username + '_ip');
          if (kv_ip != user_ip) {
            const response = new Response('IP Changed! Login Required', {
              headers: { 'Set-Cookie': `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0` }
            });
            response.headers.set("Refresh", "1; url=/login?error=IP+Changed+Login+Required");
            return response;
          }
        }
        let session_time;
        try {
          session_time = await decryptString(session.split('|')[2]);
        } catch (_) {
          if (request.method === 'POST') {
            return new Response(JSON.stringify({ ok: false, message: 'Invalid session. Please log in again.' }), {
              status: 401,
              headers: { 'Content-Type': 'application/json; charset=utf-8' }
            });
          }
          return login();
        }
        const current_time = Date.now();
        if (Number(session_time) < current_time) {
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
          for (let i = 0; i < authConfig.users_list.length; i++) {
            if (authConfig.users_list[i].username == username) {
              user_found = true;
              break;
            }
          }
        }
        if (!user_found) {
          const response = new Response('Invalid User! Something Wrong', {});
          response.headers.set('Set-Cookie', `session=; path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
          response.headers.set("Refresh", "1; url=/login?error=Invalid+User");
          return response;
        }
      } else {
        if (request.method === 'POST') {
          return new Response(JSON.stringify({ ok: false, message: 'Authentication required. Please log in.' }), {
            status: 401,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
          });
        }
        return login();
      }
    }
  }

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
      let found_path = null;
      let found_drive = 0;
      for (let i = 0; i < gds.length; i++) {
        try {
          const result = await gds[i].findPathById(raw_id);
          if (result && result[0]) {
            found_path = result[0];
            found_drive = (result[1] !== undefined) ? result[1] : i;
            break;
          }
        } catch (_) {}
      }
      if (found_path) {
        const suffix = view_param === 'true' ? '?a=view' : '';
        return Response.redirect(url.origin + '/' + found_drive + ':' + found_path + suffix, 302);
      }
      // Not in any drive hierarchy — check if accessible via credentials (fallback)
      try {
        const file = await gds[0].findItemById(raw_id);
        if (file && file.id) {
          const encrypted_id = await encryptString(raw_id);
          return Response.redirect(url.origin + '/fallback?id=' + encodeURIComponent(encrypted_id), 302);
        }
      } catch (_) {}
      return new Response(JSON.stringify({ error: 'File not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json;charset=UTF-8' }
      });
    }
    return new Response(homepage(), {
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
    // Try all drives to find the file/folder path
    let found_path = null;
    let found_drive_idx = 0;
    for (let i = 0; i < gds.length; i++) {
      try {
        const result = await gds[i].findPathById(id);
        if (result && result[0]) {
          found_path = result[0];
          found_drive_idx = (result[1] !== undefined) ? result[1] : i;
          break;
        }
      } catch (_) {}
    }
    if (found_path) {
      const suffix = view === 'true' ? '?a=view' : '';
      return Response.redirect(url.origin + '/' + found_drive_idx + ':' + found_path + suffix, 302);
    }
    // Not in any configured drive hierarchy — check if accessible via credentials (fallback)
    try {
      const file = await gds[0].findItemById(id);
      if (file && file.id) {
        const encrypted_id = await encryptString(id);
        return Response.redirect(url.origin + '/fallback?id=' + encodeURIComponent(encrypted_id), 302);
      }
    } catch (_) {}
    return new Response(JSON.stringify({ error: 'File not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json;charset=UTF-8' }
    });
  } else if (path == '/') {
    return new Response(homepage(), {
      status: 200,
      headers: {
        "content-type": "text/html;charset=UTF-8",
      },
    });
  } else if (path == '/fallback') {
    return new Response(html(0, {
      is_search_page: false,
      root_type: 1
    }), {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8'
      }
    });
  } else if (path == '/download.aspx') {
    console.log("Download.aspx started");
    let file, expiry;
    try {
      file = await decryptString(url.searchParams.get('file'));
      expiry = await decryptString(url.searchParams.get('expiry'));
    } catch (_) {
      return new Response('Invalid Request!', {
        status: 400,
        headers: { "content-type": "text/html;charset=UTF-8" }
      });
    }
    if (Number(expiry) < Date.now()) {
      return new Response('Link Expired!', {
        status: 401,
        headers: { "content-type": "text/html;charset=UTF-8" }
      });
    }
    let integrity_result = false;
    if (authConfig['enable_ip_lock'] && user_ip) {
      const integrity = await genIntegrity(`${file}|${expiry}|${user_ip}`);
      const mac = url.searchParams.get('mac');
      integrity_result = await checkintegrity(mac, integrity);
    } else {
      const integrity = await genIntegrity(`${file}|${expiry}`);
      const mac = url.searchParams.get('mac');
      integrity_result = await checkintegrity(mac, integrity);
    }
    if (integrity_result) {
      const range = request.headers.get('Range');
      const inline = 'true' === url.searchParams.get('inline');
      const fmt = url.searchParams.get('fmt') || null;
      return download(file, range, inline, fmt);
    } else {
      return new Response('Invalid Request!', {
        status: 401,
        headers: {
          "content-type": "text/html;charset=UTF-8",
        },
      });
    }
  }

  if (path == '/copy' && request.method === 'POST') {
    // Copy a file to the user's own Google Drive folder
    // Requires: service account added to source folder, or shared file access
    const formText = await request.text();
    const formdata = new URLSearchParams(formText);
    const encrypted_id = formdata.get('id');
    const root_id = formdata.get('root_id');
    if (!encrypted_id || !root_id) {
      return new Response(JSON.stringify({ error: { message: 'Missing id or root_id' } }), {
        status: 400, headers: { 'Content-Type': 'application/json;charset=UTF-8' }
      });
    }
    let file_id;
    try {
      file_id = await decryptString(encrypted_id);
    } catch (_) {
      return new Response(JSON.stringify({ error: { message: 'Invalid file ID' } }), {
        status: 400, headers: { 'Content-Type': 'application/json;charset=UTF-8' }
      });
    }
    const copyUrl = `https://www.googleapis.com/drive/v3/files/${file_id}/copy?supportsAllDrives=true`;
    const gd0 = gds[0];
    const reqOpts = await gd0.requestOptions({ 'Content-Type': 'application/json' }, 'POST');
    reqOpts.body = JSON.stringify({ parents: [root_id] });
    const copyResp = await fetch(copyUrl, reqOpts);
    const copyData = await copyResp.json();
    return new Response(JSON.stringify(copyData), {
      status: copyResp.ok ? 200 : copyResp.status,
      headers: { 'Content-Type': 'application/json;charset=UTF-8', 'Access-Control-Allow-Origin': authConfig.cors_domain }
    });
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
    if (command === 'search') {
      if (request.method === 'POST') {
        return handleSearch(request, gd, user_ip);
      } else {
        const params = url.searchParams;
        return new Response(html(gd.order, {
          q: (params.get("q") || '').replace(/'/g, "").replace(/"/g, ""),
          is_search_page: true,
          root_type: gd.root_type
        }), {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8'
          }
        });
      }
    } else if (command === 'id2path' && request.method === 'POST') {
      return handleId2Path(request, gd);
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
      if (type && type == 'folder') {
        const page_token = formdata.page_token || null;
        const page_index = formdata.page_index || 0;
        const details = await gd._list_gdrive_files(id, page_token, page_index);
        if (!details || !details.data || !Array.isArray(details.data.files)) {
          return new Response(JSON.stringify({ nextPageToken: null, curPageIndex: 0, data: { files: [] } }), {
            headers: { 'Content-Type': 'application/json;charset=UTF-8' }
          });
        }
        for (const file of details.data.files) {
          if (file.mimeType != 'application/vnd.google-apps.folder') {
            file.link = await generateLink(file.id, user_ip);
          }
          file.driveId = await encryptString(file.driveId || '');
          file.id = await encryptString(file.id);
        }
        return new Response(JSON.stringify(details), {
          headers: { 'Content-Type': 'application/json;charset=UTF-8' }
        });
      }
      const details = await gd.findItemById(id);
      if (!details || !details.id) {
        return new Response(JSON.stringify({ error: { message: 'File not found' } }), {
          status: 404, headers: { 'Content-Type': 'application/json;charset=UTF-8' }
        });
      }
      details.link = await generateLink(details.id, user_ip);
      details.id = formdata.id;
      if (Array.isArray(details.parents) && details.parents.length > 0) {
        details.parents[0] = null;
      }
      return new Response(JSON.stringify(details), {
        headers: { 'Content-Type': 'application/json;charset=UTF-8' }
      });
    } else if (command === 'findpath' && request.method === 'GET') {
      return findId2Path(gd, url);
    } else if (command === 'quota' && request.method === 'GET') {
      const requestOption = await gd.requestOptions();
      const res = await fetch('https://www.googleapis.com/drive/v3/about?fields=storageQuota,user', requestOption);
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

  //path = path.replace(gd.url_path_prefix, '') || '/';
  if (request.method == 'POST') {
    return apiRequest(request, gd, user_ip);
  }

  const action = url.searchParams.get('a');
  if (path.slice(-1) == '/' || action != null) {
    return new Response(html(gd.order, {
      root_type: gd.root_type
    }), {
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
    if (gd.root.protect_file_link && authConfig.enable_login) return login();
    if (!file || !file.id) {
      return new Response(not_found, { status: 404, headers: { 'content-type': 'text/html;charset=UTF-8' } });
    }
    return download(file.id, range, inline);

  }



}
// end handlerequest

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
  if (!response.ok) {
    // Google's reason (e.g. invalid_grant); it never contains the credentials
    const reason = await response.json().catch(() => ({}));
    const detail = [reason.error, reason.error_description].filter(Boolean).join(': ');
    throw new Error(`Google refused the sign in (${response.status}${detail ? ', ' + detail : ''}). Connect Google Drive again in Settings.`);
  }
  return await response.json();
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}
async function generateLink(file_id, user_ip) {
  const encrypted_id = await encryptString(file_id);
  const expiry = Date.now() + 1000 * 60 * 60 * 24 * authConfig.file_link_expiry;
  const encrypted_expiry = await encryptString(expiry.toString());
  let url;
  if (authConfig['enable_ip_lock'] && user_ip) {
    const encrypted_ip = await encryptString(user_ip);
    const integrity = await genIntegrity(`${file_id}|${expiry}|${user_ip}`);
    url = `/download.aspx?file=${encodeURIComponent(encrypted_id)}&expiry=${encodeURIComponent(encrypted_expiry)}&ip=${encodeURIComponent(encrypted_ip)}&mac=${encodeURIComponent(integrity)}`;
  } else {
    const integrity = await genIntegrity(`${file_id}|${expiry}`);
    url = `/download.aspx?file=${encodeURIComponent(encrypted_id)}&expiry=${encodeURIComponent(encrypted_expiry)}&mac=${encodeURIComponent(integrity)}`;
  }
  return url;
}

async function apiRequest(request, gd, user_ip) {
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

    list_result.data.files = await Promise.all(list_result.data.files.map(async (file) => {
      const {
        driveId,
        id,
        mimeType,
        ...fileWithoutId
      } = file;

      const encryptedId = await encryptString(id);
      const encryptedDriveId = await encryptString(driveId);

      let link = null;
      if (mimeType !== 'application/vnd.google-apps.folder') {
        link = await generateLink(id, user_ip);
      }

      return {
        ...fileWithoutId,
        id: encryptedId,
        driveId: encryptedDriveId,
        mimeType: mimeType,
        link: link,
      };
    }));


    const encryptedFiles = list_result;
	const data = JSON.stringify(encryptedFiles);
    return new Response(data, {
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
    const {
      driveId,
      id,
      ...fileWithoutId
    } = file_json;

    const encryptedId = await encryptString(id);
    const encryptedDriveId = await encryptString(driveId);
    const link = await generateLink(id, user_ip);
    const encryptedFile = {
      ...fileWithoutId,
      id: encryptedId,
      driveId: encryptedDriveId,
      link: link,
    };

    const encryptedFiles = encryptedFile;

	const data = JSON.stringify(encryptedFiles);
    return new Response(data, {
		status: 200,
		headers: {
			'Access-Control-Allow-Origin': '*',
			'Content-Type': 'application/json;charset=UTF-8'

		}
	});
  }
}

// deal with search
async function handleSearch(request, gd, user_ip = '') {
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
  if (q == '') return new Response(JSON.stringify({
    "nextPageToken": null,
    "curPageIndex": 0,
    "data": {
      "files": []
    }
  }), option);
  const searchResult = await gd.searchFilesinDrive(q, pageToken, pageIndex);
  if (!searchResult.data || !searchResult.data.files) {
    return new Response(JSON.stringify({ nextPageToken: null, curPageIndex: 0, data: { files: [] } }), option);
  }
  // searching all drives must not bring up files of the hidden ones
  const hidden = authConfig.hidden_drives;
  if (hidden?.length) searchResult.data.files = searchResult.data.files.filter(file => !hidden.includes(file.driveId));
  searchResult.data.files = await Promise.all(searchResult.data.files.map(async (file) => {
    const {
      driveId,
      id,
      ...fileWithoutId
    } = file;

    const encryptedId = await encryptString(id);
    const encryptedDriveId = await encryptString(driveId);
    const link = await generateLink(id, user_ip);
    // rootIdx encoding:
    //  >= 0  file's driveId matches authConfig.roots[rootIdx] — navigate to that root
    //  -1    no driveId (My Drive file) — need parent-chain walk to find folder roots
    //  -2    has driveId but it's NOT in roots — skip id2path, go straight to fallback
    const driveIdx = driveId ? drive_list.indexOf(driveId) : -1;
    const rootIdx = driveId ? (driveIdx >= 0 ? driveIdx : -2) : -1;
    return {
      ...fileWithoutId,
      id: encryptedId,
      driveId: encryptedDriveId,
      rootIdx,
      link: link,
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
    return new Response(JSON.stringify({ message: isBadInput ? 'Invalid encrypted ID' : 'Request Failed or Path Not Found', error: String(error) }), {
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
  // Try the specified drive first
  let found_path = null;
  let found_drive_idx = gd.order;
  try {
    const result = await gd.findPathById(id);
    if (result && result[0]) {
      found_path = result[0];
      found_drive_idx = (result[1] !== undefined) ? result[1] : gd.order;
    }
  } catch (_) {}
  // If not found, try all other configured drives
  if (!found_path) {
    for (let i = 0; i < gds.length; i++) {
      if (gds[i] === gd) continue;
      try {
        const result = await gds[i].findPathById(id);
        if (result && result[0]) {
          found_path = result[0];
          found_drive_idx = (result[1] !== undefined) ? result[1] : i;
          break;
        }
      } catch (_) {}
    }
  }
  if (found_path) {
    const suffix = view === 'true' ? '?a=view' : '';
    return Response.redirect(url.origin + '/' + found_drive_idx + ':' + found_path + suffix, 302);
  }
  // Not in any drive hierarchy — check if accessible via credentials (fallback)
  try {
    const file = await gd.findItemById(id);
    if (file && file.id) {
      const encrypted_id = await encryptString(id);
      return Response.redirect(url.origin + '/fallback?id=' + encodeURIComponent(encrypted_id), 302);
    }
  } catch (_) {}
  return new Response(JSON.stringify({ error: 'File not found' }), {
    status: 404,
    headers: { 'Content-Type': 'application/json;charset=UTF-8' }
  });
}

/*async function findItemById(gd, id) {
  console.log(id)
  const is_user_drive = this.root_type === DriveFixedTerms.gd_root_type.user_drive;
  let url = `https://www.googleapis.com/drive/v3/files/${id}?fields=${DriveFixedTerms.default_file_fields}${is_user_drive ? '' : '&supportsAllDrives=true'}`;
  let requestOption = await gd.requestOptions();
  let res = await fetch(url, requestOption);
  return await res.json();
}*/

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
    name = decodeURIComponent(name).replace(/'/g, "\\'");
    const dir = arr.join('/') + '/';
    console.log("try " + name, dir);
    const parent = await this.findPathId(dir);
    console.log("try " + parent);
    let url = 'https://www.googleapis.com/drive/v3/files';
    const params = {
      'includeItemsFromAllDrives': true,
      'supportsAllDrives': true
    };
    params.q = `'${parent}' in parents and name = '${name}' and trashed = false and mimeType != 'application/vnd.google-apps.shortcut'`;
    params.fields = "files(id, name, mimeType, size ,createdTime, modifiedTime, iconLink, thumbnailLink, driveId, fileExtension)";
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
    if (!response.ok) return undefined;
    const obj = await response.json();
    // console.log(obj);
    return obj.files && obj.files[0];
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
    params.q = `'${parent}' in parents and trashed = false AND name !='.password' and mimeType != 'application/vnd.google-apps.shortcut' and mimeType != 'application/vnd.google-apps.form' and mimeType != 'application/vnd.google-apps.site'`;
    params.orderBy = 'folder, name, modifiedTime desc';
    params.fields = "nextPageToken, files(id, name, mimeType, size, modifiedTime, driveId, kind, fileExtension)";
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
    obj = await response.json();
    if (!obj.files) obj.files = [];

    return {
      nextPageToken: obj.nextPageToken || null,
      curPageIndex: page_index,
      data: obj
    };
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

  async searchFilesinDrive(origin_keyword, page_token = null, page_index = 0) {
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
    if (!keyword) {
      return empty_result;
    }
    const words = keyword.split(/\s+/);
    const name_search_str = `name contains '${words.join("' AND name contains '")}'`;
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
    if (is_share_drive) {
      if (authConfig.search_all_drives) {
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
    params.q = `trashed = false AND mimeType != 'application/vnd.google-apps.shortcut' and mimeType != 'application/vnd.google-apps.form' and mimeType != 'application/vnd.google-apps.site' AND name !='.password' AND (${name_search_str})`;
    params.fields = "nextPageToken, files(id, driveId, name, mimeType, size , modifiedTime)";
    params.pageSize = this.authConfig.search_result_list_page_size;
    params.orderBy = 'folder, name, modifiedTime desc';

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
    if (!response.ok) {
      return { nextPageToken: null, curPageIndex: page_index, data: { files: [] } };
    }
    const res_obj = await response.json();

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
    const target_top_id = is_user_drive ? user_drive_real_root_id : gd_root_id;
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
    name = decodeURIComponent(name).replace(/'/g, "\\'");
    if (parent == undefined) {
      return null;
    }

    let url = 'https://www.googleapis.com/drive/v3/files';
    const params = {
      'includeItemsFromAllDrives': true,
      'supportsAllDrives': true
    };
    params.q = `'${parent}' in parents and mimeType = 'application/vnd.google-apps.folder' and name = '${name}'  and trashed = false`;
    params.fields = "nextPageToken, files(id, name, mimeType)";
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
    if (!response.ok) return null;
    const obj = await response.json();
    if (!obj.files || obj.files[0] == undefined) {
      return null;
    }
    return obj.files[0].id;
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
      const details = await res.text();
      return new Response(details, { status: res.status, headers: { "content-type": "text/plain;charset=UTF-8" } });
    }
    const exportRes = new Response(res.body, res);
    const exportName = `${file.name}.${targetFmt.ext}`;
    exportRes.headers.set("Content-Disposition", inline ? 'inline' : `attachment; filename*=UTF-8''${encodeURIComponent(exportName)}`);
    exportRes.headers.set("Content-Type", targetFmt.mime);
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
    return res;
  } else if (res.status == 404) {
    return new Response(not_found, {
      status: 404,
      headers: {
        "content-type": "text/html;charset=UTF-8",
      },
    });
  } else if (res.status == 403) {
    const details = await res.text();
    return new Response(details, {
      status: 403,
      headers: {
        "content-type": "text/html;charset=UTF-8",
      },
    });
  } else {
    const details = await res.text();
    return new Response(details, {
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
async function countAttempt(key) {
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

async function clearAttempts(key) {
  if (DB) await DB.prepare('DELETE FROM gdi_logins WHERE key = ?').bind(key).run();
  else if (ENV && ENV.get) await ENV.delete(key);
  else memory_locks.delete(key);
}

function lockMessage(attempt) {
  const minutes = Math.max(1, Math.ceil((attempt.until - Date.now()) / 60000));
  return `Too many wrong attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`;
}

// What the admin page edits: the D1 copy, or what is written into the script
async function readSettings() {
  const raw = await dbGet('settings');
  return raw ? JSON.parse(raw) : { ...(EMBEDDED_CONFIG || {}) };
}

async function writeSettings(settings) {
  await dbPut('settings', JSON.stringify(settings));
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
    enable_login: s.private !== false,
    enable_cors_file_down: Boolean(s.cors),
    search_all_drives: s.search_all_drives !== false,
    single_session: Boolean(s.single_session),
    ip_changed_action: Boolean(s.ip_changed_action),
    enable_ip_lock: Boolean(s.enable_ip_lock),
    disable_anonymous_download: Boolean(s.disable_anonymous_download),
    direct_link_protection: Boolean(s.direct_link_protection),
    enable_password_file_verify: Boolean(s.enable_password_file_verify),
    file_link_expiry: s.file_link_expiry || 7,
    // Google sign-in for visitors uses the same OAuth client as the Drive connection
    enable_social_login: Boolean(s.google_login && s.client_id && secrets.client_secret),
    google_client_id_for_login: s.client_id || '',
    google_client_secret_for_login: secrets.client_secret || '',
    // hidden drives stay in the settings but are not part of the site
    roots: (s.roots && s.roots.length ? s.roots : [{ id: 'root', type: 'root', name: 'My Drive' }]).filter(r => !r.hidden).map(r => ({ ...r, protect_file_link: Boolean(r.protect_file_link) })),
    hidden_drives: (s.roots || []).filter(r => r.hidden).map(r => r.id),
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
    company_name: s.company_name || 'gdi.js.org',
    company_link: s.company_link || 'https://gdi.js.org',
    contact_link: s.contact_link || '',
    display_size: s.display_size !== false,
    display_time: Boolean(s.display_time),
    disable_video_download: Boolean(s.disable_video_download),
    disable_audio_download: Boolean(s.disable_audio_download),
    display_download: s.display_download !== false,
    allow_selecting_files: s.allow_selecting_files !== false,
    render_head_md: s.render_head_md !== false,
    render_readme_md: s.render_readme_md !== false,
    show_quota: s.show_quota !== false,
    hide_footer: Boolean(s.hide_footer),
    debug_mode: Boolean(s.debug_mode),
    show_logout_button: s.private !== false,
  });
  blocked_region.splice(0, blocked_region.length, ...(s.blocked_region || []));
  blocked_asn.splice(0, blocked_asn.length, ...(s.blocked_asn || []));
  player_config.player = s.player || 'gdi';
  crypto_key = secrets.crypto_key || crypto_base_key;
  hmac_key = secrets.hmac_key || hmac_base_key;
  drive_list = authConfig.roots.map(it => it.id);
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
  applySettings(settings, readSecrets());
  applied_signature = signature;
}

// ── Admin session ───────────────────────────────────────────────────────────

// signs admin cookies: changes with the account, which signs everyone else out
const adminKey = () => adminAccount()?.session_key || ADMIN_PASSWORD;

async function adminMac(text) {
  return genIntegrity('admin|' + text, adminKey());
}

async function adminLoginMatches(username, password) {
  const account = adminAccount();
  if (account) return username === account.username && passwordMatches(account, password);
  const given = await genIntegrity(`${username}\n${password}`, 'login');
  return checkintegrity(given, await genIntegrity(`${ADMIN_USERNAME}\n${ADMIN_PASSWORD}`, 'login'));
}

async function adminCookie() {
  const until = Date.now() + 12 * 3600 * 1000;
  return `gdi_admin=${until}.${await adminMac(until)}; Path=/admin; HttpOnly; Secure; SameSite=Lax; Max-Age=43200`;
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

// ── Settings from the admin form ────────────────────────────────────────────

// Names end up inside pages, so characters that could form markup are removed
const cleanText = (v, max = 120) => String(v || '').replace(/[<>"`\\]/g, '').trim().slice(0, max);
const cleanLink = v => (/^(https?:\/\/|mailto:)[^\s<>"'`\\]+$/i.test(String(v || '').trim()) ? String(v).trim() : '');

const FEATURE_SWITCHES = ['search_all_drives', 'google_login', 'single_session', 'ip_changed_action', 'enable_ip_lock', 'disable_anonymous_download', 'direct_link_protection', 'disable_audio_download', 'display_download', 'allow_selecting_files', 'render_head_md', 'render_readme_md', 'show_quota', 'hide_footer', 'debug_mode', 'enable_password_file_verify'];
const listOf = value => String(value || '').split(/[\s,]+/).filter(Boolean);

// Returns the settings to keep (not secret) and the secrets to replace
function fromForm(form, old, secrets) {
  const s = {
    ...old,
    siteName: cleanText(form.siteName) || 'gdi.js.org',
    client_id: cleanText(form.client_id, 300),
    private: Boolean(form.private),
    cors: Boolean(form.cors),
    player: ['gdi', 'videojs', 'plyr', 'dplayer'].includes(form.player) ? form.player : 'gdi',
    company_name: cleanText(form.company_name),
    company_link: cleanLink(form.company_link),
    contact_link: cleanLink(form.contact_link),
    display_size: Boolean(form.display_size),
    display_time: Boolean(form.display_time),
    disable_video_download: Boolean(form.disable_video_download),
    auto_update: Boolean(form.auto_update),
    file_link_expiry: Math.min(Math.max(parseInt(form.file_link_expiry) || 7, 1), 365),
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
    rev: Date.now(),
  };
  if (serviceAccount) await putSecret(settings, 'GDI_SERVICE_ACCOUNT', serviceAccount);
  await putSecret(settings, 'GDI_SECRETS', JSON.stringify(next));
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
  const code = source.replace(marker, () => `const EMBEDDED_CONFIG = ${JSON.stringify(settings)}; // GDI:CONFIG`);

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
  return message;
}

async function handleScheduled() {
  if (!isManaged()) return;
  const settings = await readSettings();
  if (!settings.auto_update || !CF_API_TOKEN) return;
  await updateAndRecord(settings);
}

// The Process button: save everything, then write it into the newest script
async function processSetup(form, url) {
  if (await secretsArePending()) throw new Error('The last secrets are still being applied. Try again in a few seconds.');
  const old = await readSettings();
  const stored = readSecrets();
  const { settings, secrets, serviceAccount } = fromForm(form, old, stored);
  Object.assign(settings, await findTarget(url));
  const hasAccount = settings.auth_mode === 'service_account'
    ? Boolean(serviceAccount || GDI_SERVICE_ACCOUNT)
    : Boolean(settings.client_id && secrets.client_secret && secrets.refresh_token);
  if (!hasAccount) throw new Error('Connect Google Drive first.');

  // check new credentials before anything is replaced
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

  if (!stored.crypto_key || serviceAccount || JSON.stringify(secrets) !== JSON.stringify(stored)) {
    await saveSecrets(settings, secrets, serviceAccount);
  }
  settings.rev = Date.now();
  await writeSettings(settings);

  const latest = await latestVersion();
  const version = isNewerRelease(latest, CDN_VERSION) ? latest : CDN_VERSION;
  await buildAndUpload(version, settings);
  return { rev: settings.rev, message: 'Done. Your settings are now part of the Worker (version ' + version + ').' };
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
  throw new Error('The API token cannot reach this Worker. Create it with the “Edit Cloudflare Workers” template for the account this Worker is in.');
}

async function createAccount(form, url) {
  const username = cleanText(form.username, 100);
  const password = String(form.password || '');
  if (!username || username.includes(':')) throw new Error('Choose a username without “:”.');
  if (password.length < 8) throw new Error('Use a password of at least 8 characters.');
  const settings = { ...(await readSettings()), ...(await findTarget(url)) };
  const salt = randomHex(16);
  const account = { username, salt, hash: await hashPassword(password, salt), session_key: randomHex(32) };
  await writeSettings(settings);
  await putSecret(settings, 'GDI_ADMIN', JSON.stringify(account));
}

// ── Google sign-in for the Drive owner ──────────────────────────────────────

const googleRedirect = url => url.origin + '/admin/google/callback';

const oauthCookie = (value, age) => `gdi_oauth=${value}; Path=/admin; HttpOnly; Secure; SameSite=Lax; Max-Age=${age}`;

async function passwordKey() {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('oauth|' + adminKey()));
  return crypto.subtle.importKey('raw', hash, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

async function seal(value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await passwordKey(), new TextEncoder().encode(JSON.stringify(value))));
  return btoa(String.fromCharCode(...iv, ...data));
}

async function unseal(text) {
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
    state: `${until}.${await adminMac(until)}`,
  });
  return jsonReply({ ok: true, url: 'https://accounts.google.com/o/oauth2/v2/auth?' + query }, 200, {
    'Set-Cookie': oauthCookie(await seal({ clientId, clientSecret }), 600)
  });
}

async function googleCallback(request, url) {
  const back = (key, text) => new Response('', { status: 302, headers: { Location: `${url.origin}/admin?${key}=${encodeURIComponent(text)}`, 'Set-Cookie': oauthCookie('', 0) } });
  const [until, mac] = (url.searchParams.get('state') || '').split('.');
  const cookie = /(?:^|;\s*)gdi_oauth=([^;]+)/.exec(request.headers.get('cookie') || '');
  if (!cookie || !(Number(until) > Date.now()) || !(await checkintegrity(mac, await adminMac(until)))) {
    return back('error', 'The Google sign-in took too long. Try again.');
  }
  const { clientId, clientSecret } = await unseal(cookie[1]);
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

// ── /admin ──────────────────────────────────────────────────────────────────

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
    const { username, password } = await request.json().catch(() => ({}));
    const lock_key = lockKey('admin', request);
    const attempt = await countAttempt(lock_key);
    if (attempt.fails > LOCK_AFTER) return jsonReply({ ok: false, message: lockMessage(attempt) }, 429);
    if (!(await adminLoginMatches(String(username || ''), String(password || '')))) {
      await sleep(1000);
      if (attempt.fails >= LOCK_AFTER) return jsonReply({ ok: false, message: lockMessage(attempt) }, 429);
      return jsonReply({ ok: false, message: 'Wrong username or password.' }, 401);
    }
    await clearAttempts(lock_key);
    return jsonReply({ ok: true }, 200, { 'Set-Cookie': await adminCookie() });
  }

  const admin = await isAdmin(request);
  if (path === '/admin' || path === '/setup') {
    return new Response(adminShell(admin ? admin_form : admin_login), {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'same-origin' }
    });
  }
  if (!admin) {
    return path.startsWith('/admin/api/') ? jsonReply({ ok: false, message: 'Sign in again.' }, 401) : Response.redirect(url.origin + '/admin', 302);
  }

  // signed in with the deploy login: only the account can be created
  if (!adminAccount() && path.startsWith('/admin/') && !['/admin/api/account', '/admin/api/settings', '/admin/api/logout'].includes(path)) {
    return jsonReply({ ok: false, message: 'Create your admin account first.' }, 403);
  }
  try {
    if (path === '/admin/api/account' && post) {
      await createAccount(await request.json(), url);
      return jsonReply({ ok: true });
    }
    if (path === '/admin/google/callback') return await googleCallback(request, url);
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
          service_account_json: Boolean(GDI_SERVICE_ACCOUNT),
        },
        connected: settings.auth_mode === 'service_account' ? Boolean(GDI_SERVICE_ACCOUNT) : Boolean(secrets.refresh_token),
        pending: await secretsArePending(),
        applied_rev: EMBEDDED_CONFIG?.rev || 0,
        ready: isConfigured(),
        redirect_uri: googleRedirect(url),
        version: CDN_VERSION,
        has_token: Boolean(CF_API_TOKEN),
        last_update: last ? JSON.parse(last) : null,
      });
    }
    if (path === '/admin/api/settings') return new Response('Not found.', { status: 404 });
    if (path === '/admin/api/process' && post) return jsonReply({ ok: true, ...(await processSetup(await request.json(), url)) });
    if (path === '/admin/api/drives' && post) {
      if (!isConfigured()) {
        // before the first Process: use the stored credentials
        applySettings(await readSettings(), readSecrets());
        applied_signature = '';
      }
      if (!isConfigured()) {
        if (await secretsArePending()) throw new Error('Your Google sign in is still being applied. Try again in a few seconds.');
        throw new Error('Google Drive is not connected yet. Press "Sign in with Google" first, or fill in a refresh token or service account and press Process.');
      }
      return jsonReply({ ok: true, drives: await listSharedDrives() });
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
      return jsonReply({ ok: true }, 200, { 'Set-Cookie': 'gdi_admin=; Path=/admin; HttpOnly; Secure; SameSite=Lax; Max-Age=0' });
    }
  } catch (error) {
    console.log(error);
    return jsonReply({ ok: false, message: error.message }, 400);
  }
  return new Response('Not found.', { status: 404 });
}

function adminShell(body) {
  return `<!DOCTYPE html>
<html lang="en"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Settings — gdi.js.org</title>
  <link rel="icon" href="${uiConfig.favicon}" sizes="32x32">
  <script>try{document.documentElement.setAttribute('data-bs-theme',localStorage.getItem('gdi-theme')||'dark')}catch(_){}</script>
  <link rel="stylesheet" href="${css_file}">
  <script src="${motion_js_file}"></script>
  ${busy_script}
</head><body><main class="gdi-admin">${body}</main></body></html>`;
}

const admin_login = `
<form id="f" class="gdi-admin-card gdi-admin-signin">
  <span class="gdi-brand" aria-hidden="true"></span>
  <h1>gdi.js.org</h1>
  <p class="gdi-admin-help">Sign in with your admin account. The first time, use the name and password from the deploy page.</p>
  <label class="gdi-field-label" for="username">Admin username</label>
  <input class="gdi-field-input" id="username" autocomplete="username" required autofocus>
  <label class="gdi-field-label" for="password">Admin password</label>
  <input class="gdi-field-input" id="password" type="password" autocomplete="current-password" required>
  <p id="msg" class="gdi-admin-msg" role="alert"></p>
  <button class="gdi-btn gdi-btn-primary gdi-btn-full" type="submit">Continue</button>
</form>
<script>
if (location.search === '?created=1') {
  document.getElementById('msg').textContent = 'Account created. Sign in with it.';
  if (window.gdiDone) gdiDone('Account saved');
}
document.getElementById('f').onsubmit = async e => {
  e.preventDefault();
  const body = JSON.stringify({ username: document.getElementById('username').value.trim(), password: document.getElementById('password').value });
  document.getElementById('msg').textContent = '';
  busy('Signing in…');
  try {
    const r = await fetch('/admin/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    if (r.ok) return location.reload();
    document.getElementById('msg').textContent = (await r.json()).message;
  } catch (error) {
    document.getElementById('msg').textContent = 'Could not reach the site. Check your connection and try again.';
  }
  busy();
};
</script>`;

const admin_form = `
<header class="gdi-admin-head"><h1><span class="gdi-brand gdi-brand-sm" aria-hidden="true"></span> Settings</h1><span><a class="gdi-btn gdi-btn-ghost" href="/" id="openindex" hidden>Open index</a> <button class="gdi-btn gdi-btn-ghost" type="button" id="logout">Sign out</button></span></header>
<p id="msg" class="gdi-admin-msg" role="status"></p>
<form id="accountform" class="gdi-admin-card" hidden>
  <h2>Create your admin account</h2>
  <p class="gdi-admin-help">From now on you sign in with this account. The name and password from the deploy page stop working.</p>
  <label class="gdi-field-label" for="new_username">Username</label>
  <input class="gdi-field-input" id="new_username" autocomplete="username" required>
  <label class="gdi-field-label" for="new_password">Password (8 characters or more)</label>
  <input class="gdi-field-input" id="new_password" type="password" autocomplete="new-password" minlength="8" required>
  <p><button class="gdi-btn gdi-btn-primary gdi-btn-full" type="submit" id="create">Create account</button></p>
</form>
<p class="gdi-admin-card gdi-admin-help" id="notoken" hidden>The secret <code>CF_API_TOKEN</code> is missing. It is normally filled in on Cloudflare’s deploy page. Add it under your Worker → Settings → Variables and Secrets (a token made with the <a href="https://dash.cloudflare.com/profile/api-tokens" target="_blank" rel="noopener">“Edit Cloudflare Workers” template</a>), then reload this page.</p>
<div id="tools" class="gdi-admin-card gdi-tools" hidden>
  <input class="gdi-field-input" id="settings_q" type="search" placeholder="Search settings or drives" aria-label="Search settings or drives" autocomplete="off">
  <nav class="gdi-chips" aria-label="Sections"><a href="#s-connect">Google Drive</a><a href="#s-drives">Drives</a><a href="#s-site">Site</a><a href="#s-security">Security</a><a href="#s-account">Account</a><a href="#s-backup">Backup</a><a href="#s-update">Update</a></nav>
  <p class="gdi-admin-help" id="no_match" hidden>Nothing matches your search.</p>
</div>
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
    <input class="gdi-field-input" id="client_secret" type="password" autocomplete="off">
    <p><button class="gdi-btn gdi-btn-primary" type="button" id="connect">Sign in with Google</button> <span id="connected" class="gdi-admin-help"></span></p>
    <details><summary>Other ways: refresh token or service account</summary>
      <label class="gdi-field-label" for="refresh_token">Refresh token you already have</label>
      <input class="gdi-field-input" id="refresh_token" type="password" autocomplete="off">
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
    <p><button class="gdi-btn gdi-btn-ghost" type="button" id="add">Add drive</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="import">Find from my shared drives</button></p>
  </section>

  <section class="gdi-admin-card" id="s-site">
    <h2>Site</h2>
    <label class="gdi-field-label" for="siteName">Site name</label>
    <input class="gdi-field-input" id="siteName">
    <label class="gdi-check"><input type="checkbox" id="private"> Require sign-in to see the files (your admin name and password work)</label>
    <label class="gdi-field-label" for="users">More users, one <code>name:password</code> per line</label>
    <textarea class="gdi-field-input" id="users" rows="2" spellcheck="false" autocomplete="off"></textarea>
    <p class="gdi-admin-help" id="user_names"></p>
    <label class="gdi-check" id="remove_users_row"><input type="checkbox" id="remove_users"> Remove all extra users</label>
    <label class="gdi-field-label" for="player">Video player</label>
    <select class="gdi-field-input" id="player"><option value="gdi">GDI Player</option><option value="videojs">Video.js</option><option value="plyr">Plyr</option><option value="dplayer">DPlayer</option></select>
    <label class="gdi-check"><input type="checkbox" id="display_size"> Show file sizes</label>
    <label class="gdi-check"><input type="checkbox" id="display_time"> Show modified time</label>
    <label class="gdi-check"><input type="checkbox" id="disable_video_download"> Hide the download buttons under videos</label>
    <label class="gdi-check"><input type="checkbox" id="display_download"> Show download icons</label>
    <label class="gdi-check"><input type="checkbox" id="disable_audio_download"> Hide the download button on audio</label>
    <label class="gdi-check"><input type="checkbox" id="allow_selecting_files"> Allow selecting several files</label>
    <label class="gdi-check"><input type="checkbox" id="search_all_drives"> Search all drives at once</label>
    <label class="gdi-check"><input type="checkbox" id="render_head_md"> Show HEAD.md above folders</label>
    <label class="gdi-check"><input type="checkbox" id="render_readme_md"> Show README.md below folders</label>
    <label class="gdi-check"><input type="checkbox" id="show_quota"> Show the storage usage bar</label>
    <label class="gdi-check"><input type="checkbox" id="hide_footer"> Hide the footer</label>
    <label class="gdi-check"><input type="checkbox" id="cors"> CORS: let players on other sites read file links</label>
    <details><summary>Footer and contact</summary>
      <label class="gdi-field-label" for="company_name">Name in the footer</label>
      <input class="gdi-field-input" id="company_name">
      <label class="gdi-field-label" for="company_link">Footer link</label>
      <input class="gdi-field-input" id="company_link" type="url">
      <label class="gdi-field-label" for="contact_link">Contact link</label>
      <input class="gdi-field-input" id="contact_link" type="url">
    </details>
  </section>

  <section class="gdi-admin-card" id="s-security">
    <h2>Sign-in and security</h2>
    <label class="gdi-check"><input type="checkbox" id="google_login"> Also offer “Sign in with Google” to visitors</label>
    <p class="gdi-admin-help">Add <code id="google_uri"></code> to the redirect URIs of your OAuth client.</p>
    <label class="gdi-field-label" for="google_emails">Google addresses that may sign in, one per line</label>
    <textarea class="gdi-field-input" id="google_emails" rows="2" spellcheck="false"></textarea>
    <label class="gdi-check"><input type="checkbox" id="single_session"> One sign-in per user at a time</label>
    <label class="gdi-check"><input type="checkbox" id="ip_changed_action"> Sign out when the visitor’s IP address changes</label>
    <label class="gdi-check"><input type="checkbox" id="enable_ip_lock"> Tie file links to the visitor’s IP address</label>
    <label class="gdi-check"><input type="checkbox" id="disable_anonymous_download"> File links need sign-in (breaks external players and download managers)</label>
    <label class="gdi-check"><input type="checkbox" id="direct_link_protection"> Show a page instead of the file when a link is opened directly</label>
    <label class="gdi-field-label" for="file_link_expiry">File links expire after (days)</label>
    <input class="gdi-field-input" id="file_link_expiry" type="number" min="1" max="365">
    <label class="gdi-field-label" for="blocked_region">Blocked countries (two-letter codes, e.g. US, CN)</label>
    <input class="gdi-field-input" id="blocked_region">
    <label class="gdi-field-label" for="blocked_asn">Blocked networks (ASN numbers)</label>
    <input class="gdi-field-input" id="blocked_asn">
    <label class="gdi-check"><input type="checkbox" id="enable_password_file_verify"> Ask for a password in folders that hold a .password file</label>
    <label class="gdi-check"><input type="checkbox" id="debug_mode"> Show the debug panel (for finding problems)</label>
  </section>
  <p class="gdi-admin-help">Secrets you saved before stay as they are unless you type a new one.</p>
  <div class="gdi-savebar"><button class="gdi-btn gdi-btn-primary gdi-btn-full" type="submit" id="process">Process</button></div>
</form>

<div id="more" hidden>
<section class="gdi-admin-card" id="s-account">
  <h2>Account</h2>
  <p class="gdi-admin-help">Signed in as <b id="admin_name"></b>.</p>
  <p><button class="gdi-btn gdi-btn-ghost" type="button" id="changeaccount">Change username or password</button> <button class="gdi-btn gdi-btn-ghost" type="button" id="unlock">Unlock visitor logins</button></p>
  <p class="gdi-admin-help">5 wrong passwords lock a visitor out for 15 minutes.</p>
  <p class="gdi-admin-help">The Cloudflare API token is the Worker secret <code>CF_API_TOKEN</code>. This site cannot show or change it: edit the secret in the Cloudflare dashboard.</p>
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
</section>
</div>

<script>
const $ = id => document.getElementById(id);
const texts = ['siteName', 'client_id', 'player', 'company_name', 'company_link', 'contact_link', 'file_link_expiry', 'google_emails', 'blocked_region', 'blocked_asn'];
const secrets = ['client_secret', 'refresh_token', 'service_account_json', 'users'];
const checks = ['private', 'display_size', 'display_time', 'disable_video_download', 'cors', 'auto_update', ${FEATURE_SWITCHES.map(k => `'${k}'`).join(', ')}];
// switched on in a new setup; the others restrict something and start off
const onByDefault = ['private', 'display_size', 'display_time', 'auto_update', 'search_all_drives', 'display_download', 'allow_selecting_files', 'render_head_md', 'render_readme_md', 'show_quota'];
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
    section.querySelectorAll('details').forEach(details => {
      const visible = [...details.children].some(el => el.tagName !== 'SUMMARY' && !el.classList.contains('gdi-off'));
      details.classList.toggle('gdi-off', !visible);
      if (wanted) details.open = visible;
    });
    section.classList.toggle('gdi-off', !any);
    if (any) found++;
  });
  $('no_match').hidden = !wanted || found > 0;
  if (driveHit || $('drive_q').dataset.from === 'settings') {
    $('drive_q').value = driveHit ? wanted : '';
    $('drive_q').dataset.from = driveHit ? 'settings' : '';
    showDrives();
  }
}

// 27 Dec 2026, 2:13 PM, the same in every browser language
const when = time => {
  const date = new Date(time);
  return date.getDate() + ' ' + 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[date.getMonth()] + ' ' + date.getFullYear()
    + ', ' + date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

async function load() {
  const d = await api('settings');
  if (!d.ok) return say(d.message);
  $('notoken').hidden = d.has_token;
  $('openindex').hidden = !d.ready;
  if (!d.has_account) { $('accountform').hidden = false; return d; }
  $('f').hidden = $('more').hidden = $('tools').hidden = false;
  $('admin_name').textContent = d.admin_name;
  const s = d.settings;
  const first = !s.roots;
  texts.forEach(id => { $(id).value = [].concat(s[id] || ($(id).tagName === 'SELECT' ? 'gdi' : '')).join('\\n'); }); if ($('player').selectedIndex < 0) $('player').selectedIndex = 0;
  $('file_link_expiry').value = s.file_link_expiry || 7;
  $('google_uri').textContent = location.origin + '/google_callback';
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
// Enter in a search box must not press Process
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.type === 'search') e.preventDefault(); });
['input', 'change'].forEach(type => document.addEventListener(type, e => {
  if (e.target.closest('#f, #s-update') && !['drive_q', 'drive_view', 'drive_all'].includes(e.target.id)) changed();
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
  busy('Installing version ' + updated[1] + '. The page reloads by itself…');
  // reload only when Cloudflare serves the new code, a few answers in a row
  let seen = 0;
  for (let i = 0; i < 40 && seen < 3; i++) {
    await sleep(1500);
    const s = await api('settings').catch(() => ({}));
    seen = s.version === updated[1] ? seen + 1 : 0;
  }
  const note = seen < 3 ? ' It can take another minute to show; reload then.' : '';
  leaving_page = true;
  location.replace('/admin?ok=' + encodeURIComponent(d.message + note));
  return true;
});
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
      await prepare(env, request);
      return await handleRequest(request, ctx);
    } catch (err) {
      console.error(err.stack);
      return new Response('Internal Server Error', { status: 500 });
    }
  },
  async scheduled(event, env, ctx) {
    await prepare(env);
    ctx.waitUntil(handleScheduled());
  }
};
