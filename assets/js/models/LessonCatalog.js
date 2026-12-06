/** Read-only access to the lesson content in data/lessons.js. */
export class LessonCatalog {
  static FEATURED_IDS = [201, 202, 203, 204, 205, 207];

  constructor(lessons) {
    this.lessons = lessons;
  }

  all() {
    return this.lessons;
  }

  find(id) {
    return this.lessons.find((subject) => subject.id === Number(id)) || null;
  }

  /** Topics shown on the home page. */
  featured() {
    return LessonCatalog.FEATURED_IDS.map((id) => this.find(id)).filter(Boolean);
  }

  /** The topic after this one, wrapping around to the first. */
  next(subject) {
    const index = this.lessons.indexOf(subject);
    return this.lessons[(index + 1) % this.lessons.length];
  }

  totalParts() {
    return this.lessons.reduce((sum, subject) => sum + subject.parts.length, 0);
  }

  minutes(subject) {
    return subject.parts.reduce((sum, part) => sum + part.minutes, 0);
  }
}
