# Exc Log

An offline workout tracker for Android. It installs from Chrome like an app, keeps all data on your phone, and starts with your history from the Google Sheet (16 workouts, 31 Oct – 27 Nov 2026).

## Put it on GitHub Pages (about 5 minutes)

1. On github.com, click **+ → New repository**. Name it `exc-log`, set it to **Public** (free Pages needs a public repo), and click **Create repository**.
2. On the new repo page, click **uploading an existing file**. Drag in **everything inside this folder**: `index.html`, `app.js`, `seed.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, `README.md` and the `icons` folder. Click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. Wait a minute, then refresh. Your link appears at the top: `https://YOUR-USERNAME.github.io/exc-log/`.

## Install on your Android phone

1. Open the link in **Chrome**.
2. Tap **⋮ → Add to Home screen → Install**.
3. Open it once while online. After that it works with no internet.

## Updating the app later

Change the files on GitHub, then open `sw.js` and bump `VERSION` (for example `zellige-v1.0.1`). Next time you open the app online, it shows **"A new version is ready → Update"**. Your workout data is not touched by updates.

## Exercise notes (the ? button)

- Every exercise has a **?** button. It shows what the exercise is, how to do it step by step, cautions to avoid injury, and tutorial links.
- The built-in notes for your 61 exercises are in `guides.js` and work offline.
- Tutorial links open a YouTube search and a web search for that exercise, so they never go dead.
- **For your own exercises or edits:** tap **?** → **Edit notes**, or edit the exercise in More → Exercises, and open **Description, steps & tutorial links**. Write the description, one step per line, one caution per line, and links as `Title | https://…`. Your notes are saved with the exercise, included in backups, and override the built-in ones. **Reset to the built-in notes** undoes your edits.

## Your data

- Everything is saved in Chrome's storage on your phone, with no account and no server.
- **More → Export backup** saves a `.json` file to Downloads, and **Import backup** restores it. Do this every week or two. Clearing Chrome's site data or uninstalling deletes the log.
- **Export as spreadsheet (CSV)** gives one row per set for Google Sheets.

## How the sheet was imported

- `36 / 3` means 36 total reps over 3 sets, split as evenly as possible (12·12·12, and 34/3 becomes 12·11·11).
- Rising loads like `15-17.5-20` become one weight per set.
- Drop sets (for example `33 + 22 lbs ; (24 + 12) / 3`) become sets with a drop row.
- Straight bar curls and alternating dumbbell curls are logged as a superset.
- The column with no date is assumed to be **24 Nov**, and `21 / 11 / 29` is read as **21 Nov 2026**.
- Each imported entry keeps the original sheet text, shown in the app.
- Full list in `seed.js`.

## Timers on Android

The workout timer and rest timer use real clock time, so they stay correct if you switch apps. During a workout the app keeps the screen on, and rest ends with a beep and a vibration. A locked phone pauses web apps, so with the screen locked the alert waits until you unlock. The countdown is still correct.
