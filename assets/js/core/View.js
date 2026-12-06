/**
 * Base class for views. A view turns data into HTML and updates the page; it never reads storage.
 * Shared helpers for every view live here.
 */
export class View {
  /** @param {Element} root the element this view draws into */
  constructor(root) {
    this.root = root;
  }

  render(html) {
    this.root.innerHTML = html;
    View.applyProgress(this.root);
  }

  /** Progress bars carry their width in data-progress; set it here so the page needs no inline style attributes (CSP). */
  static applyProgress(root) {
    root.querySelectorAll('[data-progress]').forEach((bar) => { bar.style.width = bar.getAttribute('data-progress') + '%'; });
  }

  /** Escape text for safe use inside HTML. */
  static esc(value) {
    return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  static progressBar(percent, label) {
    return '<div class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + percent + '" aria-label="' + View.esc(label) + '">' +
      '<div class="progress-fill" data-progress="' + Number(percent) + '"></div></div>';
  }

  /** Run the one-off shake animation from ui.css on an element. */
  static shake(element) {
    if (!element) return;
    element.classList.remove('is-shake');
    void element.offsetWidth;
    element.classList.add('is-shake');
  }

  static formatDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return ''; }
  }
}
