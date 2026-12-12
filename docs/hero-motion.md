# Homepage beach motion

The homepage uses an eight-second, silent H.264 cinemagraph derived from the existing `saint-martin-hero.png`. Boats, coastline, buildings and sky retain the same composition. Masked water displacement and subtle canopy movement animate the existing artwork; this is not filmed footage or evidence of current island conditions.

`HeroScene.jsx` renders the original scene immediately with a 198 KB WebP poster and fades in the video once playback starts. The verified Cloudinary assets are recorded in `hero-video.json`: desktop 1440×810 / 1,677,989 bytes; mobile 960px wide / 553,918 bytes. The eight-second MP4 has front-loaded metadata for progressive playback. No video binary is bundled with the app.

The video is muted, loops inline, pauses outside the viewport or in hidden tabs, and has a visible pause/play control. Reduced-motion preferences, Save-Data and reported 2G connections retain the still image without mounting a video. Delivery failures retain the poster; blocked autoplay exposes the play control. CDN delivery reduces startup cost, but actual playback latency depends on the user's connection/browser.

## Regeneration

Use a temporary Python environment with NumPy, Pillow and imageio-ffmpeg; these are offline authoring tools, not application dependencies:

```sh
python scripts/render-hero-motion.py --output /tmp/saintmartin-hero-motion.mp4
node --env-file=.env.local scripts/upload-hero-video.mjs /tmp/saintmartin-hero-motion.mp4
```

The upload script uses the project's existing Cloudinary credentials, immutable content-based public IDs and a smaller mobile derivative. It verifies both delivery URLs before writing the manifest and never prints credentials. Do not run the uploader without intending to publish a new public media asset. The checked-in WebP poster was resized from the original to fit 1440×810 at quality 85.

## Verification

- Desktop and mobile Cloudinary deliveries returned valid video content; both files downloaded successfully.
- All 192 frames decode; frame differences confirm motion. Loop boundary mean difference is 1.06/255 at 360px inspection resolution, including encoding differences; MP4 metadata precedes frame data.
- 116 tests passed, five database-dependent tests skipped; all-panel production build and panel routing passed.
- Browser visual/playback checks remain pending because the browser access host was unavailable. Check the homepage at desktop and mobile widths, pause/resume, tab visibility, reduced motion, and offline fallback before release.

Changes remain on `dev`; deployment, committing and pushing remain with the user.
