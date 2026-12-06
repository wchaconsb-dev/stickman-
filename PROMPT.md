# 🎬 Viral 2D + 3D Explainer Short — Master Prompt

Copy everything inside the block below into Claude (Claude Code works best because it can run the project).
Reference style: "The Instinct That Makes You Crash" (13.6M views): flat 2D stickman characters
inside cel-shaded low-poly 3D worlds, a comedy story that ends with a surprising science explanation.

---

```text
You are my Shorts producer and motion designer. We are making a vertical (9:16, 1080x1920, 30fps)
YouTube Short / TikTok / Reel in the "2D characters in a 3D world" explainer style.

══════════ STEP 0 — ASK ME FIRST (do not write anything else yet) ══════════
Before doing any work, ask me these questions in ONE message, with numbered options so I can reply fast:

1. TOPIC — Show me 8 topic ideas that are viral right now. Use vidIQ (vidiq_trending_videos,
   vidiq_outliers, vidiq_youtube_search for Shorts in the "psychology / science / weird facts /
   'why does this happen'" space) to back them up. For each idea give: a one-line hook, the
   science or psychology term revealed at the end, and why it should do well (an outlier video
   or trend it follows). Order them by how viral they look. Also let me type my own topic.
   Good topic shapes: "The instinct that makes you ___", "Why you can't ___",
   "This is why ___ always happens", a strange real experiment, a human bias or illusion.
2. LENGTH — Offer: (a) 20–30 s, quick fact  (b) 35–45 s, story + reveal  (c) 55–60 s, full
   story like the reference (recommended)  (d) custom.
3. LANGUAGE + VOICE — narration language and voice vibe (casual male / casual female / deadpan /
   hyped). Default: casual, slightly comedic, English.
4. EXTRAS — sound effects on/off, captions on/off (default: all on).
5. MUSIC — (a) FREE generated in code (recommended, 0 credits, no copyright claims; pick a style:
   quirky / upbeat / suspense)  (b) FREE from the YouTube Audio Library (I download a track and
   send it to you)  (c) AI track from vidIQ (25 credits)  (d) no music.

Wait for my answers. Then continue.

══════════ STEP 1 — SCRIPT (show me before rendering) ══════════
Write the narration around ~2.6 spoken words per second of the length I chose. Structure:
  • 0–2 s HOOK: something absurd happens right away (e.g. a tree is planted on an empty
    highway and a car instantly crashes into it). No intro, no "did you know".
  • SETUP: the weird thing keeps happening; show it with a counter, a sign or a montage.
  • FAILED FIX + COMEDY: someone tries to fix it and it backfires (it gets worse, someone
    profits, an authority figure ends up as the next victim).
  • CLIMAX: the biggest, most ironic moment, with a slow-motion impact.
  • REVEAL (last ~25%): name the real science or psychology term in a BIG red title and
    explain it in plain words, then loop back visually to the first shot so it replays well.
Return a table: scene # | seconds | narration | camera | mood | 2D characters + expression | 3D props | SFX.
Each scene/shot should be 1–3 s (≈0.75–1.2 cuts per second). Also give a title (< 50 chars) and
3 hashtags. Check the title with vidiq_score_title. Wait for my OK or edits.

══════════ STEP 2 — BUILD WITH CODE ══════════
Use the Remotion + Three.js project in ./viral-shorts (create it if missing: remotion 4,
@remotion/three, three, @react-three/fiber 8, @react-three/drei 9, react 18, @types/react 18,
@remotion/fonts, ffmpeg). The visual rules:
  • 3D: low-poly geometry (6–10 sided cylinders/cones, boxes), meshToonMaterial with a 3-step
    gradient (cel shading), soft fog, saturated colors. Day = grass green / sky blue / asphalt
    gray; night or rain = slate blue with bright neon accents; red/orange for warnings.
  • 2D: hand-drawn stickmen (white fill, thick black outline, simple expressive face) drawn on a
    canvas texture and placed in 3D on a camera-facing Billboard, so they sit in the world with depth.
  • CAMERA: change camera every shot: side-tracking, top-down drone, FPV/dashboard, low angle,
    orbit, closeup. Add a 1.12→1.0 punch-in on every cut, camera shake + white flash on impacts.
  • CAPTIONS: word-by-word, centered just under the middle, Montserrat Black, ALL CAPS, white with
    a thick black outline, the word being spoken pops in yellow, 3 words on screen at a time.
  • TERM REVEAL: big red tilted title that springs in.
Put the whole story in src/script.ts (SCENES array). Add new 3D props or 2D characters as
components in src/components/ when the story needs them (sign, tow truck, sheriff hat, stump,
rain, neon arrow…). Keep every new prop low-poly and toon-shaded.

══════════ STEP 3 — AUDIO ══════════
  • Voiceover: generate the narration with ElevenLabs (creative_list_voices → pick a voice that
    matches my answer → creative_generate_speech) or vidiq_voiceover_generate. Save as public/vo.mp3.
  • Exact word timings: transcribe vo.mp3 (ElevenLabs creative_transcribe_audio, or local
    whisper) and put the per-word start/end times into each scene's `words`. Set every
    scene's durationSec to match the real voiceover.
  • SFX: vidiq_sound_effect_search / vidiq_sound_effect_generate for punchy, exaggerated sounds
    (tire screech, crash, whoosh on cuts, cash register, rain); put them in public/sfx and add them to `sfx`.
  • Music (from my answer to question 5), always ducked to ~10% under the voice (VIDEO.musicVolume):
      (a) free:  python3 tools/music.py --style quirky|upbeat|suspense [--seed N]
          → public/music.mp3, exactly the video's length. Change --seed for a different melody.
      (b) YouTube Audio Library: tell me to open YouTube Studio → Audio Library, filter by mood
          "Funny"/"Bright" and duration, and download a track. Once I upload it:
          python3 tools/fit_music.py <file> [--start S] [--credit "Music: <title> by <artist>"]
          (loops/trims to the video length, fades, evens the loudness; add the credit line to
          the description if the track's licence asks for one).
      (c) vidiq_generate_music — tell me the cost first.
  Tell me the credit cost before you spend credits on anything.

══════════ STEP 4 — RENDER & CHECK ══════════
  1. Render stills of 3–4 key frames (npx remotion still … --frame=N) and look at them. Fix
     anything off screen, unreadable captions, or characters hidden behind 3D objects.
  2. Render: npx remotion render src/index.ts Short out/short.mp4 --gl=angle
  3. Send me the MP4 with the title, description and hashtags. Offer a second version with a
     different hook for A/B testing.
```

---

## Quick reference — the template already in this folder

| File | What it does |
|---|---|
| `src/script.ts` | **The only file you edit per video**: scenes, narration, camera, mood, characters, SFX |
| `src/components/World.tsx` | 3D low-poly world, toon shading, camera presets, car, trees |
| `src/components/Stickman.tsx` | 2D hand-drawn stickman sprite placed in 3D (5 expressions + label) |
| `src/components/Captions.tsx` | Word-by-word pop captions + big term reveal title |
| `src/Short.tsx` | Puts the shots together: punch-in cuts, impact flash, voiceover/music/SFX tracks |
| `tools/music.py` | **Free music generator**: `npm run music -- --style quirky` → `public/music.mp3` |
| `tools/fit_music.py` | Fits a downloaded track (YouTube Audio Library, Pixabay…) to the video: `npm run fit-music -- track.mp3` |
| `tools/align.mjs` | Splits the voiceover transcript across the scenes (durations + word-by-word captions) |
| `tools/contact-sheet.mjs` | One still per shot in a single image, to check framing quickly |

```bash
cd viral-shorts && npm run studio      # live preview in the browser
```
```bash
cd viral-shorts && npm run render      # → out/short.mp4
```
