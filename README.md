# Dads and Dunks website

The whole site is one scrolling page:

1. **Top:** logo, show description, listen-on buttons
2. **Latest episode:** video (or audio) and summary
3. **Episodes:** every episode, newest first. Tap one to read about it and listen.
4. **Wolf Wise Stat of the Week**
5. **Sponsors:** plus "Advertise with us"
6. **Events:** live show placeholder
7. **Contact:** email, in the footer

It's built with a free tool called Astro, which turns the files in this folder
into a plain web page.

## What updates itself

Every time the site is built, it reads the podcast RSS feed (Spotify for
Creators) and the YouTube channel feed.

- **Summaries:** each one is the first 2–3 sentences of the show notes you
  write when you publish the episode. To change a summary, edit the show notes
  in Spotify for Creators.
- **Players:** if an episode is on YouTube with the same title, the site shows
  the video. Otherwise it shows an audio player. YouTube Shorts are ignored.

## What you update by hand

Everything is in **one file: `src/data/site.json`**. Open it in Notepad, change
the words between the quote marks, and save. Keep the quote marks and commas.

| To change | Look for |
|---|---|
| Stat of the Week (weekly) | `"stat"` |
| Sponsors | `"sponsors"`. Move an old sponsor from `"current"` to `"past"`. |
| Live show details and ticket link | `"event"` |
| Listen-on buttons | `"platforms"` |
| Helping the Pack organization | `"helpingThePack"` |
| Show description, email | the top of the file |

Colors and fonts are in `src/styles/global.css`. The logo is `public/logo.png`.

## Preview on this computer

Open PowerShell in this folder and run:

```powershell
npm run dev
```

Then open http://localhost:4321 in a browser. Press Ctrl+C in PowerShell to stop.

## Hosting (GitHub Pages, free)

The site's files are stored on GitHub, and GitHub also puts the site online.
The instructions are in `.github/workflows/publish.yml`. The site is rebuilt:

- every morning at 7am Central, so new episodes show up on their own
- every time a change is sent to GitHub
- whenever you press **Actions → Publish site → Run workflow** on GitHub

If a build ever fails (for example, the podcast feed is down), the last good
version of the site stays up.

## To do

- Confirm Ellie Anderson's link (currently her Psychology Today profile).
- Tick "Enforce HTTPS" in GitHub Pages settings once it is available.
- Cancel the Squarespace website plan (NOT the domain, which renews separately).

## Updating the Stat of the Week

In `src/data/site.json`, under `"stat"`, change `player`, `headline`,
`number`, `numberLabel` and `explanation`, and set `creditUrl` to the link of
the Wolf Wise post. Then save the change to GitHub, and the site updates in
about 2 minutes.
