<div align="center">

<a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/banner.svg" alt="gdi.js.org: your Google Drive as a fast website" width="100%"></a>

# gdi.js.org

**Google Drive Index**: a directory listing for Google Drive that runs on **Cloudflare Workers**.<br>
Your own website for My Drive, shared drives and folders, with no server to look after.

[![npm version](https://img.shields.io/npm/v/@googledrive/index.svg?style=for-the-badge&color=3a8cff)](https://www.npmjs.com/package/@googledrive/index)
[![jsDelivr hits](https://img.shields.io/jsdelivr/npm/hm/@googledrive/index?style=for-the-badge&color=1747b5)](https://www.jsdelivr.com/package/npm/@googledrive/index)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c58b.svg?style=for-the-badge)](https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/blob/master/LICENSE)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://gitlab.com/GoogleDriveIndex/Google-Drive-Index)

[**Set it up**](#set-it-up-step-by-step) · [**Settings**](#every-setting) · [**Dos and don'ts**](#dos-and-donts) · [**Help**](#troubleshooting) · [**Developers**](#for-developers) · [**Sponsors**](#our-sponsors)

</div>

---

## Contents

1. [What you get](#what-you-get)
2. [How it works](#how-it-works)
3. [Set it up, step by step](#set-it-up-step-by-step)
4. [After you sign in: the admin panel](#after-you-sign-in-the-admin-panel)
5. [Every setting](#every-setting)
6. [Updates, backup and recovery](#updates-backup-and-recovery)
7. [Dos and don'ts](#dos-and-donts)
8. [Troubleshooting](#troubleshooting)
9. [For developers](#for-developers)
10. [Changelog](#changelog)
11. [Our sponsors](#our-sponsors)
12. [Disclaimer](#disclaimer)

---

## What you get

| | |
|---|---|
| 📁 **Many drives, one site** | My Drive, shared drives and single folders. Add all of them or pick a few |
| 🔎 **Search everywhere** | Files on the site, drives and settings in the admin panel |
| 🎬 **Plays in the browser** | Video and audio with the built-in GDI Player (or Video.js, Plyr, DPlayer), plus PDF, images, code and Markdown |
| ⬇️ **Downloads** | Direct links that expire, bulk selection, Google Docs, Sheets and Slides export |
| 🔐 **Private by default** | Sign-in with a password or with Google, and a 15-minute lock after 5 wrong passwords |
| ⚙️ **No code** | Everything is set on the `/admin` page |
| 🔄 **Updates itself** | Once a day it checks for a newer release and keeps your settings |
| 📱 **Phone friendly** | Light and dark themes |

---

## How it works

```text
Visitor's browser ──▶ Your Cloudflare Worker ──▶ Google Drive API
                          ▲          │
          You, on /admin ─┘          └──▶ Your D1 database (settings)

npm releases ──▶ the Worker updates itself once a day
```

Everything runs in **your** Cloudflare account and talks to **your** Google Drive. The project runs no server for your site and never sees your files or passwords.

---

## Set it up, step by step

About 15 minutes, all in the browser.

### Before you start

- [ ] A Google account whose Drive you want to show
- [ ] An email address for a Cloudflare account
- [ ] A GitHub or GitLab account (Cloudflare's deploy button copies the project into it)

### Step 1: Create a Cloudflare account

1. Go to [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up), enter your email and a password.
2. Open the verification email and confirm.
3. Open **Workers & Pages** once. If Cloudflare asks you to choose a `workers.dev` subdomain, choose one. Your site's address will end with it.

The free plan is enough to start. Check [Cloudflare's current limits](https://developers.cloudflare.com/workers/platform/limits/). You do not need your own domain.

### Step 2: Create the Cloudflare API token

This lets your index save its settings and update itself.

1. Open [My Profile → API Tokens](https://dash.cloudflare.com/profile/api-tokens) → **Create Token**.
2. Use the template **Edit Cloudflare Workers**.
3. Under **Account Resources** choose your account. Under **Zone Resources** choose your domain, or all zones.
4. **Continue to summary** → **Create Token**, and **copy it now**. It is shown only once.

### Step 3: Deploy

1. Press **Deploy to Cloudflare** at the top of this page and sign in.
2. Keep the suggested names, including the new D1 database.
3. Fill in the three secrets:

   | Secret | What to enter |
   |---|---|
   | `ADMIN_USERNAME` | A name for your first sign-in |
   | `ADMIN_PASSWORD` | A long password for your first sign-in |
   | `CF_API_TOKEN` | The token from step 2 |

4. Deploy, wait for it to finish, and note your site's address, for example `https://gdi.yourname.workers.dev`.

### Step 4: Create your admin account

1. Open `https://your-site/admin`.
2. Sign in with the name and password from the deploy page.
3. Create your admin account (password of 8 characters or more). The deploy-page name and password **stop working** after this.
4. Sign in with the new account.

### Step 5: Make your Google credentials

Keep the `/admin` page open: it shows the exact **redirect URI** you need.

1. Open [Google Cloud Console](https://console.cloud.google.com/) and create a **new project** (top bar → project list → **New project**).
2. [Enable the **Google Drive API**](https://console.cloud.google.com/apis/library/drive.googleapis.com) for that project.
3. Open **Google Auth Platform** (the OAuth consent screen):
   - **Branding:** an app name and your email address.
   - **Audience:** **External**.
   - Then **Publish app**, so that it is **In production**. In "Testing", Google signs you out every 7 days.
4. Open [**Credentials**](https://console.cloud.google.com/apis/credentials) → **Create credentials** → **OAuth client ID**:
   - Application type: **Web application**
   - Authorized redirect URI: `https://your-site/admin/google/callback`
5. Copy the **Client ID** and **Client secret**.

### Step 6: Connect Google Drive

1. Paste the client ID and secret into `/admin` and press **Sign in with Google**.
2. Choose your Google account. Because the app is your own and not reviewed by Google, you may see "Google hasn't verified this app": choose **Advanced** → **Go to (your app name)**. Do this only for an app you created yourself.
3. Allow the access. You return to `/admin`, which shows **✓ Google Drive is connected**.

<details>
<summary><b>Other ways: a refresh token or a service account</b></summary>

- **Refresh token you already have:** paste it with the client ID and secret it was made with.
- **Service account:** create one in Google Cloud, download its JSON key, paste the whole file, and add the service account's email address as a member of every shared drive or folder it should show.

</details>

### Step 7: Choose your drives, then press Process

Add your drives (see below), check the settings, and press **Process**. The Worker saves your settings into itself and stores secrets as Cloudflare secrets, which are never shown again. Press **Open index**: your site is ready. 🎉

### Optional: your own domain

Cloudflare dashboard → your Worker → **Settings** → **Domains & Routes** → **Add** → **Custom domain**. Then add `https://your-domain/admin/google/callback` to the redirect URIs in Google Cloud.

---

## After you sign in: the admin panel

The search box at the top finds any setting or drive, and the buttons under it jump to a section.

### Adding drives

| You want to | Do this |
|---|---|
| Add **all** shared drives | **Find from my shared drives** → **Select all** → **Add** |
| Add only **some**, say 50 | **Find from my shared drives** → **Select first** 50 → **Add** |
| Add **particular** ones | Search by name or ID in that list, tick them, **Add** |
| Add My Drive or one folder | **Add drive**, then enter `root` or the folder ID |

The list of shared drives is kept in your browser, so it opens at once. Press **Refresh list** after creating a new drive.

### Managing drives

- **Search** by name or ID, and filter by: on the site, hidden, need sign-in, duplicates.
- **Hide** a drive to take it off the site and out of site search while keeping it in your settings.
- Select several to **hide, show, remove** or require sign-in in one go.
- **Reorder** with ⤒ ↑ ↓ or **Sort A–Z**, **copy the ID**, or **open it in Google Drive**.

Nothing changes on the site until you press **Process**. The button tells you when there are unsaved changes.

> **Note:** a drive's address is its position (`/0:/`, `/1:/` …). Reordering, hiding or removing drives changes these addresses, so shared folder links may then open another drive.

> **Hiding is not a lock.** Hidden drives are left off the site and its search, but do not rely on hiding for secrets: remove the Google account's access to keep something out.

---

## Every setting

| Setting | What it does |
|---|---|
| **Site name** | Shown in the header and browser tab |
| **Require sign-in** | Only signed-in visitors see files |
| **More users** | One `name:password` per line. Typing replaces the whole list |
| **Video player** | GDI Player, Video.js, Plyr or DPlayer |
| **File sizes / modified time** | Columns in file lists |
| **Download icons and buttons** | Show or hide them for files, video and audio |
| **Selecting several files** | Bulk actions on the site |
| **Search all drives** | Search every drive, not only the open one |
| **HEAD.md / README.md** | Shows these files above and below a folder |
| **Storage usage bar** | Your Drive quota |
| **Hide the footer** | |
| **CORS** | Lets players on other websites read your file links |
| **Footer and contact** | Your name, link and contact button |
| **Sign in with Google** | For visitors. Add `https://your-site/google_callback` to the redirect URIs and list the allowed addresses |
| **One sign-in per user** | A new sign-in ends the old one |
| **Sign out on IP change** / **tie links to IP** | Stricter, but annoying on mobile networks |
| **File links need sign-in** | Also breaks external players and download managers |
| **Direct link protection** | Opening a link directly shows a page instead of the file |
| **Link expiry** | How many days a download link works |
| **Blocked countries / networks** | Two-letter codes and ASN numbers |
| **Folder passwords** | Folders with a `.password` file ask for it |
| **Debug panel** | For finding problems. Leave it off |

---

## Updates, backup and recovery

- **Updates:** once a day the Worker checks npm for a newer release of the same major version and installs it, keeping your settings. Press **Update software** to check now, or switch automatic updates off.
- **Backup:** **Download backup** saves drives and settings to a file, without passwords, keys or tokens. **Restore from file** loads it; then press **Process**.
- **Change the Cloudflare token:** edit the `CF_API_TOKEN` secret in the Cloudflare dashboard. The site cannot show or change it.
- **Forgot the admin password:** delete the `GDI_ADMIN` secret in the Cloudflare dashboard, then sign in with the deploy-page name and password again.
- **Locked out after wrong passwords:** wait 15 minutes. **Unlock visitor logins** in the admin panel frees your visitors.

---

## Dos and don'ts

| ✅ Do | ❌ Don't |
|---|---|
| Use a long password that you use nowhere else | Don't share your admin account: add separate users |
| Keep **Require sign-in** on unless the files are meant for everyone | Don't publish a private Drive to the open internet by accident |
| Publish your Google app to **In production** | Don't leave it in "Testing": sign-in expires after 7 days |
| Create your own Google project and OAuth client | Don't use client IDs or tokens you found online |
| Keep your token and client secret private | Don't post them in issues, chats, screenshots or a public repository |
| Share only files you have the right to share | Don't share copyrighted or illegal material: Google and Cloudflare can close your accounts |
| Download a backup before big changes | Don't edit the Worker's code by hand on a one-click install: the next update or **Process** replaces it |

---

## Troubleshooting

| Problem | What to check |
|---|---|
| `redirect_uri_mismatch` from Google | The redirect URI must be exactly the one shown in `/admin`, including `https://` |
| "Google Drive is not connected yet" | Press **Sign in with Google** and finish it |
| "Google refused the sign in (… invalid_grant …)" | The sign-in expired or was removed. Connect again, and publish your Google app |
| Google stops working after a week | The OAuth app is still in "Testing" |
| Cannot sign in, "Too many wrong attempts" | Wait 15 minutes |
| "The API token cannot reach this Worker" | Make the token with the **Edit Cloudflare Workers** template for the same account |
| Files or drives are missing | The account must have access, and the drive must not be hidden. Google Forms and Sites are not shown |
| "Invalid Request!" on a download | The link expired or changed, or your IP changed with IP lock on. Reload the list |
| Search finds nothing in a folder | The Drive API cannot search inside a plain folder: turn on **Search all drives** or use a shared drive |
| Other sites cannot play your files | Turn on **CORS**. Links that need sign-in still will not work there |
| Errors with very many drives | Looking a file up by its ID checks drives one by one and can pass the free plan's request limits. Hide the drives you do not need |

Still stuck? [Open an issue](https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/work_items) and say what you did, what you saw and your version. Remove all tokens and private names first.

---

## For developers

### What you can and cannot do

| You want to | Possible? | How |
|---|---|---|
| Use, change, share or sell the software | ✅ | [MIT licence](https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/blob/master/LICENSE): keep the copyright and licence notice |
| Change the code and run your own build | ✅ | Use the manual install, or fork and publish your own package |
| Edit the code of a one-click install | ⚠️ | Updates and **Process** replace it. Point `PACKAGE_NAME` in `src/worker.js` at your own npm package |
| Restyle the site | ✅ | Edit `assets/gdi.css`, run the build, publish your assets |
| Use it from another app | ✅ | See the lookup and API sections below |
| Play files on another website | ✅ | Turn on CORS; links must not need a sign-in |
| Upload, rename or delete files from the site | ❌ | Not built: it lists, searches, plays, downloads and copies |
| Run it outside Cloudflare Workers | ❌ | Not supported as it is: it uses Workers, D1 and Cloudflare secrets |
| Read the Cloudflare token or saved secrets back | ❌ | By design |

### Run it locally

```sh
npm install
npm run dev      # wrangler dev
npm run lint
npm run build    # sets version numbers, minifies app.js and gdi.css
```

Set `environment` in `src/worker.js` to `'local'` to load the assets from `http://127.0.0.1:5500` (any static server started in the repository root), and put it back to `'production'` before committing.

Releases are published to npm as [`@googledrive/index`](https://www.npmjs.com/package/@googledrive/index); installed sites load their assets for that version from jsDelivr. Run `npm run build`, commit, tag, then `npm publish`.

| Path | What is in it |
|---|---|
| `src/worker.js` | The Worker: pages, admin panel, Drive access, updates |
| `src/app.js` | The file browser that runs in the visitor's browser |
| `assets/` | Styles, motion and the video player |
| `generator/` | A page that writes a configured `worker.js` |

<details>
<summary><b>Manual install (paste a file, or use the generator)</b></summary>

For people who prefer to paste a file into Cloudflare. Manual installs are configured in the file and do not update themselves.

#### 1. Prepare Google access

Enable the **Google Drive API** in [Google Cloud Console](https://console.cloud.google.com/apis/library/drive.googleapis.com), then choose one:

- **Your own account:** create an OAuth client of type **Desktop app** and note its client ID and secret.
- **Service account:** create one, download its JSON key, and add the service account's email address as a member of each shared drive or folder it should show.

While the OAuth consent screen is in "Testing", Google expires refresh tokens after 7 days. Publish the app to avoid that.

#### 2a. With the generator (easiest)

The generator is a single page that writes a configured `worker.js` in your browser. Your keys are sent only to Google. Run your own copy with:

```sh
npx wrangler deploy --config generator/wrangler.toml
```

or paste [`generator/worker.js`](https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/blob/master/generator/worker.js) into a new Worker in the Cloudflare dashboard. Open it, fill in the form, and download your `worker.js`.

#### 2b. Or edit the file yourself

Copy [`src/worker.js`](https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/blob/master/src/worker.js) and fill in `authConfig`:

```js
"client_id": "….apps.googleusercontent.com",
"client_secret": "…",
"refresh_token": "…",
"users_list": [{ "username": "alice", "password": "a-long-password" }],
"roots": [
  { "id": "root", "type": "root", "name": "My Drive", "protect_file_link": false },
  { "id": "0ABC…", "type": "shared_drive", "name": "Team", "protect_file_link": false }
]
```

For a service account, put the JSON key inside `const serviceaccounts = [ … ];` and set `"service_account": true`. To get a refresh token by hand, create a **Web application** client with the redirect URI `https://developers.google.com/oauthplayground`, open the [OAuth Playground](https://developers.google.com/oauthplayground), tick "Use your own OAuth credentials", authorize `https://www.googleapis.com/auth/drive`, and exchange the code.

#### 3. Deploy

Cloudflare dashboard → **Workers & Pages** → Create → Worker → **Edit code**, paste the file, **Deploy**. Or with Wrangler: `npx wrangler deploy` (this also creates the D1 database from `wrangler.toml`).

Never commit a configured `worker.js` to a public repository.

</details>

<details>
<summary><b>Configuration reference</b></summary>

One-button installs are configured at `/admin`. Manual installs use the objects at the top of `worker.js`.

#### authConfig

| Key | Default | Meaning |
|-----|---------|---------|
| `siteName` | `gdi.js.org` | Page title |
| `client_id`, `client_secret`, `refresh_token` | empty | Google account access |
| `service_account` | `false` | Use the service account in `serviceaccounts` |
| `roots` | My Drive | Drives to show: `id`, `type` (`root`, `shared_drive`, `folder`), `name`, `protect_file_link` |
| `files_list_page_size`, `search_result_list_page_size` | `100` | Items per page |
| `search_all_drives` | `true` | Search every drive, not only the open one |
| `enable_login` | `true` | Require sign-in |
| `users_list` | `[]` | `{ "username", "password" }` entries |
| `login_database` | `Local` | `Local`, `D1` or `KV` |
| `login_days` | `7` | How long a sign-in lasts |
| `enable_social_login` | `false` | "Sign in with Google" (needs `google_client_id_for_login` and `google_client_secret_for_login`) |
| `redirect_domain` | empty | Only if the Google sign-in address differs from the one the site is opened on |
| `single_session` | `false` | One sign-in per user (needs D1 or KV) |
| `ip_changed_action` | `false` | Sign out when the IP address changes (needs D1 or KV) |
| `enable_ip_lock` | `false` | Download links work only from the address they were made for |
| `direct_link_protection` | `false` | Direct links open in the site |
| `disable_anonymous_download` | `false` | Direct links need a signed-in visitor |
| `file_link_expiry` | `7` | Days a download link stays valid |
| `enable_password_file_verify` | `false` | Ask for a password in folders holding a `.password` file |
| `enable_cors_file_down` | `false` | Let other websites read file downloads |
| `cors_domain` | `*` | Website allowed by CORS |

Also at the top of the file: `domains_for_dl` (extra download domains, used when `second_domain_for_dl` is true), `blocked_region` (country codes), `blocked_asn` (network numbers), and `crypto_base_key` / `hmac_base_key`. Leave the keys empty to have them derived from your credentials, or set your own: 32 and 64 hex characters (`openssl rand -hex 16`, `openssl rand -hex 32`). Changing them signs everyone out and breaks existing links.

#### uiConfig

| Key | Default | Meaning |
|-----|---------|---------|
| `logo_link_name`, `logo_image` | text | Logo text, or an image URL when `logo_image` is true |
| `favicon`, `poster`, `audioposter` | bundled | Icon, video poster and audio cover URLs |
| `company_name`, `company_link`, `contact_link` | gdi.js.org | Footer and contact button |
| `hide_footer`, `fixed_footer` | `true`, `false` | Footer |
| `display_size`, `display_time`, `display_download` | | Columns and buttons in listings |
| `allow_selecting_files` | `true` | Bulk selection |
| `disable_player`, `disable_video_download`, `disable_audio_download` | `false` | Media pages |
| `render_head_md`, `render_readme_md` | `true` | Show `head.md` / `readme.md` in folders |
| `second_domain_for_dl` | `false` | Serve downloads from `domains_for_dl` |
| `show_quota` | `false` | Storage usage bar |
| `debug_mode` | `false` | Debug panel |

`player_config.player` is `gdi` (default), `videojs`, `plyr` or `dplayer`. When downloads come from another domain and the GDI Player is used, turn on `enable_cors_file_down` on the download Workers too.

</details>

<details>
<summary><b>Sign-in options for manual installs</b></summary>

- **Users in the file** (`Local`): list them in `users_list`.
- **D1** (`login_database: "D1"`): bind a D1 database as `DB` and create the table:

  ```sql
  CREATE TABLE IF NOT EXISTS users (username TEXT PRIMARY KEY, password TEXT NOT NULL, created_at INTEGER NOT NULL DEFAULT (strftime('%s','now')*1000));
  ```

  Passwords in this table and in `users_list` are stored as written, so use ones that are not used anywhere else.
- **KV** (`login_database: "KV"`): bind a namespace as `ENV`, with the username as key and the password as value.
- **Google sign-in:** create an OAuth client of type **Web application** with the redirect URI `https://your-site/google_callback`, and add each allowed email address as a user.
- **Folder passwords:** with `enable_password_file_verify`, a folder containing a `.password` file asks for its contents before listing. It hides the listing of that folder only: search results and links already shared still work, so do not rely on it for secrets.

</details>

<details>
<summary><b>Finding files by Google Drive ID</b></summary>

GDI can automatically find a file or folder by its raw Google Drive ID across all configured drives, without you needing to know which drive it belongs to.

#### `GET /?driveid=GOOGLE_DRIVE_ID`

Searches all configured drives for the given ID and redirects to the file's path in the index.

```
https://your-index.workers.dev/?driveid=1PivBPUBk8Nz6kpQIuJFfa8VeiqQJHoxn
https://your-index.workers.dev/?driveid=1PivBPUBk8Nz6kpQIuJFfa8VeiqQJHoxn&view=true
```

| Parameter | Required | Description |
|-----------|----------|-------------|
| `driveid` | Yes | A raw (unencrypted) Google Drive file or folder ID |
| `view` | No | Set to `true` to open in viewer mode (`?a=view`) |

**Redirect flow:**
1. Tries `findPathById()` on each configured drive in order
2. If found → `302` redirect to `/{driveIndex}:/path/to/item`
3. If not in any drive hierarchy but credentials can access it → `302` redirect to `/fallback?id=...`
4. If not found anywhere → `404` JSON error

#### `GET /findpath?id=GOOGLE_DRIVE_ID`

Same cross-drive search as above but designed for external integrations (used by other apps to resolve a raw Drive ID into a browseable URL).

```
https://your-index.workers.dev/findpath?id=1PivBPUBk8Nz6kpQIuJFfa8VeiqQJHoxn
https://your-index.workers.dev/findpath?id=1PivBPUBk8Nz6kpQIuJFfa8VeiqQJHoxn&view=true
```

Redirect behavior is identical to `/?driveid=` above.

#### `GET /{driveIndex}:findpath?id=GOOGLE_DRIVE_ID`

Like `/findpath` but starts with a specific drive, then falls through to all others if not found.

```
https://your-index.workers.dev/1:findpath?id=1PivBPUBk8Nz6kpQIuJFfa8VeiqQJHoxn
```

Useful when you know the file is likely in drive 1 but want automatic fallback to other drives.

</details>

<details>
<summary><b>API reference</b></summary>

These are the internal POST/GET API endpoints the frontend uses. All paths are relative to your worker URL.

#### `POST /{driveIndex}:/path/to/folder/`
Fetch file listing for a directory.

**Request body (JSON):**
```json
{
  "id": "",
  "type": "folder",
  "password": "",
  "page_token": "",
  "page_index": 0
}
```

**Response (JSON):**
```json
{
  "nextPageToken": "token_or_null",
  "curPageIndex": 0,
  "data": {
    "files": [
      {
        "id": "<encrypted>",
        "name": "file.mp4",
        "mimeType": "video/mp4",
        "size": "104857600",
        "modifiedTime": "2024-01-15T10:30:00.000Z",
        "fileExtension": "mp4",
        "driveId": "<encrypted>",
        "link": "/download.aspx?file=...&expiry=...&mac=..."
      }
    ]
  }
}
```

#### `POST /{driveIndex}:search`
Full-text search.

**Request body (JSON):**
```json
{ "q": "search terms", "page_token": null, "page_index": 0 }
```

**Response:** Same structure as file listing.

#### `POST /{driveIndex}:id2path`
Resolve an encrypted file/folder ID to its path.

**Request body (JSON):**
```json
{ "id": "<encrypted file ID>" }
```

**Response (JSON):**
```json
{ "path": "/0:/folder/subfolder/file.mp4" }
```

#### `GET /download.aspx`
Stream or download a file. For Google Workspace files, uses the Drive export API automatically.

| Parameter | Description |
|-----------|-------------|
| `file` | AES-encrypted file ID |
| `expiry` | AES-encrypted Unix ms expiry timestamp |
| `mac` | HMAC-SHA256 integrity token |
| `ip` | AES-encrypted IP (only when `enable_ip_lock: true`) |
| `inline` | `"true"` to serve inline instead of as attachment |
| `fmt` | Export format extension for Google Workspace files: `pdf`, `docx`, `txt` (Docs), `xlsx`, `csv` (Sheets), `pptx` (Slides). Defaults to `pdf` if omitted. |

#### `GET /{driveIndex}:quota`
Returns storage quota for the drive's Google account. Requires `show_quota: true` in `uiConfig` to be surfaced in the UI (but the endpoint is always available).

**Response (JSON):**
```json
{
  "user": { "displayName": "...", "emailAddress": "..." },
  "storageQuota": {
    "limit": "16106127360",
    "usage": "4831838208",
    "usageInDrive": "1234567890",
    "usageInDriveTrash": "0"
  }
}
```

#### `POST /login`
Authenticate with username/password.

**Request body:** `application/x-www-form-urlencoded` with `username` and `password`.

**Response (JSON):**
```json
{ "ok": true, "redirect": "/" }
// or
{ "ok": false, "message": "Invalid username or password." }
```

#### `GET /logout`
Clears the session cookie and redirects to `/login`.

#### `GET /google_callback`
OAuth callback handler. Exchanges the Google authorization code for an ID token, validates the email against the user list, and sets a session cookie.

#### `GET /findpath`
Cross-drive file/folder lookup by raw Google Drive ID. Searches all configured drives and redirects to the resolved path.

| Parameter | Required | Description |
|-----------|----------|-------------|
| `id` | Yes | Raw (unencrypted) Google Drive file or folder ID |
| `view` | No | `"true"` to redirect to viewer mode |

**Response:** `302` redirect to `/{driveIndex}:/path` (found in drive), `302` to `/fallback?id=...` (accessible via credentials but not in any drive root), or `404` JSON if not found anywhere.

#### `GET /{driveIndex}:findpath`
Same as `/findpath` but starts the search from a specific drive index. Falls through to all other drives if not found in the specified one.

| Parameter | Required | Description |
|-----------|----------|-------------|
| `id` | Yes | Raw (unencrypted) Google Drive file or folder ID |
| `view` | No | `"true"` to redirect to viewer mode |

#### `GET /?driveid=`
Cross-drive lookup starting from the homepage. See [Cross-Drive ID Lookup](#cross-drive-id-lookup).

#### `POST /{driveIndex}:fallback`
Resolve an encrypted file/folder ID from an external source (used by the fallback page to show files/folders that are accessible via credentials but are not rooted in any configured drive).

**Request body (JSON):**
```json
{ "id": "<encrypted ID>", "type": "folder", "page_token": null, "page_index": 0 }
```
- Omit `"type"` (or set to any non-`"folder"` value) to look up a single file
- Include `"type": "folder"` to list a folder's contents

**Response:** File metadata JSON (single file) or listing JSON (folder).

#### `GET /{driveIndex}:findpath` → `POST /{driveIndex}:id2path`
Internal pair used by the search result modal to resolve encrypted IDs to paths.

`id2path` takes `{ "id": "<encrypted>" }` and returns `{ "path": "/0:/folder/file.mp4" }` or `{ "path": null }` (404) if not resolvable.

#### `POST /copy`
Copy a file within Google Drive.

**Request body:** `application/x-www-form-urlencoded`

| Field | Description |
|-------|-------------|
| `id` | Encrypted file ID (as returned by the listing API) |
| `root_id` | Raw Google Drive folder ID where the copy should be placed |

**Response (JSON):** The created file metadata from the Google Drive API, or an error object.

#### `GET /sw.js`
Serves the service worker script for offline support (fetched from CDN). Non-critical — browsing continues normally if this fails.

</details>

---

## Changelog

### v2.6.6

- The README shows correctly on npmjs.com.
- Dates on the settings page read like "27 Dec 2026".

### v2.6.5

- 5 wrong passwords lock the admin or user login for 15 minutes for that visitor.
- "Add my shared drives" reads all your shared drives, not only the first 100, and lets you search and choose which ones to add.
- Settings page: search by name or ID, hide drives from the site, change many drives at once, reorder and sort them, search the settings, download and restore a backup, unlock visitor logins, and a warning about unsaved changes.
- The front page has a drive search when there are more than 8 drives.
- "Add my shared drives" now says when Google Drive is not connected yet.
- When Google refuses a sign in, the message includes Google's reason.

### v2.6.4

- After "Update software" installs a new version, the settings page reloads by itself.

### v2.6.3

- "Open index" on the settings page appears only once setup is done.

### v2.6.2

- Fixed: the loading screen appeared at the bottom left of the page instead of covering it.

### v2.6.1

- New design for every page (header, drive tiles, file lists, file pages, sign-in, settings, popups) with one motion style: a new intro, page transitions, a progress bar, placeholder rows, download feedback and success ticks.
- A loading screen with a spinner while signing in, saving, processing and updating; the page cannot be used twice meanwhile.

### v2.6.0

- One-button install with **Deploy to Cloudflare**, a settings page at `/admin`, and automatic updates.
- Self-hosted GDI Player as the default video player.
- Intro animation on the first page of a visit.
- New icon, poster and audio cover.
- Generator rewritten: runs entirely in the browser.
- CORS option now covers `Range` and preflight requests.
- Better keyboard focus, contrast and touch targets; long drive menus scroll.
- Fixed: `.password` folder protection, an outdated PDF.js setting (CVE-2024-4367), unsanitized Markdown, drive names with apostrophes, stale pages cached by the service worker.
- Removed: Hyperdrive, MongoDB, JWPlayer, unused options and files, and credentials that had been committed.

Older releases are in the git history.

---

## Our sponsors

<div align="center">

**These companies support the project. Thank you!** 💙

<table>
  <tr>
    <td align="center" width="33%" height="120">
      <a href="https://www.browserstack.com"><img src="https://i.imgur.com/UMYceGo.png" alt="BrowserStack" width="230"></a>
    </td>
    <td align="center" width="33%">
      <a href="https://tuta.com"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/tuta-logo.png" alt="Tuta" width="190"></a>
    </td>
    <td align="center" width="33%">
      <a href="https://1password.com"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/1password.png" alt="1Password" width="190"></a>
    </td>
  </tr>
  <tr>
    <td align="center" valign="top"><b><a href="https://www.browserstack.com">BrowserStack</a></b><br>Test websites and apps on real browsers and devices</td>
    <td align="center" valign="top"><b><a href="https://tuta.com">Tuta</a></b><br>Encrypted email and calendar, built around privacy</td>
    <td align="center" valign="top"><b><a href="https://1password.com">1Password</a></b><br>Password manager for people and teams</td>
  </tr>
</table>

<sub>Want to support the project too? <a href="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/work_items">Get in touch</a>.</sub>

</div>

---

## Disclaimer

- This software is provided **as is**, without warranty of any kind. You use it at your own risk. See the [licence](https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/blob/master/LICENSE).
- It is **not** made, endorsed or supported by Google or Cloudflare. Google Drive and Google Workspace are trademarks of Google LLC; Cloudflare and Cloudflare Workers are trademarks of Cloudflare, Inc. Other names belong to their owners.
- Each site is run by the person who installs it. **You** are responsible for what your site shares, who can see it, your visitors' data, and for following the law and the terms of Google and Cloudflare.
- The project hosts no files and has no access to your site, so it cannot remove content from it. Report content to the operator of that site.
- Costs, quotas and account actions by Google or Cloudflare are between you and them.

[Privacy policy](https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/blob/master/privacy/readme.md)

---

## Credits

- Original concept: [maple3142/GDIndex](https://github.com/maple3142/GDIndex) and [yanzai/goindex](https://github.com/yanzai/goindex)
- [Bootstrap](https://getbootstrap.com), [Video.js](https://videojs.com), [Plyr](https://plyr.io), [DPlayer](https://dplayer.diygod.dev), [APlayer](https://aplayer.js.org), [PDF.js](https://mozilla.github.io/pdf.js/), [Marked](https://marked.js.org), [DOMPurify](https://github.com/cure53/DOMPurify)
- [Cloudflare Workers](https://workers.cloudflare.com) and [jsDelivr](https://www.jsdelivr.com)

---

<div align="center">

[⬆ Back to the top](#gdijsorg)

</div>
