import argparse
import array
import json
import math
import random
import struct
import wave
from pathlib import Path

SAMPLE_RATE = 44100
TWO_PI = 2.0 * math.pi


def db_to_amp(db):
    return math.pow(10.0, db / 20.0)


def make_key_click(rng, heavier=False):
    dur = 0.068 if heavier else 0.052
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    f_body = rng.uniform(210.0, 290.0) if heavier else rng.uniform(340.0, 560.0)
    f_click = rng.uniform(1600.0, 2400.0) if heavier else rng.uniform(2400.0, 4200.0)
    rel_idx = int(SAMPLE_RATE * (0.032 if heavier else 0.024))
    gain = 0.42 if heavier else 0.28
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        white = rng.uniform(-1.0, 1.0)
        lp = lp * 0.68 + white * 0.32
        hp = white - lp
        # Sharp switch click + hollow ABS keycap resonance
        trans = math.exp(-t * 360.0) * (hp * 0.75 + math.sin(TWO_PI * f_click * t) * 0.35)
        body = math.exp(-t * (85.0 if heavier else 135.0)) * math.sin(TWO_PI * f_body * t) * 0.55
        s = trans + body
        if i >= rel_idx:
            tr = (i - rel_idx) / SAMPLE_RATE
            s += math.exp(-tr * 290.0) * hp * 0.25
        buf[i] = s * gain
    return buf


def make_mouse_click(rng):
    dur = 0.095
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    up_idx = int(SAMPLE_RATE * 0.054)
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.55 + w * 0.45
        hp = w - lp
        s = math.exp(-t * 540.0) * (hp * 0.7 + math.sin(TWO_PI * 3600.0 * t) * 0.45) * 0.34
        if i >= up_idx:
            tu = (i - up_idx) / SAMPLE_RATE
            s += math.exp(-tu * 620.0) * (hp * 0.55 + math.sin(TWO_PI * 4300.0 * tu) * 0.35) * 0.22
        buf[i] = s
    return buf


def make_oo_didi():
    dur = 0.24
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    pulse_starts = (0.0, 0.092)
    for start in pulse_starts:
        s0 = int(start * SAMPLE_RATE)
        p_len = int(0.068 * SAMPLE_RATE)
        for k in range(p_len):
            idx = s0 + k
            if idx >= n:
                break
            t = k / SAMPLE_RATE
            env = min(1.0, t / 0.004) * math.exp(-t * 48.0)
            f0 = 1340.0 + 210.0 * (t / 0.068)
            sig = (
                0.68 * math.sin(TWO_PI * f0 * t)
                + 0.26 * math.sin(TWO_PI * f0 * 2.0 * t)
                + 0.10 * math.sin(TWO_PI * f0 * 3.0 * t)
            )
            buf[idx] += sig * env * 0.30
    return buf


def make_win_shake(rng):
    dur = 0.52
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.015) * (1.0 - t / dur)
        mod = 0.5 + 0.5 * math.sin(TWO_PI * 34.0 * t)
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.86 + w * 0.14
        sig = (
            math.sin(TWO_PI * 135.0 * t) * 0.45
            + math.sin(TWO_PI * 248.0 * t) * 0.25
            + lp * 0.45
        )
        buf[i] = sig * env * mod * 0.28
    return buf


def make_xp_error_dong():
    dur = 0.36
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for i in range(n):
        t = i / SAMPLE_RATE
        attack = min(1.0, t / 0.003)
        decay_low = math.exp(-t * 11.5)
        decay_hi = math.exp(-t * 28.0)
        # Resonant deep chordal "dong" reminiscent of Windows XP Critical Stop
        low = (
            0.55 * math.sin(TWO_PI * 158.0 * t)
            + 0.42 * math.sin(TWO_PI * 212.0 * t)
            + 0.30 * math.sin(TWO_PI * 316.0 * t)
        ) * decay_low
        hi = (
            0.28 * math.sin(TWO_PI * 632.0 * t)
            + 0.16 * math.sin(TWO_PI * 948.0 * t)
        ) * decay_hi
        buf[i] = (low + hi) * attack * 0.42
    return buf


