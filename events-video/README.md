# events-video

The film behind the Events page hero: an 11-second loop without sound, cut from the November 2026 webinars (two Alice presenters on camera, the app's Tutorials page and the template library). The website loads it the same way as the homepage film: through jsDelivr after the page has finished loading. Until then, and for visitors who prefer reduced motion or save data, a still shows instead: the film's first frame, heavily blurred. The stills live in Webflow's Assets, not in this folder.

## Files

| File | What | Size |
|---|---|---|
| `events-desktop-av1.mp4` | 1600×900, AV1: Chrome, Edge, Firefox, and Safari on Apple devices with an AV1 chip | 0.39 MB |
| `events-desktop-hevc.mp4` | 1600×900, HEVC: Safari on other Apple devices | 0.47 MB |
| `events-desktop-h264.mp4` | 1600×900, H.264: fallback for anything else | 0.60 MB |
| `events-phone-av1.mp4` | 720×900 (4:5), reframed shot by shot for phones, AV1 | 0.34 MB |
| `events-phone-hevc.mp4` | 720×900, HEVC | 0.41 MB |
| `events-phone-h264.mp4` | 720×900, H.264 | 0.51 MB |

Every video: 30 fps, 330 frames (11.0 s), no audio track, BT.709, index at the start of the file so it plays while it downloads.

## Use

A browser plays the first `<source>` it supports, so keep this order: AV1, HEVC, H.264 (the same as `hero-video`).

Desktop files: `av01.0.08M.10`, `hvc1.1.6.L120.90`, `avc1.640028`. Phone files: `av01.0.04M.10`, `hvc1.1.6.L93.90`, `avc1.64001F`.

## How it was made

- Sources: two Teams recordings of the November 2026 webinars, "What's new in Alice" (NL) and "Alice évolue" (FR), 1920×1080, 30 fps.
- Shots, in the sources: NL 28:59.5–29:02.5 (presenter), FR 23:04.3–23:06.4 (Tutorials page), FR 26:01.5–26:04.5 (presenter), FR 14:32.8–14:35.7 (template library). Hard cuts.
- Desktop crop, in source pixels, scaled to 1600×900: the presenters sit right of centre so the hero text on the left stays clear of them — 1405×790 at x 6, y 110 and 1280×720 at x 6, y 100; the screens 1556×875 at x 0, y 124. The logo on the first presenter's virtual background (top right) is painted out (ffmpeg `delogo`), so no half logo shows at the edge.
- Phone window per shot, scaled to 720×900: 749×936 at x 541, y 72; 640×800 at x 0, y 124; 749×936 at x 428, y 72; 700×875 at x 0, y 124.
- The two app screens are darkened to the presenters' brightness (RGB × 0.36 / 0.40 / 0.50, a slight blue cast), so they don't flash white under the navy layer and the hero text stays readable with the same layer as on Home.
- Cropped out of every shot: the Teams participant strip and name labels, the browser bar and bookmarks, the Windows taskbar. Left out on purpose: every screen with a case, case lists, user menus, tutorial thumbnails with a person's name, and gallery views with other people.
- Encoded with ffmpeg 4.4 from a lossless cut:
  - AV1: `-c:v libaom-av1 -cpu-used 5 -row-mt 1 -crf 36 -b:v 0 -g 300 -pix_fmt yuv420p10le`
  - HEVC: `-c:v libx265 -preset slow -crf 28 -tag:v hvc1 -pix_fmt yuv420p -x265-params keyint=300:open-gop=0`
  - H.264: `-c:v libx264 -preset veryslow -crf 26 -profile:v high -level:v 4.0 -refs 4 -pix_fmt yuv420p -g 300` (phone: `-level:v 3.1 -refs 6`)
  - All: `-an -map_metadata -1 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart`

## Versions

- First version, December 2026.
