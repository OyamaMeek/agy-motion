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


def mix_mono(left, right, kernel, start_sec, gain=1.0, pan=0.0, hard_cut_sample=None):
    s0 = int(round(start_sec * SAMPLE_RATE))
    limit = hard_cut_sample if hard_cut_sample is not None else len(left)
    limit = min(limit, len(left))
    if s0 >= limit:
        return
    p = max(-1.0, min(1.0, pan))
    lg = gain * math.sqrt(0.5 * (1.0 - p))
    rg = gain * math.sqrt(0.5 * (1.0 + p))
    end = min(limit, s0 + len(kernel))
    for idx in range(max(0, s0), end):
        v = kernel[idx - s0]
        left[idx] += v * lg
        right[idx] += v * rg


def make_key_click(rng, heavy=False, mechanical_uniform=False):
    dur = 0.068 if heavy else 0.050
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    if mechanical_uniform:
        f_body = 420.0
        f_click = 3150.0
        gain = 0.34
    else:
        f_body = rng.uniform(205.0, 275.0) if heavy else rng.uniform(340.0, 540.0)
        f_click = rng.uniform(1650.0, 2350.0) if heavy else rng.uniform(2450.0, 4100.0)
        gain = 0.44 if heavy else 0.27
    rel_idx = int(SAMPLE_RATE * (0.032 if heavy else 0.022))
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.68 + w * 0.32
        hp = w - lp
        trans = math.exp(-t * 370.0) * (hp * 0.72 + math.sin(TWO_PI * f_click * t) * 0.36)
        body = math.exp(-t * (88.0 if heavy else 140.0)) * math.sin(TWO_PI * f_body * t) * 0.55
        s = trans + body
        if i >= rel_idx:
            tr = (i - rel_idx) / SAMPLE_RATE
            s += math.exp(-tr * 300.0) * hp * 0.22
        buf[i] = s * gain
    return buf


def make_mouse_click(rng, double=False):
    dur = 0.21 if double else 0.09
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    offsets = (0.0, 0.105) if double else (0.0,)
    for off in offsets:
        s0 = int(off * SAMPLE_RATE)
        sub_n = int(0.085 * SAMPLE_RATE)
        up_idx = int(0.048 * SAMPLE_RATE)
        lp = 0.0
        for k in range(sub_n):
            if s0 + k >= n:
                break
            t = k / SAMPLE_RATE
            w = rng.uniform(-1.0, 1.0)
            lp = lp * 0.55 + w * 0.45
            hp = w - lp
            s = math.exp(-t * 560.0) * (hp * 0.68 + math.sin(TWO_PI * 3650.0 * t) * 0.45) * 0.36
            if k >= up_idx:
                tu = (k - up_idx) / SAMPLE_RATE
                s += math.exp(-tu * 650.0) * (hp * 0.52 + math.sin(TWO_PI * 4350.0 * tu) * 0.34) * 0.22
            buf[s0 + k] += s
    return buf


def make_oo_didi():
    dur = 0.34
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for idx_p, start in enumerate((0.0, 0.095, 0.19)):
        s0 = int(start * SAMPLE_RATE)
        plen = int(0.068 * SAMPLE_RATE)
        base_f = 1320.0 + idx_p * 75.0
        for k in range(plen):
            if s0 + k >= n:
                break
            t = k / SAMPLE_RATE
            env = min(1.0, t / 0.004) * math.exp(-t * 46.0)
            f0 = base_f + 160.0 * (t / 0.068)
            sig = (
                0.68 * math.sin(TWO_PI * f0 * t)
                + 0.24 * math.sin(TWO_PI * f0 * 2.0 * t)
                + 0.08 * math.sin(TWO_PI * f0 * 3.0 * t)
            )
            buf[s0 + k] += sig * env * 0.45
    return buf


def make_mascot_alert(pitch_mult=1.0):
    dur = 0.38
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for i in range(n):
        t = i / SAMPLE_RATE
        pop = math.exp(-t * 180.0) * math.sin(TWO_PI * (780.0 + 900.0 * math.exp(-t * 90.0)) * t) * 0.55
        chime_env = min(1.0, t / 0.004) * math.exp(-t * 14.0)
        f1 = 1046.5 * pitch_mult
        f2 = 1396.9 * pitch_mult
        chime = (0.52 * math.sin(TWO_PI * f1 * t) + 0.38 * math.sin(TWO_PI * f2 * t + 0.4)) * chime_env
        buf[i] = (pop + chime) * 0.55
    return buf


def make_paper_restore(rng):
    dur = 0.36
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.42 + w * 0.58
        bp = w - lp
        burst1 = math.exp(-((t - 0.05) ** 2) / 0.0012)
        burst2 = math.exp(-((t - 0.14) ** 2) / 0.0025)
        burst3 = math.exp(-((t - 0.24) ** 2) / 0.0030)
        env = 0.85 * burst1 + 0.65 * burst2 + 0.45 * burst3
        tonal = math.sin(TWO_PI * (520.0 + 280.0 * t) * t) * 0.15
        buf[i] = (bp * 0.78 + tonal) * env * 0.52
    return buf


def make_xp_critical_stop():
    dur = 0.44
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for i in range(n):
        t = i / SAMPLE_RATE
        atk = min(1.0, t / 0.003)
        d_low = math.exp(-t * 10.5)
        d_hi = math.exp(-t * 26.0)
        low = (
            0.56 * math.sin(TWO_PI * 156.0 * t)
            + 0.44 * math.sin(TWO_PI * 208.0 * t)
            + 0.32 * math.sin(TWO_PI * 312.0 * t)
        ) * d_low
        hi = (
            0.30 * math.sin(TWO_PI * 624.0 * t)
            + 0.18 * math.sin(TWO_PI * 936.0 * t)
        ) * d_hi
        buf[i] = (low + hi) * atk * 0.52
    return buf


def make_ctrl_a_shock(rng):
    dur = 1.45
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        atk = min(1.0, t / 0.008)
        f_drop = 62.0 + 78.0 * math.exp(-t * 4.5)
        sub = math.sin(TWO_PI * f_drop * t) * math.exp(-t * 2.4) * 0.62
        metallic = (
            math.sin(TWO_PI * 418.0 * t) * 0.22
            + math.sin(TWO_PI * 611.0 * t) * 0.18
            + math.sin(TWO_PI * 1288.0 * t) * 0.11
        ) * math.exp(-t * 3.8)
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.75 + w * 0.25
        whoosh = (w - lp) * math.exp(-t * 11.0) * 0.25
        buf[i] = (sub + metallic + whoosh) * atk * 0.68
    return buf


def make_hijack_snap(rng):
    dur = 0.24
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.004) * math.exp(-t * 19.0)
        freq = 1480.0 - 1120.0 * min(1.0, t / 0.14)
        zap = math.sin(TWO_PI * freq * t) * 0.55 + rng.uniform(-1.0, 1.0) * math.exp(-t * 35.0) * 0.28
        buf[i] = zap * env * 0.48
    return buf


def make_ghost_key(rng, is_backspace=False):
    # Cold hollow-metallic keystroke distinct from human membrane keyboard
    dur = 0.095 if is_backspace else 0.072
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    f_ring = 980.0 if is_backspace else 1240.0
    f_body = 260.0 if is_backspace else 360.0
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.58 + w * 0.42
        hp = w - lp
        click = math.exp(-t * 440.0) * hp * 0.65
        hollow = math.exp(-t * 48.0) * (0.42 * math.sin(TWO_PI * f_ring * t) + 0.22 * math.sin(TWO_PI * f_ring * 1.49 * t))
        body = math.exp(-t * 110.0) * math.sin(TWO_PI * f_body * t) * 0.38
        buf[i] = (click + hollow + body) * (0.44 if is_backspace else 0.34)
    return buf


def make_xp_balloon_pop():
    dur = 0.22
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for i in range(n):
        t = i / SAMPLE_RATE
        atk = min(1.0, t / 0.004)
        env = atk * math.exp(-t * 24.0)
        sig = 0.55 * math.sin(TWO_PI * 880.0 * t) + 0.35 * math.sin(TWO_PI * 1320.0 * t)
        buf[i] = sig * env * 0.44
    return buf


def make_oo_fail():
    # Dull two-note downward XP exclamation/blocked tone
    dur = 0.36
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for idx_n, (st, freq) in enumerate(((0.0, 440.0), (0.11, 311.0))):
        s0 = int(st * SAMPLE_RATE)
        slen = int(0.22 * SAMPLE_RATE)
        for k in range(slen):
            if s0 + k >= n:
                break
            t = k / SAMPLE_RATE
            env = min(1.0, t / 0.004) * math.exp(-t * 16.0)
            sig = 0.65 * math.sin(TWO_PI * freq * t) + 0.25 * math.sin(TWO_PI * freq * 2.0 * t)
            buf[s0 + k] += sig * env * 0.48
    return buf


def make_ghost_appear_sting(rng):
    dur = 1.15
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for i in range(n):
        t = i / SAMPLE_RATE
        atk = min(1.0, t / 0.04)
        env = atk * math.exp(-t * 2.8)
        sig = (
            0.46 * math.sin(TWO_PI * 64.0 * t)
            + 0.28 * math.sin(TWO_PI * 388.0 * t)
            + 0.22 * math.sin(TWO_PI * 407.0 * t)
            + rng.uniform(-1.0, 1.0) * 0.05 * math.exp(-t * 6.0)
        )
        buf[i] = sig * env * 0.62
    return buf


