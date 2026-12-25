#!/usr/bin/env node
/**
 * Generate static Georgian MP3 audio clips via Google Gemini TTS or ElevenLabs.
 *
 * Usage:
 *   node scripts/generate-audio.mjs scripts/audio-scripts/06-transistors-logic-gates.json
 *   node scripts/generate-audio.mjs scripts/audio-scripts/06-transistors-logic-gates.json --force
 *   node scripts/generate-audio.mjs scripts/audio-scripts/06-transistors-logic-gates.json --only=main --force
 *   node scripts/generate-audio.mjs --provider=gemini scripts/audio-scripts/06-transistors-logic-gates.json
 *   node scripts/generate-audio.mjs --list-voices   (ElevenLabs)
 *
 * Reads configuration from .env (never prints or logs secrets).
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

const args = process.argv.slice(2);
const providerFlag = args.find(a => a.startsWith('--provider='));
const modelFlag = args.find(a => a.startsWith('--model='));
const PROVIDER = (providerFlag ? providerFlag.slice('--provider='.length) : (process.env.TTS_PROVIDER || (process.env.GEMINI_API_KEY ? 'gemini' : 'elevenlabs'))).toLowerCase();

const DEFAULT_ELEVEN_VOICE = 'JBFqnCBsd6RMkjVDRZzb'; // George
const DEFAULT_GEMINI_STYLE = 'Speak in warm, calm, clear Georgian like a friendly tech mentor explaining a concept to a beginner. Natural steady pacing, crisp diction, no rushing.';

const GEMINI_KEYS = [
  { label: 'primary key', value: process.env.GEMINI_API_KEY },
  { label: 'fallback key', value: process.env['GEMINI_API_KEY-FALLBACK'] },
  { label: 'fallback key', value: process.env.GEMINI_API_KEY_FALLBACK }
].filter((k, idx, arr) =>
  k.value &&
  k.value !== 'your_gemini_api_key_here' &&
  arr.findIndex(x => x.value === k.value) === idx
);
let activeGeminiKeyIdx = 0;

/* -------------------------------------------------------------------------- */
/* Gemini TTS (v1beta REST — direct MP3 or WAV fallback)                      */
/* -------------------------------------------------------------------------- */

function wrapPcmAsWav(pcmBuf, sampleRate = 24000, channels = 1, bitsPerSample = 16) {
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + pcmBuf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(pcmBuf.length, 40);
  return Buffer.concat([header, pcmBuf]);
}

