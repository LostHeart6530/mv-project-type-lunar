import json
import re
import subprocess
from pathlib import Path
import numpy as np

ROOT = Path(r"c:\Users\65132\Documents\chat\type-lunar-mv")
AUDIO_PATH = ROOT / "assets" / "audio" / "type_lunar.mp3"
LRC_PATH = ROOT / "assets" / "audio" / "type_lunar.lrc"
DATA_DIR = ROOT / "remotion" / "src" / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

FPS = 60
SR = 44100
N_FFT = 2048

ACT1_ZH_TRANSLATIONS = {
    "かごめかごめ籠の中の鳥は": "笼中鸟啊笼中鸟，囚于樊笼的孤鸟",
    "いついつ出やる": "究竟何时方能振翅而出",
    "後ろの正面だあれ": "此刻站在你身后的究竟是谁",
}


def decode_mono_pcm(audio_path: Path, sr: int = SR) -> np.ndarray:
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-i",
        str(audio_path),
        "-ac",
        "1",
        "-ar",
        str(sr),
        "-f",
        "f32le",
        "pipe:1",
    ]
    proc = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(proc.stdout, dtype=np.float32)


def normalize_p99(arr: np.ndarray) -> np.ndarray:
    scale = float(np.percentile(arr, 99.2))
    if scale <= 1e-9:
        return np.zeros_like(arr)
    return np.clip(arr / scale, 0.0, 1.0)


def analyze_audio(samples: np.ndarray, sr: int = SR, fps: int = FPS):
    duration = len(samples) / sr
    total_frames = int(np.ceil(duration * fps))
    hop = sr / fps
    window = np.hanning(N_FFT).astype(np.float32)
    freqs = np.fft.rfftfreq(N_FFT, d=1.0 / sr)

    bass_mask = (freqs >= 20) & (freqs <= 160)
    mid_mask = (freqs >= 200) & (freqs <= 2000)
    high_mask = (freqs >= 3000) & (freqs <= 12000)

    rms = np.zeros(total_frames, dtype=np.float32)
    bass = np.zeros(total_frames, dtype=np.float32)
    mid = np.zeros(total_frames, dtype=np.float32)
    high = np.zeros(total_frames, dtype=np.float32)
    onset = np.zeros(total_frames, dtype=np.float32)

    prev_mag = None
    half = N_FFT // 2
    n_samples = len(samples)

    for i in range(total_frames):
        center = int(round(i * hop))
        start = center - half
        end = start + N_FFT
        if start < 0 or end > n_samples:
            chunk = np.zeros(N_FFT, dtype=np.float32)
            s_from = max(0, start)
            s_to = min(n_samples, end)
            c_from = s_from - start
            chunk[c_from : c_from + (s_to - s_from)] = samples[s_from:s_to]
        else:
            chunk = samples[start:end]

        rms[i] = float(np.sqrt(np.mean(chunk * chunk) + 1e-12))
        spec = np.abs(np.fft.rfft(chunk * window))
        bass[i] = float(np.sqrt(np.mean(spec[bass_mask] ** 2) + 1e-12))
        mid[i] = float(np.sqrt(np.mean(spec[mid_mask] ** 2) + 1e-12))
        high[i] = float(np.sqrt(np.mean(spec[high_mask] ** 2) + 1e-12))

        if prev_mag is not None:
            diff = np.maximum(spec - prev_mag, 0.0)
            onset[i] = float(np.mean(diff))
        prev_mag = spec

    # Global normalization (for full song) + Act1 local energy sensitivity
    rms_n = normalize_p99(rms)
    bass_n = normalize_p99(bass)
    mid_n = normalize_p99(mid)
    high_n = normalize_p99(high)
    onset_n = normalize_p99(onset)

    # Also compute Act1-normalized vocal/pad presence (0..27.5s is quieter than chorus)
    act1_frames = min(total_frames, int(30 * fps))
    act1_rms_local = normalize_p99(rms[:act1_frames])
    act1_mid_local = normalize_p99(mid[:act1_frames])

    # Detect exact kick drop frame between 26.5s and 28.0s
    f_lo = int(26.5 * fps)
    f_hi = min(total_frames, int(28.0 * fps))
    drop_slice = bass_n[f_lo:f_hi] * 0.7 + onset_n[f_lo:f_hi] * 0.3
    drop_frame = f_lo + int(np.argmax(drop_slice))
    drop_sec = round(drop_frame / fps, 4)

    def r4(arr):
        return [round(float(x), 4) for x in arr]

    full_payload = {
        "fps": fps,
        "sampleRate": sr,
        "duration": round(duration, 4),
        "totalFrames": total_frames,
        "act1DropFrame": drop_frame,
        "act1DropSec": drop_sec,
        "rms": r4(rms_n),
        "bass": r4(bass_n),
        "mid": r4(mid_n),
        "high": r4(high_n),
        "onset": r4(onset_n),
    }

    act1_payload = {
        "fps": fps,
        "duration": round(act1_frames / fps, 4),
        "totalFrames": act1_frames,
        "act1DropFrame": drop_frame,
        "act1DropSec": drop_sec,
        "rms": r4(rms_n[:act1_frames]),
        "rmsLocal": r4(act1_rms_local),
        "bass": r4(bass_n[:act1_frames]),
        "mid": r4(mid_n[:act1_frames]),
        "midLocal": r4(act1_mid_local),
        "high": r4(high_n[:act1_frames]),
        "onset": r4(onset_n[:act1_frames]),
    }

    return full_payload, act1_payload


