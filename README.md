# WOW WOW

A tribute to Grandpa's highest compliment.

## Adding more wows

1. Drop the original videos (iPhone `.MOV` is fine) into `raw/`.
2. Run `npm run videos`. This converts them to web-friendly MP4s in `videos/` and adds them to `videos.js`.
3. Open `videos.js` and replace `"Mystery Wow-er"` with each person's name. Add a `caption` if you like
   (leave it empty for a random funny one).

Clips show up in the order they appear in `videos.js`, so you can reorder them there.
The Wow-a-thon button always plays them in a random order.

## Viewing

Open `index.html` directly in a browser, or run `npm start` and visit http://localhost:3000.

To host it, upload everything **except** `raw/` and `node_modules/` (for example, to Vercel, Netlify, or GitHub Pages).
