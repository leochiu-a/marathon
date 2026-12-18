import { $ } from './hud'

const W = 480, H = 600
/** The part of a picture w by h that a print keeps: the largest upright piece from its middle. */
export const crop = (w: number, h: number) => { const tall = Math.min(h, w * H / W), wide = tall * W / H; return { x: (w - wide) / 2, y: (h - tall) / 2, w: wide, h: tall } }

/** Race photos, shown with the result. */
export class Album {
  private prints: { picture: HTMLCanvasElement; caption: string }[] = []
  reset() { this.prints = [] }
  /** Has to be called right after the picture was drawn, before the page shows it. */
  add(from: HTMLCanvasElement, caption: string) {
    const picture = document.createElement('canvas'), c = crop(from.width, from.height); picture.width = W; picture.height = H
    picture.getContext('2d')!.drawImage(from, c.x, c.y, c.w, c.h, 0, 0, W, H); this.prints.push({ picture, caption })
  }
  show() {
    $('rPhotos').replaceChildren(...this.prints.map(({ picture, caption }) => {
      const a = document.createElement('a'), text = document.createElement('span'); a.href = picture.toDataURL('image/jpeg', 0.9); a.download = `跑台北 ${caption}.jpg`.replace(/:/g, '-'); a.title = '存下這張照片'; text.textContent = caption; a.append(picture, text); return a
    }))
    const show = $('rShow'); show.textContent = `看沿途照片（${this.prints.length}）`; show.hidden = !this.prints.length
  }
}
