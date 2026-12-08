// Run: node tests/unit/progress.mjs   (no packages needed; Firebase is replaced by a small fake)
import assert from 'node:assert/strict';
import { ProgressModel } from '../../assets/js/models/ProgressModel.js';

const memory = {};
const storage = {
  get: (k, d) => (k in memory ? JSON.parse(memory[k]) : d),
  set: (k, v) => { memory[k] = JSON.stringify(v); },
  remove: (k) => { delete memory[k]; },
};

const docs = {};          // fake Firestore: path -> data
const writes = [];        // every setDoc call
const DELETE = Symbol('delete');
const fsM = {
  doc: (db, c, id) => c + '/' + id,
  deleteField: () => DELETE,
  serverTimestamp: () => 'now',
  getDoc: async (ref) => ({ exists: () => ref in docs, data: () => docs[ref] }),
  setDoc: async (ref, data) => {
    writes.push(data.progress);
    const cur = (docs[ref] ||= { progress: {} }).progress;
    Object.entries(data.progress).forEach(([k, v]) => { if (v === DELETE) delete cur[k]; else cur[k] = v; });
  },
  deleteDoc: async (ref) => { delete docs[ref]; },
};

const accounts = { user: null, fb: { db: {}, fsM }, current() { return this.user; } };
const progress = new ProgressModel(storage, accounts);
const subject = { id: 201, parts: [1, 2, 3, 4] };

// guest: saved in the browser
progress.setDone(201, 1, true);
assert.ok(memory['progress:guest']);
assert.equal(progress.stats(subject).done, 1);
assert.equal(writes.length, 0);

// sign in with an account that already has part 2 saved remotely: guest part 1 is added, remote kept
accounts.user = { uid: 'u1', email: 'a@b.c' };
docs['users/u1'] = { progress: { '201_2': '2026-01-01T00:00:00.000Z' } };
await progress.adoptGuestProgress('a@b.c');
assert.deepEqual(Object.keys(progress.all()[201]).sort(), ['1', '2']);
assert.equal(progress.all()[201][2], '2026-01-01T00:00:00.000Z');
assert.ok(!('progress:guest' in memory));
assert.deepEqual(Object.keys(docs['users/u1'].progress).sort(), ['201_1', '201_2']);

// signed in: toggling writes flat keys and deleting uses deleteField
progress.setDone(201, 3, true);
progress.setDone(201, 2, false);
await progress.queue;
assert.deepEqual(Object.keys(docs['users/u1'].progress).sort(), ['201_1', '201_3']);
assert.equal(progress.stats(subject).done, 2);
assert.equal(progress.stats(subject).next, 2);

// reload from Firestore gives the same nested shape
progress.remote = {};
await progress.load();
assert.deepEqual(Object.keys(progress.all()[201]).sort(), ['1', '3']);

// erase removes the document
await progress.erase();
assert.ok(!('users/u1' in docs));
assert.deepEqual(progress.all(), {});

console.log('progress model: all checks passed');
