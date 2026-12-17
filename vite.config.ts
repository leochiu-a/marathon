import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { viteSingleFile } from 'vite-plugin-singlefile'
/** Puts the inlined game after the page, so the loading screen shows while the rest is still downloading. */
const scriptLast: Plugin = {
  name: 'script-last', enforce: 'post',
  generateBundle(_, bundle) {
    const page = bundle['index.html']; if (page?.type !== 'asset') return
    const html = String(page.source), from = html.indexOf('<script type="module"'), to = html.indexOf('</script>', from) + 9, end = html.lastIndexOf('</body>')
    page.source = html.slice(0, from) + html.slice(to, end) + html.slice(from, to) + html.slice(end)
  },
}
export default defineConfig({ plugins: [viteSingleFile(), scriptLast], test: { dir: 'src' }, build: { chunkSizeWarningLimit: 4000 } })
