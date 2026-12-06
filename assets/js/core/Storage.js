/**
 * Key-value storage in the browser (localStorage), with every key prefixed so this site's data
 * stays separate. Falls back to memory when the browser blocks storage, so the site still works.
 */
export class Storage {
  constructor(prefix = 'uitk:v1:') {
    this.prefix = prefix;
    this.memory = {};
  }

  get(key, fallback) {
    let raw = null;
    try { raw = window.localStorage.getItem(this.prefix + key); } catch (e) { raw = this.memory[key] ?? null; }
    if (raw === null || raw === undefined) return fallback;
    try { return JSON.parse(raw); } catch (e) { return fallback; }
  }

  set(key, value) {
    const raw = JSON.stringify(value);
    try { window.localStorage.setItem(this.prefix + key, raw); } catch (e) { this.memory[key] = raw; }
  }

  remove(key) {
    try { window.localStorage.removeItem(this.prefix + key); } catch (e) { delete this.memory[key]; }
  }
}