def parse_lrc(lrc_path: Path):
    text = lrc_path.read_text(encoding="utf-8", errors="replace")
    tag_re = re.compile(r"\[(\d+):(\d+(?:\.\d+)?)\]")
    raw_entries = []
    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue
        tags = list(tag_re.finditer(line))
        if not tags:
            continue
        lyric_text = tag_re.sub("", line).strip()
        for m in tags:
            mm = int(m.group(1))
            ss = float(m.group(2))
            sec = round(mm * 60 + ss, 3)
            raw_entries.append((sec, lyric_text))

    raw_entries.sort(key=lambda x: x[0])

    # Build structured lyrics with start/end times
    entries = []
    for idx, (sec, lyric_text) in enumerate(raw_entries):
        if not lyric_text:
            continue
        # Skip credit metadata lines like "作词 : ..."
        if any(k in lyric_text for k in ("作词", "作曲", "编曲", "演唱", "社团", "专辑")):
            continue
        next_sec = raw_entries[idx + 1][0] if idx + 1 < len(raw_entries) else sec + 4.0
        end_sec = round(min(next_sec, sec + 8.0), 3)
        zh = ACT1_ZH_TRANSLATIONS.get(lyric_text, "")
        entries.append(
            {
                "index": len(entries),
                "startSec": sec,
                "endSec": end_sec,
                "startFrame": int(round(sec * FPS)),
                "endFrame": int(round(end_sec * FPS)),
                "ja": lyric_text,
                "zh": zh,
            }
        )
    return entries


def main():
    print(f"Decoding {AUDIO_PATH} ...")
    samples = decode_mono_pcm(AUDIO_PATH)
    full_data, act1_data = analyze_audio(samples)

    (DATA_DIR / "audio_analysis_full.json").write_text(
        json.dumps(full_data, separators=(",", ":")), encoding="utf-8"
    )
    (DATA_DIR / "audio_analysis_act1.json").write_text(
        json.dumps(act1_data, separators=(",", ":")), encoding="utf-8"
    )

    lyrics = parse_lrc(LRC_PATH)
    act1_lyrics = [x for x in lyrics if x["startSec"] < 28.0]
    (DATA_DIR / "lyrics.json").write_text(
        json.dumps({"fps": FPS, "all": lyrics, "act1": act1_lyrics}, ensure_ascii=False, indent=2),
        encoding="utf-8",
    )

    print(
        f"Done! duration={full_data['duration']}s, totalFrames={full_data['totalFrames']}, "
        f"act1DropFrame={full_data['act1DropFrame']} ({full_data['act1DropSec']}s)"
    )
    print("Act 1 lyrics parsed:")
    for item in act1_lyrics:
        print(
            f"  [{item['startSec']:06.2f}s - {item['endSec']:06.2f}s | f{item['startFrame']}-f{item['endFrame']}] "
            f"{item['ja']}  //  {item['zh']}"
        )


if __name__ == "__main__":
    main()
