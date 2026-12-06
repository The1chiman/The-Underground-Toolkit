import { View } from '../core/View.js';
import { CardListView } from './CardListView.js';

/** The six cards on the home page: image, title, short description and one button. */
export class FeaturedTopicsView extends CardListView {
  cardHtml(subject, stats, index) {
    return '<div class="card">' +
      CardListView.image(subject.img, index) +
      '<h3>' + View.esc(subject.title) + '</h3>' +
      '<p>' + View.esc(subject.desc) + ' ' + stats.total + ' parts' + (stats.done ? ', ' + stats.done + ' done.' : '.') + '</p>' +
      '<a href="' + CardListView.link(subject, stats) + '" class="btn">' + CardListView.label(stats) + '</a>' +
      '</div>';
  }
}
