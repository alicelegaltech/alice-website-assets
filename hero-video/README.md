# hero-video

The film behind the homepage hero: a 16-second loop without sound, cut from the Alice commercial. The website loads it through jsDelivr after the page has finished loading. Until then, and for visitors who prefer reduced motion or save data, the still poster shows instead.

## Files

| File | What | Size |
|---|---|---|
| `hero-desktop-av1.mp4` | 1920×1080, AV1: Chrome, Edge, Firefox, and Safari on Apple devices with an AV1 chip | 1.31 MB |
| `hero-desktop-hevc.mp4` | 1920×1080, HEVC: Safari on other Apple devices | 1.86 MB |
| `hero-desktop-h264.mp4` | 1920×1080, H.264: fallback for anything else | 3.34 MB |
| `hero-phone-av1.mp4` | 720×900 (4:5), reframed shot by shot for phones, AV1 | 0.78 MB |
| `hero-phone-hevc.mp4` | 720×900, HEVC | 1.01 MB |
| `hero-phone-h264.mp4` | 720×900, H.264 | 1.45 MB |
| `hero-desktop-poster.avif` / `.webp` / `.jpg` | the desktop video's first frame, 1920×1080 | 62 / 67 / 168 KB |
| `hero-phone-poster.avif` / `.webp` / `.jpg` | the phone video's first frame, 720×900 | 21 / 24 / 56 KB |

Every video: 25 fps, 402 frames (16.08 s), no audio track, BT.709, index at the start of the file so it plays while it downloads.

## Use

A browser plays the first `<source>` it supports, so keep this order: AV1, HEVC, H.264.

```html
<source src="…/hero-desktop-av1.mp4"  type='video/mp4; codecs="av01.0.08M.10"'>
<source src="…/hero-desktop-hevc.mp4" type='video/mp4; codecs="hvc1.1.6.L120.90"'>
<source src="…/hero-desktop-h264.mp4" type='video/mp4; codecs="avc1.640028"'>
```

Phone files: `av01.0.04M.10`, `hvc1.1.6.L93.90`, `avc1.64001F`.

## How it was made

- Source: `Export-Alice-LS-Full.mp4` (1920×1080, 25 fps).
- Shots used, in seconds of the source: 10.04–14.12, 15.68–17.40, 22.28–30.24 and 57.12–59.44 (frames 251–352, 392–434, 557–755 and 1428–1485).
- Phone version: an 864×1080 window per shot, scaled to 720×900. Window position from the left of the frame: 320, 650 and 430 px for the first three shots, 525 px for the last. In the 22.28 s shot the window pans with the focus (210 → 380 → 560 → 90 px).
- Encoded with ffmpeg 6.1.1 from a lossless cut:
  - AV1: `-c:v libsvtav1 -preset 4 -crf 40 -g 250 -pix_fmt yuv420p10le`
  - HEVC: `-c:v libx265 -preset slow -crf 28 -tag:v hvc1 -pix_fmt yuv420p -x265-params keyint=250:open-gop=0`
  - H.264: `-c:v libx264 -preset veryslow -crf 26 -profile:v high -level:v 4.0 -refs 4 -pix_fmt yuv420p -g 250` (phone: `-level:v 3.1 -refs 6`)
  - All: `-an -map_metadata -1 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart`
- Posters: the first frame of each version, converted with the BT.709 matrix so their colours match the video.

## Versions

- **v1.4.0**: first version.
