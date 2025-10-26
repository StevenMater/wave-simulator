// Canvas wave visualizer

export class WaveVisualizer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number;
  private height: number;

  // Current wave parameters
  private amplitude: number = 0.5; // 0-1
  private frequency: number = 0.5; // 0-1
  private pointerX: number = 0;
  private pointerY: number = 0;
  private isActive: boolean = false;

  // Visual settings
  private waveColor: string = '#00d4ff';
  private pointerColor: string = '#ff00aa';
  private gridColor: string = 'rgba(255, 255, 255, 0.1)';
  private backgroundColor: string = '#0a0e27';

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not get canvas context');
    }
    this.ctx = ctx;

    this.width = canvas.width;
    this.height = canvas.height;
  }

  public setDimensions(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.canvas.width = width;
    this.canvas.height = height;
  }

  public updateWave(normalizedX: number, normalizedY: number): void {
    // X controls frequency (left = high freq = many waves, right = low freq = few waves)
    this.frequency = 1 - normalizedX; // Invert so left = high

    // Y controls amplitude (top = high amplitude, bottom = low amplitude)
    this.amplitude = 1 - normalizedY; // Invert so top = high

    // Store pointer position for drawing
    this.pointerX = normalizedX * this.width;
    this.pointerY = normalizedY * this.height;
  }

  public setActive(active: boolean): void {
    this.isActive = active;
  }

  public render(): void {
    // Clear canvas
    this.ctx.fillStyle = this.backgroundColor;
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Draw grid
    this.drawGrid();

    // Draw centerline
    this.drawCenterline();

    // Draw wave
    this.drawWave();

    // Draw pointer if active
    if (this.isActive) {
      this.drawPointer();
    }

    // Draw info text
    this.drawInfo();
  }

  private drawGrid(): void {
    this.ctx.strokeStyle = this.gridColor;
    this.ctx.lineWidth = 1;

    // Horizontal lines
    const hLines = 10;
    for (let i = 0; i <= hLines; i++) {
      const y = (i / hLines) * this.height;
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.width, y);
      this.ctx.stroke();
    }

    // Vertical lines
    const vLines = 20;
    for (let i = 0; i <= vLines; i++) {
      const x = (i / vLines) * this.width;
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.height);
      this.ctx.stroke();
    }
  }

  private drawCenterline(): void {
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([5, 5]);

    this.ctx.beginPath();
    this.ctx.moveTo(0, this.height / 2);
    this.ctx.lineTo(this.width, this.height / 2);
    this.ctx.stroke();

    this.ctx.setLineDash([]);
  }

  private drawWave(): void {
    // Map frequency to number of cycles (1-20)
    const minCycles = 1;
    const maxCycles = 20;
    const cycles = minCycles + this.frequency * (maxCycles - minCycles);

    // Map amplitude to pixel height
    const maxAmplitude = this.height * 0.4; // 40% of height
    const pixelAmplitude = this.amplitude * maxAmplitude;

    // Draw the sine wave
    this.ctx.strokeStyle = this.waveColor;
    this.ctx.lineWidth = 3;
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = this.waveColor;

    this.ctx.beginPath();

    const step = 2; // Pixel step for smoothness
    for (let x = 0; x < this.width; x += step) {
      const normalizedX = x / this.width;
      const angle = normalizedX * cycles * Math.PI * 2;
      const y = this.height / 2 + Math.sin(angle) * pixelAmplitude;

      if (x === 0) {
        this.ctx.moveTo(x, y);
      } else {
        this.ctx.lineTo(x, y);
      }
    }

    this.ctx.stroke();

    // Reset shadow
    this.ctx.shadowBlur = 0;
  }

  private drawPointer(): void {
    // Draw crosshair
    this.ctx.strokeStyle = this.pointerColor;
    this.ctx.lineWidth = 2;
    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = this.pointerColor;

    // Vertical line
    this.ctx.beginPath();
    this.ctx.moveTo(this.pointerX, 0);
    this.ctx.lineTo(this.pointerX, this.height);
    this.ctx.stroke();

    // Horizontal line
    this.ctx.beginPath();
    this.ctx.moveTo(0, this.pointerY);
    this.ctx.lineTo(this.width, this.pointerY);
    this.ctx.stroke();

    // Center dot
    this.ctx.fillStyle = this.pointerColor;
    this.ctx.beginPath();
    this.ctx.arc(this.pointerX, this.pointerY, 8, 0, Math.PI * 2);
    this.ctx.fill();

    // Inner dot
    this.ctx.fillStyle = '#ffffff';
    this.ctx.beginPath();
    this.ctx.arc(this.pointerX, this.pointerY, 3, 0, Math.PI * 2);
    this.ctx.fill();

    // Reset shadow
    this.ctx.shadowBlur = 0;
  }

  private drawInfo(): void {
    if (!this.isActive) {
      // Draw instruction text
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      this.ctx.font = '18px -apple-system, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText('Click and drag to create sound waves', this.width / 2, this.height / 2);
    } else {
      // Draw current values
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      this.ctx.font = 'bold 14px monospace';
      this.ctx.textAlign = 'left';
      this.ctx.textBaseline = 'top';

      const padding = 15;
      const lineHeight = 20;
      const freqPercent = (this.frequency * 100).toFixed(0);
      const ampPercent = (this.amplitude * 100).toFixed(0);

      this.ctx.fillText(`Frequency: ${freqPercent}%`, padding, padding);
      this.ctx.fillText(`Amplitude: ${ampPercent}%`, padding, padding + lineHeight);

      // Draw axis labels
      this.ctx.font = '12px -apple-system, sans-serif';
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';

      // Y-axis labels
      this.ctx.textAlign = 'right';
      this.ctx.textBaseline = 'top';
      this.ctx.fillText('High ↑', this.width - padding, padding);

      this.ctx.textAlign = 'right';
      this.ctx.textBaseline = 'bottom';
      this.ctx.fillText('Low ↓', this.width - padding, this.height - padding);

      // X-axis labels
      this.ctx.textAlign = 'left';
      this.ctx.textBaseline = 'bottom';
      this.ctx.fillText('← Fast', padding, this.height - padding);

      this.ctx.textAlign = 'right';
      this.ctx.textBaseline = 'bottom';
      this.ctx.fillText('Slow →', this.width - padding, this.height - padding);
    }
  }
}
