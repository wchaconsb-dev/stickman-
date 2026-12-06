# Viral 2D + 3D explainer Shorts

Code template for vertical (9:16) explainer Shorts: flat 2D stickman characters inside cel-shaded,
low-poly 3D worlds, with word-by-word captions. Built with Remotion + Three.js.

**Start here:** paste [`PROMPT.md`](PROMPT.md) into Claude. It asks you for a topic (with trending ideas),
length, voice and music, writes the script, builds the scenes and renders the MP4.

## Setup
```bash
npm install
```
Needs Node 18+, Python 3 with numpy, and ffmpeg.

## Everyday commands
| Command | What it does |
|---|---|
| `npm run studio` | Live preview in the browser |
| `npm run render` | Render `out/short.mp4` |
| `npm run music -- --style quirky` | Free generated music → `public/music.mp3` (styles: quirky, upbeat, suspense) |
| `npm run fit-music -- track.mp3` | Fit a downloaded track (YouTube Audio Library…) to the video |
| `npm run align` | Split the voiceover transcript (`out/words.json`) across the scenes |
| `node tools/contact-sheet.mjs` | One still per shot in `out/contact.png` |

## Where things live
- `src/script.ts`: the story (scenes, narration, cameras, characters, sound effects). Edit this for each new video.
- `src/components/`: 3D world, 2D stickman, captions, HUD overlays.
- `public/`: voiceover, music, sound effects, font.
- `out/`: rendered videos. Currently holds "El freno que crea atascos de la nada" (paid music and free-music versions).
