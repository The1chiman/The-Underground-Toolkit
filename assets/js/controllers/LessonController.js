import { Controller } from '../core/Controller.js';
import { LessonView } from '../views/LessonView.js';

/** Lesson page (learning.html?subject=201): shows one topic and saves each finished part. */
export class LessonController extends Controller {
  static selector = '#lesson-root';

  start() {
    const view = new LessonView(this.element(LessonController.selector));
    const id = new URLSearchParams(window.location.search).get('subject') || 201;
    const subject = this.catalog.find(id);
    if (!subject) {
      view.showNotFound();
      return;
    }

    view.showSubject(subject, this.catalog.minutes(subject), this.catalog.next(subject));
    const refresh = () => view.showProgress(this.progress.stats(subject), this.progress.partsDone(subject));

    // Saved to the browser straight away, so the screen updates in the same frame
    view.onToggle((part, done) => {
      this.progress.setDone(subject.id, part, done);
      refresh();
    });

    refresh();
    view.scrollToHash();
  }
}
