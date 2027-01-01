#!/usr/bin/env python3
"""
Batch-generates realistic Arabic Neural TTS MP3 files for non-Quranic invocations
(the 157 Quranic invocations use real human EveryAyah recitation automatically).

Usage:
    pip install edge-tts
    python3 scripts/generate-duaa-audio.py

Output:
    public/audio/duaas/<id>.mp3
"""

import asyncio
import json
import re
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
CATALOG_PATH = ROOT / "src" / "catalog" / "duaas_library.json"
OUT_DIR = ROOT / "public" / "audio" / "duaas"
VOICE = "ar-SA-HamedNeural"  # Calm, clear Arabic male neural voice
RATE = "-10%"                # Slightly slower for clear pronunciation

QURAN_REF_RE = re.compile(
    r"(?:coran|quran|sourate)?\s*\d{1,3}\s*:\s*\d{1,3}|al-?(?:fatiha|ikhlas|falaq)|an-?nas\b",
    re.IGNORECASE,
)


async def generate_one(duaa: dict, semaphore: asyncio.Semaphore) -> None:
    out_file = OUT_DIR / f"{duaa['id']}.mp3"
    if out_file.exists():
        return
    async with semaphore:
        communicate = edge_tts.Communicate(duaa["arabic"], voice=VOICE, rate=RATE)
        await communicate.save(str(out_file))


async def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    duaas = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    targets = [d for d in duaas if not QURAN_REF_RE.search(str(d.get("source") or ""))]

    print(f"Total catalog: {len(duaas)} | Quranic (EveryAyah): {len(duaas) - len(targets)} | Neural TTS to generate: {len(targets)}")
    semaphore = asyncio.Semaphore(5)
    tasks = [generate_one(d, semaphore) for d in targets]
    await asyncio.gather(*tasks)
    print(f"Done! Audio files saved in {OUT_DIR}")


if __name__ == "__main__":
    asyncio.run(main())
