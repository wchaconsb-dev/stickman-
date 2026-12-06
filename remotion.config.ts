import {Config} from '@remotion/cli/config';
Config.setChromiumOpenGlRenderer('angle'); // needed for WebGL (3D) in headless render
Config.setVideoImageFormat('jpeg');
// Use a locally installed headless Chrome if present (cloud/sandbox); otherwise Remotion downloads its own.
import fs from 'fs';
const localShell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (fs.existsSync(localShell)) Config.setBrowserExecutable(localShell);
