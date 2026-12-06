/** Base class for models. A model owns one kind of data and is the only code that reads or writes it. */
export class Model {
  /** @param {import('./Storage.js').Storage} storage */
  constructor(storage) {
    this.storage = storage;
  }
}
