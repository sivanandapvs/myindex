// GDI Generator v2.8.0 (gdi.js.org)
// A one-page tool that writes a configured worker.js for people who install by hand.
// Everything happens in the browser: this Worker only serves the page, so no credential ever reaches it.

const GDI_VERSION = '2.8.0'; // auto-updated by build script

// The page script. It is sent to the browser as source, so it must not use anything outside itself.
function generatorApp(VERSION) {
  'use strict';
  const TEMPLATE_URL = 'https://cdn.jsdelivr.net/npm/@googledrive/index@' + VERSION + '/src/worker.js';
  const TOKEN_URL = 'https://oauth2.googleapis.com/token';
  const $ = id => document.getElementById(id);
  const val = id => $(id).value.trim();
  const on = id => $(id).checked;
  const radio = name => document.querySelector('input[name="' + name + '"]:checked').value;
  const lines = id => val(id).split('\n').map(l => l.trim()).filter(Boolean);
  const list = id => val(id).split(/[\s,]+/).filter(Boolean);
  const hex = bytes => Array.from(crypto.getRandomValues(new Uint8Array(bytes)), b => b.toString(16).padStart(2, '0')).join('');

  // ── Google ──
  async function token(params) {
    const res = await fetch(TOKEN_URL, { method: 'POST', body: new URLSearchParams(params) });
    const data = await res.json();
    if (!res.ok) throw new Error('Google said: ' + (data.error_description || data.error));
    return data;
  }
  function parseServiceAccount(text) {
    let sa;
    try { sa = JSON.parse(text); } catch (e) { throw new Error('The service account key is not valid JSON. Paste the whole file.'); }
    if (!sa.client_email || !sa.private_key) throw new Error('That JSON is not a service account key.');
    return sa;
  }
  async function serviceAccountToken(sa) {
    const b64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    const enc = o => b64(new TextEncoder().encode(JSON.stringify(o)));
    const iat = Math.floor(Date.now() / 1000);
    const body = enc({ alg: 'RS256', typ: 'JWT' }) + '.' + enc({ iss: sa.client_email, scope: 'https://www.googleapis.com/auth/drive', aud: TOKEN_URL, iat, exp: iat + 3600 });
    const der = Uint8Array.from(atob(sa.private_key.replace(/-----[^-]+-----|\s/g, '')), c => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
    const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(body));
    return (await token({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: body + '.' + b64(new Uint8Array(sig)) })).access_token;
  }
  async function refreshToken() {
    if (val('refresh_token')) return val('refresh_token');
    const pasted = val('auth_code');
    if (!pasted) throw new Error('Authorize with Google, then paste the address you were sent to.');
    const code = pasted.includes('code=') ? new URL(pasted).searchParams.get('code') : pasted;
    const data = await token({ grant_type: 'authorization_code', code, client_id: val('client_id'), client_secret: val('client_secret'), redirect_uri: 'http://localhost' });
    if (!data.refresh_token) throw new Error('Google did not return a refresh token. Authorize again to get a new code.');
    $('refresh_token').value = data.refresh_token; // a code works only once
    return data.refresh_token;
  }
  // Reads the credentials on the page and returns them with a working access token
  async function credentials() {
    if (radio('auth') === 'sa') {
      const sa = parseServiceAccount(val('sa_json'));
      return { sa, access: await serviceAccountToken(sa) };
    }
    if (!val('client_id') || !val('client_secret')) throw new Error('Enter the client ID and client secret.');
    const refresh = await refreshToken();
    const data = await token({ grant_type: 'refresh_token', refresh_token: refresh, client_id: val('client_id'), client_secret: val('client_secret') });
    return { refresh, access: data.access_token };
  }
  async function driveType(id, access) {
    if (id === 'root') return 'root';
    const res = await fetch('https://www.googleapis.com/drive/v3/drives/' + encodeURIComponent(id), { headers: { Authorization: 'Bearer ' + access } });
    return res.ok ? 'shared_drive' : 'folder';
  }

  // ── Drive and user rows ──
  function addRow(listId, templateId, values) {
    const row = $(templateId).content.firstElementChild.cloneNode(true);
    Object.entries(values || {}).forEach(([name, value]) => { const f = row.querySelector('[name="' + name + '"]'); if (f) f.value = value; });
    row.querySelector('.remove').onclick = () => { row.remove(); save(); };
    $(listId).appendChild(row);
  }
  const rows = listId => Array.from($(listId).children, row => {
    const out = {};
    row.querySelectorAll('[name]').forEach(f => { out[f.name] = f.type === 'checkbox' ? f.checked : f.value.trim(); });
    return out;
  });

  // ── Writing the file ──
  // Every setting sits on a line of its own in worker.js; a missing one is an error, not a silent skip.
  function swap(code, pattern, replacement, what) {
    if (!pattern.test(code)) throw new Error('This version of worker.js has no "' + what + '". Reload the page to get the latest generator.');
    return code.replace(pattern, () => replacement);
  }
  const setKey = (code, key, value) => swap(code, new RegExp('^  "' + key + '": .*$', 'm'), '  "' + key + '": ' + value + ',', key);
  const setConst = (code, name, value) => swap(code, new RegExp('^const ' + name + ' = .*$', 'm'), 'const ' + name + ' = ' + value + ';', name);
  const json = value => JSON.stringify(value);

  async function build() {
    const cred = await credentials();
    const isPrivate = on('enable_login');
    const users = rows('users').filter(u => u.username && u.password);
    const emails = list('google_emails');
    const database = val('login_database');
    if (isPrivate && database === 'Local' && !users.length && !emails.length) throw new Error('Add at least one user, or switch sign-in off.');
    const roots = [];
    for (const r of rows('drives')) {
      if (!r.id) continue;
      const root = { id: r.id, type: await driveType(r.id, cred.access), name: r.name || r.id, protect_file_link: r.protect };
      roots.push(root);
    }
    if (!roots.length) throw new Error('Add at least one drive.');

    const res = await fetch(TEMPLATE_URL);
    if (!res.ok) throw new Error('Could not download worker.js ' + VERSION + ' (' + res.status + ').');
    let code = await res.text();
    code = code.replace(/\r\n/g, '\n');

    const site = val('siteName') || 'gdi.js.org';
    const social = isPrivate && on('enable_social_login');
    const auth = {
      siteName: json(site),
      client_id: json(cred.sa ? '' : val('client_id')),
      client_secret: json(cred.sa ? '' : val('client_secret')),
      refresh_token: json(cred.sa ? '' : cred.refresh),
      service_account: String(Boolean(cred.sa)),
      service_account_json: cred.sa ? 'randomserviceaccount' : 'undefined',
      enable_login: String(isPrivate),
      enable_social_login: String(social),
      google_client_id_for_login: json(social ? val('google_id') : ''),
      google_client_secret_for_login: json(social ? val('google_secret') : ''),
      login_database: json(database),
      login_days: String(Math.max(1, parseInt(val('login_days'), 10) || 7)),
      users_list: json(isPrivate && database === 'Local' ? users.concat(emails.map(username => ({ username }))) : []),
      cors_domain: json(val('cors_domain') || '*'),
    };
    ['enable_cors_file_down', 'enable_password_file_verify', 'direct_link_protection', 'disable_anonymous_download', 'search_all_drives', 'single_session', 'enable_ip_lock', 'ip_changed_action']
      .forEach(key => { auth[key] = String(on(key)); });
    const ui = {
      logo_link_name: json(site),
      company_name: json(val('company_name') || 'gdi.js.org'),
      company_link: json(val('company_link') || 'https://gdi.js.org'),
      contact_link: json(val('contact_link')),
    };
    ['display_size', 'display_time', 'display_download', 'allow_selecting_files', 'render_head_md', 'render_readme_md', 'show_quota', 'hide_footer', 'disable_video_download', 'disable_audio_download', 'debug_mode']
      .forEach(key => { ui[key] = String(on(key)); });
    Object.entries(auth).concat(Object.entries(ui)).forEach(([key, value]) => { code = setKey(code, key, value); });

    code = swap(code, /^ {2}"roots": \[\n[\s\S]*?\n {2}\]$/m, '  "roots": ' + JSON.stringify(roots, null, 2).replace(/\n/g, '\n  '), 'roots');
    code = setKey(code, 'player', json(val('player')));
    code = setConst(code, 'serviceaccounts', cred.sa ? '[' + json(cred.sa) + ']' : '[]');
    code = setConst(code, 'blocked_region', json(list('blocked_region').map(c => c.toUpperCase())));
    code = setConst(code, 'blocked_asn', json(list('blocked_asn').map(Number).filter(Boolean)));
    const mirrors = lines('second_domains').map(d => d.replace(/\/+$/, ''));
    if (mirrors.length) {
      code = setConst(code, 'domains_for_dl', json(mirrors));
      code = setKey(code, 'second_domain_for_dl', 'true');
    }
    // signs sessions and file links: a new pair for every generated file
    code = setConst(code, 'crypto_base_key', json(hex(16)));
    code = setConst(code, 'hmac_base_key', json(hex(32)));
    return code;
  }

  // ── Page behaviour ──
  const SECRET = ['client_secret', 'refresh_token', 'auth_code', 'sa_json', 'google_secret'];
  const STORE = 'gdi-generator';
  const fields = () => Array.from(document.querySelectorAll('main > section [id]')).filter(f => f.matches('input,select,textarea') && !SECRET.includes(f.id));
  function save() {
    const data = { drives: rows('drives'), fields: {} };
    fields().forEach(f => { data.fields[f.id] = f.type === 'checkbox' ? f.checked : f.value; });
    try { localStorage.setItem(STORE, JSON.stringify(data)); } catch (e) { /* storage blocked */ }
  }
  function load() {
    let data;
    try { data = JSON.parse(localStorage.getItem(STORE)); } catch (e) { data = null; }
    Object.entries(data?.fields || {}).forEach(([id, value]) => { const f = $(id); if (f) f[f.type === 'checkbox' ? 'checked' : 'value'] = value; });
    (data?.drives?.length ? data.drives : [{ id: 'root', name: 'My Drive' }]).forEach(d => {
      addRow('drives', 'drive_row', d);
      $('drives').lastElementChild.querySelector('[name="protect"]').checked = Boolean(d.protect);
    });
    addRow('users', 'user_row');
  }
  function show() {
    $('oauth_box').hidden = radio('auth') !== 'oauth';
    $('sa_box').hidden = radio('auth') !== 'sa';
    $('login_box').hidden = !on('enable_login');
    $('google_box').hidden = !on('enable_social_login');
  }
  async function run(button, message, task) {
    button.disabled = true;
    $(message).textContent = 'Working…';
    $(message).className = 'msg';
    try {
      $(message).textContent = await task() || '';
    } catch (error) {
      $(message).textContent = error.message;
      $(message).className = 'msg error';
    }
    button.disabled = false;
  }

  load();
  show();
  document.addEventListener('change', () => { show(); save(); });
  $('add_drive').onclick = () => addRow('drives', 'drive_row');
  $('add_user').onclick = () => addRow('users', 'user_row');
  $('authorize').onclick = () => {
    if (!val('client_id')) { $('auth_msg').textContent = 'Enter the client ID first.'; return; }
    window.open('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
      client_id: val('client_id'), redirect_uri: 'http://localhost', response_type: 'code',
      scope: 'https://www.googleapis.com/auth/drive', access_type: 'offline', prompt: 'consent',
    }), '_blank', 'noopener');
  };
  $('discover').onclick = () => run($('discover'), 'drive_msg', async () => {
    const { access } = await credentials();
    let page = '', added = 0;
    const known = rows('drives').map(d => d.id);
    do {
      const res = await fetch('https://www.googleapis.com/drive/v3/drives?pageSize=100' + (page && '&pageToken=' + encodeURIComponent(page)), { headers: { Authorization: 'Bearer ' + access } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Google Drive refused the request.');
      data.drives.filter(d => !known.includes(d.id)).forEach(d => { addRow('drives', 'drive_row', { id: d.id, name: d.name }); added++; });
      page = data.nextPageToken || '';
    } while (page);
    save();
    return added + ' shared drive(s) added.';
  });
  let output = '';
  $('generate').onclick = () => run($('generate'), 'gen_msg', async () => {
    $('result').hidden = true;
    output = await build();
    $('code').value = output;
    $('result').hidden = false;
    $('result').scrollIntoView({ behavior: 'smooth' });
    return '';
  });
  $('copy').onclick = () => navigator.clipboard.writeText(output).then(() => { $('copy').textContent = 'Copied'; });
  $('download').onclick = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([output], { type: 'text/javascript' }));
    a.download = 'worker.js';
    a.click();
    URL.revokeObjectURL(a.href);
  };
  $('clear').onclick = () => { localStorage.removeItem(STORE); location.reload(); };
}

