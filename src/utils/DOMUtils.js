export default class DOMUtils {
  /**
   * Select a single element from the DOM
   * @param {string} selector - CSS Selector
   * @param {HTMLElement} [parent=document] - Parent element to query within
   */
  static query(selector, parent = document) {
    return parent.querySelector(selector);
  }

  /**
   * Select all matching elements from the DOM
   * @param {string} selector - CSS Selector
   * @param {HTMLElement} [parent=document] - Parent element to query within
   */
  static queryAll(selector, parent = document) {
    return Array.from(parent.querySelectorAll(selector));
  }

  /**
   * Add a CSS class to an element
   * @param {HTMLElement} el 
   * @param {string} className 
   */
  static addClass(el, className) {
    if (el && el.classList) {
      el.classList.add(className);
    }
  }

  /**
   * Remove a CSS class from an element
   * @param {HTMLElement} el 
   * @param {string} className 
   */
  static removeClass(el, className) {
    if (el && el.classList) {
      el.classList.remove(className);
    }
  }

  /**
   * Toggle a CSS class on an element
   * @param {HTMLElement} el 
   * @param {string} className 
   */
  static toggleClass(el, className) {
    if (el && el.classList) {
      el.classList.toggle(className);
    }
  }

  /**
   * Check if element has a CSS class
   * @param {HTMLElement} el 
   * @param {string} className 
   */
  static hasClass(el, className) {
    return el && el.classList && el.classList.contains(className);
  }

  /**
   * Bind event listener
   * @param {HTMLElement|Window|Document} el 
   * @param {string} event 
   * @param {Function} handler 
   * @param {Object} [options] 
   */
  static on(el, event, handler, options) {
    if (el) {
      el.addEventListener(event, handler, options);
    }
  }

  /**
   * Unbind event listener
   * @param {HTMLElement|Window|Document} el 
   * @param {string} event 
   * @param {Function} handler 
   */
  static off(el, event, handler) {
    if (el) {
      el.removeEventListener(event, handler);
    }
  }

  /**
   * Get element offsets relative to document
   * @param {HTMLElement} el 
   */
  static getOffset(el) {
    if (!el) return { top: 0, left: 0 };
    const rect = el.getBoundingClientRect();
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    return { top: rect.top + scrollTop, left: rect.left + scrollLeft };
  }
}
