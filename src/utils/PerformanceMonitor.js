export default class PerformanceMonitor {
  constructor() {
    this.panel = null;
    this.frameCount = 0;
    this.lastTime = performance.now();
    this.fps = 0;
  }

  /**
   * Initialize visual FPS panel
   */
  init() {
    this.panel = document.createElement('div');
    this.panel.className = 'fps-counter';
    this.panel.textContent = 'FPS: --';
    document.body.appendChild(this.panel);
  }

  /**
   * Record frame and compute FPS
   * @param {number} timestamp - current performance.now() or requestAnimationFrame time
   */
  recordFrame(timestamp) {
    this.frameCount++;
    const delta = timestamp - this.lastTime;
    
    // Update every second
    if (delta >= 1000) {
      this.fps = Math.round((this.frameCount * 1000) / delta);
      this.frameCount = 0;
      this.lastTime = timestamp;
      this.update();
    }
  }

  /**
   * Update FPS text
   */
  update() {
    if (this.panel) {
      this.panel.textContent = `SYS_MON // FPS: ${this.fps}`;
      
      // Color change based on performance
      if (this.fps < 30) {
        this.panel.style.color = '#ef4444'; // Red
      } else if (this.fps < 55) {
        this.panel.style.color = '#f59e0b'; // Amber/Yellow
      } else {
        this.panel.style.color = '#10b981'; // Green
      }
    }
  }

  /**
   * Clean up and remove panel
   */
  dispose() {
    if (this.panel && this.panel.parentNode) {
      this.panel.parentNode.removeChild(this.panel);
    }
    this.panel = null;
  }
}
