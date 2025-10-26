import { SoundGenerator } from './audio.js';
import { WaveVisualizer } from './visualizer.js';

class WaveSimulatorApp {
  private canvas: HTMLCanvasElement;
  private soundGenerator: SoundGenerator;
  private visualizer: WaveVisualizer;
  private isDragging: boolean = false;
  private animationFrameId: number | null = null;

  constructor() {
    this.canvas = document.getElementById('wave-canvas') as HTMLCanvasElement;
    if (!this.canvas) {
      throw new Error('Canvas not found');
    }

    // Initialize components
    this.setupCanvas();
    this.soundGenerator = new SoundGenerator();
    this.visualizer = new WaveVisualizer(this.canvas);

    // Setup event listeners
    this.setupEventListeners();

    // Start render loop
    this.startRenderLoop();

    console.log('Wave Simulator initialized!');
    console.log('Click and drag to create sound waves');
  }

  private setupCanvas(): void {
    // Make canvas responsive to container
    const container = this.canvas.parentElement;
    if (container) {
      const resize = () => {
        const rect = container.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        if (this.visualizer) {
          this.visualizer.setDimensions(rect.width, rect.height);
        }
      };

      resize();
      window.addEventListener('resize', resize);
    }
  }

  private setupEventListeners(): void {
    // Mouse events
    this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
    this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvas.addEventListener('mouseup', () => this.handleMouseUp());
    this.canvas.addEventListener('mouseleave', () => this.handleMouseUp());

    // Touch events for mobile
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.handleMouseDown(touch as any);
    });

    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.handleMouseMove(touch as any);
    });

    this.canvas.addEventListener('touchend', (e) => {
      e.preventDefault();
      this.handleMouseUp();
    });
  }

  private handleMouseDown(event: MouseEvent | Touch): void {
    this.isDragging = true;
    this.soundGenerator.start();
    this.visualizer.setActive(true);
    this.updateFromMouse(event);
  }

  private handleMouseMove(event: MouseEvent | Touch): void {
    if (!this.isDragging) return;
    this.updateFromMouse(event);
  }

  private handleMouseUp(): void {
    if (!this.isDragging) return;

    this.isDragging = false;
    this.soundGenerator.stop();
    this.visualizer.setActive(false);
  }

  private updateFromMouse(event: MouseEvent | Touch): void {
    const rect = this.canvas.getBoundingClientRect();

    // Get mouse position relative to canvas
    // Both MouseEvent and Touch have clientX/clientY properties
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    // Normalize to 0-1
    const normalizedX = Math.max(0, Math.min(1, x / rect.width));
    const normalizedY = Math.max(0, Math.min(1, y / rect.height));

    // Update sound and visualization
    this.soundGenerator.updateSound(normalizedX, normalizedY);
    this.visualizer.updateWave(normalizedX, normalizedY);
  }

  private startRenderLoop(): void {
    const loop = () => {
      this.visualizer.render();
      this.animationFrameId = requestAnimationFrame(loop);
    };
    loop();
  }

  public cleanup(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.soundGenerator.cleanup();
  }
}

// Initialize app when DOM is ready
window.addEventListener('DOMContentLoaded', () => {
  const app = new WaveSimulatorApp();

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    app.cleanup();
  });
});