def mix_mono_kernel(left, right, kernel, start_sec, gain=1.0, pan=0.0):
    s0 = int(start_sec * SAMPLE_RATE)
    total = len(left)
    if s0 >= total:
        return
    lg = gain * math.sqrt(0.5 * (1.0 - pan))
    rg = gain * math.sqrt(0.5 * (1.0 + pan))
    k_len = len(kernel)
    end = min(total, s0 + k_len)
    start_k = max(0, -s0)
    for idx in range(max(0, s0), end):
        val = kernel[idx - s0 + start_k if s0 < 0 else idx - s0]
        left[idx] += val * lg
        right[idx] += val * rg


def add_room_tone(left, right, rng):
    total = len(left)
    tile_len = SAMPLE_RATE * 2
    tile_l = array.array("f", [0.0] * tile_len)
    tile_r = array.array("f", [0.0] * tile_len)
    b0 = b1 = b2 = 0.0
    c0 = c1 = c2 = 0.0
    amp = db_to_amp(-50.0)
    for i in range(tile_len):
        t = i / SAMPLE_RATE
        w1 = rng.uniform(-1.0, 1.0)
        w2 = rng.uniform(-1.0, 1.0)
        b0 = 0.96 * b0 + 0.04 * w1
        b1 = 0.85 * b1 + 0.15 * b0
        b2 = 0.72 * b2 + 0.28 * b1
        c0 = 0.96 * c0 + 0.04 * w2
        c1 = 0.85 * c1 + 0.15 * c0
        c2 = 0.72 * c2 + 0.28 * c1
        hum = 0.20 * math.sin(TWO_PI * 50.0 * t) + 0.10 * math.sin(TWO_PI * 100.0 * t)
        tile_l[i] = (b2 * 1.4 + hum) * amp
        tile_r[i] = (c2 * 1.4 + hum) * amp

    for i in range(total):
        ti = i % tile_len
        left[i] += tile_l[ti]
        right[i] += tile_r[ti]