def make_recycle_drop(rng):
    # Crisp XP crumpled paper + bin clunk
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.45 + w * 0.55
        hp = w - lp
        cr1 = math.exp(-((t - 0.04) ** 2) / 0.0009)
        cr2 = math.exp(-((t - 0.13) ** 2) / 0.0016)
        clunk = math.exp(-max(0.0, t - 0.16) * 28.0) * (1.0 if t >= 0.16 else 0.0) * math.sin(TWO_PI * 215.0 * t)
        buf[i] = (hp * (0.78 * cr1 + 0.62 * cr2) + clunk * 0.58) * 0.58
    return buf


def make_clock_tick_thud():
    dur = 0.55
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for i in range(n):
        t = i / SAMPLE_RATE
        atk = min(1.0, t / 0.004)
        tick = math.exp(-t * 140.0) * math.sin(TWO_PI * 1950.0 * t) * 0.45
        thud = math.exp(-t * 6.5) * math.sin(TWO_PI * (74.0 - 24.0 * min(1.0, t / 0.35)) * t) * 0.72
        buf[i] = (tick + thud) * atk * 0.68
    return buf


def make_usb_connect():
    # Classic two-note ascending Windows XP hardware insert chime ("ding-dong")
    dur = 0.44
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for st, freq in ((0.0, 587.33), (0.115, 880.0)):
        s0 = int(st * SAMPLE_RATE)
        slen = int(0.28 * SAMPLE_RATE)
        for k in range(slen):
            if s0 + k >= n:
                break
            t = k / SAMPLE_RATE
            env = min(1.0, t / 0.004) * math.exp(-t * 11.5)
            sig = (
                0.62 * math.sin(TWO_PI * freq * t)
                + 0.26 * math.sin(TWO_PI * freq * 2.0 * t)
                + 0.10 * math.sin(TWO_PI * freq * 3.0 * t)
            )
            buf[s0 + k] += sig * env * 0.52
    return buf


def make_cam_shutter(rng):
    # Sharp two-stage vintage mechanical/digital camera shutter snap ("ka-cha")
    dur = 0.24
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.48 + w * 0.52
        hp = w - lp
        c1 = math.exp(-((t - 0.012) ** 2) / 0.000045)
        c2 = math.exp(-((t - 0.088) ** 2) / 0.000085)
        metal = (
            math.sin(TWO_PI * 2420.0 * t) * 0.34
            + math.sin(TWO_PI * 4180.0 * t) * 0.24
        ) * (c1 * 0.9 + c2 * 0.72)
        thump = math.exp(-t * 95.0) * math.sin(TWO_PI * 195.0 * t) * 0.35
        buf[i] = (hp * (0.95 * c1 + 0.82 * c2) + metal + thump) * 0.78
    return buf


def make_photo_switch_pulse(rng):
    dur = 0.72
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        atk = min(1.0, t / 0.015)
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.72 + w * 0.28
        hp = w - lp
        sub = math.sin(TWO_PI * (58.0 - 12.0 * min(1.0, t / 0.5)) * t) * math.exp(-t * 4.2) * 0.56
        hiss = hp * math.exp(-t * 9.0) * 0.16
        tone = math.sin(TWO_PI * 462.0 * t) * math.exp(-t * 7.5) * 0.12
        buf[i] = (sub + hiss + tone) * atk * 0.65
    return buf


def make_telecom_dead_tone():
    # Authentic 2007 China Mobile / Telecom SIT vacant-number 3-tone alert (950 -> 1400 -> 1800 Hz)
    dur = 1.05
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    tones = ((0.00, 0.28, 950.0), (0.31, 0.28, 1400.0), (0.62, 0.36, 1800.0))
    for st, td, freq in tones:
        s0 = int(st * SAMPLE_RATE)
        slen = int(td * SAMPLE_RATE)
        for k in range(slen):
            if s0 + k >= n:
                break
            t = k / SAMPLE_RATE
            env = min(1.0, t / 0.008) * min(1.0, max(0.0, (td - t) / 0.015))
            sig = 0.74 * math.sin(TWO_PI * freq * t) + 0.16 * math.sin(TWO_PI * freq * 2.0 * t)
            buf[s0 + k] += sig * env * 0.42
    return buf


def make_oo_file_recv():
    dur = 0.40
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for st, freq in ((0.0, 1046.5), (0.12, 1567.98)):
        s0 = int(st * SAMPLE_RATE)
        slen = int(0.24 * SAMPLE_RATE)
        for k in range(slen):
            if s0 + k >= n:
                break
            t = k / SAMPLE_RATE
            env = min(1.0, t / 0.004) * math.exp(-t * 14.0)
            sig = 0.65 * math.sin(TWO_PI * freq * t) + 0.25 * math.sin(TWO_PI * freq * 2.0 * t)
            buf[s0 + k] += sig * env * 0.46
    return buf


def make_oo_video_ring():
    # Bubbly classic 2007 IM video-call invitation chime (two ascending arpeggios)
    dur = 1.65
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    notes = (
        (0.00, 659.25), (0.11, 783.99), (0.22, 987.77), (0.33, 1318.51),
        (0.82, 659.25), (0.93, 783.99), (1.04, 987.77), (1.15, 1318.51),
    )
    for st, freq in notes:
        s0 = int(st * SAMPLE_RATE)
        slen = int(0.24 * SAMPLE_RATE)
        for k in range(slen):
            if s0 + k >= n:
                break
            t = k / SAMPLE_RATE
            env = min(1.0, t / 0.005) * math.exp(-t * 13.5)
            sig = 0.68 * math.sin(TWO_PI * freq * t) + 0.24 * math.sin(TWO_PI * freq * 2.0 * t)
            buf[s0 + k] += sig * env * 0.42
    return buf


def make_video_glitch_tear(rng):
    # Harsh 2007 UDP codec stutter + digital buffer freeze tear + vacuum sub drop
    dur = 1.25
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.52 + w * 0.48
        hp = w - lp
        if t < 0.72:
            # Stuttering 22Hz codec buffer repeat + harsh square buzz
            gate = 1.0 if int(t * 22.0) % 2 == 0 else 0.28
            sq = 1.0 if math.sin(TWO_PI * 186.0 * t) >= 0 else -1.0
            whine = math.sin(TWO_PI * (2480.0 + 700.0 * math.sin(TWO_PI * 14.0 * t)) * t)
            sig = (sq * 0.28 + whine * 0.22 + hp * 0.42) * gate
            env = min(1.0, t / 0.01)
            buf[i] = sig * env * 0.76
        else:
            # Vacuum sub-bass drop right as frame locks at 0 fps
            td = t - 0.72
            f_drop = 92.0 - 48.0 * min(1.0, td / 0.45)
            sub = math.sin(TWO_PI * f_drop * td) * math.exp(-td * 4.2) * 0.70
            hiss = hp * math.exp(-td * 12.0) * 0.14
            buf[i] = (sub + hiss) * 0.78
    return buf


def make_oo_didi_creepy():
    # Subtly detuned, hollow-echoing OO chime when frozen account types back
    dur = 0.62
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    for idx_p, start in enumerate((0.0, 0.105, 0.21)):
        s0 = int(start * SAMPLE_RATE)
        plen = int(0.11 * SAMPLE_RATE)
        base_f = 1235.0 + idx_p * 52.0
        for k in range(plen):
            if s0 + k >= n:
                break
            t = k / SAMPLE_RATE
            env = min(1.0, t / 0.005) * math.exp(-t * 28.0)
            sig = (
                0.62 * math.sin(TWO_PI * base_f * t)
                + 0.28 * math.sin(TWO_PI * (base_f * 1.018) * t)
                + 0.14 * math.sin(TWO_PI * (base_f * 0.5) * t)
            )
            val = sig * env * 0.46
            buf[s0 + k] += val
            echo_idx = s0 + k + int(0.16 * SAMPLE_RATE)
            if echo_idx < n:
                buf[echo_idx] += val * 0.34
    return buf


def make_wav_splice_tear(rng):
    # Sharp digital tape-splice snap + brief 180ms buffer crunch right at 00:13.0
    dur = 0.42
    n = int(SAMPLE_RATE * dur)
    buf = array.array("f", [0.0] * n)
    lp = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        w = rng.uniform(-1.0, 1.0)
        lp = lp * 0.45 + w * 0.55
        hp = w - lp
        snap = math.exp(-t * 90.0) * (hp * 0.92 + math.sin(TWO_PI * 2950.0 * t) * 0.45)
        crunch = (1.0 if int(t * 36.0) % 2 == 0 else 0.2) * math.exp(-t * 14.0) * math.sin(TWO_PI * 420.0 * t) * 0.35
        thump = math.exp(-t * 18.0) * math.sin(TWO_PI * (96.0 - 44.0 * min(1.0, t / 0.25)) * t) * 0.55
        buf[i] = (snap + crunch + thump) * 0.78
    return buf


def add_winrar_extract(left, right, start_sec, dur_sec, gain_amp, hard_cut_sample, rng):
    # Vintage 2007 IDE hard-drive seek flutter + subtle extraction progress clicks
    s0 = int(round(start_sec * SAMPLE_RATE))
    s1 = min(hard_cut_sample, int(round((start_sec + dur_sec) * SAMPLE_RATE)))
    if s0 >= s1:
        return
    n_ticks = max(4, int(dur_sec * 11.0))
    for k in range(n_ticks):
        kt = start_sec + (k / n_ticks) * dur_sec + rng.uniform(-0.012, 0.012)
        mix_mono(
            left, right, make_key_click(rng, heavy=False),
            kt, gain=gain_amp * 0.28, pan=rng.uniform(-0.15, 0.15), hard_cut_sample=hard_cut_sample,
        )
    lp = 0.0
    for idx in range(s0, s1):
        t = (idx - s0) / SAMPLE_RATE
        env = min(1.0, t / 0.15) * min(1.0, max(0.0, (dur_sec - t) / 0.20))
        w = rng.uniform(-1.0, 1.0)
        lp = 0.85 * lp + 0.15 * w
        whir = 0.24 * math.sin(TWO_PI * (148.0 + 18.0 * math.sin(TWO_PI * 2.5 * t)) * t)
        val = (whir + lp * 0.22) * env * gain_amp * 0.38
        left[idx] += val
        right[idx] += val * 0.96


