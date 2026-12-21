import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

// Deterministic offline German fallback for devices without a native German voice.
// Requires eSpeak NG and FFmpeg on the asset-generation workstation only.
const lines = JSON.parse(readFileSync('src/features/games/safari/voiceLines.json', 'utf8'));
const folder = 'public/games/safari/voice';
mkdirSync(folder, { recursive: true });

for (const [id, text] of Object.entries(lines)) {
  const wave = join(folder, `${id}.wav`);
  const mp3 = join(folder, `${id}.mp3`);
  try {
    const speech = spawnSync('espeak-ng', ['-v', 'de', '-s', '140', '-p', '52', '-w', wave, '--stdin'], { input: text, encoding: 'utf8' });
    if (speech.status !== 0) throw new Error(speech.stderr || `eSpeak failed for ${id}`);
    const encode = spawnSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', wave, '-codec:a', 'libmp3lame', '-b:a', '48k', mp3], { encoding: 'utf8' });
    if (encode.status !== 0) throw new Error(encode.stderr || `FFmpeg failed for ${id}`);
  } finally {
    rmSync(wave, { force: true });
  }
}
console.log(`Generated ${Object.keys(lines).length} German voice clips.`);
