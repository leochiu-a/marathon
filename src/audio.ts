const FILES = ['crowd.mp3', 'applause.mp3', 'cheer1.mp3', 'cheer2.mp3', 'steps.wav', 'wet.wav'] as const
type File = typeof FILES[number]
const LOOP_IN = 0.2, LOOP_EXTRA = 0.4 // each loop repeats its first 0.4 s at the end, so the jump back lands on identical sound
const STEPS = 8, STEP = 0.34 // one runner's consecutive steps, left and right in turn, laid end to end in steps.wav and wet.wav

/** Crowd, cheers and footsteps are recordings; the start gun and other effects are synthesised. */
export class Sound {
  private c?: AudioContext; private out!: GainNode; private noise!: AudioBuffer
  private crowd!: GainNode; private applause!: GainNode
  private cheers: AudioBuffer[] = []; private steps?: AudioBuffer; private wet?: AudioBuffer; private foot = 0; private nextCheer = 0
  private files = new Map<File, Promise<ArrayBuffer>>()
  muted = false
  /** Downloads the recordings. Called once the page is up, so they do not hold it back. */
  load() { for (const f of FILES) void this.file(f) }
  private file(f: File) { let q = this.files.get(f); if (!q) this.files.set(f, q = fetch(`sounds/${f}`).then(r => r.arrayBuffer())); return q }
  start() {
    if (this.c) { void this.c.resume(); return }
    const c = this.c = new AudioContext(); this.out = c.createGain(); this.out.gain.value = this.muted ? 0 : 0.8
    const comp = c.createDynamicsCompressor(); this.out.connect(comp).connect(c.destination)
    this.noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    this.crowd = this.bed('crowd.mp3'); this.applause = this.bed('applause.mp3')
    void Promise.all([this.decode('cheer1.mp3'), this.decode('cheer2.mp3')]).then(q => { this.cheers = q }); void this.decode('steps.wav').then(q => { this.steps = q }); void this.decode('wet.wav').then(q => { this.wet = q })
  }
  private async decode(f: File) { return this.c!.decodeAudioData(await this.file(f)) }
  /** A recording that loops without a seam, silent until its gain is raised. */
  private bed(f: File) {
    const c = this.c!, g = c.createGain(); g.gain.value = 0; g.connect(this.out)
    void this.decode(f).then(b => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = LOOP_IN; s.loopEnd = LOOP_IN + b.duration - LOOP_EXTRA; s.connect(g); s.start(0, LOOP_IN) })
    return g
  }
  pause(on: boolean) { if (this.c) void (on ? this.c.suspend() : this.c.resume()) }
  toggle() { this.muted = !this.muted; if (this.c) this.out.gain.setTargetAtTime(this.muted ? 0 : 0.8, this.c.currentTime, 0.05) }
  ambience(crowd: number, cheer: number) {
    if (!this.c) return; const t = this.c.currentTime
    this.crowd.gain.setTargetAtTime(crowd * 0.75, t, 0.3); this.applause.gain.setTargetAtTime(cheer * 0.3, t, 0.5)
    if (t > this.nextCheer) { if (this.nextCheer) this.shout(0.2 + cheer * 0.3); this.nextCheer = t + (2 + Math.random() * 5) / Math.max(0.3, cheer) }
  }
  /** One group of spectators shouting from somewhere beside the road. */
  private shout(gain: number, pan = Math.random() * 1.6 - 0.8) {
    if (!this.c || !this.cheers.length) return; const c = this.c, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner()
    s.buffer = this.cheers[Math.floor(Math.random() * this.cheers.length)]; s.playbackRate.value = 0.88 + Math.random() * 0.2; g.gain.value = gain; p.pan.value = pan; s.connect(g).connect(p).connect(this.out); s.start()
  }
  /** The whole street cheers at once. */
  roar() { for (const pan of [-0.7, 0.1, 0.7]) this.shout(0.6, pan) }
  private burst(freq: number, dur: number, gain: number, type: BiquadFilterType = 'lowpass') {
    if (!this.c) return; const c = this.c, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime
    s.buffer = this.noise; f.type = type; f.frequency.value = freq; g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur)
    s.connect(f).connect(g).connect(this.out); s.start(t, Math.random() * 2, dur)
  }
  private tone(freq: number, dur: number, gain: number, end = freq) {
    if (!this.c) return; const c = this.c, o = c.createOscillator(), g = c.createGain(), t = c.currentTime
    o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(end, t + dur); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); o.connect(g).connect(this.out); o.start(t); o.stop(t + dur)
  }
  /** hard: how fast the foot lands. wet: how much water is on the road. */
  step(hard: number, wet: number) {
    this.foot = (this.foot + 1) % STEPS
    this.play(this.steps, 0.9 + hard * 0.6); if (wet) this.play(this.wet, wet * (0.6 + hard * 0.4))
  }
  private play(b: AudioBuffer | undefined, gain: number) {
    if (!this.c || !b) return; const c = this.c, s = c.createBufferSource(), g = c.createGain()
    s.buffer = b; s.playbackRate.value = 0.96 + Math.random() * 0.08; g.gain.value = gain; s.connect(g).connect(this.out); s.start(0, this.foot * STEP, STEP)
  }
  beep(high = false) { this.tone(high ? 880 : 587, 0.16, 0.16) }
  gun() { this.burst(5200, 0.7, 1.1); this.tone(160, 0.3, 0.8, 40) }
  whistle() { for (const f of [523, 659, 784]) this.tone(f, 0.55, 0.07, f * 0.985); this.burst(3200, 0.5, 0.12, 'bandpass') }
  water() { this.burst(2600, 0.22, 0.16, 'bandpass'); this.tone(420, 0.12, 0.08, 760) }
  clap() { this.burst(1900, 0.09, 0.45, 'bandpass') }
}
