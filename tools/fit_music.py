#!/usr/bin/env python3
"""
Fit any downloaded track (YouTube Audio Library, Pixabay, ...) to the current video.

  python3 tools/fit_music.py ~/Downloads/Track.mp3
  python3 tools/fit_music.py Track.mp3 --start 12 --credit "Music: Track Name by Artist (YouTube Audio Library)"

What it does:
  • starts at --start seconds (skip a slow intro), loops the track if it is shorter than the video
  • cuts it to the video length (from src/timing.json), 0.3 s fade-in, 1.5 s fade-out
  • evens out loudness (EBU R128) so every track sits the same under the voiceover
  • writes public/music.mp3, and saves the credit line (if the track needs one) to out/description.txt
"""
import argparse, json, os, subprocess

def video_seconds():
    p = os.path.join(os.path.dirname(__file__), '..', 'src', 'timing.json')
    if os.path.exists(p):
        return sum(s['durationSec'] for s in json.load(open(p))) + 0.5
    return 60.0

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('track')
    ap.add_argument('--start', type=float, default=0, help='seconds to skip at the start of the track')
    ap.add_argument('--seconds', type=float, default=None, help='default: length of the current video')
    ap.add_argument('--credit', default=None, help='attribution line, if the track licence asks for one')
    ap.add_argument('--out', default='public/music.mp3')
    a = ap.parse_args()
    secs = a.seconds or video_seconds()
    fade_out = max(0, secs - 1.5)
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y',
        '-stream_loop', '-1', '-i', a.track,
        # trim inside the filter graph and rebuild timestamps (avoids broken lengths when looping mp3s)
        '-af', (f'atrim=start={a.start}:end={a.start + secs:.2f},asetpts=N/SR/TB,'
                f'afade=t=in:d=0.3,afade=t=out:st={fade_out:.2f}:d=1.5,loudnorm=I=-16:TP=-1.5:LRA=11'),
        '-ar', '44100', '-ac', '2', '-b:a', '192k', a.out,
    ], check=True)
    print(f'{a.out}  length={secs:.1f}s  from {os.path.basename(a.track)}')
    if a.credit:
        os.makedirs('out', exist_ok=True)
        with open('out/description.txt', 'a') as f:
            f.write(a.credit.strip() + '\n')
        print('credit line added to out/description.txt — paste it into the video description')

if __name__ == '__main__':
    main()
