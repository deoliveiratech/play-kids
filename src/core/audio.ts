export type AudioCue = 'tap' | 'success' | 'try-again';

class AudioManager {
  private context: AudioContext | null = null;
  private enabled = true;
  private volume = 0.16;
  private voiceURI = '';

  setEnabled(enabled: boolean) { this.enabled = enabled; if (!enabled) this.stopSpeech(); }
  setVolume(volume: number) { this.volume = Math.max(0, Math.min(1, volume)); }
  setVoice(voiceURI?: string) { this.voiceURI = voiceURI ?? ''; }
  getVoices(): SpeechSynthesisVoice[] { return typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis.getVoices() : []; }
  stopSpeech() { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); }
  speak(text: string) { if (!this.enabled || this.volume === 0 || typeof window === 'undefined' || !('speechSynthesis' in window)) return; this.stopSpeech(); const message = new SpeechSynthesisUtterance(text); const voice=this.getVoices().find(option=>option.voiceURI===this.voiceURI);message.lang=voice?.lang||'pt-BR';if(voice)message.voice=voice;message.volume = this.volume; window.speechSynthesis.speak(message); }
  play(cue: AudioCue) {
    if (!this.enabled || this.volume === 0 || typeof window === 'undefined') return;
    const Context = window.AudioContext;
    if (!Context) return;
    try {
      this.context ??= new Context();
      if (this.context.state === 'suspended') void this.context.resume();
      const now = this.context.currentTime;
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      const notes: Record<AudioCue, [number, number]> = { tap: [540, 0.045], success: [740, 0.16], 'try-again': [330, 0.1] };
      const [frequency, duration] = notes[cue];
      oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(frequency, now);
      if (cue === 'success') oscillator.frequency.setValueAtTime(990, now + 0.08);
      gain.gain.setValueAtTime(0.001, now); gain.gain.linearRampToValueAtTime(this.volume, now + 0.015); gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      oscillator.connect(gain); gain.connect(this.context.destination); oscillator.start(now); oscillator.stop(now + duration);
    } catch { /* Audio is optional and may be unavailable on a device. */ }
  }
}

export const audioManager = new AudioManager();
