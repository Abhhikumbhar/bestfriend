# Happy Friendship Day, Paylee ❤️

A cinematic, single-story website celebrating 4 years of friendship — built with
plain HTML, CSS and JavaScript (no build step, no dependencies to install).

## How to run it

Just open `index.html` in a browser. For the smoothest experience (so photo
loading and audio work exactly like a real site), serve the folder locally:

```bash
# from inside this folder
python3 -m http.server 8000
# then open http://localhost:8000
```

## Folder structure

```
index.html        Loading screen + cinematic hero + story index
memories.html      Full masonry photo gallery with lightbox
journey.html       2022 → 2026 animated timeline
letter.html        Envelope animation + typed letter
surprises.html     Interactive cards, flip memories, balloon pop
music.html         Full music player page (album art, visualizer, controls)
wishes.html        3D rotating "what you are to me" cards
final.html         Closing page — glowing heart, confetti, fireworks

css/style.css      All styling (design tokens at the top of the file)
js/main.js         Shared engine: aurora + particles, cursor, nav, music
                    persistence, confetti/fireworks/heart-burst helpers
images/            Your photos live here
audio/             Your song lives here
```

## Adding your own photos

Seven of your real photos are already placed as `images/photo1.jpg` through
`images/photo7.jpg`. Three of the uploads didn't make it to disk on this pass
(they only reached the chat, not the file system) — `photo8.jpg`–`photo15.jpg`
are elegant placeholders so the gallery never looks broken. Just replace any
`images/photoN.jpg` with your own picture of the same name (same filename,
any real photo) and the gallery, homepage previews, and lightbox update
automatically — nothing else to touch.

## Adding your song

Drop an MP3 at `audio/song.mp3`. The floating player (bottom-right, every
page), the full player on `music.html`, and playback position all persist
as you move between pages in the same browser tab.

## Notes

- No copyrighted audio is included — you add your own file.
- Fonts (Playfair Display, Manrope, Cormorant Garamond) and Font Awesome
  icons load from Google Fonts / cdnjs, so an internet connection is
  needed the first time each page loads.
- Fully responsive: phone, tablet, and desktop.
- Respects `prefers-reduced-motion` for anyone sensitive to animation.
