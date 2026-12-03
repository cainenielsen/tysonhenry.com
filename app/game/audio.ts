/**
 * Background music and the treasure pickup sound.
 *
 * Browsers only allow sound after the player does something, so nothing plays
 * (or even downloads) until the first key press or tap calls `unlock()`.
 * The pickup sound goes through Web Audio so quick pickups can overlap.
 */
const STORAGE_KEY = 'maze-sound'

export class GameAudio {
  private music: HTMLAudioElement
  private ctx: AudioContext | undefined
  private coin: AudioBuffer | undefined
  private unlocked = false
  muted: boolean

  constructor(private musicSrc: string, private coinSrc: string) {
    this.music = new Audio()
    this.music.loop = true
    this.music.volume = 0.35
    this.music.preload = 'none'
    this.muted = localStorage.getItem(STORAGE_KEY) === 'off'
  }

  /** Call from a key press or tap: starts the music and loads the pickup sound */
  unlock() {
    if (this.unlocked) return
    this.unlocked = true
    try {
      this.ctx = new AudioContext()
      fetch(this.coinSrc)
        .then(r => r.arrayBuffer())
        .then(b => this.ctx!.decodeAudioData(b))
        .then((buf) => { this.coin = buf })
        .catch(() => {})
    }
    catch {
      // No Web Audio: the game still works, just without the pickup sound
    }
    if (!this.muted) this.playMusic()
  }

  private playMusic() {
    if (!this.music.src) this.music.src = this.musicSrc
    this.music.play().catch(() => {})
  }

  /** Coin sound; rarer treasure (higher kind) plays a little higher and brighter */
  pickup(kind: number) {
    if (this.muted || !this.ctx || !this.coin) return
    if (this.ctx.state === 'suspended') this.ctx.resume()
    const src = this.ctx.createBufferSource()
    const gain = this.ctx.createGain()
    src.buffer = this.coin
    src.playbackRate.value = 0.9 + kind * 0.06
    gain.gain.value = 0.6
    src.connect(gain).connect(this.ctx.destination)
    src.start()
  }

  /** A short falling "bonk" for getting caught (made on the fly, no file needed) */
  caught() {
    if (this.muted || !this.ctx) return
    if (this.ctx.state === 'suspended') this.ctx.resume()
    const t = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(440, t)
    osc.frequency.exponentialRampToValueAtTime(70, t + 0.5)
    gain.gain.setValueAtTime(0.18, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55)
    osc.connect(gain).connect(this.ctx.destination)
    osc.start(t)
    osc.stop(t + 0.6)
  }

  /** A quick rising "pop" for squashing an enemy in golden mode */
  squash() {
    if (this.muted || !this.ctx) return
    const t = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(300, t)
    osc.frequency.exponentialRampToValueAtTime(1200, t + 0.12)
    gain.gain.setValueAtTime(0.25, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18)
    osc.connect(gain).connect(this.ctx.destination)
    osc.start(t)
    osc.stop(t + 0.2)
  }

  setMuted(muted: boolean) {
    this.muted = muted
    localStorage.setItem(STORAGE_KEY, muted ? 'off' : 'on')
    if (muted) this.music.pause()
    else if (this.unlocked) this.playMusic()
  }

  /** Pause while the tab is hidden, pick up again when it comes back */
  setVisible(visible: boolean) {
    if (!visible) this.music.pause()
    else if (this.unlocked && !this.muted) this.playMusic()
  }

  destroy() {
    this.music.pause()
    this.music.removeAttribute('src')
    this.ctx?.close()
  }
}
