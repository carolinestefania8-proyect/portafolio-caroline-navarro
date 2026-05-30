export default class AnimationFrameLoop {
  /**
   * Linear interpolation between two values
   * @param {number} a - Start value
   * @param {number} b - End value
   * @param {number} t - Interpolation factor (0 to 1)
   */
  static lerp(a, b, t) {
    return a + (b - a) * t;
  }

  /**
   * Clamp a value between a minimum and maximum
   * @param {number} value - The input value
   * @param {number} min - The minimum limit
   * @param {number} max - The maximum limit
   */
  static clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  /**
   * Map a value from one range to another
   * @param {number} value - Input value
   * @param {number} in_min - Start of input range
   * @param {number} in_max - End of input range
   * @param {number} out_min - Start of output range
   * @param {number} out_max - End of output range
   */
  static map(value, in_min, in_max, out_min, out_max) {
    return ((value - in_min) * (out_max - out_min)) / (in_max - in_min) + out_min;
  }

  /**
   * Ease in out cubic function
   * @param {number} t - Time normalized (0 to 1)
   */
  static easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /**
   * Ease out quad function
   * @param {number} t - Time normalized (0 to 1)
   */
  static easeOutQuad(t) {
    return 1 - (1 - t) * (1 - t);
  }
}
