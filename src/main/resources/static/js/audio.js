/**
 * Web Audio synthesizer for Drone Dash sound effects.
 */
export class SoundEngine {
    constructor() {
        this.muted = false;
        this.volume = 0.85;
        this.context = null;
        this.masterGain = null;
    }

    setVolume(val) {
        const num = Number(val);
        this.volume = Number.isFinite(num) ? Math.max(0, Math.min(1, num)) : 0.85;
        if (this.masterGain && this.context) {
            this.masterGain.gain.setValueAtTime(this.muted ? 0 : this.volume, this.context.currentTime);
        }
        return this.volume;
    }

    ensureContext() {
        if (!this.context && typeof window !== "undefined") {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.context = new AudioCtx();
                this.masterGain = this.context.createGain();
                this.masterGain.gain.setValueAtTime(this.muted ? 0 : this.volume, this.context.currentTime);
                this.masterGain.connect(this.context.destination);
            }
        }
        if (this.context && this.context.state === "suspended") {
            this.context.resume().catch(() => {});
        }
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.masterGain && this.context) {
            this.masterGain.gain.setValueAtTime(this.muted ? 0 : this.volume, this.context.currentTime);
        }
        return this.muted;
    }

    playTone(frequency, durationSec, type = "sine", gainPeak = 0.14) {
        if (this.muted) {
            return;
        }
        this.ensureContext();
        if (!this.context) {
            return;
        }

        const now = this.context.currentTime;
        const osc = this.context.createOscillator();
        const gain = this.context.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, now);

        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(gainPeak * this.volume + 0.0005, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

        osc.connect(gain);
        gain.connect(this.masterGain || this.context.destination);
        osc.start(now);
        osc.stop(now + durationSec + 0.02);
    }

    playRingCollect() {
        this.playTone(660, 0.12, "triangle", 0.15);
        setTimeout(() => this.playTone(990, 0.16, "triangle", 0.12), 55);
    }

    playHit() {
        this.playTone(130, 0.24, "sawtooth", 0.16);
    }

    playVictory() {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
            setTimeout(() => this.playTone(freq, 0.2, "triangle", 0.15), idx * 90);
        });
    }

    playSpecialAbility() {
        this.playTone(440, 0.12, "sine", 0.14);
        setTimeout(() => this.playTone(880, 0.22, "triangle", 0.14), 50);
    }

    playLowBatteryWarning() {
        this.playTone(310, 0.09, "square", 0.08);
        setTimeout(() => this.playTone(240, 0.11, "square", 0.08), 110);
    }

    playMechanicalClank() {
        this.playTone(115, 0.09, "sawtooth", 0.14);
        setTimeout(() => this.playTone(68, 0.13, "square", 0.12), 45);
    }

    playDoorCycle(opening = true) {
        if (opening) {
            this.playTone(210, 0.12, "triangle", 0.12);
            setTimeout(() => this.playTone(380, 0.15, "sine", 0.11), 65);
        } else {
            this.playTone(320, 0.08, "sawtooth", 0.11);
            setTimeout(() => this.playTone(125, 0.14, "square", 0.13), 55);
        }
    }

    playElectricZap() {
        this.playTone(540, 0.05, "square", 0.10);
        setTimeout(() => this.playTone(290, 0.07, "sawtooth", 0.10), 40);
    }

    playSteamHiss() {
        if (this.muted) {
            return;
        }
        this.ensureContext();
        if (!this.context) {
            return;
        }
        const durationSec = 0.24;
        const sampleRate = this.context.sampleRate;
        const bufferSize = Math.floor(sampleRate * durationSec);
        const buffer = this.context.createBuffer(1, bufferSize, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * 0.45;
        }

        const noise = this.context.createBufferSource();
        noise.buffer = buffer;

        const filter = this.context.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(1800, this.context.currentTime);
        filter.Q.setValueAtTime(1.2, this.context.currentTime);

        const gain = this.context.createGain();
        const now = this.context.currentTime;
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.11 * this.volume + 0.0005, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain || this.context.destination);
        noise.start(now);
        noise.stop(now + durationSec + 0.02);
    }

    playMagneticSwitch() {
        this.playTone(360, 0.08, "sawtooth", 0.09);
        setTimeout(() => this.playTone(740, 0.14, "sine", 0.11), 65);
    }
}
