<div align="center">

<a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/banner.svg" alt="gdi.js.org: your Google Drive as a fast website" width="100%"></a>

# gdi.js.org

**Google Drive Index**: a directory listing for Google Drive that runs on **Cloudflare Workers**.<br>
Your own website for My Drive, shared drives and folders, with no server to look after.

[![npm version](https://img.shields.io/npm/v/@googledrive/index.svg?style=for-the-badge&color=3a8cff)](https://www.npmjs.com/package/@googledrive/index)
[![jsDelivr hits](https://img.shields.io/jsdelivr/npm/hm/@googledrive/index?style=for-the-badge&color=1747b5)](https://www.jsdelivr.com/package/npm/@googledrive/index)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c58b.svg?style=for-the-badge)](https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/blob/master/LICENSE)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://gitlab.com/GoogleDriveIndex/Google-Drive-Index)

[**Live demo**](https://gdi-demo.tvui7ymx2crbhdgqa31ipvv14iwdx3t419yw3w8zjdxqcstlmxoqm3hfzv2brpu.workers.dev) · [**Set it up**](#set-it-up-step-by-step) · [**Settings**](#every-setting) · [**Dos and don'ts**](#dos-and-donts) · [**Help**](#troubleshooting) · [**Developers**](#for-developers) · [**Sponsors**](#our-sponsors)

</div>

---

## Contents

1. [What you get](#what-you-get)
2. [Screenshots](#screenshots)
3. [How it works](#how-it-works)
4. [Set it up, step by step](#set-it-up-step-by-step)
5. [After you sign in: the admin panel](#after-you-sign-in-the-admin-panel)
6. [Every setting](#every-setting)
7. [Members and roles](#members-and-roles)
8. [Getting people in](#getting-people-in)
9. [Paid access](#paid-access)
10. [Downloads, limits and the activity log](#downloads-limits-and-the-activity-log)
11. [Updates, backup and recovery](#updates-backup-and-recovery)
12. [Bot check (Turnstile)](#bot-check-turnstile)
13. [Security](#security)
14. [Dos and don'ts](#dos-and-donts)
15. [Troubleshooting](#troubleshooting)
16. [For developers](#for-developers)
17. [Changelog](#changelog)
18. [Our sponsors](#our-sponsors)
19. [Disclaimer](#disclaimer)

---

## What you get

| | |
|---|---|
| 📁 **Many drives, one site** | My Drive, shared drives and single folders. Add all of them or pick a few |
| 🔎 **Search everywhere** | Files on the site, drives and settings in the admin panel |
| 🎬 **Plays in the browser** | Video and audio with the built-in GDI Player (or Video.js, Plyr, DPlayer), plus PDF, images, code, Markdown, Word, Excel and PowerPoint |
| ⬇️ **Downloads** | Direct links that expire, bulk selection, Google Docs, Sheets and Slides export |
| 🔐 **Private by default** | Sign-in with a password or with Google, and a 15-minute lock after 5 wrong passwords |
| ⚙️ **No code** | Everything is set on the `/admin` page, which you can move to an address of your own |
| 👥 **Members and roles** | View-only, per-drive and per-file-type access, a signup window, and an owner who signs in with Google |
| ⬆️ **Uploads** | From a device or from a link, in parts, so Cloudflare's 100 MB request limit does not cap the file size |
| 💬 **Telegram** | Reports and alerts, “Message the admin” with files, and two-way chat with signed-in users |
| 🔔 **Notifications** | Web push with text, pictures and buttons, now or scheduled |
| 🛡️ **Bot checks** | Turnstile on sign-in, and an optional browser check before the site |
| 🔄 **Updates itself** | Once a day it checks for a newer release and keeps your settings. You can roll back |
| 🔗 **Public links** | Share a file or folder without sign-in, with an end date, a browser limit and a password |
| 🗑️ **Delete and convert** | Both off until you switch them on: delete to the Drive trash with undo, and convert files in the browser |
| 🔑 **Two-factor and passkeys** | For you and for your members |
| 📱 **Phone friendly** | Light and dark themes, and a settings page for every visitor |

---

## Screenshots

Taken from the site itself with made-up files.

### On a computer

<table>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/home-desktop.jpg" alt="Your drives on a computer" width="100%"></a><br><sub>Your drives</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/gallery-desktop.jpg" alt="Gallery view on a computer" width="100%"></a><br><sub>Gallery view</sub></td></tr>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/audio-desktop.jpg" alt="Music on a computer" width="100%"></a><br><sub>Music</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/settings-desktop.jpg" alt="Settings on a computer" width="100%"></a><br><sub>Settings</sub></td></tr>
</table>

### On a phone

<table>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/folder-mobile.jpg" alt="A folder on a phone" width="100%"></a><br><sub>A folder</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/video-mobile.jpg" alt="Video on a phone" width="100%"></a><br><sub>Video</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/miniplayer-mobile.jpg" alt="Keeps playing while you browse on a phone" width="100%"></a><br><sub>Keeps playing while you browse</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/search-mobile.jpg" alt="Search with filters on a phone" width="100%"></a><br><sub>Search with filters</sub></td></tr>
</table>

<details>
<summary><b>All pages on a computer</b></summary>

<table>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/folder-desktop.jpg" alt="A folder on a computer" width="100%"></a><br><sub>A folder</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/search-desktop.jpg" alt="Search with filters on a computer" width="100%"></a><br><sub>Search with filters</sub></td></tr>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/recent-desktop.jpg" alt="Recently added on a computer" width="100%"></a><br><sub>Recently added</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/video-desktop.jpg" alt="Video on a computer" width="100%"></a><br><sub>Video</sub></td></tr>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/miniplayer-desktop.jpg" alt="Keeps playing while you browse on a computer" width="100%"></a><br><sub>Keeps playing while you browse</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/photo-desktop.jpg" alt="Photos on a computer" width="100%"></a><br><sub>Photos</sub></td></tr>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/pdf-desktop.jpg" alt="PDF on a computer" width="100%"></a><br><sub>PDF</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/slides-desktop.jpg" alt="PowerPoint on a computer" width="100%"></a><br><sub>PowerPoint</sub></td></tr>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/sheet-desktop.jpg" alt="Excel on a computer" width="100%"></a><br><sub>Excel</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/document-desktop.jpg" alt="Word on a computer" width="100%"></a><br><sub>Word</sub></td></tr>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/code-desktop.jpg" alt="Text and code on a computer" width="100%"></a><br><sub>Text and code</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/login-desktop.jpg" alt="Sign in on a computer" width="100%"></a><br><sub>Sign in</sub></td></tr>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/admin-login-desktop.jpg" alt="Admin sign in on a computer" width="100%"></a><br><sub>Admin sign in</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/settings-drives-desktop.jpg" alt="Choosing drives on a computer" width="100%"></a><br><sub>Choosing drives</sub></td></tr>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/settings-security-desktop.jpg" alt="Security on a computer" width="100%"></a><br><sub>Security</sub></td></tr>
</table>

</details>

<details>
<summary><b>All pages on a phone</b></summary>

<table>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/home-mobile.jpg" alt="Your drives on a phone" width="100%"></a><br><sub>Your drives</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/gallery-mobile.jpg" alt="Gallery view on a phone" width="100%"></a><br><sub>Gallery view</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/recent-mobile.jpg" alt="Recently added on a phone" width="100%"></a><br><sub>Recently added</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/audio-mobile.jpg" alt="Music on a phone" width="100%"></a><br><sub>Music</sub></td></tr>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/photo-mobile.jpg" alt="Photos on a phone" width="100%"></a><br><sub>Photos</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/pdf-mobile.jpg" alt="PDF on a phone" width="100%"></a><br><sub>PDF</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/slides-mobile.jpg" alt="PowerPoint on a phone" width="100%"></a><br><sub>PowerPoint</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/sheet-mobile.jpg" alt="Excel on a phone" width="100%"></a><br><sub>Excel</sub></td></tr>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/document-mobile.jpg" alt="Word on a phone" width="100%"></a><br><sub>Word</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/code-mobile.jpg" alt="Text and code on a phone" width="100%"></a><br><sub>Text and code</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/login-mobile.jpg" alt="Sign in on a phone" width="100%"></a><br><sub>Sign in</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/admin-login-mobile.jpg" alt="Admin sign in on a phone" width="100%"></a><br><sub>Admin sign in</sub></td></tr>
<tr><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/settings-mobile.jpg" alt="Settings on a phone" width="100%"></a><br><sub>Settings</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/settings-drives-mobile.jpg" alt="Choosing drives on a phone" width="100%"></a><br><sub>Choosing drives</sub></td><td align="center" valign="top"><a href="https://gdi.js.org/"><img src="https://gitlab.com/GoogleDriveIndex/Google-Drive-Index/-/raw/master/images/screenshots/settings-security-mobile.jpg" alt="Security on a phone" width="100%"></a><br><sub>Security</sub></td></tr>
</table>

</details>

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
2. Use the template **Edit Cloudflare Workers**, and add the permission **Account → Turnstile → Edit** (for the bot check on the sign-in pages).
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
   - Authorized redirect URI: `https://your-site/google/callback`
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

Add your drives (see below), check the settings, and press **Process** (which also sets up the [bot check](#bot-check-turnstile)). The Worker saves your settings into itself and stores secrets as Cloudflare secrets, which are never shown again. Press **Open index**: your site is ready. 🎉

### Optional: your own domain

Cloudflare dashboard → your Worker → **Settings** → **Domains & Routes** → **Add** → **Custom domain**. Then add `https://your-domain/google/callback` to the redirect URIs in Google Cloud.

---

## After you sign in: the admin panel

The menu shows one part of the settings at a time. The search box at the top finds any setting or drive, in whichever part it is.

The panel opens only from its address: `/admin`, or a name you choose under **Security → Panel address**, after which `/admin` stops answering. The site links to it nowhere, so write it down. Lost it? Delete the secret `GDI_ADMIN` in Cloudflare and `/admin` comes back.

**Settings** in the site menu is a different page, `/settings`, for every visitor: theme, list or gallery view, what this browser has saved (and clearing it), and signing in or out. A signed-in member finds everything of their own there too: profile, email, password, two-factor and passkeys, Telegram, activity, and deleting the account. The admin, and members who manage users or notifications, also get an **Admin panel** button there.

While nobody but you can sign in (no members, no signup, no paid access, no access requests), a private site shows visitors only “This is a private website. No Login is available.” Sign in on the panel and **Open index** takes you in.

### Adding drives

| You want to | Do this |
|---|---|
| Add **all** shared drives | **Find from my shared drives** → **Select all** → **Add** |
| Add only **some**, say 50 | **Find from my shared drives** → **Select first** 50 → **Add** |
| Add **particular** ones | Search by name or ID in that list, tick them, **Add** |
| Add drives from **your own list** | **Import a list of IDs** → paste IDs or links (or `ID NAME` per line to set the names), or choose a `.txt` file → **Find and add** |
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
| **Open site** | With “Require sign-in” off: anyone can look around, signing in is needed to download |
| **Owner’s Google addresses** | These accounts sign in to Settings with Google and can do everything |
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
| **Sign in with Google** | For visitors. Uses the same redirect URI, `https://your-site/google/callback`. Add the allowed addresses under Members |
| **One sign-in per user** | A new sign-in ends the old one |
| **Sign out on IP change** / **tie links to IP** | Stricter, but annoying on mobile networks |
| **File links need sign-in** | Also breaks external players and download managers |
| **Direct link protection** | Opening a link directly shows a page instead of the file |
| **Link expiry** | How many days a download link works |
| **Blocked countries / networks** | Two-letter codes and ASN numbers |
| **Folder passwords** | Folders with a `.password` file ask for it |
| **Debug panel** | For finding problems. Leave it off |
| **Details panel** | Dates, checksums and camera information on file pages |
| **Short links** | One `/s/…` link per file, with an open counter; delete them in Settings |
| **Browser check** | A short automatic check before the site, asked once in 30 days. File links are not checked |
| **Uploads** | Signed in as admin you can always upload. Who else may upload is set by their role; here you set the largest file and the part size. Needs sign-in |
| **Push notifications** | Visitors subscribe with a bell button. Sent 10 a minute by the cron job. Not yet on iPhone |
| **Telegram** | Bot token and chat ID, then choose what is reported. For the chat, answer with Telegram's **Reply**; other messages are dropped |
| **Email** | Your [Resend](https://resend.com) API key, from address and name, optional reply-to, and where to send. Same reports as Telegram, chosen separately. “Message the admin” files up to 5 MB are attached. The free plan sends 100 a day |
| **Ask for access** | A form at `/request`. You approve or refuse in Settings or on Telegram |
| **Sell access** | Plans with a price and length, paid by Razorpay or PayPal. See [paid access](#paid-access) |
| **Activity log** / **Download counter** | See [downloads and limits](#downloads-limits-and-the-activity-log) |

---

## Members and roles

Under **Members** in Settings. No **Process** needed. See [when changes count](#when-changes-count).

**Add people** one per line: a Google address (they use “Sign in with Google”) or `name:password`. Give each a role and, if you like, an end date. You can change the role, switch someone off or delete them at any time. Users and Google addresses you had before are moved here the next time you press **Process**.

| Role | Can |
|---|---|
| **Owner** | Everything. That is your admin account and the owner’s Google addresses |
| **Manager** | Download, upload, share, manage members (not other managers) and send notifications |
| **Member** | Download and share |
| **Viewer** | See names and details only: no previews, no downloads |
| **Public** | What visitors see on an open site; names and details only unless you allow more |

You can change these and add your own. For each role: download and preview, sharing, uploads, which **drives**, which **kinds of files** (images, video, audio, documents, archives, other), and **links that work only in their signed-in browser**.

- **Signup window:** open it for some hours and people make their own account at `/signup`, with the role you choose. Closed the rest of the time.
- **Open site:** switch “Require sign-in” off and “Open site” on, then press **Process**: visitors look around, and sign in to download.
- **Browser-bound links** stop download managers and pasted links for that role, which stops casual copying, not a determined person.
- A link already given out keeps working until it expires, even after a role is changed.
- Roles control the site. They do not change who can open the files in Google Drive itself.
- After **rolling back** to a version without roles, people added here cannot sign in until you update again.

### When changes count

To save database reads, members, roles and the signup window are written into the Worker’s code (without passwords). That happens at the daily run, or when you press **Update code now** in Settings, which appears whenever something is waiting. You also get one Telegram or email note.

| Counts at once | Counts after the code is updated |
|---|---|
| New members and signups | A role changed, switched off or deleted, for a browser already signed in |
| Signing in (a removed person cannot sign in again) | Changes to what a role may see or download |
| Uploading and managing members or notifications | The “Create an account” link on the sign-in page (`/signup` itself works at once) |

**Removing someone in a hurry?** Press **Update code now** afterwards.

---

## Getting people in

| Way | How it works |
|---|---|
| **You add them** | Under **Members**: a Google address, or `name:password` |
| **Invitation** | A link, emailed if email is set up. They choose a password. Works once, for 7 days |
| **Signup window** | `/signup` is open only for the hours you choose |
| **Ask for access** | `/request`: they leave a name and address; you approve with a role, or refuse |
| **Payment** | `/join`: see below |

**Forgot password** (`/forgot`, needs email set up): a link that works once, for 30 minutes. The page gives the same answer whether or not the account exists.

---

## Paid access

> [!WARNING]
> **New, and tested only against stand-in payment servers, never with real money.** Try a payment yourself (test keys first) before you offer it, and report anything wrong. Sell only what you have the right to share: payment companies close accounts that do not.

Under **Payments** in Settings, tick **Sell access**, write your plans and add Razorpay, PayPal or both, then press **Process**.

```text
Monthly | 30 | 99 INR | member
Yearly  | 365 | 999 INR | member
Global  | 30 | 5 USD | member
Forever | 0 | 2999 INR | member
```

Each line is **name | days | price | role**. `0` days means for good. A plan cannot give a role that manages the site.

- **Razorpay:** Dashboard → Account & Settings → API Keys. It also takes UPI.
- **PayPal:** [developer.paypal.com](https://developer.paypal.com) → Apps & Credentials. Not offered for INR plans. Tick test mode with sandbox keys.

**What the buyer does:** opens `/join`, picks a plan, chooses a name and password, pays. Paying again with the same name adds time on top of what is left.

**How a payment is trusted:** the Worker asks Razorpay or PayPal whether that order was paid, for that amount. What the browser says on the way back counts for nothing, and each order is credited once. A buyer who pays and closes the page is picked up by the daily run.

**Not built:** refunds, subscriptions that renew by themselves, invoices and taxes. Refund in the Razorpay or PayPal dashboard, then remove or shorten the member here.

---

## Public links, deleting, search and converting

All of these are off until you switch them on under **Settings**.

**Public links** (Security → Public links): a link to one file or folder that opens without signing in. Each has an end date or none, a limit on how many browsers may open it, and an optional password. Opening it leaves a key in that browser, and the link keeps working there until it ends or you remove it under **Public links**. Removing it, switching the feature off, or taking the maker's right away closes it at once.

**Deleting** (Uploads → Deleting): files, folders, or both, to the Drive trash with **Undo**, and optionally for good. Deleting a shortcut leaves its target. The Google account you connected needs Content manager or above on a shared drive (Manager to delete for good).

**Search** asks Google once, across all drives. With many drives Google may answer only in part, and the page says so. With **Deep search** switched on (Site), a second button searches each listed drive on its own, several at a time, with a **Stop** button. “Search inside files too” also looks at the text of documents.

**Convert** (Uploads): pictures, PDFs, documents, sheets, sound and zips are converted in the browser, then saved to the device or uploaded back.

**Saved lists:** browsers keep folder lists and search results for 10 minutes (change it, or set 0, under Settings → Uploads). Visitors can clear it from the menu or the settings page.

## Downloads, limits and the activity log

- **A download is counted once** per file and connection. A download manager taking a file in many pieces is one download. Small “how big is it?” requests, previews and thumbnails are not counted. The same file from a new address counts again.
- **Files a day:** each role may have a limit. Files already taken on that connection can be taken again.
- **Download counter:** shows on file pages how many addresses have taken a file.
- **Activity log:** sign-ins, downloads and account changes, kept 90 days. Search (the newest 3,000 entries), export as CSV, and see the most downloaded files.

---

## Updates, backup and recovery

- **Updates:** once a day the Worker checks npm for a newer release of the same major version and installs it, keeping your settings. Press **Update software** to check now, or switch automatic updates off.
- **Roll back:** under **Software update**, choose any release back to 2.6.0. Automatic updates are switched off and stay off until you turn them on. Versions before 2.6.9 install the newest release when you press **Process**. **Update software** brings you forward.
- **Backup:** **Download backup** saves drives and settings to a file, without passwords, keys or tokens. **Restore from file** loads it; then press **Process**.
- **Change the Cloudflare token:** edit the `CF_API_TOKEN` secret in the Cloudflare dashboard. The site cannot show or change it.
- **Forgot the admin password:** delete the `GDI_ADMIN` secret in the Cloudflare dashboard, then sign in with the deploy-page name and password again.
- **Locked out after wrong passwords:** wait 15 minutes. **Unlock visitor logins** in the admin panel frees your visitors.

---

## Bot check (Turnstile)

[Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/) is a free check against programs that guess passwords or make accounts. **Every sign-in and sign-up asks for it**: the name and password forms, Sign in with Google (yours and your visitors’), signup, invitations, password reset, access requests and payments. There is no switch.

It is invisible: visitors see and click nothing. Cloudflare asks sites that use it this way to mention its [Turnstile privacy policy](https://www.cloudflare.com/turnstile-privacy-policy/) in their own.

It is set up when you press **Process**. Your API token needs **Account → Turnstile → Edit** ([API tokens](https://dash.cloudflare.com/profile/api-tokens) → your token → **Edit**). The widget is made in your Cloudflare account, with no keys to copy.

**Good to know**

- It applies to the address you pressed **Process** on. After adding a custom domain, open Settings there and press **Process** again. **Until then, sign-in works on that address without the check.**
- Without the token permission, setup still finishes, a message says the check is not on, and sign-in works without it.
- Signup, payments, access requests and messages to the admin stay **closed** without it.
- A failed check is not counted as one of the 5 wrong passwords.
- **Locked out by the check?** In the Cloudflare dashboard, delete the Worker secret `GDI_ADMIN`. The admin page then opens with the name and password from the deploy page, without the check, and asks you to create the account again.

---

## Security

### What protects what

| | Protection |
|---|---|
| Google, Telegram, email and payment keys | Worker secrets. Write-only: the site can use them and never shows them |
| Names, addresses, messages, notifications, requests, logs | Encrypted (AES-256-GCM) before they reach the database, with a key kept in a secret |
| Passwords | Hashed (PBKDF2), then the hash is encrypted with that key |
| File and folder IDs | Never sent to the browser as they are: links carry encrypted tokens |
| Guessing | Turnstile, and 5 wrong passwords lock that address out for 15 minutes |
| Payments | Confirmed with the provider by the Worker |

The encryption happens inside your Worker. It is **not end-to-end**: the Worker, and so whoever controls your Cloudflare account, can read everything. Chat messages also pass through Telegram, which is what lets you reply from your phone, and are readable there.

**Quantum computers:** AES-256 data stays strong. The key behind download links and sessions has 128 bits of randomness, a smaller margin. Push notifications use the web’s standard elliptic-curve encryption, which is not post-quantum.

### Two-factor and passkeys

The admin (under **Settings → Security**) and members (under **Settings** in the site menu) can add an authenticator app with 8-digit codes and recovery codes, or a passkey. **Sign in with a passkey** is offered once at least one passkey is saved. Lost both the device and the recovery codes? Delete the secret `GDI_ADMIN` in Cloudflare and create the admin account again.

**Passwordless (admin).** Once you have a passkey, or your Google address is an owner, **Account → Passwordless** switches your password off: only those two sign you in. If both are removed the password works again, and deleting the secret `GDI_ADMIN` always gets you back.

### If something is taken over

**Your admin account** (password, or an owner’s Google account). The intruder can:

- read the member list and the activity log, with names and addresses, and add, change or delete members;
- open the site to everyone, change drives, and see and share every file the site lists;
- point Telegram and email reports to themselves, and so receive new chat messages and access requests;
- **replace your payment keys with theirs, so that money goes to them**;
- send notifications to your subscribers, roll back to an older version, or change your admin password and lock you out.

They **cannot** read your saved keys or tokens, see passwords, change the Cloudflare token, or put their own code in the Worker.

*What to do:* in the Cloudflare dashboard delete the secret `GDI_ADMIN` (this ends every admin session), create the account again, then check the payment, Telegram and email settings, owner addresses, members and drives. Delete the secret `GDI_SECRETS` only if you accept losing the encrypted data: nothing can read it afterwards.

**Your Cloudflare account or API token:** everything. Code, secrets and database are all there. Use two-factor sign-in on Cloudflare. The “Edit Cloudflare Workers” token can change every Worker in that account, so prefer an account that holds only this.

**Your Google account or refresh token:** your Drive itself. Remove the app’s access in your Google account.

**The database alone** (an exported copy): names, addresses and messages are unreadable. Readable: file names in download records, roles, dates, amounts paid, and which rows belong to the same person.

**This project’s npm package:** installs with automatic updates on would take the bad release. This is the largest trust you place in the project. Switch automatic updates off if you would rather read each release first. The site’s scripts and styles also come from jsDelivr.

### Known gaps

- Members cannot switch their password off; the admin can. The owner's Google sign-in does not ask for the admin's second step. Versions before two-factor and passkeys do not ask for them, so rolling back drops that protection.
- Password hashing uses 10,000 rounds, fewer than recommended, because the free plan allows little CPU time. Use long passwords.
- A download link works for whoever holds it until it expires, unless the role ties links to the browser.
- Roles control the site. They do not change who can open the files in Google Drive itself.
- Deleting `GDI_SECRETS` makes the encrypted data unreadable for good. The backup file does not contain members.
- Rolling back to 2.6.9 or earlier: members added here cannot sign in, and chat history and notification subscribers cannot be read until you update again.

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
| Upload, rename or delete files from the site | ❌ | Not built: it lists, searches, plays and downloads |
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
- **Google sign-in:** create an OAuth client of type **Web application** with the redirect URI `https://your-site/google/callback`, and add each allowed email address as a user.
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
        "link": "/f/<token>/file.mp4"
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

#### `GET /f/{token}/{file name}`
Stream or download a file. For Google Workspace files, uses the Drive export API automatically.

The token holds the file ID, the last day the link works and, with `enable_ip_lock`, a fingerprint of the visitor's IP address, sealed with AES-GCM. The file name is only for players and download managers. A file has the same link all day, so browsers can keep it.

| Parameter | Description |
|-----------|-------------|
| `thumb` | `"1"` for the small preview picture |
| `inline` | `"true"` to serve inline instead of as attachment |
| `fmt` | Export format extension for Google Workspace files: `pdf`, `docx`, `txt` (Docs), `xlsx`, `csv` (Sheets), `pptx` (Slides). Defaults to `pdf` if omitted. |

#### `GET /s/{code}`
A short link, when "Offer short links" is switched on in the settings. Redirects to the file's `/f/` link.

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

#### `GET /google/callback`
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

#### `GET /sw.js`
Serves the service worker script for offline support (fetched from CDN). Non-critical — browsing continues normally if this fails.

</details>

---

## Changelog

### Not released yet

- **Passwordless admin:** switch your password off once a passkey or owner Google sign-in is set up.
- **Photos:** zoom in and out by buttons, wheel, pinch or double tap. A tap or click leaves only the photo on screen. The next and previous photo, and song, are fetched ahead.
- **Your own logo** (Settings → Site), with an optional watermark of it behind every page. The shipped one is `assets/logo.svg`.
- **SEO** (Settings → SEO): a switch that lets search engines list the site (off by default), description, Open Graph and Twitter tags added for you, verification codes for Google, Bing and others, your own meta tags, `robots.txt` with switches to keep out all robots or AI crawlers, and a sitemap. Admin and account pages are always kept out.
- **Folder-only access**: add a folder under Drives and give a role just that folder; its people cannot reach anything above or beside it. Fixes: a shortcut inside the folder could download a file outside it by its path, `findpath` could reveal outside names, and deleting such a role turned its people into viewers of every drive.
- **Changing a password signs out the other browsers**, whether the member, the admin or a reset link changed it.
- **Install as an app** (PWA): phones and computers can put the site on the home screen, with the site’s name and logo; a switch under Settings → Site.
- **Continue watching and Favourites** on the home page, kept in the visitor’s browser, apart for each account. Star any file or folder.
- **Next episode**: when a video ends, the next one in its folder starts after 8 seconds (can be cancelled or switched off).
- **New folder, rename and move** from the site (Settings → Uploads, and the role’s right for it; off to start with).
- **WebDAV** at `/dav/` (Settings → Site, off to start with): TVs, VLC, Kodi and file apps read the drives, each person with an app password made on their Settings page. Read only; role limits and folder-only access apply, and password-protected folders stay closed.
- **23 languages besides English** for the visitor pages: ten Indian (Hindi, Bengali, Marathi, Telugu, Tamil, Gujarati, Urdu, Kannada, Malayalam, Punjabi) and Chinese (simplified), Spanish, Arabic, French, Portuguese, Russian, Indonesian, German, Japanese, Turkish, Korean, Vietnamese and Italian. Chosen by the browser’s language, a site default (Settings → Site), or each visitor’s own choice; only the one in use is loaded, and Arabic and Urdu read right to left. The admin panel stays in English.
- **Past searches** are kept in your browser and offered under the search box.
- **Settings panel and your own Settings page** redesigned: a grouped menu and clear sections.
- Browsers no longer offer saved passwords on search and other boxes that are not for signing in.
- **GDI Player gestures:** double tap or click seeks 10 seconds (no longer full screen), press and hold plays at 0.5× on the left and 2× on the right, and in full screen a swipe on the left changes brightness.
- **Google sign-in buttons** follow Google’s branding.
- **Bot check** is now invisible. On a site already set up, press **Process** once to switch it over.

### v2.7.0

- **A settings page for visitors** at `/settings`, a panel address you can change from `/admin`, and a plain “private website” page while nobody else can sign in.
- **Public links** to a file or folder without sign-in, with end date, browser limit and password.
- **Delete** files and folders, with trash, undo and delete for good.
- **Search** says when it is incomplete; optional deep search, drive by drive; filter within results; shortcuts are found.
- **Convert** files in the browser and upload the result.
- **Two-factor sign-in and passkeys**, a rollback link after a bad update, Telegram alerts for members, and their account on the settings page.
- **Clearer upload errors**, saved lists in the browser, shorter breadcrumbs and one action menu per row on small screens.
- **Phones:** the header buttons are behind one menu button, so search has room. The storage bar is as wide as the page.
- **Paid access** through Razorpay or PayPal (not yet tried with real money).
- **Personal details are encrypted** in the database.
- **The bot check is on every sign-in and sign-up,** Google included.
- **Invitations, forgotten passwords and access requests.**
- **Downloads** counted once per file and connection, daily limits by role, and an activity log.
- **Email reports** through your own Resend account.
- **Fewer database reads:** members and roles are written into the Worker at the daily run, or with **Update code now**.
- **Members and roles:** view-only, per-drive and per-file-type access, custom roles, end dates, a signup window, managers, links tied to the browser, an open site with sign-in to download, and Google sign-in for the owner.

### v2.6.9

- **Uploads** from a device or a link, sent in parts, with a size limit for users.
- **Telegram:** sign-in, update, problem, upload and daily reports; “Message the admin” with photos and files; two-way chat with signed-in users.
- **Push notifications** with pictures and buttons, sent now or scheduled.
- **Settings in parts,** with a menu and a search across all of them.
- **Roll back** to an earlier release, back to 2.6.0.
- **New file links** (`/f/…`) and optional short links (`/s/…`). **Old `download.aspx` links no longer work.**
- Optional **browser check** against scraping scripts, with Turnstile if it gets stuck.
- **Details panel** on file pages: size, dates, checksums, camera information.
- Picture slider that loops, and a music playlist of the whole folder that loops.
- Loading screens with progress for large pictures, videos and documents.
- Fixed: a video or song that keeps playing was placed wrongly (2.6.6 to 2.6.8); PowerPoint scrollbars; “Last check” after pressing Process.

### v2.6.8

- Screenshots of the site on a computer and a phone, in the README.
- Fixed: on the admin sign-in page the bot check box touched the password box.

### v2.6.7

- The bot check (Turnstile) can be switched on or off beside the **Process** button.
- The README explains the bot check, and the API token help names the permission it needs.

### v2.6.6

- The README shows correctly on npmjs.com.
- Dates on the settings page read like "27 Dec 2026".
- The front page shows drives as a list, with a button to switch to tiles. The choice is remembered.
- Fixed: the drive search on the front page touched the drive tiles.
- Slim scrollbars in the site's colours.
- Music and videos keep playing while you browse: a video shrinks to a corner, a song becomes a bar at the bottom. Click it to go back.
- New audio player with a song list, shuffle, repeat, speed and lock-screen controls.
- View files on the site: PDF (all pages, loaded as you scroll), text and code, Markdown, CSV, Word, Excel, PowerPoint, Google Docs, and HTML in a safe preview that runs no scripts.
- Search: filter by type and date, sort, and search inside files.
- Recently added page, gallery view for folders, Drive shortcuts (to files and folders inside your listed drives), and a WhatsApp share button beside Download.
- Videos and long recordings continue where you stopped.
- Bot check on the sign-in pages (Cloudflare Turnstile), set up by itself when you press Process.
- One Google redirect URI for everything: `/google/callback`. **If you set up before, add it to your OAuth client** and remove the old ones.
- **Security fix:** an HTML or SVG file opened with `inline=true` could run scripts on your site.
- Better layout on phones.
- **Security fix, update soon:** encryption is now authenticated (a signed-in session could be forged before); files outside the listed drives can no longer be opened or searched; the storage bar no longer reveals the owner's email; the unused `/copy` address is removed. Updating signs everyone out once and ends old download links.
- Add many drives at once: paste a list of drive IDs or links, or import a `.txt` file, and the names are looked up. Lines like `ID NAME` use your own names.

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

[Privacy policy](https://gdi.js.org/privacy/) · [Terms of use](https://gdi.js.org/terms/)

---

## Credits

- Original concept: [maple3142/GDIndex](https://github.com/maple3142/GDIndex) and [yanzai/goindex](https://github.com/yanzai/goindex)
- [Bootstrap](https://getbootstrap.com), [Video.js](https://videojs.com), [Plyr](https://plyr.io), [DPlayer](https://dplayer.diygod.dev), [mammoth](https://github.com/mwilliamson/mammoth.js), [SheetJS](https://sheetjs.com), [pptx-preview](https://www.npmjs.com/package/pptx-preview), [PDF.js](https://mozilla.github.io/pdf.js/), [Marked](https://marked.js.org), [DOMPurify](https://github.com/cure53/DOMPurify)
- [Cloudflare Workers](https://workers.cloudflare.com) and [jsDelivr](https://www.jsdelivr.com)

---

<div align="center">

[⬆ Back to the top](#gdijsorg)

</div>
