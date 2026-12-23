#!/usr/bin/env node
/**
 * Generate static Georgian MP3 audio clips via ElevenLabs Text-to-Speech API.
 *
 * Usage:
 *   node scripts/generate-audio.mjs --list-voices
 *   node scripts/generate-audio.mjs scripts/audio-scripts/01-computer-four-steps.json
 *   node scripts/generate-audio.mjs scripts/audio-scripts/01-computer-four-steps.json --force
 *
 * Reads ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID, ELEVENLABS_MODEL_ID from .env
 * (never prints or logs secrets).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'docs', 'assets', 'audio');

function loadDotEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadDotEnv();

const API_KEY = process.env.ELEVENLABS_API_KEY;
if (!API_KEY || API_KEY === 'your_elevenlabs_api_key_here') {
  console.error('Error: ELEVENLABS_API_KEY is missing in .env (or environment).');
  process.exit(1);
}

const args = process.argv.slice(2);

async function listVoices() {
  const res = await fetch('https://api.elevenlabs.io/v1/voices', {
    headers: { 'xi-api-key': API_KEY }
  });
  if (!res.ok) {
    console.error(`ElevenLabs API error (${res.status}):`, await res.text());
    process.exit(1);
  }
  const data = await res.json();
  console.log(`Available voices (${data.voices.length}):\n`);
  for (const v of data.voices) {
    const labels = v.labels ? Object.values(v.labels).join(', ') : '';
    console.log(`  ${v.voice_id}  |  ${v.name}  ${labels ? `(${labels})` : ''}`);
  }
}

const DEFAULT_VOICE_ID = 'JBFqnCBsd6RMkjVDRZzb'; // George — warm multilingual narrator

async function resolveVoiceId() {
  if (process.env.ELEVENLABS_VOICE_ID) return process.env.ELEVENLABS_VOICE_ID;
  try {
    const res = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: { 'xi-api-key': API_KEY }
    });
    if (res.ok) {
      const data = await res.json();
      if (data.voices?.length) {
        const preferred = ['George', 'Brian', 'Daniel', 'Rachel', 'Sarah', 'Laura', 'Liam', 'Aria', 'Chris'];
        const pick = data.voices.find(v => preferred.some(p => v.name.toLowerCase().includes(p.toLowerCase()))) || data.voices[0];
        console.log(`Auto-selected voice: ${pick.name} (${pick.voice_id})`);
        return pick.voice_id;
      }
    }
  } catch { /* ignore and use default */ }
  console.log(`Using default multilingual voice: George (${DEFAULT_VOICE_ID})`);
  return DEFAULT_VOICE_ID;
}

async function synthesize({ text, voiceId, modelId, outPath }) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_96`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': API_KEY,
      'Content-Type': 'application/json',
      'Accept': 'audio/mpeg'
    },
    body: JSON.stringify({
      text,
      model_id: modelId,
      voice_settings: {
        stability: modelId === 'eleven_v3' ? 1.0 : 0.7,
        similarity_boost: 0.75
      }
    })
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`TTS failed (${res.status}): ${errText}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

async function main() {
  if (args.includes('--list-voices')) {
    await listVoices();
    return;
  }

  const force = args.includes('--force');
  const onlyArg = args.find(a => a.startsWith('--only='));
  const onlySet = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',')) : null;
  const scriptArg = args.find(a => !a.startsWith('--'));
  if (!scriptArg) {
    console.error('Usage: node scripts/generate-audio.mjs <script.json> [--force] [--only=main,ok] | --list-voices');
    process.exit(1);
  }

  const manifestPath = path.resolve(ROOT, scriptArg);
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const voiceId = await resolveVoiceId();
  const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_v3';

  console.log(`Generating clips for "${manifest.id}" with model "${modelId}"...`);
  for (const [key, clip] of Object.entries(manifest.clips)) {
    if (onlySet && !onlySet.has(key)) continue;
    const outPath = path.join(OUT_DIR, clip.file);
    if (fs.existsSync(outPath) && !force) {
      console.log(`  [skip] ${clip.file} (already exists; pass --force to overwrite)`);
      continue;
    }
    const bytes = await synthesize({ text: clip.tts, voiceId, modelId, outPath });
    console.log(`  [ok]   ${clip.file} (${(bytes / 1024).toFixed(1)} KB)`);
  }
  console.log('\nDone! Files saved to docs/assets/audio/.');
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
