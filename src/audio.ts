/** Crowd, steps and effects are synthesised live. */
export class Sound {
  private c?: AudioContext; private out!: GainNode; private noise!: AudioBuffer
  private murmur!: GainNode; private cheer!: GainNode; private breath!: GainNode; private rain!: GainNode
  muted = false
  start() {
    if (this.c) { void this.c.resume(); return }
    const c = this.c = new AudioContext(); this.out = c.createGain(); this.out.gain.value = this.muted ? 0 : 0.8
    const comp = c.createDynamicsCompressor(); this.out.connect(comp).connect(c.destination)
    this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const bed = (freqs: number[], q: number, wobble: number) => {
      const g = c.createGain(); g.gain.value = 0; g.connect(this.out)
      freqs.forEach((f, i) => {
        const s = c.createBufferSource(); s.buffer = this.noise; s.loop = true; s.playbackRate.value = 0.8 + i * 0.13
        const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q
        const a = c.createGain(); a.gain.value = 0.5; const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = wobble * (1 + i * 0.37); lg.gain.value = 0.35; l.connect(lg).connect(a.gain); l.start()
        s.connect(b).connect(a).connect(g); s.start()
      })
      return g
    }
    this.murmur = bed([260, 420, 640], 2.4, 2.1); this.cheer = bed([820, 1150, 1700, 2500], 3.2, 4.7); this.breath = bed([1500], 0.8, 0); this.rain = bed([900, 2600, 5200], 0.5, 0.3)
  }
  pause(on: boolean) { if (this.c) void (on ? this.c.suspend() : this.c.resume()) }
  toggle() { this.muted = !this.muted; if (this.c) this.out.gain.setTargetAtTime(this.muted ? 0 : 0.8, this.c.currentTime, 0.05) }
  ambience(murmur: number, cheer: number, breath: number, rain: number) {
    if (!this.c) return; const t = this.c.currentTime
    this.murmur.gain.setTargetAtTime(murmur * 0.5, t, 0.3); this.rain.gain.setTargetAtTime(rain * 0.11, t, 0.4); this.cheer.gain.setTargetAtTime(cheer * 0.32, t, 0.3); this.breath.gain.setTargetAtTime(breath * 0.1, t, 0.08)
  }
  private burst(freq: number, dur: number, gain: number, type: BiquadFilterType = 'lowpass') {
    if (!this.c) return; const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime
    s.buffer = this.noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur)
    s.connect(f).connect(g).connect(this.out); s.start(t, Math.random() * 2, dur)
  }
  private tone(freq: number, dur: number, gain: number, end = freq) {
    if (!this.c) return; const c = this.c, o = c.createOscillator(), g = c.createGain(), t = c.currentTime
    o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(end, t + dur); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(this.out); o.start(t); o.stop(t + dur)
  }
  step(hard: number) { this.burst(380 + hard * 260, 0.09, 0.16 + hard * 0.12); this.tone(105, 0.07, 0.13, 60) }
  beep(high = false) { this.tone(high ? 880 : 587, 0.16, 0.16) }
  gun() { this.burst(5200, 0.7, 1.1); this.tone(160, 0.3, 0.8, 40) }
  whistle() { for (const f of [523, 659, 784]) this.tone(f, 0.55, 0.07, f * 0.985); this.burst(3200, 0.5, 0.12, 'bandpass') }
  water() { this.burst(2600, 0.22, 0.16, 'bandpass'); this.tone(420, 0.12, 0.08, 760) }
  clap() { this.burst(1900, 0.09, 0.45, 'bandpass') }
}
