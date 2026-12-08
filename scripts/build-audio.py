#!/usr/bin/env python3
"""Pre-render every spoken English phrase locally using Piper neural TTS.

Extracts all spoken phrases directly from the JS lesson data modules (via Node),
renders natural local neural voices using Piper (.onnx models) + ffmpeg MP3
compression into src/audio/<voice>/<sha1>.mp3, and writes src/js/audio-manifest.js.

Usage:
    python scripts/build-audio.py
    python scripts/build-audio.py --voices en_US-amy-medium en_US-ryan-medium
    python scripts/build-audio.py --voice-dir "C:\\Users\\MIKE\\piper\\piper\\voices"
"""

from __future__ import annotations

import argparse
import hashlib
import json
import subprocess
import tempfile
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "src" / "audio"
MANIFEST_JS = ROOT / "src" / "js" / "audio-manifest.js"
DEFAULT_VOICE_DIR = Path(r"C:\Users\MIKE\piper\piper\voices")
DEFAULT_VOICES = ["en_US-amy-medium", "en_US-ryan-medium"]

NODE_EXTRACT_SCRIPT = r"""
const path = require('node:path');
const root = process.argv[1];
const DWQ = require(path.join(root, 'src/js/data-words-quiz.js'));
const DPR = require(path.join(root, 'src/js/data-puzzles-reading.js'));
const DG = require(path.join(root, 'src/js/data-grammar.js'));
const AL = require(path.join(root, 'src/js/activity-logic.js'));

const set = new Set();
function add(s) {
  if (typeof s !== 'string') return;
  const clean = s.replace(/\s+/g, ' ').trim();
  if (clean) set.add(clean);
}

// Voice preview greeting
add('Hello! Let us learn English together!');

// 24 words + full example speakText
for (const w of DWQ.WORDS) {
  add(w.word);
  add(w.speakText);
}

// Profile interactive tap-to-hear chips
for (const o of DWQ.PROFILE_OPTIONS.likes) add('I like ' + o.label);
for (const o of DWQ.PROFILE_OPTIONS.traits) add('I am ' + o.label);
for (const o of DWQ.PROFILE_OPTIONS.dreams) add('My dream is to ' + o.label);

// Default All About Me intro
add(AL.buildAboutMeSentences({ name: '', likes: [], traits: [], dreams: [] }).join(' '));

// Listen questions
for (const q of DWQ.QUESTIONS) {
  if (q.speakText) add(q.speakText);
}

// Brain breaks
for (const b of DWQ.BRAIN_BREAKS) {
  add(b.title + '. ' + b.instruction);
}

// Scramble puzzle answers
for (const p of DPR.PUZZLES) {
  if (p.type === 'scramble') add(p.answer);
}

// Reading stories: pre-reading key words, individual sentences, and full story
const defaultProfile = { name: '', likes: [], traits: [], dreams: [] };
for (const st of DPR.STORIES) {
  if (Array.isArray(st.keyWords)) {
    for (const kw of st.keyWords) add(kw.word + '. ' + kw.meaning);
  }
  const resolved = st.sentences.map(s => AL.interpolateStoryText(s, defaultProfile));
  for (const s of resolved) add(s);
  add(resolved.join(' '));
}

// Grammar items & 60-second mini-lesson examples
for (const g of DG.GRAMMAR_ITEMS) add(g.fullSentence);
for (const guide of Object.values(DG.GRAMMAR_GUIDES || {})) {
  for (const r of guide.rules) add(r.example);
}

process.stdout.write(JSON.stringify(Array.from(set)));
"""


def extract_phrases() -> list[str]:
    res = subprocess.run(
        ["node", "-e", NODE_EXTRACT_SCRIPT, str(ROOT)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    return json.loads(res.stdout)


def audio_key(phrase: str) -> str:
    return hashlib.sha1(phrase.encode("utf-8")).hexdigest()[:12]


def build_voice(phrases: list[str], voice: str, voice_dir: Path) -> tuple[dict[str, str], int]:
    from piper import PiperVoice, SynthesisConfig

    model_path = voice_dir / f"{voice}.onnx"
    if not model_path.exists():
        raise SystemExit(f"Piper voice model not found: {model_path}")

    piper_voice = PiperVoice.load(str(model_path))
    # Gentle, crystal-clear cadence tuned for an A1 beginner learner
    syn_cfg = SynthesisConfig(length_scale=1.06, noise_scale=0.667, noise_w_scale=0.8)

    out_dir = AUDIO_DIR / voice
    out_dir.mkdir(parents=True, exist_ok=True)

    voice_map: dict[str, str] = {}
    built = 0
    for phrase in phrases:
        rel = f"src/audio/{voice}/{audio_key(phrase)}.mp3"
        voice_map[phrase] = rel
        out_path = ROOT / rel
        if out_path.exists() and out_path.stat().st_size > 500:
            continue

        with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
            wav_path = Path(tmp.name)
        try:
            with wave.open(str(wav_path), "wb") as wav_file:
                piper_voice.synthesize_wav(phrase, wav_file, syn_config=syn_cfg)
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    "-loglevel",
                    "error",
                    "-i",
                    str(wav_path),
                    "-codec:a",
                    "libmp3lame",
                    "-qscale:a",
                    "5",
                    str(out_path),
                ],
                check=True,
            )
            built += 1
        finally:
            wav_path.unlink(missing_ok=True)

    return voice_map, built


def write_manifest_js(manifests: dict[str, dict[str, str]]) -> None:
    payload = json.dumps(manifests, ensure_ascii=False, sort_keys=True)
    content = (
        "// Generated by scripts/build-audio.py using local Piper neural TTS — do not edit by hand.\n"
        "(function (root) {\n"
        "  'use strict';\n"
        f"  const MANIFEST = {payload};\n"
        "  if (typeof module !== 'undefined' && module.exports) {\n"
        "    module.exports = MANIFEST;\n"
        "  } else {\n"
        "    root.StarWorld = root.StarWorld || {};\n"
        "    root.StarWorld.AudioManifest = MANIFEST;\n"
        "  }\n"
        "})(typeof globalThis !== 'undefined' ? globalThis : window);\n"
    )
    MANIFEST_JS.write_text(content, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Build local Piper neural MP3 voices for My Star World")
    parser.add_argument("--voices", nargs="+", default=DEFAULT_VOICES)
    parser.add_argument("--voice-dir", type=Path, default=DEFAULT_VOICE_DIR)
    args = parser.parse_args()

    phrases = extract_phrases()
    manifests: dict[str, dict[str, str]] = {}
    total_built = 0

    for voice in args.voices:
        vmap, built = build_voice(phrases, voice, args.voice_dir)
        manifests[voice] = vmap
        total_built += built
        print(f"Piper voice {voice}: {len(phrases)} phrases mapped, {built} newly rendered")

    write_manifest_js(manifests)
    total_mb = sum(p.stat().st_size for p in AUDIO_DIR.rglob("*.mp3")) / 1048576
    print(f"Done! {len(manifests)} local Piper voices ready ({total_built} rendered, {total_mb:.2f} MB total)")


if __name__ == "__main__":
    main()
