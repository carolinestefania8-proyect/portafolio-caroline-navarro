export default class EventManager {
  constructor() {
    this.handlers = {
      scroll: [],
      resize: [],
      mousemove: [],
      visibilitychange: [],
      panelChange: []
    };

    this.mouse = { x: 0, y: 0 };
    this.scroll = { y: 0 };
    
    // Binding handlers to maintain correct 'this' context
    this._onScroll = this._throttle(this._onScroll.bind(this), 16);
    this._onResize = this._debounce(this._onResize.bind(this), 150);
    this._onMouseMove = this._throttle(this._onMouseMove.bind(this), 16);
    this._onVisibilityChange = this._onVisibilityChange.bind(this);
  }

  /**
   * Set up window and document event listeners
   */
  setupListeners() {
    window.addEventListener('scroll', this._onScroll);
    window.addEventListener('resize', this._onResize);
    window.addEventListener('mousemove', this._onMouseMove);
    document.addEventListener('visibilitychange', this._onVisibilityChange);
  }

  /**
   * Clean up all event listeners
   */
  removeListeners() {
    window.removeEventListener('scroll', this._onScroll);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('mousemove', this._onMouseMove);
    document.removeEventListener('visibilitychange', this._onVisibilityChange);
  }

  /**
   * Register a callback for a specific event
   * @param {string} event 
   * @param {Function} callback 
   */
  on(event, callback) {
    if (this.handlers[event]) {
      this.handlers[event].push(callback);
    }
  }

  /**
   * Unregister a callback
   * @param {string} event 
   * @param {Function} callback 
   */
  off(event, callback) {
    if (this.handlers[event]) {
      this.handlers[event] = this.handlers[event].filter(cb => cb !== callback);
    }
  }

  /**
   * Internal scroll event handler
   */
  _onScroll(e) {
    this.scroll.y = window.scrollY;
    this.handlers.scroll.forEach(cb => cb(this.scroll.y));
  }

  /**
   * Internal resize event handler
   */
  _onResize(e) {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.handlers.resize.forEach(cb => cb({ width, height }));
  }

  /**
   * Internal mousemove event handler
   */
  _onMouseMove(e) {
    // Normalize coordinates (-1 to 1)
    this.mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    
    this.handlers.mousemove.forEach(cb => cb(this.mouse));
  }

  /**
   * Internal visibility change handler
   */
  _onVisibilityChange(e) {
    const hidden = document.hidden;
    this.handlers.visibilitychange.forEach(cb => cb(hidden));
  }

  /**
   * Throttle helper
   */
  _throttle(func, limit) {
    let inThrottle;
    return function() {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  }

  /**
   * Debounce helper
   */
  _debounce(func, delay) {
    let inDebounce;
    return function() {
      const context = this;
      const args = arguments;
      clearTimeout(inDebounce);
      inDebounce = setTimeout(() => func.apply(context, args), delay);
    };
  }
}