const check = (id, label, checked) => `<label class="check"><input type="checkbox" id="${id}"${checked ? ' checked' : ''}> ${label}</label>`;
const field = (id, label, attrs = '') => `<label for="${id}">${label}</label><input id="${id}" autocomplete="off" spellcheck="false" ${attrs}>`;
const area = (id, label, attrs = '') => `<label for="${id}">${label}</label><textarea id="${id}" spellcheck="false" ${attrs}></textarea>`;

const PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="referrer" content="no-referrer">
<title>Generator — gdi.js.org</title>
<link rel="icon" href="https://cdn.jsdelivr.net/npm/@googledrive/index@${GDI_VERSION}/images/favicon.ico">
<style>
:root{color-scheme:dark;--bg:#0d1117;--card:#161b22;--line:#30363d;--text:#e6edf3;--muted:#9aa7b4;--accent:#4d9fec}
*{box-sizing:border-box}[hidden]{display:none!important}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:720px;margin:0 auto;padding:32px 16px 64px}
h1{font-size:28px;margin:0 0 4px}h2{font-size:18px;margin:0 0 12px}
p{color:var(--muted);margin:4px 0 12px}a{color:var(--accent)}
section{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:20px;margin-top:16px}
label{display:block;margin:12px 0 4px;font-size:14px}
input:not([type=checkbox]):not([type=radio]),select,textarea{width:100%;min-height:44px;padding:10px 12px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:inherit}
textarea{min-height:88px;font-family:ui-monospace,Consolas,monospace;font-size:13px}
input[type=checkbox],input[type=radio]{width:18px;height:18px;accent-color:var(--accent);flex:none}
.check{display:flex;align-items:center;gap:10px;min-height:36px;margin:2px 0;cursor:pointer}
button{min-height:44px;padding:0 18px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--text);font:inherit;cursor:pointer}
button:hover{border-color:var(--accent)}button:disabled{opacity:.7;cursor:wait}button:active{transform:scale(.96)}
button:disabled::after{content:"";display:inline-block;width:16px;height:16px;margin-left:10px;vertical-align:-3px;border-radius:50%;border:2px solid currentColor;border-right-color:transparent;animation:spin .7s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}
button.primary{background:#1f6feb;border-color:#1f6feb;color:#fff;font-weight:600}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px}
.row input:not([type=checkbox]){flex:1 1 180px;width:auto}
.row .check{margin:0}
.actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.msg{min-height:1.5em;margin:8px 0 0;font-size:14px}.msg.error{color:#ff8a80}
summary{cursor:pointer;font-weight:600;min-height:32px}
#code{min-height:320px}
</style>
</head>
<body>
<main>
  <h1>gdi.js.org generator</h1>
  <p>Makes a ready-to-paste <code>worker.js</code> (v${GDI_VERSION}) for Cloudflare Workers. It runs entirely in this browser: your keys go only to Google, never to this website.</p>
  <p>Prefer not to handle any of this? The <a href="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index#easy-install" rel="noreferrer">one-button install</a> sets everything up and keeps itself updated.</p>

  <section>
    <h2>1. Google Drive access</h2>
    <label class="check"><input type="radio" name="auth" value="oauth" checked> My Google account (OAuth)</label>
    <label class="check"><input type="radio" name="auth" value="sa"> Service account</label>
    <div id="oauth_box">
      <p>In <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener noreferrer">Google Cloud Console</a>, enable the Drive API and create an OAuth client of type <b>Desktop app</b>.</p>
      ${field('client_id', 'Client ID')}
      ${field('client_secret', 'Client secret', 'type="password"')}
      <div class="actions"><button type="button" id="authorize">Authorize with Google</button></div>
      <p class="msg" id="auth_msg" role="status"></p>
      <p>Google then sends you to a <code>localhost</code> page that does not load. That is expected: copy its whole address and paste it here.</p>
      ${field('auth_code', 'Address or code from Google', 'placeholder="http://localhost/?code=…"')}
      ${field('refresh_token', 'Or a refresh token you already have', 'type="password"')}
    </div>
    <div id="sa_box" hidden>
      <p>The service account must be a member of the shared drives or folders you list below.</p>
      ${area('sa_json', 'Service account key (JSON)')}
    </div>
  </section>

  <section>
    <h2>2. Site and drives</h2>
    ${field('siteName', 'Site name', 'value="gdi.js.org"')}
    <label>Drives: an ID (<code>root</code>, a shared drive or a folder) and a name</label>
    <div id="drives"></div>
    <div class="actions"><button type="button" id="add_drive">Add a drive</button><button type="button" id="discover">Find my shared drives</button></div>
    <p class="msg" id="drive_msg" role="status"></p>
  </section>

  <section>
    <h2>3. Who can see it</h2>
    ${check('enable_login', 'Ask visitors to sign in', true)}
    <div id="login_box">
      <label>Users</label>
      <div id="users"></div>
      <div class="actions"><button type="button" id="add_user">Add a user</button></div>
      <label for="login_database">Where users are kept</label>
      <select id="login_database"><option value="Local">In this file (the list above)</option><option value="D1">In a D1 database bound as DB</option></select>
      ${field('login_days', 'Stay signed in for (days)', 'type="number" min="1" max="365" value="7"')}
      ${check('enable_social_login', 'Allow “Sign in with Google”')}
      <div id="google_box" hidden>
        <p>Needs an OAuth client of type <b>Web application</b> with the redirect address <code>https://your-site/google/callback</code>.</p>
        ${field('google_id', 'Google sign-in client ID')}
        ${field('google_secret', 'Google sign-in client secret', 'type="password"')}
        ${area('google_emails', 'Email addresses allowed to sign in')}
      </div>
    </div>
  </section>

  <section>
    <details>
      <summary>More options</summary>
      <label for="player">Video and audio player</label>
      <select id="player"><option value="gdi">GDI Player</option><option value="videojs">Video.js</option><option value="plyr">Plyr</option><option value="dplayer">DPlayer</option></select>
      ${check('search_all_drives', 'Search every drive, not only the open one', true)}
      ${check('display_size', 'Show file sizes', true)}
      ${check('display_time', 'Show modification dates')}
      ${check('display_download', 'Show download buttons', true)}
      ${check('allow_selecting_files', 'Allow selecting several files', true)}
      ${check('render_head_md', 'Show head.md above a folder', true)}
      ${check('render_readme_md', 'Show readme.md below a folder', true)}
      ${check('show_quota', 'Show storage used')}
      ${check('hide_footer', 'Hide the footer', true)}
      ${check('disable_video_download', 'No download button under videos')}
      ${check('disable_audio_download', 'No download button under audio')}
      ${check('enable_password_file_verify', 'Ask for a password on folders that contain a .password file')}
      ${check('direct_link_protection', 'Open direct file links in the site instead of downloading')}
      ${check('disable_anonymous_download', 'Direct links only work for signed-in visitors')}
      ${check('enable_cors_file_down', 'Let other websites read files (CORS)')}
      ${field('cors_domain', 'Website allowed to call the API (* for any)', 'value="*"')}
      ${check('single_session', 'One sign-in per user at a time (needs D1 bound as DB)')}
      ${check('ip_changed_action', 'Sign out when the visitor’s IP address changes (needs D1 bound as DB)')}
      ${check('enable_ip_lock', 'Tie file links to the visitor’s IP address')}
      ${field('company_name', 'Footer name', 'value="gdi.js.org"')}
      ${field('company_link', 'Footer link', 'type="url" value="https://gdi.js.org"')}
      ${field('contact_link', 'Contact button link (empty for none)', 'type="url"')}
      ${area('second_domains', 'Extra download domains, one per line (other Workers running this same file)')}
      ${field('blocked_region', 'Blocked country codes', 'placeholder="IN, US"')}
      ${field('blocked_asn', 'Blocked networks (ASN numbers)')}
      ${check('debug_mode', 'Show the debug panel')}
    </details>
  </section>

  <div class="actions">
    <button type="button" class="primary" id="generate">Generate worker.js</button>
    <button type="button" id="clear">Clear the form</button>
  </div>
  <p class="msg" id="gen_msg" role="alert"></p>

  <section id="result" hidden>
    <h2>Your worker.js</h2>
    <p>It contains your keys. Do not share it or commit it to a public repository.</p>
    <div class="actions"><button type="button" id="copy">Copy</button><button type="button" id="download">Download</button></div>
    <label for="code">File contents</label>
    <textarea id="code" readonly></textarea>
    <p>Then: Cloudflare dashboard → Workers &amp; Pages → Create → Worker → Edit code → paste everything → Deploy. If you chose a D1 option, add a D1 database binding named <code>DB</code> under the Worker’s settings.</p>
  </section>

  <p><a href="https://gdi.js.org/privacy/" rel="noreferrer">Privacy</a></p>
</main>
<template id="drive_row"><div class="row">
  <input name="id" placeholder="Drive or folder ID" aria-label="Drive or folder ID" spellcheck="false">
  <input name="name" placeholder="Name shown on the site" aria-label="Drive name">
  <label class="check"><input type="checkbox" name="protect"> Protect file links</label>
  <button type="button" class="remove">Remove</button>
</div></template>
<template id="user_row"><div class="row">
  <input name="username" placeholder="Username" aria-label="Username" autocomplete="off">
  <input name="password" type="password" placeholder="Password" aria-label="Password" autocomplete="new-password">
  <button type="button" class="remove">Remove</button>
</div></template>
<script>var __name = function (f) { return f; };
(${generatorApp.toString()})(${JSON.stringify(GDI_VERSION)});</script>
</body>
</html>`;

export default {
  fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    return new Response(PAGE, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
      },
    });
  },
};