def add_zhouyan_recording(left, right, start_sec, dur_sec, gain_amp, hard_cut_sample, rng):
    # 00:00 -> 00:13.0: Authentic 2005 cheap mic recording of Zhou Yan's panicked mechanical keyboard bursts + shallow breath + tape hiss + PC relay click
    s0 = int(round(start_sec * SAMPLE_RATE))
    s1 = min(hard_cut_sample, int(round((start_sec + dur_sec) * SAMPLE_RATE)))
    if s0 >= s1:
        return
    # Room mic tape hiss + 50Hz mains hum + nervous shallow breath swells
    lp = 0.0
    bp = 0.0
    for idx in range(s0, s1):
        t = (idx - s0) / SAMPLE_RATE
        env = min(1.0, t / 0.06)
        w = rng.uniform(-1.0, 1.0)
        lp = 0.72 * lp + 0.28 * w
        bp = 0.88 * bp + 0.12 * (w - lp)
        breath = 0.5 + 0.5 * math.sin(TWO_PI * 0.48 * t)
        breath_noise = bp * (0.14 + 0.18 * (breath ** 2))
        mains = 0.16 * math.sin(TWO_PI * 50.0 * t) + 0.09 * math.sin(TWO_PI * 150.0 * t)
        hiss = (w - lp) * 0.08
        val = (breath_noise + mains + hiss) * env * gain_amp * 0.52
        left[idx] += val
        right[idx] += val * 0.94

    # Rapid anxious 2005 keyboard bursts (~9 keys/sec in clusters, accelerating near 10s-13s)
    kt = 0.28
    while kt < dur_sec - 0.14:
        # Occasional brief panicked pause around 4.1s and 8.2s
        if 4.05 <= kt <= 4.55 or 8.15 <= kt <= 8.55:
            kt += 0.22
            continue
        is_heavy = (rng.random() < 0.16)
        k = make_key_click(rng, heavy=is_heavy)
        urgency = 0.85 if kt < 9.5 else 1.12
        mix_mono(
            left, right, k,
            start_sec + kt, gain=gain_amp * 0.82 * urgency,
            pan=rng.uniform(-0.14, 0.14), hard_cut_sample=hard_cut_sample,
        )
        step = rng.uniform(0.082, 0.135) if kt < 9.5 else rng.uniform(0.068, 0.105)
        kt += step

    # Faint PC relay / Wave Out Mix hijack click around 10.6s
    if dur_sec >= 11.2:
        mix_mono(
            left, right, make_hijack_snap(rng),
            start_sec + 10.65, gain=gain_amp * 0.42, pan=-0.06, hard_cut_sample=hard_cut_sample,
        )


def render_hum_phrase_buffer(dur_sec, pitch_scale, detune_drift, eerie_level, rng):
    # Pure-Python acoustic vocal-formant female humming of Ep 01's exact《仲夏夜微风》melody:
    # C4(261.63) -> E4(329.63) -> G4(392.00) -> E4(329.63) -> D4(293.66) -> B3(246.94) -> C4(261.63)
    # Closed-mouth female hum ("mmm") uses warm nasal formants (F1 ~310Hz, F2 ~1150Hz, soft F3 ~2550Hz),
    # smooth portamento pitch glides, gentle 5.4Hz vocal vibrato, and intimate breath air.
    n = int(round(dur_sec * SAMPLE_RATE))
    buf = array.array("f", [0.0] * n)
    # 7-note melody pattern (repeats cleanly if dur_sec > 7.4s)
    base_phrase = [
        (0.18, 0.92, 261.63),  # C4
        (1.10, 0.92, 329.63),  # E4
        (2.02, 1.08, 392.00),  # G4
        (3.10, 0.98, 329.63),  # E4
        (4.08, 0.98, 293.66),  # D4
        (5.06, 1.06, 246.94),  # B3
        (6.12, 1.38, 261.63),  # C4
    ]
    phrase_len = 7.75
    notes = []
    rep = 0
    while rep * phrase_len < dur_sec:
        off = rep * phrase_len
        for st, nd, fr in base_phrase:
            if off + st < dur_sec:
                notes.append((off + st, min(nd, dur_sec - (off + st)), fr))
        rep += 1

    phase1 = 0.0
    phase2 = 0.0
    cur_f = base_phrase[0][2] * pitch_scale
    lp_air = 0.0
    lp_air2 = 0.0

    # Pre-index note boundaries for O(N) sample synthesis
    ni = 0
    for i in range(n):
        t = i / SAMPLE_RATE
        while ni + 1 < len(notes) and t >= notes[ni + 1][0]:
            ni += 1
        st, nd, target_raw = notes[ni]
        local_t = t - st
        in_note = (0.0 <= local_t <= nd)

        drift = 1.0 - detune_drift * (t / max(0.1, dur_sec))
        target_f = target_raw * pitch_scale * drift
        # Smooth ~45ms human portamento glide
        cur_f += (target_f - cur_f) * 0.0011

        # Gentle vocal vibrato swelling after note onset
        vib_depth = 0.0065 * min(1.0, max(0.0, local_t / 0.22))
        vib = 1.0 + vib_depth * math.sin(TWO_PI * (5.35 - 0.6 * eerie_level) * t)
        f0 = cur_f * vib

        # Note phrasing envelope (soft attack, sustained hum, gentle breath taper)
        if in_note:
            atk = min(1.0, local_t / 0.095)
            rel = min(1.0, max(0.0, (nd - local_t) / 0.14))
            note_env = (atk ** 0.85) * (rel ** 0.9) * (0.86 + 0.14 * math.sin(math.pi * min(1.0, local_t / max(0.05, nd))))
        else:
            note_env = 0.0

        phase1 += TWO_PI * f0 / SAMPLE_RATE
        if phase1 > TWO_PI:
            phase1 -= TWO_PI

        # Closed-mouth female hum spectral balance (fundamental + 2nd + nasal 3rd/4th formant weighting)
        h1 = 0.72 * math.sin(phase1)
        h2 = 0.26 * math.sin(phase1 * 2.0 + 0.35)
        h3 = 0.11 * math.sin(phase1 * 3.0 + 0.8)
        h4 = 0.075 * math.sin(phase1 * 4.0 + 0.2)
        h5 = 0.032 * math.sin(phase1 * 5.0)
        voice = (h1 + h2 + h3 + h4 + h5) * note_env

        # Optional eerie detuned ghost-double voice in distorted/climax sections
        ghost = 0.0
        if eerie_level > 0.01:
            phase2 += TWO_PI * (f0 * (0.986 - 0.012 * eerie_level)) / SAMPLE_RATE
            if phase2 > TWO_PI:
                phase2 -= TWO_PI
            ghost = (0.48 * math.sin(phase2) + 0.22 * math.sin(phase2 * 2.0)) * note_env * (0.34 * eerie_level)

        # Soft intimate breath + 2007 electret mic floor
        w = rng.uniform(-1.0, 1.0)
        lp_air = 0.82 * lp_air + 0.18 * w
        lp_air2 = 0.94 * lp_air2 + 0.06 * lp_air
        breath = (lp_air - lp_air2) * (0.14 * note_env + 0.035)
        mic_hum = 0.025 * math.sin(TWO_PI * 100.0 * t)

        raw = voice + ghost + breath + mic_hum
        # Subtle warm analog saturation (cheap 2007 AC'97 mic preamp)
        buf[i] = math.tanh(raw * 1.25) * 0.72

    # Add ghostly room delay echo when eerie_level > 0
    if eerie_level > 0.01:
        d1 = int(0.24 * SAMPLE_RATE)
        d2 = int(0.51 * SAMPLE_RATE)
        echo_g1 = 0.28 * eerie_level
        echo_g2 = 0.16 * eerie_level
        for i in range(d1, n):
            buf[i] += buf[i - d1] * echo_g1
            if i >= d2:
                buf[i] += buf[i - d2] * echo_g2
    return buf


def add_linshu_hum(left, right, start_sec, dur_sec, gain_amp, hard_cut_sample, rng, mode="normal"):
    if mode == "normal":
        pitch_scale, drift, eerie = 1.0, 0.008, 0.08
    elif mode == "distorted":
        pitch_scale, drift, eerie = 0.985, 0.035, 0.58
    else:
        pitch_scale, drift, eerie = 0.96, 0.055, 0.95
    buf = render_hum_phrase_buffer(dur_sec, pitch_scale, drift, eerie, rng)
    s0 = int(round(start_sec * SAMPLE_RATE))
    end = min(hard_cut_sample, s0 + len(buf))
    delay_r = int(0.014 * SAMPLE_RATE) if mode != "normal" else int(0.005 * SAMPLE_RATE)
    for idx in range(max(0, s0), end):
        bi = idx - s0
        vl = buf[bi]
        vr = buf[bi - delay_r] if bi >= delay_r else buf[bi]
        left[idx] += vl * gain_amp
        right[idx] += vr * gain_amp


