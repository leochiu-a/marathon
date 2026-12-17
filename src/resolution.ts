const WINDOW = 100 // frames averaged before each decision
const SLOW = 18.5, HELPED = 0.92, STEP = 0.85 // ms a frame; the share of it that has to be left; pixels per CSS pixel kept

/**
 * Gives up sharpness only when that buys speed. A picture can also be late because the processor is busy or the
 * phone caps itself at 30 a second, and a blurrier one comes no sooner then, so a step that did not help is taken back.
 */
export class Resolution {
  private frames = 0; private sum = 0; private before = 0; private was = 0; private settled = false
  constructor(public now: number, private readonly least: number, private readonly apply: (now: number) => void) {}
  /** Lets the next race try again. Its first second goes into setting it up, so it is left out. */
  restart() { this.frames = -60; this.sum = this.before = 0; this.settled = false }
  /** @param ms how long the last picture took */
  frame(ms: number) {
    if (this.settled) return
    if (++this.frames <= 0) return
    this.sum += ms; if (this.frames < WINDOW) return
    const took = this.sum / this.frames; this.frames = this.sum = 0
    if (this.before && took > this.before * HELPED) { this.settled = true; this.set(this.was); return }
    if (took <= SLOW || this.now <= this.least) { this.before = 0; return }
    this.before = took; this.was = this.now; this.set(Math.max(this.least, this.now * STEP))
  }
  private set(to: number) { this.now = to; this.apply(to) }
}
