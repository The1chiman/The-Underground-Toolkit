import { View } from '../core/View.js';
import { ProgressModel } from '../models/ProgressModel.js';

/**
 * Base class for a grid of topic cards. Subclasses decide what one card looks like (cardHtml);
 * this class handles the list and the card image, which loads lazily below the first row.
 */
export class CardListView extends View {
  static EAGER_IMAGES = 3;
  static IMAGE_DIR = 'assets/images/';

  /** @param {Array<{subject, stats}>} items */
  show(items) {
    this.render(items.map(({ subject, stats }, index) => this.cardHtml(subject, stats, index)).join(''));
  }

  /** Subclasses return the HTML for one card. */
  cardHtml(subject, stats, index) {
    throw new Error(this.constructor.name + ' must implement cardHtml()');
  }

  /** First row loads at once (the first with high priority); width and height stop the page jumping. */
  static image(src, index) {
    const loading = index === 0 ? ' fetchpriority="high"' : index < CardListView.EAGER_IMAGES ? '' : ' loading="lazy"';
    return '<img class="card-img" src="' + View.esc(CardListView.IMAGE_DIR + src) + '" alt="" width="300" height="300" decoding="async"' + loading + '>';
  }

  static link(subject, stats) { return ProgressModel.link(subject, stats); }
  static label(stats) { return ProgressModel.actionLabel(stats); }
}
