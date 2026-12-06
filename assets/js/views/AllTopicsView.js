import { View } from '../core/View.js';
import { CardListView } from './CardListView.js';

/** Every topic on the resources page, with its level and a progress bar. */
export class AllTopicsView extends CardListView {
  cardHtml(subject, stats, index) {
    return '<div class="card">' +
      CardListView.image(subject.img, index) +
      '<div class="card-header"><h3>' + View.esc(subject.title) + '</h3><span class="level-badge">' + View.esc(subject.level) + '</span></div>' +
      '<p>' + View.esc(subject.desc) + '</p>' +
      '<div class="progress-section">' +
        '<div class="progress-label"><span>PROGRESS</span><span class="progress-percent">' + stats.done + ' of ' + stats.total + ' parts</span></div>' +
        View.progressBar(stats.percent, subject.title + ' progress') +
      '</div>' +
      '<a href="' + CardListView.link(subject, stats) + '" class="continue-link">' + CardListView.label(stats) + '</a>' +
      '</div>';
  }
}
