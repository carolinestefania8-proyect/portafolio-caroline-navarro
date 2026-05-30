export default class DataManager {
  constructor() {
    this.data = {};
  }

  /**
   * Loads all JSON files in parallel and saves them inside this.data
   */
  async load() {
    const files = [
      'hero',
      'about',
      'projects',
      'skills',
      'experience',
      'contact',
      'config'
    ];

    try {
      const fetchPromises = files.map(file => 
        fetch(`/data/${file}.json`)
          .then(res => {
            if (!res.ok) {
              throw new Error(`Failed to load ${file}.json`);
            }
            return res.json();
          })
          .then(data => {
            this.data[file] = data;
          })
      );

      await Promise.all(fetchPromises);
      return this.data;
    } catch (err) {
      console.error('Error loading portfolio data:', err);
      throw err;
    }
  }

  /**
   * Get property value using dot-notation path, e.g. dataManager.get('hero.name')
   * @param {string} path - dot-notation path
   * @param {*} [defaultValue=null] - Default return value if path is undefined
   */
  get(path, defaultValue = null) {
    if (!path) return this.data;
    const keys = path.split('.');
    let current = this.data;

    for (const key of keys) {
      if (current === null || current === undefined) return defaultValue;
      current = current[key];
    }

    return current !== undefined ? current : defaultValue;
  }
}
