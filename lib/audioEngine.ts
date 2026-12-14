/**
 * Background Audio Engine for the Kolkata Journey.
 * Never autoplays — starts strictly on explicit user Sound On toggle.
 * Plays the custom Puja background track (/audio/puja-theme.mp3) in a smooth loop
 * with gentle volume fade-in/fade-out, plus subtle scene-aware volume balancing.
 */
class KolkataAudioEngine {
  private audio: HTMLAudioElement | null = null;
  private fadeTimer: number | null = null;
  private isMuted = true;
  private targetVolume = 0.55;

  private ensureAudio(): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    if (!this.audio) {
      const el = new Audio("/audio/puja-theme.mp3");
      el.loop = true;
      el.preload = "none";
      el.volume = 0;
      this.audio = el;
    }
    return this.audio;
  }

  private clearFade() {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  public async setEnabled(enabled: boolean): Promise<boolean> {
    const el = this.ensureAudio();
    if (!el) return false;

    this.clearFade();

    if (enabled) {
      try {
        this.isMuted = false;
        el.volume = Math.min(el.volume, 0.05);
        await el.play();

        this.fadeTimer = window.setInterval(() => {
          if (!this.audio || this.isMuted) {
            this.clearFade();
            return;
          }
          const next = Math.min(this.targetVolume, this.audio.volume + 0.05);
          this.audio.volume = next;
          if (next >= this.targetVolume) {
            this.clearFade();
          }
        }, 40);

        return true;
      } catch {
        this.isMuted = true;
        return false;
      }
    } else {
      this.isMuted = true;
      this.fadeTimer = window.setInterval(() => {
        if (!this.audio || !this.isMuted) {
          this.clearFade();
          return;
        }
        const next = Math.max(0, this.audio.volume - 0.07);
        this.audio.volume = next;
        if (next <= 0.01) {
          this.audio.volume = 0;
          this.audio.pause();
          this.clearFade();
        }
      }, 35);

      return false;
    }
  }

  public updateByProgress(progress: number) {
    if (!this.audio || this.isMuted || this.fadeTimer !== null) return;
    // Gently swell volume slightly during festive New Market & Pandal Finale scenes
    const festiveBoost =
      (progress >= 0.26 && progress <= 0.42) || progress >= 0.86 ? 0.65 : 0.52;
    this.targetVolume = festiveBoost;
    this.audio.volume = festiveBoost;
  }

  public dispose() {
    this.clearFade();
    if (this.audio) {
      this.audio.pause();
      this.audio.src = "";
      this.audio = null;
    }
    this.isMuted = true;
  }
}

export const audioEngine = new KolkataAudioEngine();
