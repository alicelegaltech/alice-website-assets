# events-video (panel cut)

The film for the Events page hero, second version (December 2026). The hero now shows the film in a framed 16:9 panel to the right of the text, instead of as a full-width background. This cut is made for that panel: both presenters are centred in the frame and the two app screens are at their normal brightness. Same 11-second loop without sound, same four shots as the first version.

The website loads it the same way as before: through jsDelivr after the page has finished loading. Until then, and for visitors who prefer reduced motion or save data, a still shows instead: the film's first frame, heavily blurred. The still lives in Webflow's Assets, not in this folder.

## Files

| File | What | Size |
|---|---|---|
| `events-desktop-av1.mp4` | 1600×900, AV1: Chrome, Edge, Firefox, and Safari on Apple devices with an AV1 chip | 0.45 MB |
| `events-desktop-hevc.mp4` | 1600×900, HEVC: Safari on other Apple devices | 0.53 MB |
| `events-desktop-h264.mp4` | 1600×900, H.264: fallback for anything else | 0.65 MB |

Every video: 30 fps, 330 frames (11.0 s), no audio track, BT.709, index at the start of the file so it plays while it downloads.

The page now plays the 16:9 desktop film on every screen size, phones included (the panel has the same 16:9 shape). The 4:5 phone files of the first version are no longer used; they can stay in the repo.

## Upload

1. In the `alice-website-assets` repo, replace the three desktop files in the `events-video` folder with these (same names). Keep or remove the phone files.
2. Make a new release (the next after v1.5.0, for example v1.6.0).
3. Upload the two stills from `events-video-panel-for-webflow` (`events-panel-poster.avif`, `events-panel-poster.jpg`) to Webflow's Assets.
4. Tell Claude the release name: the Events film code then points to it, and the still embed to the new stills.

## Use

A browser plays the first `<source>` it supports, so keep this order: AV1, HEVC, H.264. Codecs: `av01.0.08M.10`, `hvc1.1.6.L120.90`, `avc1.640028` (unchanged).

## How it was made

- Sources: two Teams recordings of the November 2026 webinars, "What's new in Alice" (NL) and "Alice évolue" (FR), 1920×1080, 30 fps.
- Shots, in the sources: NL 28:59.5–29:02.5 (presenter, 90 frames), FR 23:04.3–23:06.4 (Tutorials page, 63 frames), FR 26:01.5–26:04.5 (presenter, 90 frames), FR 14:32.8–14:35.7 (template library, 87 frames). Hard cuts.
- Crops, in source pixels, scaled to 1600×900: first presenter 1405×790 at x 227, y 110 and second presenter 1280×720 at x 140, y 100, so each presenter sits in the centre; the screens 1556×875 at x 0, y 124 (as before), at their normal brightness.
- The Alice logo on the presenters' virtual background (top right) is now fully inside both presenter crops; it is painted out on both (ffmpeg `delogo`, x 1275, y 95, 355×130 in source pixels), as in the first version, so the background stays plain.
- Cropped out of every shot: the Teams participant strip and name labels, the browser bar and bookmarks, the Windows taskbar. Left out on purpose: every screen with a case, case lists, user menus, tutorial thumbnails with a person's name, and gallery views with other people.
- Encoded with ffmpeg 4.4 from a lossless cut with regular timestamps:
  - AV1: `-c:v libaom-av1 -cpu-used 5 -row-mt 1 -crf 36 -b:v 0 -g 300 -pix_fmt yuv420p10le`
  - HEVC: `-c:v libx265 -preset slow -crf 28 -tag:v hvc1 -pix_fmt yuv420p -x265-params keyint=300:open-gop=0`
  - H.264: `-c:v libx264 -preset veryslow -crf 26 -profile:v high -level:v 4.0 -refs 4 -pix_fmt yuv420p -g 300`
  - All: `-frames:v 330 -an -map_metadata -1 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart`
- Still: the first frame, Gaussian blur radius 30, 1600×900; AVIF (quality 50) and JPG (quality 82).

## Versions

- First version (v1.5.0), December 2026: full-width background, presenters right of centre, app screens darkened, desktop and phone files.
- Panel cut, December 2026: 16:9 panel, presenters centred, app screens at normal brightness, desktop files only.