def add_drone_segment(left, right, start_sec, dur_sec, gain_db, ramp_up=False):
    s0 = max(0, int(start_sec * SAMPLE_RATE))
    s1 = min(len(left), int((start_sec + dur_sec) * SAMPLE_RATE))
    if s1 <= s0:
        return
    base_amp = db_to_amp(gain_db)
    fade_in = min(int(1.2 * SAMPLE_RATE), (s1 - s0) // 4)
    fade_out = min(int(0.8 * SAMPLE_RATE), (s1 - s0) // 4)
    span = max(1, s1 - s0)

    # Precompute 1-second periodic sub-bass wave tables for fast synthesis
    tab_len = SAMPLE_RATE
    tab_l = array.array("f", [0.0] * tab_len)
    tab_r = array.array("f", [0.0] * tab_len)
    for k in range(tab_len):
        t = k / SAMPLE_RATE
        # Detuned dark sub-bass + hollow fifth
        vl = (
            0.56 * math.sin(TWO_PI * 47.0 * t)
            + 0.24 * math.sin(TWO_PI * 94.0 * t + 0.4)
            + 0.14 * math.sin(TWO_PI * 70.5 * t)
            + 0.08 * math.sin(TWO_PI * 141.0 * t + 1.1)
        )
        vr = (
            0.56 * math.sin(TWO_PI * 46.0 * t + 0.7)
            + 0.24 * math.sin(TWO_PI * 93.0 * t)
            + 0.14 * math.sin(TWO_PI * 71.0 * t + 0.5)
            + 0.08 * math.sin(TWO_PI * 140.0 * t)
        )
        tab_l[k] = vl
        tab_r[k] = vr

    block = 256
    for b_start in range(s0, s1, block):
        b_end = min(s1, b_start + block)
        rel = b_start - s0
        env = 1.0
        if fade_in > 0 and rel < fade_in:
            env = rel / fade_in
        elif fade_out > 0 and (s1 - b_start) < fade_out:
            env = (s1 - b_start) / fade_out
        if ramp_up:
            prog = rel / span
            env *= 0.45 + 0.85 * (prog * prog)
        lfo = 0.82 + 0.18 * math.sin(TWO_PI * 0.23 * (b_start / SAMPLE_RATE))
        g = base_amp * env * lfo
        for idx in range(b_start, b_end):
            ti = idx % tab_len
            left[idx] += tab_l[ti] * g
            right[idx] += tab_r[ti] * g


def add_tinnitus_segment(left, right, start_sec, dur_sec, gain_db, freq_hz, ramp_to_peak=False):
    s0 = max(0, int(start_sec * SAMPLE_RATE))
    s1 = min(len(left), int((start_sec + dur_sec) * SAMPLE_RATE))
    if s1 <= s0:
        return
    base_amp = db_to_amp(gain_db)
    span = max(1, s1 - s0)
    fade_in = min(int(1.8 * SAMPLE_RATE), span // 3)
    w1 = TWO_PI * float(freq_hz) / SAMPLE_RATE
    w2 = TWO_PI * float(freq_hz + 58.0) / SAMPLE_RATE

    # Use recurrence oscillator for high-speed pure sine synthesis
    cos1, sin1 = math.cos(w1), math.sin(w1)
    cos2, sin2 = math.cos(w2), math.sin(w2)
    x1, y1 = 1.0, 0.0
    x2, y2 = 1.0, 0.0

    block = 256
    for b_start in range(s0, s1, block):
        b_end = min(s1, b_start + block)
        rel = b_start - s0
        env = min(1.0, rel / fade_in) if fade_in > 0 else 1.0
        if ramp_to_peak:
            prog = rel / span
            env *= 0.32 + 1.05 * (prog ** 1.7)
        g = base_amp * env
        for idx in range(b_start, b_end):
            nx1 = x1 * cos1 - y1 * sin1
            ny1 = x1 * sin1 + y1 * cos1
            x1, y1 = nx1, ny1
            nx2 = x2 * cos2 - y2 * sin2
            ny2 = x2 * sin2 + y2 * cos2
            x2, y2 = nx2, ny2
            sig = (y1 * 0.78 + y2 * 0.22) * g
            left[idx] += sig
            right[idx] += sig * 0.96
        # Renormalize oscillator amplitude every block to prevent floating drift
        r1 = math.hypot(x1, y1)
        if r1 > 0:
            x1 /= r1
            y1 /= r1
        r2 = math.hypot(x2, y2)
        if r2 > 0:
            x2 /= r2
            y2 /= r2


def add_broadcast_static(left, right, start_sec, dur_sec, gain_db, rng):
    s0 = max(0, int(start_sec * SAMPLE_RATE))
    s1 = min(len(left), int((start_sec + dur_sec) * SAMPLE_RATE))
    if s1 <= s0:
        return
    base_amp = db_to_amp(gain_db)
    tile_len = SAMPLE_RATE * 2
    tile = array.array("f", [0.0] * tile_len)
    lp1 = lp2 = 0.0
    for k in range(tile_len):
        t = k / SAMPLE_RATE
        w = rng.uniform(-1.0, 1.0)
        lp1 = 0.76 * lp1 + 0.24 * w
        lp2 = 0.96 * lp2 + 0.04 * lp1
        bp = lp1 - lp2
        crackle = 1.8 * w if rng.random() < 0.0025 else 0.0
        carrier = 0.09 * math.sin(TWO_PI * 470.0 * t)
        tile[k] = bp * 1.6 + crackle * 0.25 + carrier

    span = max(1, s1 - s0)
    block = 256
    for b_start in range(s0, s1, block):
        b_end = min(s1, b_start + block)
        prog = (b_start - s0) / span
        g = base_amp * (0.35 + 1.15 * prog)
        for idx in range(b_start, b_end):
            v = tile[idx % tile_len] * g
            left[idx] += v
            right[idx] += v * 0.92


def build_audio(timeline_path, output_path):
    events = json.loads(timeline_path.read_text(encoding="utf-8"))
    meta = next(ev for ev in events if ev.get("type") == "meta")
    duration = float(meta["duration"])
    total_samples = int(round(duration * SAMPLE_RATE))

    left = array.array("f", [0.0] * total_samples)
    right = array.array("f", [0.0] * total_samples)
    rng = random.Random(20080247)

    key_variants = [make_key_click(rng, heavier=False) for _ in range(8)]
    enter_thud = make_key_click(rng, heavier=True)
    backspace_tap = make_key_click(rng, heavier=True)
    mouse_click = make_mouse_click(rng)
    oo_didi = make_oo_didi()
    win_shake = make_win_shake(rng)
    xp_dong = make_xp_error_dong()

    add_room_tone(left, right, rng)
    silence_windows = []

    for ev in events:
        t = float(ev["t"])
        et = ev["type"]

        if et == "cursor_click":
            pan = (float(ev.get("x", 480)) / 960.0 - 0.5) * 0.3
            mix_mono_kernel(left, right, mouse_click, t, gain=1.0, pan=pan)
            if ev.get("button") == "double":
                mix_mono_kernel(left, right, mouse_click, t + 0.13, gain=0.95, pan=pan)

        elif et == "oo_msg":
            if ev.get("sound", "oo_msg") != "none":
                mix_mono_kernel(left, right, oo_didi, t, gain=0.95, pan=0.05)

        elif et == "win_shake":
            mix_mono_kernel(left, right, win_shake, t, gain=1.0, pan=0.0)

        elif et == "ime_type":
            steps = ev.get("steps") or []
            for s_idx, st in enumerate(steps):
                st_t = t + float(st.get("dt", 0.0))
                act = st.get("action")
                if act == "pinyin":
                    raw = st.get("raw", "")
                    next_t = t + float(steps[s_idx + 1]["dt"]) if s_idx + 1 < len(steps) else st_t + 0.5
                    span = max(0.18, min(0.65, (next_t - st_t) * 0.78))
                    n_chars = max(1, len(raw))
                    step_dt = span / n_chars
                    for c in range(n_chars):
                        kt = st_t + c * step_dt + rng.uniform(-0.008, 0.008)
                        kv = key_variants[rng.randrange(len(key_variants))]
                        mix_mono_kernel(left, right, kv, max(0.0, kt), gain=rng.uniform(0.82, 1.08), pan=rng.uniform(-0.14, 0.14))
                elif act == "commit":
                    kv = key_variants[rng.randrange(len(key_variants))]
                    mix_mono_kernel(left, right, kv, st_t, gain=1.05, pan=0.0)
                elif act == "backspace":
                    cnt = int(st.get("count", 1))
                    for c in range(cnt):
                        mix_mono_kernel(left, right, backspace_tap, st_t + c * 0.12, gain=0.88, pan=0.12)
                elif act == "enter":
                    mix_mono_kernel(left, right, enter_thud, st_t, gain=1.22, pan=0.08)

        elif et == "cmd_type":
            cmd_text = str(ev.get("text", ""))
            ci = float(ev.get("char_interval", 0.08))
            for i in range(len(cmd_text)):
                kv = key_variants[rng.randrange(len(key_variants))]
                mix_mono_kernel(left, right, kv, t + i * ci, gain=rng.uniform(0.85, 1.12), pan=rng.uniform(-0.15, 0.15))
            enter_t = t + len(cmd_text) * ci + float(ev.get("enter_delay", 0.25))
            mix_mono_kernel(left, right, enter_thud, enter_t, gain=1.25, pan=0.06)

        elif et == "popup_spawn":
            if ev.get("sound", "xp_error") != "none":
                pan = (float(ev.get("x", 320)) / 960.0 - 0.5) * 0.5
                gain = 1.18 if t < 4.0 else 0.96
                mix_mono_kernel(left, right, xp_dong, t, gain=gain, pan=pan)

        elif et == "popup_storm":
            count = int(ev.get("count", 40))
            dur = float(ev.get("duration", 12.0))
            curve = float(ev.get("curve", 2.4))
            storm_rng = random.Random(int(ev.get("seed", 20080247)))
            for i in range(count):
                frac = i / (count - 1) if count > 1 else 1.0
                spawn_t = t + dur * (1.0 - math.pow(1.0 - frac, curve))
                pan = storm_rng.uniform(-0.62, 0.62)
                # Escalate loudness smoothly into climax overload
                gain = 0.72 + 0.68 * (frac ** 1.35)
                mix_mono_kernel(left, right, xp_dong, spawn_t, gain=gain, pan=pan)

        elif et == "audio_cue":
            kind = ev.get("kind")
            dur = float(ev.get("duration", 4.0))
            gain_db = float(ev.get("gain_db", -24.0))
            if kind == "drone_start":
                add_drone_segment(left, right, t, dur, gain_db, ramp_up=False)
            elif kind == "drone_swell":
                add_drone_segment(left, right, t, dur, gain_db, ramp_up=(t >= 200.0 or t < 4.0))
            elif kind == "tinnitus_start":
                add_tinnitus_segment(left, right, t, dur, gain_db, float(ev.get("freq", 4950)), ramp_to_peak=False)
            elif kind == "tinnitus_peak":
                add_tinnitus_segment(left, right, t, dur, gain_db, float(ev.get("freq", 5900)), ramp_to_peak=True)
            elif kind == "broadcast_static":
                add_broadcast_static(left, right, t, dur, gain_db, rng)
            elif kind == "hard_cut_silence":
                silence_windows.append((t, t + dur))

    # Apply smooth soft-clipping overdrive ceiling (-1.2 dB) so climax slams cleanly without harsh digital wrap
    ceiling = db_to_amp(-1.2)
    pcm = array.array("h", [0] * (total_samples * 2))

    # Precompute sample-exact hard silence masks (zero tail, literal 0 amplitude)
    silence_ranges = [
        (max(0, int(round(a * SAMPLE_RATE))), min(total_samples, int(round(b * SAMPLE_RATE))))
        for a, b in silence_windows
    ]
    for a, b in silence_ranges:
        for i in range(a, b):
            left[i] = 0.0
            right[i] = 0.0

    # Gentle 4ms anti-click micro-fade ONLY at resumption after cold open (never on hard cut entry!)
    for a, b in silence_ranges:
        if b < total_samples:
            fade_n = min(int(0.006 * SAMPLE_RATE), total_samples - b)
            for k in range(fade_n):
                f = k / fade_n
                left[b + k] *= f
                right[b + k] *= f

    scale_16 = 32767.0 * ceiling
    for i in range(total_samples):
        sl = left[i]
        sr = right[i]
        if sl != 0.0:
            sl = math.tanh(sl * 1.08)
        if sr != 0.0:
            sr = math.tanh(sr * 1.08)
        pcm[2 * i] = max(-32767, min(32767, int(round(sl * scale_16))))
        pcm[2 * i + 1] = max(-32767, min(32767, int(round(sr * scale_16))))

    output_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(output_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(pcm.tobytes())

    print(f"音频合成完成: {output_path} ({duration:.2f}s, {SAMPLE_RATE}Hz, 16-bit stereo PCM)")


def main():
    script_dir = Path(__file__).resolve().parent
    project_root = script_dir.parent
    parser = argparse.ArgumentParser(description="按时间轴离线合成第 01 集高动态立体声音轨")
    parser.add_argument("--timeline", type=Path, default=project_root / "story" / "ep01_timeline.json")
    parser.add_argument("--output", type=Path, default=project_root / "assets" / "audio" / "ep01_audio.wav")
    args = parser.parse_args()
    build_audio(args.timeline, args.output)


if __name__ == "__main__":
    main()
