# Hi-fi player renders

Studio stills and the explode loop for the hi-fi page are rendered from the same scene as the
interactive 3D figure (`js/hifi3d.js`), so they always match the CAD.

1. From the repo root: `python3 -m http.server 8765`
2. `python3 tools/hifi-renders/render.py tools/hifi-renders/stills.json` (needs Playwright + Chrome)
3. Each job is `[output.png, {az, el, d, ex, t, w, hgt}]`: camera azimuth/elevation/distance (mm),
   explode amount 0–1, and which screen frame to show (`frames/<t>.png`, grabbed from the UI recording
   with `ffmpeg -ss <t> -i ui.mp4 -frames:v 1 frames/<t>.png`).

The outputs are transparent PNGs; the site versions were composited onto the page green and saved as WebP.
