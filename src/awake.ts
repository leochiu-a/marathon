let wanted = false, lock: WakeLockSentinel | undefined

/** Keeps the screen from dimming and locking while someone runs: they may not touch it for minutes. */
export async function stayAwake(on: boolean) {
  wanted = on
  if (!on) { void lock?.release(); lock = undefined; return }
  if (lock && !lock.released) return
  const got = await navigator.wakeLock?.request('screen').catch(() => undefined) // refused when the battery is low
  if (wanted) lock = got; else void got?.release()
}
// The browser lets go whenever the page is hidden
document.addEventListener('visibilitychange', () => { if (!document.hidden && wanted) void stayAwake(true) })