def add_cold_open_wav_splice(left, right, dur_sec, gain_amp, rng):
    # 0.0s -> 0.40s frantic 2005 keyboard -> 0.40s sharp splice tear -> 0.45s -> 3.96s eerie female hum + rising whine -> hard cut
    end_sample = min(len(left), int(round(min(3.98, dur_sec) * SAMPLE_RATE)))
    for kt in (0.04, 0.12, 0.20, 0.29, 0.36):
        mix_mono(left, right, make_key_click(rng, heavy=(kt > 0.32)), kt, gain=gain_amp * 0.72, pan=-0.08, hard_cut_sample=end_sample)
    mix_mono(left, right, make_wav_splice_tear(rng), 0.39, gain=gain_amp * 0.85, pan=0.0, hard_cut_sample=end_sample)
    add_linshu_hum(left, right, 0.46, max(0.5, dur_sec - 0.46), gain_amp * 0.96, end_sample, rng, mode="distorted")
    for i in range(int(0.42 * SAMPLE_RATE), end_sample):
        t = i / SAMPLE_RATE
        prog = (t - 0.42) / max(0.1, dur_sec - 0.42)
        whine = 0.18 * (0.4 + 0.6 * prog) * math.sin(TWO_PI * (3480.0 + 480.0 * prog) * t)
        sub = 0.28 * math.sin(TWO_PI * 56.0 * t)
        left[i] += (whine + sub) * gain_amp * 0.65
        right[i] += (whine * 0.96 + sub) * gain_amp * 0.65


def add_cold_open_video_freeze(left, right, dur_sec, gain_amp, rng):
    end_sample = min(len(left), int(round(min(3.98, dur_sec) * SAMPLE_RATE)))
    tear_k = make_video_glitch_tear(rng)
    didi_k = make_oo_didi_creepy()
    mix_mono(left, right, tear_k, 0.05, gain=gain_amp * 0.76, pan=0.05, hard_cut_sample=end_sample)
    mix_mono(left, right, didi_k, 1.85, gain=gain_amp * 0.85, pan=-0.12, hard_cut_sample=end_sample)
    for i in range(end_sample):
        t = i / SAMPLE_RATE
        atk = min(1.0, t / 0.02)
        rise = 0.55 + 0.45 * (t / max(0.01, dur_sec))
        hum = (
            0.44 * math.sin(TWO_PI * 54.0 * t)
            + 0.28 * math.sin(TWO_PI * 108.0 * t)
            + 0.16 * math.sin(TWO_PI * 162.0 * t)
        )
        whine_l = 0.24 * math.sin(TWO_PI * (3320.0 + 360.0 * t) * t)
        whine_r = 0.24 * math.sin(TWO_PI * (3334.0 + 360.0 * t) * t)
        static = rng.uniform(-1.0, 1.0) * 0.08
        left[i] += (hum + whine_l + static) * atk * rise * gain_amp
        right[i] += (hum + whine_r - static) * atk * rise * gain_amp


def add_cold_open_cam_buzz(left, right, dur_sec, gain_amp, rng):
    end_sample = min(len(left), int(round(min(3.98, dur_sec) * SAMPLE_RATE)))
    usb_k = make_usb_connect()
    mix_mono(left, right, usb_k, 0.04, gain=gain_amp * 0.78, pan=0.0, hard_cut_sample=end_sample)
    for i in range(end_sample):
        t = i / SAMPLE_RATE
        atk = min(1.0, t / 0.02)
        rise = 0.58 + 0.42 * (t / max(0.01, dur_sec))
        hum = (
            0.42 * math.sin(TWO_PI * 56.0 * t)
            + 0.26 * math.sin(TWO_PI * 112.0 * t)
            + 0.15 * math.sin(TWO_PI * 224.0 * t)
        )
        cmos_l = 0.26 * math.sin(TWO_PI * (3650.0 + 420.0 * t) * t)
        cmos_r = 0.26 * math.sin(TWO_PI * (3663.0 + 420.0 * t) * t)
        static = rng.uniform(-1.0, 1.0) * 0.09
        left[i] += (hum + cmos_l + static) * atk * rise * gain_amp
        right[i] += (hum + cmos_r - static) * atk * rise * gain_amp


def add_scan_static(left, right, start_sec, dur_sec, gain_amp, hard_cut_sample, rng):
    s0 = int(round(start_sec * SAMPLE_RATE))
    s1 = min(hard_cut_sample, int(round((start_sec + dur_sec) * SAMPLE_RATE)))
    if s0 >= s1:
        return
    span = max(1, s1 - s0)
    lp_l = lp_r = 0.0
    for idx in range(s0, s1):
        t = (idx - s0) / SAMPLE_RATE
        prog = (idx - s0) / span
        env = min(1.0, t / 0.08) * max(0.0, 1.0 - max(0.0, prog - 0.82) / 0.18)
        w1 = rng.uniform(-1.0, 1.0)
        w2 = rng.uniform(-1.0, 1.0)
        lp_l = 0.78 * lp_l + 0.22 * w1
        lp_r = 0.78 * lp_r + 0.22 * w2
        sweep = math.sin(TWO_PI * (240.0 + 680.0 * prog) * t) * 0.24
        hum = math.sin(TWO_PI * 62.0 * t) * 0.35
        left[idx] += ((w1 - lp_l) * 0.28 + sweep + hum) * env * gain_amp * 0.65
        right[idx] += ((w2 - lp_r) * 0.28 + sweep * 0.96 + hum) * env * gain_amp * 0.65


def add_cold_open_cursor_buzz(left, right, dur_sec, gain_amp, rng):
    end_sample = min(len(left), int(round(min(3.98, dur_sec) * SAMPLE_RATE)))
    for i in range(end_sample):
        t = i / SAMPLE_RATE
        atk = min(1.0, t / 0.015)
        rise = 0.65 + 0.35 * (t / max(0.01, dur_sec))
        hum = (
            0.44 * math.sin(TWO_PI * 58.0 * t)
            + 0.28 * math.sin(TWO_PI * 116.0 * t)
            + 0.16 * math.sin(TWO_PI * 232.0 * t)
        )
        whine_l = 0.22 * math.sin(TWO_PI * (2980.0 + 380.0 * t) * t)
        whine_r = 0.22 * math.sin(TWO_PI * (2991.0 + 380.0 * t) * t)
        static = rng.uniform(-1.0, 1.0) * 0.07
        left[i] += (hum + whine_l + static) * atk * rise * gain_amp
        right[i] += (hum + whine_r - static) * atk * rise * gain_amp


def add_mascot_crawl_rumble(left, right, start_sec, dur_sec, gain_amp, hard_cut_sample, rng):
    s0 = int(round(start_sec * SAMPLE_RATE))
    s1 = min(hard_cut_sample, int(round((start_sec + dur_sec) * SAMPLE_RATE)))
    if s0 >= s1:
        return
    span = max(1, s1 - s0)
    lp_l = lp_r = 0.0
    for idx in range(s0, s1):
        t = (idx - s0) / SAMPLE_RATE
        prog = (idx - s0) / span
        atk = min(1.0, t / 0.35)
        swell = 0.45 + 0.55 * prog
        w1 = rng.uniform(-1.0, 1.0)
        w2 = rng.uniform(-1.0, 1.0)
        lp_l = 0.96 * lp_l + 0.04 * w1
        lp_r = 0.96 * lp_r + 0.04 * w2
        # Rising tectonic crawl + CRT glitch pulse
        scrape = (
            0.52 * math.sin(TWO_PI * (44.0 + 18.0 * prog) * t)
            + 0.30 * math.sin(TWO_PI * (91.0 + 35.0 * prog) * t)
            + lp_l * 0.85
        )
        glitch = (1.0 if math.sin(TWO_PI * 6.5 * t) > 0.72 else 0.0) * (w1 - lp_l) * 0.22
        flyback = 0.14 * prog * math.sin(TWO_PI * (1620.0 + 980.0 * prog) * t)
        left[idx] += (scrape + glitch + flyback) * atk * swell * gain_amp * 0.58
        right[idx] += (scrape * 0.95 - glitch + flyback * 1.05 + lp_r * 0.25) * atk * swell * gain_amp * 0.58


def add_cold_open_buzz(left, right, dur_sec, gain_amp, rng):
    # 0:00 -> 0:04.0 harsh CRT degauss hum + high-freq electronic beep, zero-tail hard cut at 4.0s
    end_sample = min(len(left), int(round(min(4.0, dur_sec) * SAMPLE_RATE)))
    for i in range(end_sample):
        t = i / SAMPLE_RATE
        atk = min(1.0, t / 0.012)
        degauss = math.exp(-t * 0.85) * (
            0.48 * math.sin(TWO_PI * 100.0 * t)
            + 0.30 * math.sin(TWO_PI * 50.0 * t)
            + 0.20 * math.sin(TWO_PI * 200.0 * t)
        )
        pulse = 1.0 if int(t * 7.5) % 2 == 0 else 0.38
        beep_l = (0.34 * math.sin(TWO_PI * 3480.0 * t) + 0.18 * math.sin(TWO_PI * 5200.0 * t)) * pulse
        beep_r = (0.34 * math.sin(TWO_PI * 3492.0 * t) + 0.18 * math.sin(TWO_PI * 5212.0 * t)) * pulse
        static = rng.uniform(-1.0, 1.0) * 0.08 * math.exp(-t * 0.4)
        left[i] += (degauss + beep_l + static) * atk * gain_amp
        right[i] += (degauss + beep_r - static) * atk * gain_amp


