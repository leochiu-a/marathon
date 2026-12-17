/** On-screen buttons stand in for keys: each carries the key code it presses for as long as it is held. */
export function touchKeys() {
  for (const b of document.querySelectorAll<HTMLElement>('[data-key]')) {
    const send = (type: string) => dispatchEvent(new KeyboardEvent(type, { code: b.dataset.key }))
    b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('held'); send('keydown') })
    b.addEventListener('lostpointercapture', () => { b.classList.remove('held'); send('keyup') })
    b.addEventListener('contextmenu', e => e.preventDefault())
  }
}