async function synthesizeGemini({ text, style, outPath, modelOverride }) {
  if (!GEMINI_KEYS.length) {
    throw new Error('GEMINI_API_KEY is missing in .env (or environment).');
  }
  const modelId = modelOverride || process.env.GEMINI_MODEL_ID || 'gemini-3.8-flash-tts';
  const voiceName = process.env.GEMINI_VOICE_NAME || 'Bodi';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelId)}:generateContent`;

  async function callApi(withMp3Format, apiKey) {
    const generationConfig = {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName }
        }
      }
    };
    if (withMp3Format) {
      generationConfig.responseFormat = { audio: { mimeType: 'AUDIO_MP3' } };
    }
    return fetch(url, {
      method: 'POST',
      headers: {
        'x-goog-api-key': apiKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig
      })
    });
  }

  let useMp3 = true;
  let res;
  let rpmAttempts = 0;

  while (true) {
    const currentKey = GEMINI_KEYS[activeGeminiKeyIdx];
    res = await callApi(useMp3, currentKey.value);

    if (res.status === 400 && useMp3) {
      const errBody = await res.text();
      if (/responseFormat|mimeType|AUDIO_MP3/i.test(errBody)) {
        useMp3 = false;
        continue;
      }
      throw new Error(`Gemini TTS failed (400): ${errBody}`);
    }

    if (res.status === 429) {
      const errBody = await res.text();
      if (/PerDay|Daily/i.test(errBody)) {
        if (activeGeminiKeyIdx + 1 < GEMINI_KEYS.length) {
          activeGeminiKeyIdx++;
          rpmAttempts = 0;
          console.log(`  [quota] Daily quota reached on ${currentKey.label} — switching to ${GEMINI_KEYS[activeGeminiKeyIdx].label}...`);
          continue;
        }
        throw new Error(`Gemini Daily Free Tier quota reached (RPD) on all configured keys. Resume tomorrow or enable billing.\n${errBody.slice(0, 400)}`);
      }
      rpmAttempts++;
      if (rpmAttempts > 5) {
        throw new Error(`Gemini TTS rate-limited after 5 retries (429): ${errBody.slice(0, 400)}`);
      }
      const match = errBody.match(/retry in\s+([\d.]+)s/i) || errBody.match(/"retryDelay"\s*:\s*"(\d+)s"/i);
      const waitSec = Math.ceil(match ? Number(match[1]) : 60) + 2;
      console.log(`  [rate-limit] RPM hit on ${currentKey.label} — waiting ${waitSec}s before retry ${rpmAttempts}/5...`);
      await new Promise(r => setTimeout(r, waitSec * 1000));
      continue;
    }

    break;
  }

  if (!res.ok) {
    throw new Error(`Gemini TTS failed (${res.status}): ${await res.text()}`);
  }

  const data = await res.json();
  const part = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData?.data);
  if (!part) {
    throw new Error('Gemini TTS returned no inline audio data: ' + JSON.stringify(data).slice(0, 300));
  }

  const mime = (part.inlineData.mimeType || '').toLowerCase();
  let buf = Buffer.from(part.inlineData.data, 'base64');
  let finalPath = outPath;

  if (mime.includes('l16') || mime.includes('pcm')) {
    const rateMatch = mime.match(/rate=(\d+)/);
    const rate = rateMatch ? Number(rateMatch[1]) : 24000;
    buf = wrapPcmAsWav(buf, rate);
    if (finalPath.endsWith('.mp3')) {
      finalPath = finalPath.replace(/\.mp3$/i, '.wav');
    }
  } else if (mime.includes('wav') && finalPath.endsWith('.mp3')) {
    finalPath = finalPath.replace(/\.mp3$/i, '.wav');
  }

  fs.mkdirSync(path.dirname(finalPath), { recursive: true });
  fs.writeFileSync(finalPath, buf);
  return { bytes: buf.length, mime, file: path.basename(finalPath) };
}

/* -------------------------------------------------------------------------- */
/* ElevenLabs TTS                                                             */
/* -------------------------------------------------------------------------- */

async function listElevenVoices() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) throw new Error('ELEVENLABS_API_KEY is missing.');
  const res = await fetch('https://api.elevenlabs.io/v1/voices', {
    headers: { 'xi-api-key': apiKey }
  });
  if (!res.ok) throw new Error(`ElevenLabs API error (${res.status}): ${await res.text()}`);
  const data = await res.json();
  console.log(`Available voices (${data.voices.length}):\n`);
  for (const v of data.voices) {
    const labels = v.labels ? Object.values(v.labels).join(', ') : '';
    console.log(`  ${v.voice_id}  |  ${v.name}  ${labels ? `(${labels})` : ''}`);
  }
}

async function resolveElevenVoiceId(apiKey) {
  if (process.env.ELEVENLABS_VOICE_ID) return process.env.ELEVENLABS_VOICE_ID;
  try {
    const res = await fetch('https://api.elevenlabs.io/v1/voices', {
      headers: { 'xi-api-key': apiKey }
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
  } catch { /* ignore */ }
  console.log(`Using default multilingual voice: George (${DEFAULT_ELEVEN_VOICE})`);
  return DEFAULT_ELEVEN_VOICE;
}

async function synthesizeEleven({ text, voiceId, modelId, outPath, apiKey }) {
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_96`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'xi-api-key': apiKey,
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
  if (!res.ok) throw new Error(`ElevenLabs TTS failed (${res.status}): ${await res.text()}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buf);
  return { bytes: buf.length, mime: 'audio/mpeg', file: path.basename(outPath) };
}

/* -------------------------------------------------------------------------- */
/* CLI Entrypoint                                                             */
/* -------------------------------------------------------------------------- */

async function main() {
  if (args.includes('--list-voices')) {
    await listElevenVoices();
    return;
  }

  const force = args.includes('--force');
  const onlyArg = args.find(a => a.startsWith('--only='));
  const onlySet = onlyArg ? new Set(onlyArg.slice('--only='.length).split(',')) : null;
  const scriptArgs = args.filter(a => !a.startsWith('--'));
  if (!scriptArgs.length) {
    console.error('Usage: node scripts/generate-audio.mjs <script1.json> [script2.json ...] [--force] [--only=main,ok] [--provider=gemini|elevenlabs]');
    process.exit(1);
  }

  for (const scriptArg of scriptArgs) {
    const manifestPath = path.resolve(ROOT, scriptArg);
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

    if (PROVIDER === 'gemini') {
      const modelOverride = modelFlag ? modelFlag.slice('--model='.length) : '';
      const modelId = modelOverride || process.env.GEMINI_MODEL_ID || 'gemini-3.8-flash-tts';
      const voiceName = process.env.GEMINI_VOICE_NAME || 'Bodi';
      const style = manifest.style || DEFAULT_GEMINI_STYLE;
      console.log(`Generating clips for "${manifest.id}" via Gemini TTS (${modelId}, voice="${voiceName}", keys=${GEMINI_KEYS.length})...`);
      for (const [key, clip] of Object.entries(manifest.clips)) {
        if (onlySet && !onlySet.has(key)) continue;
        const outPath = path.join(OUT_DIR, clip.file);
        if (fs.existsSync(outPath) && !force) {
          console.log(`  [skip] ${clip.file} (already exists; pass --force to overwrite)`);
          continue;
        }
        const info = await synthesizeGemini({ text: clip.tts, style, outPath, modelOverride });
        console.log(`  [ok]   ${info.file} (${(info.bytes / 1024).toFixed(1)} KB, ${info.mime})`);
      }
    } else {
      const apiKey = process.env.ELEVENLABS_API_KEY;
      if (!apiKey || apiKey === 'your_elevenlabs_api_key_here') {
        throw new Error('ELEVENLABS_API_KEY is missing in .env.');
      }
      const voiceId = await resolveElevenVoiceId(apiKey);
      const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_v3';
      console.log(`Generating clips for "${manifest.id}" via ElevenLabs (${modelId})...`);
      for (const [key, clip] of Object.entries(manifest.clips)) {
        if (onlySet && !onlySet.has(key)) continue;
        const outPath = path.join(OUT_DIR, clip.file);
        if (fs.existsSync(outPath) && !force) {
          console.log(`  [skip] ${clip.file} (already exists; pass --force to overwrite)`);
          continue;
        }
        const info = await synthesizeEleven({ text: clip.tts, voiceId, modelId, outPath, apiKey });
        console.log(`  [ok]   ${info.file} (${(info.bytes / 1024).toFixed(1)} KB, ${info.mime})`);
      }
    }
  }
  console.log('\nDone! Files saved to docs/assets/audio/.');
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