def add_room_tone(left, right, start_sec, end_sec, drop_sec, rng):
    tile_n = SAMPLE_RATE * 2
    tile_l = array.array("f", [0.0] * tile_n)
    tile_r = array.array("f", [0.0] * tile_n)
    b0 = b1 = 0.0
    c0 = c1 = 0.0
    base_amp = db_to_amp(-48.5)
    for i in range(tile_n):
        t = i / SAMPLE_RATE
        w1 = rng.uniform(-1.0, 1.0)
        w2 = rng.uniform(-1.0, 1.0)
        b0 = 0.94 * b0 + 0.06 * w1
        b1 = 0.84 * b1 + 0.16 * b0
        c0 = 0.94 * c0 + 0.06 * w2
        c1 = 0.84 * c1 + 0.16 * c0
        fan = 0.22 * math.sin(TWO_PI * 120.0 * t) + 0.12 * math.sin(TWO_PI * 240.0 * t)
        tile_l[i] = (b1 * 1.8 + fan) * base_amp
        tile_r[i] = (c1 * 1.8 + fan * 0.95) * base_amp

    s0 = int(round(start_sec * SAMPLE_RATE))
    s1 = min(len(left), int(round(end_sec * SAMPLE_RATE)))
    drop_s0 = int(round(drop_sec * SAMPLE_RATE))
    drop_s1 = int(round((drop_sec + 2.2) * SAMPLE_RATE))

    chunk = 2205  # 50ms envelope steps
    for pos in range(s0, s1, chunk):
        cend = min(s1, pos + chunk)
        env = 0.35 if (drop_s0 <= pos <= drop_s1) else (0.72 if pos > drop_s1 else 1.0)
        for idx in range(pos, cend):
            ti = idx % tile_n
            left[idx] += tile_l[ti] * env
            right[idx] += tile_r[ti] * env


def add_sub_bass_drone(left, right, start_sec, dur_sec, gain_amp, hard_cut_sample, rng):
    tile_n = SAMPLE_RATE * 2
    tile_l = array.array("f", [0.0] * tile_n)
    tile_r = array.array("f", [0.0] * tile_n)
    lp_l = 0.0
    lp_r = 0.0
    for i in range(tile_n):
        t = i / SAMPLE_RATE
        w1 = rng.uniform(-1.0, 1.0)
        w2 = rng.uniform(-1.0, 1.0)
        lp_l = 0.985 * lp_l + 0.015 * w1
        lp_r = 0.985 * lp_r + 0.015 * w2
        sub_l = (
            0.52 * math.sin(TWO_PI * 52.0 * t)
            + 0.30 * math.sin(TWO_PI * 78.0 * t)
            + 0.18 * math.sin(TWO_PI * 104.5 * t)
            + lp_l * 0.65
        )
        sub_r = (
            0.52 * math.sin(TWO_PI * 52.5 * t)
            + 0.30 * math.sin(TWO_PI * 77.5 * t)
            + 0.18 * math.sin(TWO_PI * 104.0 * t)
            + lp_r * 0.65
        )
        tile_l[i] = sub_l * gain_amp * 0.48
        tile_r[i] = sub_r * gain_amp * 0.48

    s0 = int(round(start_sec * SAMPLE_RATE))
    s1 = min(hard_cut_sample, int(round((start_sec + dur_sec) * SAMPLE_RATE)))
    fade_in = int(1.6 * SAMPLE_RATE)
    fade_out = int(1.2 * SAMPLE_RATE)
    chunk = 2205
    for pos in range(s0, s1, chunk):
        cend = min(s1, pos + chunk)
        env = 1.0
        if pos - s0 < fade_in:
            env *= (pos - s0) / max(1, fade_in)
        if s1 - pos < fade_out and s1 < hard_cut_sample:
            env *= (s1 - pos) / max(1, fade_out)
        for idx in range(pos, cend):
            ti = idx % tile_n
            left[idx] += tile_l[ti] * env
            right[idx] += tile_r[ti] * env


def add_ttplayer_melody(left, right, start_sec, dur_sec, gain_amp, hard_cut_sample, rng):
    # 3s gentle retro 2007 synth melody, then swallowed after 2.0s by Wave Out Mix electrical hum
    notes = [
        (0.00, 0.42, 523.25),  # C5
        (0.42, 0.42, 659.25),  # E5
        (0.84, 0.46, 783.99),  # G5
        (1.30, 0.48, 659.25),  # E5
        (1.78, 0.50, 587.33),  # D5
        (2.28, 0.55, 493.88),  # B4
        (2.83, 0.70, 523.25),  # C5
    ]
    s0 = int(round(start_sec * SAMPLE_RATE))
    n = int(round(dur_sec * SAMPLE_RATE))
    end = min(hard_cut_sample, s0 + n)

    for onset, ndur, freq in notes:
        ns0 = s0 + int(onset * SAMPLE_RATE)
        nlen = int(ndur * SAMPLE_RATE)
        nend = min(end, ns0 + nlen)
        for idx in range(ns0, nend):
            t = (idx - ns0) / SAMPLE_RATE
            rel_total = (idx - s0) / SAMPLE_RATE
            duck = 1.0 if rel_total < 2.1 else max(0.12, 1.0 - (rel_total - 2.1) / 2.2)
            env = min(1.0, t / 0.01) * math.exp(-t * 3.8) * duck
            tone = 0.65 * math.sin(TWO_PI * freq * t) + 0.22 * math.sin(TWO_PI * freq * 2.0 * t)
            left[idx] += tone * env * gain_amp * 0.78
            right[idx] += tone * env * gain_amp * 0.84

    # At +2.0s (when red recording icon appears), Wave Out Mix electrical hum rises over the melody
    hum_start = s0 + int(1.9 * SAMPLE_RATE)
    for idx in range(hum_start, end):
        th = (idx - hum_start) / SAMPLE_RATE
        env = min(1.0, th / 1.1) * max(0.0, 1.0 - max(0.0, th - 2.4) / 1.0)
        hum = (
            0.38 * math.sin(TWO_PI * 60.0 * th)
            + 0.28 * math.sin(TWO_PI * 180.0 * th)
            + 0.16 * math.sin(TWO_PI * 540.0 * th)
            + rng.uniform(-1.0, 1.0) * 0.09
        )
        left[idx] += hum * env * gain_amp * 0.85
        right[idx] += hum * env * gain_amp * 0.85


def add_bsod_ear_ring(left, right, start_sec, hard_cut_sample, rng):
    # 3:56 -> 4:01 (236.0s -> 241.0s): piercing 5.2kHz tinnitus + distorted electrical roar, hard cut at 241.0s!
    s0 = int(round(start_sec * SAMPLE_RATE))
    s1 = min(len(left), hard_cut_sample)
    if s0 >= s1:
        return
    span = max(1, s1 - s0)
    for idx in range(s0, s1):
        t = (idx - s0) / SAMPLE_RATE
        prog = (idx - s0) / span
        atk = min(1.0, t / 0.025)
        crescendo = 0.68 + 0.32 * prog
        # 5.2 kHz piercing stereo tinnitus
        ring_l = 0.44 * math.sin(TWO_PI * 5200.0 * t) + 0.14 * math.sin(TWO_PI * 2600.0 * t)
        ring_r = 0.44 * math.sin(TWO_PI * 5211.0 * t) + 0.14 * math.sin(TWO_PI * 2604.0 * t)
        # Distorted electrical transformer roar
        raw_roar = (
            0.62 * math.sin(TWO_PI * 60.0 * t)
            + 0.45 * math.sin(TWO_PI * 120.0 * t + 0.3)
            + 0.30 * math.sin(TWO_PI * 180.0 * t)
            + 0.22 * math.sin(TWO_PI * 360.0 * t)
            + rng.uniform(-1.0, 1.0) * 0.16
        )
        roar = math.tanh(raw_roar * 1.9) * 0.46
        amp = atk * crescendo * 1.05
        left[idx] += (ring_l + roar) * amp
        right[idx] += (ring_r + roar * 0.98) * amp


def add_cold_open_ep06_purge(left, right, dur_sec, gain_amp, rng):
    end_sample = min(len(left), int(round(min(3.98, dur_sec) * SAMPLE_RATE)))
    mix_mono(left, right, make_clock_tick_thud(), 0.72, gain=gain_amp * 0.92, pan=-0.06, hard_cut_sample=end_sample)
    mix_mono(left, right, make_mascot_alert(0.84), 1.38, gain=gain_amp * 0.78, pan=0.22, hard_cut_sample=end_sample)
    mix_mono(left, right, make_clock_tick_thud(), 2.18, gain=gain_amp * 0.98, pan=0.06, hard_cut_sample=end_sample)
    mix_mono(left, right, make_xp_critical_stop(), 2.86, gain=gain_amp * 0.72, pan=-0.12, hard_cut_sample=end_sample)
    for i in range(end_sample):
        t = i / SAMPLE_RATE
        atk = min(1.0, t / 0.015)
        rise = 0.62 + 0.38 * (t / max(0.01, dur_sec))
        hum = (
            0.46 * math.sin(TWO_PI * 55.0 * t)
            + 0.28 * math.sin(TWO_PI * 110.0 * t)
            + 0.16 * math.sin(TWO_PI * 165.0 * t)
        )
        whine_l = 0.26 * math.sin(TWO_PI * (3620.0 + 620.0 * (t / max(0.01, dur_sec))) * t)
        whine_r = 0.26 * math.sin(TWO_PI * (3632.0 + 620.0 * (t / max(0.01, dur_sec))) * t)
        seek = (1.0 if int(t * 14.0) % 2 == 0 else 0.2) * rng.uniform(-1.0, 1.0) * 0.11
        left[i] += (hum + whine_l + seek) * atk * rise * gain_amp
        right[i] += (hum + whine_r - seek) * atk * rise * gain_amp


