import { existsSync } from 'node:fs';
import { Config } from '@remotion/cli/config';

/**
 * Nel container di sviluppo (senza GPU) si usa il Chrome già installato e il rendering software.
 * Sul tuo computer queste due righe non si applicano: Remotion usa il suo browser e la scheda video.
 */
const CHROME_CONTAINER = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (existsSync(CHROME_CONTAINER)) {
  Config.setBrowserExecutable(CHROME_CONTAINER);
  Config.setChromiumOpenGlRenderer('swangle');
}

Config.setEntryPoint('./src/remotion/index.ts');
Config.setVideoImageFormat('jpeg');
Config.setJpegQuality(92);
Config.setCodec('h264');
Config.setCrf(18);
Config.setOverwriteOutput(true);
