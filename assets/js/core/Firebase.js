import { firebaseConfig } from '../firebase-config.js';

/*
 * Loads Firebase from Google's CDN on demand and returns { auth, db, authM, fsM },
 * or null when it is not set up, cannot load, or takes too long. The rest of the site
 * keeps working without it (lessons and guest progress), so a Firebase problem never breaks a page.
 * The CDN host must be allowed in each page's Content Security Policy (script-src).
 */
const SDK = 'https://www.gstatic.com/firebasejs/12.11.0/';
const TIMEOUT_MS = 6000;
let started = null;

export function firebase() {
  started ||= Promise.race([start(), new Promise((resolve) => setTimeout(() => resolve(null), TIMEOUT_MS))]);
  return started;
}

async function start() {
  if (!firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith('PASTE')) return null;
  try {
    const [appM, authM, fsM] = await Promise.all([
      import(SDK + 'firebase-app.js'),
      import(SDK + 'firebase-auth.js'),
      import(SDK + 'firebase-firestore.js'),
    ]);
    const app = appM.initializeApp(firebaseConfig);
    // initializeAuth (not getAuth) skips the popup/redirect helpers, so no extra iframe or script hosts are needed
    const auth = authM.initializeAuth(app, { persistence: authM.browserLocalPersistence });
    let db;
    try {
      db = fsM.initializeFirestore(app, { localCache: fsM.persistentLocalCache({ tabManager: fsM.persistentMultipleTabManager() }) });
    } catch (e) {
      db = fsM.getFirestore(app); // private windows can block IndexedDB; fall back to memory
    }
    return { auth, db, authM, fsM };
  } catch (e) {
    console.error('Firebase could not start:', e);
    return null;
  }
}