def add_chkdsk_disk_thrash(left, right, start_sec, dur_sec, gain_amp, hard_cut_sample, rng):
    s0 = int(round(start_sec * SAMPLE_RATE))
    s1 = min(hard_cut_sample, int(round((start_sec + dur_sec) * SAMPLE_RATE)))
    if s0 >= s1:
        return
    # Continuous 7200 RPM spindle drone (120 Hz + subtle 240 Hz)
    span = max(1, s1 - s0)
    for idx in range(s0, s1):
        t = (idx - s0) / SAMPLE_RATE
        prog = (idx - s0) / span
        env = min(1.0, t / 0.35) * max(0.0, 1.0 - max(0.0, prog - 0.96) / 0.04)
        spin = (
            0.22 * math.sin(TWO_PI * 120.0 * t)
            + 0.10 * math.sin(TWO_PI * 240.0 * t)
            + 0.05 * math.sin(TWO_PI * 360.0 * t)
        )
        left[idx] += spin * env * gain_amp * 0.48
        right[idx] += spin * env * gain_amp * 0.48

    # Deterministic IDE hard drive seek ticks accelerating with purge progress
    cur = start_sec + 0.12
    end_t = min(start_sec + dur_sec - 0.08, hard_cut_sample / SAMPLE_RATE)
    while cur < end_t:
        prog = (cur - start_sec) / max(0.1, dur_sec)
        n_samp = int(0.022 * SAMPLE_RATE)
        tick = array.array("f", [0.0] * n_samp)
        f1 = rng.uniform(1650.0, 2900.0)
        f2 = rng.uniform(3200.0, 4600.0)
        for i in range(n_samp):
            tt = i / SAMPLE_RATE
            env = math.exp(-tt * 190.0)
            tick[i] = (
                0.55 * math.sin(TWO_PI * f1 * tt)
                + 0.35 * math.sin(TWO_PI * f2 * tt)
                + 0.25 * rng.uniform(-1.0, 1.0)
            ) * env
        tick_gain = gain_amp * (0.42 + 0.45 * prog)
        mix_mono(left, right, tick, cur, gain=tick_gain, pan=rng.uniform(-0.22, 0.22), hard_cut_sample=hard_cut_sample)
        step = max(0.052, (0.21 - 0.14 * prog) * rng.uniform(0.65, 1.35))
        cur += step


def add_bsod_purge_tinnitus(left, right, start_sec, dur_sec, gain_amp, hard_cut_sample, rng):
    s0 = int(round(start_sec * SAMPLE_RATE))
    s1 = min(hard_cut_sample, int(round((start_sec + dur_sec) * SAMPLE_RATE)))
    if s0 >= s1:
        return
    span = max(1, s1 - s0)
    for idx in range(s0, s1):
        t = (idx - s0) / SAMPLE_RATE
        prog = (idx - s0) / span
        atk = min(1.0, t / 0.25)
        crescendo = 0.45 + 0.55 * prog
        ring_l = 0.42 * math.sin(TWO_PI * 5180.0 * t) + 0.12 * math.sin(TWO_PI * 2590.0 * t)
        ring_r = 0.42 * math.sin(TWO_PI * 5192.0 * t) + 0.12 * math.sin(TWO_PI * 2596.0 * t)
        roar = math.tanh((0.55 * math.sin(TWO_PI * 58.0 * t) + 0.35 * math.sin(TWO_PI * 116.0 * t) + rng.uniform(-0.15, 0.15)) * 1.7) * 0.42
        left[idx] += (ring_l + roar) * atk * crescendo * gain_amp
        right[idx] += (ring_r + roar * 0.98) * atk * crescendo * gain_amp


def make_power_relay_click(rng):
    n = int(0.24 * SAMPLE_RATE)
    buf = array.array("f", [0.0] * n)
    for i in range(n):
        t = i / SAMPLE_RATE
        snap = math.exp(-t * 180.0) * (0.78 * rng.uniform(-1.0, 1.0) + 0.45 * math.sin(TWO_PI * 420.0 * t))
        clunk = math.exp(-max(0.0, t - 0.018) * 65.0) * math.sin(TWO_PI * 145.0 * t) * (1.0 if t >= 0.018 else 0.0) * 0.55
        cap_whine = math.exp(-t * 14.0) * math.sin(TWO_PI * (1420.0 - 980.0 * min(1.0, t / 0.22)) * t) * 0.18
        buf[i] = max(-1.0, min(1.0, snap + clunk + cap_whine))
    return buf


def make_bios_post_beep():
    n = int(0.15 * SAMPLE_RATE)
    buf = array.array("f", [0.0] * n)
    for i in range(n):
        t = i / SAMPLE_RATE
        env = min(1.0, t / 0.004) * (1.0 if t < 0.125 else max(0.0, (0.15 - t) / 0.025))
        s = math.sin(TWO_PI * 1000.0 * t) + 0.22 * math.sin(TWO_PI * 3000.0 * t)
        buf[i] = math.tanh(s * 1.35) * 0.65 * env
    return buf


def add_xp_startup_chord(left, right, start_sec, gain_amp, hard_cut_sample):
    # Warm, gentle 2007 major-9 welcome chime (Eb4 - Bb4 - F5 - G5) for clean morning contrast
    notes = [
        (0.00, 311.13, 1.45, -0.22),
        (0.28, 466.16, 1.45, 0.18),
        (0.56, 698.46, 1.50, -0.10),
        (0.84, 783.99, 1.85, 0.14),
        (0.84, 311.13, 1.85, -0.14),
    ]
    for dt, freq, dur, pan in notes:
        s0 = int(round((start_sec + dt) * SAMPLE_RATE))
        s1 = min(hard_cut_sample, int(round((start_sec + dt + dur) * SAMPLE_RATE)))
        if s0 >= s1:
            continue
        gl = math.cos((pan + 1.0) * math.pi * 0.25)
        gr = math.sin((pan + 1.0) * math.pi * 0.25)
        for idx in range(s0, s1):
            t = (idx - s0) / SAMPLE_RATE
            env = min(1.0, t / 0.028) * math.exp(-t * 1.95)
            tone = (
                0.62 * math.sin(TWO_PI * freq * t)
                + 0.24 * math.sin(TWO_PI * freq * 2.0 * t) * math.exp(-t * 2.4)
                + 0.10 * math.sin(TWO_PI * freq * 3.0 * t) * math.exp(-t * 4.0)
            )
            left[idx] += tone * env * gain_amp * gl * 0.52
            right[idx] += tone * env * gain_amp * gr * 0.52


def make_cold_realization_drop(rng):
    n = int(1.95 * SAMPLE_RATE)
    buf = array.array("f", [0.0] * n)
    phase = 0.0
    for i in range(n):
        t = i / SAMPLE_RATE
        prog = t / 1.95
        freq = 215.0 * math.exp(-prog * 1.65) + 38.0
        phase += TWO_PI * freq / SAMPLE_RATE
        env = min(1.0, t / 0.018) * math.exp(-t * 1.35)
        sub = 0.68 * math.sin(phase) + 0.26 * math.sin(phase * 0.5)
        glass = math.exp(-t * 4.5) * (0.28 * math.sin(TWO_PI * 1840.0 * t) + 0.16 * math.sin(TWO_PI * 2410.0 * t))
        air = rng.uniform(-1.0, 1.0) * 0.07 * math.exp(-t * 2.8)
        buf[i] = max(-1.0, min(1.0, (sub + glass + air) * env))
    return buf


