/** Played with a finger rather than a mouse and keyboard. */
export const TOUCH = matchMedia('(pointer: coarse)').matches

/** What each kind of device can draw at a steady pace. Distances are in metres. */
export const QUALITY = TOUCH
  ? { pixels: 1.5, effects: false, shadowMap: 1024, people: [12, 32], trees: 70, drops: 1800 }
  : { pixels: 1.75, effects: true, shadowMap: 2048, people: [21, 60], trees: 120, drops: 5200 }
