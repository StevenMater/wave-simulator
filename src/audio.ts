// Web Audio API sound generator

export class SoundGenerator {
  private audioContext: AudioContext | null = null;
  private oscillator: OscillatorNode | null = null;
  private gainNode: GainNode | null = null;
  private isPlaying: boolean = false;

  // Frequency range: 100Hz (low) to 2000Hz (high)
  private minFrequency: number = 100;
  private maxFrequency: number = 2000;

  // Volume range: 0 to 0.3 (to prevent too loud)
  private minVolume: number = 0;
  private maxVolume: number = 0.3;

  constructor() {
    // Audio context will be created on first interaction (browser requirement)
  }

  private initAudio(): void {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

      // Create gain node for volume control
      this.gainNode = this.audioContext.createGain();
      this.gainNode.connect(this.audioContext.destination);
      this.gainNode.gain.value = 0;
    }
  }

  public start(): void {
    if (this.isPlaying) return;

    this.initAudio();

    if (!this.audioContext || !this.gainNode) return;

    // Create oscillator
    this.oscillator = this.audioContext.createOscillator();
    this.oscillator.type = 'sine'; // Smooth sine wave
    this.oscillator.frequency.value = (this.minFrequency + this.maxFrequency) / 2;
    this.oscillator.connect(this.gainNode);
    this.oscillator.start();

    this.isPlaying = true;
  }

  public stop(): void {
    if (!this.isPlaying || !this.oscillator || !this.gainNode) return;

    // Fade out to prevent clicking
    const now = this.audioContext!.currentTime;
    this.gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    this.oscillator.stop(now + 0.05);
    this.isPlaying = false;
    this.oscillator = null;
  }

  /**
   * Update sound based on normalized position (0-1)
   * @param normalizedX - 0 (left) = high frequency, 1 (right) = low frequency
   * @param normalizedY - 0 (top) = high volume, 1 (bottom) = low volume
   */
  public updateSound(normalizedX: number, normalizedY: number): void {
    if (!this.isPlaying || !this.oscillator || !this.gainNode || !this.audioContext) return;

    // Map X position to frequency (inverted: left = high freq = thin waves)
    // Left (0) = maxFrequency, Right (1) = minFrequency
    const frequency = this.maxFrequency - (normalizedX * (this.maxFrequency - this.minFrequency));

    // Map Y position to volume (inverted: top = high volume = tall waves)
    // Top (0) = maxVolume, Bottom (1) = minVolume
    const volume = this.maxVolume - (normalizedY * (this.maxVolume - this.minVolume));

    // Smooth transitions
    const now = this.audioContext.currentTime;
    this.oscillator.frequency.exponentialRampToValueAtTime(frequency, now + 0.01);
    this.gainNode.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + 0.01);
  }

  public getFrequency(): number {
    return this.oscillator?.frequency.value || 440;
  }

  public getVolume(): number {
    return this.gainNode?.gain.value || 0;
  }

  public isActive(): boolean {
    return this.isPlaying;
  }

  public cleanup(): void {
    this.stop();
    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }
  }
}