def main():
    parser = argparse.ArgumentParser(description="从 ep01_timeline.json 离线合成 44.1kHz 立体声 WAV 音轨")
    parser.add_argument("--timeline", default=None)
    parser.add_argument("--output", default=None)
    args = parser.parse_args()

    project_root = Path(__file__).resolve().parent.parent
    timeline_path = Path(args.timeline).resolve() if args.timeline else project_root / "story" / "ep01_timeline.json"
    out_wav = Path(args.output).resolve() if args.output else project_root / "assets" / "audio" / "ep01_audio.wav"
    out_wav.parent.mkdir(parents=True, exist_ok=True)

    events = json.loads(timeline_path.read_text(encoding="utf-8"))
    meta = events[0]
    duration = float(meta.get("duration", 245.0))
    total_samples = int(round(duration * SAMPLE_RATE))

    # Find exact blackout hard-cut timestamp (241.0s)
    hard_cut_sec = duration
    for ev in events:
        if ev.get("type") == "blackout" and ev.get("visible") and ev["t"] >= 235.0:
            hard_cut_sec = float(ev["t"])
            break
    hard_cut_sample = int(round(hard_cut_sec * SAMPLE_RATE))

    rng = random.Random(20070818)
    left = array.array("f", [0.0] * total_samples)
    right = array.array("f", [0.0] * total_samples)

    # Prebuild SFX kernels
    oo_didi_k = make_oo_didi()
    xp_err_k = make_xp_critical_stop()
    paper_k = make_paper_restore(rng)
    ctrl_a_k = make_ctrl_a_shock(rng)
    robo_key_k = make_key_click(rng, heavy=False, mechanical_uniform=True)
    ghost_key_k = make_ghost_key(rng, is_backspace=False)
    ghost_bs_k = make_ghost_key(rng, is_backspace=True)
    balloon_pop_k = make_xp_balloon_pop()
    oo_fail_k = make_oo_fail()
    ghost_sting_k = make_ghost_appear_sting(rng)
    recycle_drop_k = make_recycle_drop(rng)
    clock_thud_k = make_clock_tick_thud()
    usb_connect_k = make_usb_connect()
    cam_shutter_k = make_cam_shutter(rng)
    photo_pulse_k = make_photo_switch_pulse(rng)
    telecom_dead_k = make_telecom_dead_tone()
    oo_file_recv_k = make_oo_file_recv()
    oo_video_ring_k = make_oo_video_ring()
    video_glitch_k = make_video_glitch_tear(rng)
    oo_didi_creepy_k = make_oo_didi_creepy()
    wav_splice_k = make_wav_splice_tear(rng)
    power_relay_k = make_power_relay_click(rng)
    bios_beep_k = make_bios_post_beep()
    cold_drop_k = make_cold_realization_drop(rng)

    drop_sec = 85.2
    for ev in events:
        if ev.get("type") == "audio_cue" and ev.get("cue") == "room_tone_drop":
            drop_sec = float(ev["t"])
            break

    # Subtle room & PC fan tone from Act 2 (4.0s) until hard cut (241.0s)
    add_room_tone(left, right, 4.0, hard_cut_sec, drop_sec, rng)

    mascot_alert_count = 0
    for ev in events:
        t = float(ev["t"])
        etype = ev["type"]

        if etype == "cursor_click":
            is_dbl = bool(ev.get("double", False))
            k = make_mouse_click(rng, double=is_dbl)
            pan = rng.uniform(-0.18, 0.22)
            mix_mono(left, right, k, t, gain=db_to_amp(-11.5), pan=pan, hard_cut_sample=hard_cut_sample)

        elif etype == "ime_type":
            steps = ev.get("steps") or []
            for idx, st in enumerate(steps):
                py = st.get("pinyin") or ""
                if not py:
                    continue
                if idx > 0 and (steps[idx - 1].get("pinyin") or "") == py:
                    # Candidate selection key tap
                    mix_mono(
                        left, right, make_key_click(rng, heavy=False),
                        t + float(st["dt"]), gain=db_to_amp(-12.5),
                        pan=rng.uniform(-0.15, 0.15), hard_cut_sample=hard_cut_sample,
                    )
                    continue
                next_dt = float(steps[idx + 1]["dt"]) if idx + 1 < len(steps) else float(st["dt"]) + 1.0
                span = max(0.18, (next_dt - float(st["dt"])) * 0.65)
                letters = [ch for ch in py if ch != " "]
                n_keys = max(1, len(letters))
                for ki in range(n_keys):
                    kt = t + float(st["dt"]) + (ki / n_keys) * span + rng.uniform(-0.008, 0.008)
                    mix_mono(
                        left, right, make_key_click(rng, heavy=False),
                        kt, gain=db_to_amp(-13.0),
                        pan=rng.uniform(-0.22, 0.22), hard_cut_sample=hard_cut_sample,
                    )
                # Spacebar commit thock at end of step
                commit_t = t + next_dt - 0.03
                mix_mono(
                    left, right, make_key_click(rng, heavy=True),
                    commit_t, gain=db_to_amp(-11.5),
                    pan=0.0, hard_cut_sample=hard_cut_sample,
                )

        elif etype == "oo_msg" and ev.get("role") == "self":
            # Crisp Enter key strike on sending message
            mix_mono(
                left, right, make_key_click(rng, heavy=True),
                max(4.0, t - 0.04), gain=db_to_amp(-10.0),
                pan=0.14, hard_cut_sample=hard_cut_sample,
            )

        elif etype == "ie_address_type":
            txt = ev.get("text") or ""
            dur = float(ev.get("dur", 1.8))
            n_keys = max(1, len(txt))
            for ki in range(n_keys):
                kt = t + (ki / n_keys) * dur + rng.uniform(-0.006, 0.006)
                mix_mono(
                    left, right, make_key_click(rng, heavy=False),
                    kt, gain=db_to_amp(-13.0),
                    pan=rng.uniform(-0.18, 0.18), hard_cut_sample=hard_cut_sample,
                )
            mix_mono(
                left, right, make_key_click(rng, heavy=True),
                t + dur + 0.08, gain=db_to_amp(-10.5),
                pan=0.12, hard_cut_sample=hard_cut_sample,
            )

        elif etype == "cmd_exec":
            cmd_txt = ev.get("cmd") or ""
            dur = float(ev.get("typeDur", 1.8))
            n_keys = max(1, len(cmd_txt))
            for ki in range(n_keys):
                kt = t + (ki / n_keys) * dur + rng.uniform(-0.008, 0.008)
                mix_mono(
                    left, right, make_key_click(rng, heavy=False),
                    kt, gain=db_to_amp(-12.2),
                    pan=rng.uniform(-0.18, 0.18), hard_cut_sample=hard_cut_sample,
                )
            mix_mono(
                left, right, make_key_click(rng, heavy=True),
                t + dur + 0.04, gain=db_to_amp(-9.8),
                pan=0.10, hard_cut_sample=hard_cut_sample,
            )

        elif etype == "winrar_set" and ev.get("pwdText") and float(ev.get("pwdTypeDur", 0)) > 0:
            pwd_txt = str(ev.get("pwdText"))
            dur = float(ev.get("pwdTypeDur", 2.4))
            n_keys = max(1, len(pwd_txt))
            for ki in range(n_keys):
                kt = t + (ki / n_keys) * dur + rng.uniform(-0.008, 0.008)
                mix_mono(
                    left, right, make_key_click(rng, heavy=False),
                    kt, gain=db_to_amp(-11.5),
                    pan=rng.uniform(-0.15, 0.15), hard_cut_sample=hard_cut_sample,
                )

        elif etype == "word_select_all" and ev.get("selected"):
            # Ctrl+A two-key chord press right at reveal
            mix_mono(left, right, make_key_click(rng, heavy=True), t - 0.03, gain=db_to_amp(-10.5), pan=-0.2, hard_cut_sample=hard_cut_sample)
            mix_mono(left, right, make_key_click(rng, heavy=False), t, gain=db_to_amp(-10.5), pan=-0.12, hard_cut_sample=hard_cut_sample)

        elif etype == "cursor_hijack":
            snap_t = t + float(ev.get("tryDur", 0.45))
            mix_mono(
                left, right, make_hijack_snap(rng),
                snap_t, gain=db_to_amp(-9.0),
                pan=-0.25, hard_cut_sample=hard_cut_sample,
            )

        elif etype == "notepad_autotype":
            txt = ev.get("text") or ""
            cps = float(ev.get("cps", 9.2))
            for ci, ch in enumerate(txt):
                kt = t + ci / cps
                if kt >= hard_cut_sec - 0.05:
                    break
                mix_mono(
                    left, right, robo_key_k,
                    kt, gain=db_to_amp(-10.8),
                    pan=0.0, hard_cut_sample=hard_cut_sample,
                )

        elif etype == "word_human_type":
            dur = float(ev.get("dur", 2.0))
            mix_mono(
                left, right, make_key_click(rng, heavy=True),
                t + dur + 0.04, gain=db_to_amp(-11.0),
                pan=0.1, hard_cut_sample=hard_cut_sample,
            )

        elif etype == "word_human_replace":
            del_cnt = int(ev.get("delCount", 3))
            del_dur = float(ev.get("delDur", 0.7))
            for bi in range(del_cnt):
                kt = t + (bi / max(1, del_cnt)) * del_dur + rng.uniform(-0.01, 0.01)
                mix_mono(
                    left, right, make_key_click(rng, heavy=True),
                    kt, gain=db_to_amp(-11.2),
                    pan=0.14, hard_cut_sample=hard_cut_sample,
                )

        elif etype == "word_ghost_edit":
            del_cnt = int(ev.get("delCount", 3))
            ins_txt = ev.get("insertText") or ""
            del_dur = float(ev.get("delDur", 0.7))
            pause_dur = float(ev.get("pauseDur", 0.2))
            ins_dur = float(ev.get("insDur", 0.7))
            for bi in range(del_cnt):
                kt = t + (bi / max(1, del_cnt)) * del_dur
                mix_mono(
                    left, right, ghost_bs_k,
                    kt, gain=db_to_amp(-9.2),
                    pan=-0.30, hard_cut_sample=hard_cut_sample,
                )
            ins_start = t + del_dur + pause_dur
            for ci in range(len(ins_txt)):
                kt = ins_start + (ci / max(1, len(ins_txt))) * ins_dur
                mix_mono(
                    left, right, ghost_key_k,
                    kt, gain=db_to_amp(-9.6),
                    pan=-0.26, hard_cut_sample=hard_cut_sample,
                )

        elif etype == "word_ghost_append":
            txt = ev.get("text") or ""
            dur = float(ev.get("dur", 1.5))
            n_ch = max(1, len(txt))
            for ci in range(n_ch):
                kt = t + (ci / n_ch) * dur
                mix_mono(
                    left, right, ghost_key_k,
                    kt, gain=db_to_amp(-9.8),
                    pan=-0.25 + 0.08 * math.sin(ci * 0.7), hard_cut_sample=hard_cut_sample,
                )

        elif etype == "audio_cue":
            cue = ev.get("cue")
            gain_db = float(ev.get("gainDb", -12.0))
            gain_amp = db_to_amp(gain_db)

            if cue == "cold_open_buzz":
                add_cold_open_buzz(left, right, float(ev.get("dur", 3.98)), gain_amp, rng)
            elif cue == "cold_open_cursor_buzz":
                add_cold_open_cursor_buzz(left, right, float(ev.get("dur", 3.98)), gain_amp, rng)
            elif cue == "cold_open_cam_buzz":
                add_cold_open_cam_buzz(left, right, float(ev.get("dur", 3.98)), gain_amp, rng)
            elif cue == "cold_open_video_freeze":
                add_cold_open_video_freeze(left, right, float(ev.get("dur", 3.98)), gain_amp, rng)
            elif cue == "cold_open_wav_splice":
                add_cold_open_wav_splice(left, right, float(ev.get("dur", 3.98)), gain_amp, rng)
            elif cue == "cold_open_ep06_purge":
                add_cold_open_ep06_purge(left, right, float(ev.get("dur", 3.98)), gain_amp, rng)
            elif cue == "chkdsk_disk_thrash":
                add_chkdsk_disk_thrash(left, right, t, float(ev.get("dur", 70.0)), gain_amp, hard_cut_sample, rng)
            elif cue == "bsod_purge_tinnitus":
                add_bsod_purge_tinnitus(left, right, t, float(ev.get("dur", 6.5)), gain_amp, hard_cut_sample, rng)
            elif cue == "power_off_gap":
                gs0 = int(round(t * SAMPLE_RATE))
                gs1 = min(hard_cut_sample, int(round((t + float(ev.get("dur", 0.55))) * SAMPLE_RATE)))
                for gi in range(gs0, gs1):
                    left[gi] = 0.0
                    right[gi] = 0.0
            elif cue == "power_relay_click":
                mix_mono(left, right, power_relay_k, t, gain=gain_amp, pan=0.0, hard_cut_sample=hard_cut_sample)
            elif cue == "bios_post_beep":
                mix_mono(left, right, bios_beep_k, t, gain=gain_amp, pan=0.0, hard_cut_sample=hard_cut_sample)
            elif cue == "xp_startup_chord":
                add_xp_startup_chord(left, right, t, gain_amp, hard_cut_sample)
            elif cue == "cold_realization_drop":
                mix_mono(left, right, cold_drop_k, t, gain=gain_amp, pan=0.0, hard_cut_sample=hard_cut_sample)
            elif cue == "winrar_extract":
                add_winrar_extract(left, right, t, float(ev.get("dur", 3.4)), gain_amp, hard_cut_sample, rng)
            elif cue == "ep05_zhouyan_recording":
                add_zhouyan_recording(left, right, t, float(ev.get("dur", 13.0)), gain_amp, hard_cut_sample, rng)
            elif cue == "wav_splice_tear":
                mix_mono(left, right, wav_splice_k, t, gain=gain_amp, pan=0.0, hard_cut_sample=hard_cut_sample)
            elif cue == "ep05_linshu_hum_normal":
                add_linshu_hum(left, right, t, float(ev.get("dur", 14.5)), gain_amp, hard_cut_sample, rng, mode="normal")
            elif cue == "ep05_linshu_hum_distorted":
                add_linshu_hum(left, right, t, float(ev.get("dur", 19.5)), gain_amp, hard_cut_sample, rng, mode="distorted")
            elif cue == "ep05_linshu_hum_climax":
                add_linshu_hum(left, right, t, float(ev.get("dur", 28.0)), gain_amp, hard_cut_sample, rng, mode="climax")
            elif cue == "telecom_dead_tone":
                mix_mono(left, right, telecom_dead_k, t, gain=gain_amp, pan=0.0, hard_cut_sample=hard_cut_sample)
            elif cue == "oo_file_recv":
                mix_mono(left, right, oo_file_recv_k, t, gain=gain_amp, pan=0.12, hard_cut_sample=hard_cut_sample)
            elif cue == "oo_video_ring":
                mix_mono(left, right, oo_video_ring_k, t, gain=gain_amp, pan=0.18, hard_cut_sample=hard_cut_sample)
            elif cue == "video_glitch_tear":
                mix_mono(left, right, video_glitch_k, t, gain=gain_amp, pan=0.10, hard_cut_sample=hard_cut_sample)
            elif cue == "oo_didi_creepy":
                mix_mono(left, right, oo_didi_creepy_k, t, gain=gain_amp, pan=-0.10, hard_cut_sample=hard_cut_sample)
            elif cue == "usb_connect":
                mix_mono(left, right, usb_connect_k, t, gain=gain_amp, pan=0.18, hard_cut_sample=hard_cut_sample)
            elif cue == "cam_shutter":
                mix_mono(left, right, cam_shutter_k, t, gain=gain_amp, pan=0.0, hard_cut_sample=hard_cut_sample)
            elif cue == "photo_switch_pulse":
                mix_mono(left, right, photo_pulse_k, t, gain=gain_amp, pan=-0.08, hard_cut_sample=hard_cut_sample)
            elif cue == "scan_static":
                add_scan_static(left, right, t, float(ev.get("dur", 2.2)), gain_amp, hard_cut_sample, rng)
            elif cue == "oo_didi":
                mix_mono(left, right, oo_didi_k, t, gain=gain_amp, pan=0.15, hard_cut_sample=hard_cut_sample)
            elif cue == "oo_fail":
                mix_mono(left, right, oo_fail_k, t, gain=gain_amp, pan=0.05, hard_cut_sample=hard_cut_sample)
            elif cue == "xp_balloon_pop":
                mix_mono(left, right, balloon_pop_k, t, gain=gain_amp, pan=0.0, hard_cut_sample=hard_cut_sample)
            elif cue == "ghost_appear_sting":
                mix_mono(left, right, ghost_sting_k, t, gain=gain_amp, pan=-0.18, hard_cut_sample=hard_cut_sample)
            elif cue == "recycle_drop":
                mix_mono(left, right, recycle_drop_k, t, gain=gain_amp, pan=-0.35, hard_cut_sample=hard_cut_sample)
            elif cue == "hijack_click":
                mix_mono(left, right, make_hijack_snap(rng), t, gain=gain_amp, pan=-0.1, hard_cut_sample=hard_cut_sample)
            elif cue == "clock_tick_thud":
                mix_mono(left, right, clock_thud_k, t, gain=gain_amp, pan=0.22, hard_cut_sample=hard_cut_sample)
            elif cue == "mascot_crawl_rumble":
                add_mascot_crawl_rumble(left, right, t, float(ev.get("dur", 20.0)), gain_amp, hard_cut_sample, rng)
            elif cue == "sub_bass_drone":
                add_sub_bass_drone(left, right, t, float(ev.get("dur", 30.0)), gain_amp, hard_cut_sample, rng)
            elif cue == "mascot_alert":
                mascot_alert_count += 1
                pm = 1.0 if mascot_alert_count == 1 else (0.94 - 0.05 * (mascot_alert_count - 2))
                mix_mono(left, right, make_mascot_alert(pm), t, gain=gain_amp, pan=0.28, hard_cut_sample=hard_cut_sample)
            elif cue == "paper_restore":
                mix_mono(left, right, paper_k, t, gain=gain_amp, pan=-0.1, hard_cut_sample=hard_cut_sample)
            elif cue == "ttplayer_melody":
                add_ttplayer_melody(left, right, t, float(ev.get("dur", 5.0)), gain_amp, hard_cut_sample, rng)
            elif cue == "ctrl_a_shock":
                mix_mono(left, right, ctrl_a_k, t, gain=gain_amp, pan=0.0, hard_cut_sample=hard_cut_sample)
            elif cue == "xp_critical_stop":
                mix_mono(left, right, xp_err_k, t, gain=gain_amp, pan=rng.uniform(-0.15, 0.15), hard_cut_sample=hard_cut_sample)
            elif cue == "bsod_ear_ring":
                add_bsod_ear_ring(left, right, t, hard_cut_sample, rng)

    # Enforce strict zero-tail silence across [0:03.98..0:04.00] cold-open cut and [241.000s..245.000s] ending cut
    cold_cut_s0 = int(round(3.98 * SAMPLE_RATE))
    cold_cut_s1 = int(round(4.02 * SAMPLE_RATE))
    for idx in range(cold_cut_s0, min(total_samples, cold_cut_s1)):
        left[idx] = 0.0
        right[idx] = 0.0

    for idx in range(hard_cut_sample, total_samples):
        left[idx] = 0.0
        right[idx] = 0.0

    # Measure peak and scale / soft-limit climax peak cleanly to -1.2 dBFS without clipping
    target_peak = db_to_amp(-1.2)
    cur_peak = 1e-6
    for i in range(hard_cut_sample):
        al = abs(left[i])
        ar = abs(right[i])
        if al > cur_peak:
            cur_peak = al
        if ar > cur_peak:
            cur_peak = ar

    scale = target_peak / cur_peak

    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)

        block = 44100
        pcm_buf = bytearray(block * 4)
        for start in range(0, total_samples, block):
            end = min(total_samples, start + block)
            cnt = end - start
            if cnt != block:
                pcm_buf = bytearray(cnt * 4)
            offset = 0
            for idx in range(start, end):
                if idx >= hard_cut_sample:
                    il = 0
                    ir = 0
                else:
                    vl = max(-0.98, min(0.98, left[idx] * scale))
                    vr = max(-0.98, min(0.98, right[idx] * scale))
                    il = int(round(vl * 32767.0))
                    ir = int(round(vr * 32767.0))
                struct.pack_into("<hh", pcm_buf, offset, il, ir)
                offset += 4
            wf.writeframes(pcm_buf)

    print(json.dumps({
        "status": "ok",
        "output": str(out_wav),
        "sample_rate": SAMPLE_RATE,
        "channels": 2,
        "duration_sec": duration,
        "hard_cut_sec": hard_cut_sec,
        "silent_tail_sec": round(duration - hard_cut_sec, 3),
    }, ensure_ascii=False))


if __name__ == "__main__":
    main()
