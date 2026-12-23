# film

The full Alice commercial, for the "Watch the film" button on alice.law. It opens in a popup with sound and only loads after a click.

## Files

| File | What | Size |
|---|---|---|
| `alice-film-av1.mp4` | 1920×1080, AV1: most browsers | 8.6 MB |
| `alice-film-h264.mp4` | 1920×1080, H.264: fallback for anything else | 12.8 MB |

Both: 1 minute 4 seconds, 25 fps, stereo sound (AAC), English with English subtitles in the picture, index at the start of the file so it plays while it downloads.

## Use

```html
<video controls playsinline preload="none">
  <source src="…/alice-film-av1.mp4"  type='video/mp4; codecs="av01.0.08M.10, mp4a.40.2"'>
  <source src="…/alice-film-h264.mp4" type='video/mp4; codecs="avc1.640028, mp4a.40.2"'>
</video>
```

## How it was made

- Source: `Export-Alice-LS-Full-subs.mp4` (1920×1080, 25 fps).
- One correction: the end card said "intiuitive". From frame 1486 on, everything after the "t" moves 7 px to the left, over the extra "i". It now reads "The most intuitive workspace for lawyers".
- Encoded with ffmpeg 6.1.1:
  - AV1: `-c:v libsvtav1 -preset 6 -crf 36 -g 250 -pix_fmt yuv420p10le`
  - H.264: `-c:v libx264 -preset slow -crf 29 -profile:v high -level:v 4.0 -pix_fmt yuv420p -g 250`
  - Both: `-c:a aac -b:a 160k -ac 2 -map_metadata -1 -color_primaries bt709 -color_trc bt709 -colorspace bt709 -color_range tv -movflags +faststart`

## Versions

- **v1.13.0**: first version.
