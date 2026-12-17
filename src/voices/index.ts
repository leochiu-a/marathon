import board from './board.mp3?inline'
import chant from './chant.mp3?inline'
import coat from './coat.mp3?inline'
import cold from './cold.mp3?inline'
import crew from './crew.mp3?inline'
import despair from './despair.mp3?inline'
import dontstop from './dontstop.mp3?inline'
import faster from './faster.mp3?inline'
import granny from './granny.mp3?inline'
import jiayou from './jiayou.mp3?inline'
import only30 from './only30.mp3?inline'
import excuse from './excuse.mp3?inline'
import techno from './techno.mp3?inline'
import tongue from './tongue.mp3?inline'
import train from './train.mp3?inline'
import where from './where.mp3?inline'
import wife from './wife.mp3?inline'

/** Clips made for this game: synthesised speech, an original beat and two public-domain tunes. */
export const VOICES = { board, chant, coat, cold, crew, despair, dontstop, excuse, faster, granny, jiayou, only30, techno, tongue, train, where, wife }
export type Voice = keyof typeof VOICES
