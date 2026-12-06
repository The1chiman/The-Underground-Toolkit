import { Controller } from '../core/Controller.js';
import { FeaturedTopicsView } from '../views/FeaturedTopicsView.js';
import { AllTopicsView } from '../views/AllTopicsView.js';

/**
 * Base class for pages that list topic cards with progress.
 * Subclasses say which topics to list and which view draws them.
 */
class TopicListController extends Controller {
  subjects() { return []; }
  createView(root) { return null; }

  start() {
    const all = this.progress.all();   // read storage once for the whole list
    const items = this.subjects().map((subject) => ({ subject, stats: this.progress.stats(subject, all) }));
    this.createView(this.element(this.constructor.selector)).show(items);
  }
}

/** Home page: six featured topics. */
export class HomeController extends TopicListController {
  static selector = '#featured-topics';
  subjects() { return this.catalog.featured(); }
  createView(root) { return new FeaturedTopicsView(root); }
}

/** Resources page: every topic. */
export class ResourcesController extends TopicListController {
  static selector = '#all-topics';
  subjects() { return this.catalog.all(); }
  createView(root) { return new AllTopicsView(root); }
}
