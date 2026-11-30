# Shop Page Template

A shoppable finds page you own. Post a photo, list everything in it with your links, and people tap the photo to shop.

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/YOUR-GITHUB-NAME/YOUR-REPO-NAME)

## Set it up

1. Click **Deploy to Netlify** above and sign in (or sign up free) with GitHub.
2. When it asks for **ADMIN_PASSWORD**, type the password you'll use to edit your page.
3. Click **Save & Deploy** and wait about two minutes.
4. Open your new site, add `/admin` to the end of the address, and log in with your password.
5. Tap **Page settings** to add your name, color and cover photo, then tap **Add a look**.

## What's inside

| Path | What it does |
| --- | --- |
| `public/shop.html` | The page itself (`index.html` is an identical backup copy) |
| `netlify/functions/page.mjs` | Serves the page with your name and cover photo in link previews |
| `netlify/functions/data.mjs` | Sends the page its looks and settings |
| `netlify/functions/login.mjs` | Checks your owner password |
| `netlify/functions/save.mjs` | Saves settings and looks, and deletes looks |
| `netlify/functions/upload.mjs` | Stores your photos |
| `netlify/functions/img.mjs` | Shows your photos |
| `netlify/lib/shop.mjs` | Shared helpers for the functions above |

Looks, settings and photos are saved in Netlify Blobs, Netlify's built-in storage, so there's no database to set up.

## Change your password

In Netlify, open your project, go to **Project configuration**, then **Environment variables**, and edit **ADMIN_PASSWORD**. Then go to **Deploys** and click **Trigger deploy** so the new password takes effect.
