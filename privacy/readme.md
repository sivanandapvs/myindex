Privacy Policy
==============

Last updated: December 27, 2026

This policy covers gdi.js.org: the project website, the generator, and the open-source software published under the same name.

The short version
-----------------

The software runs on **your own** Cloudflare account and talks to **your own** Google Drive. The gdi.js.org project runs no server for your installation and receives none of your files, credentials, visitors or statistics. It contains no analytics, advertising or tracking.

Who is responsible for a site
-----------------------------

Each site built with this software is run by the person who installed it. That person decides what is shared and who may see it, and is responsible for the data of the site's visitors. To ask about data on such a site, contact its operator.

Google user data
----------------

The operator connects the software to Google Drive with their own Google OAuth client or service account. The software uses that access only to list, search, preview, stream, download and copy the files in the drives the operator configures, and to show storage usage.

The use of information received from Google APIs adheres to the [Google API Services User Data Policy](https://developers.google.com/terms/api-services-user-data-policy), including the Limited Use requirements. This data is not sold, not used for advertising, not used to train AI models, and not sent to the gdi.js.org project or anyone else.

The operator can remove access at any time at [myaccount.google.com/permissions](https://myaccount.google.com/permissions).

What an installed site stores
-----------------------------

In the operator's Cloudflare account:

- For 15 minutes after a wrong password: the visitor's IP address and the number of wrong attempts, to lock the sign-in after 5 of them.
*   settings, and the admin account (the password is stored only as a salted hash);
*   Google credentials and signing keys, as encrypted Worker secrets;
*   visitor accounts the operator creates, or the email addresses allowed to sign in with Google;
*   only if the operator switches these features on: the current session and IP address of each signed-in user;
*   request logs kept by Cloudflare, according to the operator's Cloudflare settings.

In the visitor's browser:

*   in the operator's browser, the list of their shared drives (names and IDs) from the settings page, until they sign out;
*   a sign-in cookie, and a cookie remembering a chosen folder;
*   local or session storage for preferences such as light or dark theme, playback position and whether the intro has been shown.

The generator
-------------

The generator runs entirely in your browser. Keys you type are sent only to Google, never to the website serving the page. It remembers non-secret choices (such as drive IDs and options) in your browser; "Clear the form" removes them.

Other services
--------------

Pages load code and images from [jsDelivr](https://www.jsdelivr.com/terms/privacy-policy-jsdelivr-net) (which serves the npm packages), and use [Cloudflare](https://www.cloudflare.com/privacypolicy/) and [Google](https://policies.google.com/privacy). Those services receive ordinary request information such as your IP address. Updates are checked at the npm registry. The project website itself is served by a static host that may keep ordinary access logs.

Children
--------

The project is not directed at children under 13 and does not knowingly collect their data.

Changes and contact
-------------------

Changes to this policy are published on this page. Questions: admin@hashhackers.com
