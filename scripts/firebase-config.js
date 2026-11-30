/**
 * Firebase Web App Configuration (Modular SDK v10+)
 * -------------------------------------------------
 * Project ID (from Firebase Console Web App config): gegjer-713df
 * Authorized Admin UID: N9YBHvaX8WdJFSOF5xYCbMutRhJ2
 *
 * Uses separate named Firebase App instances (`[DEFAULT]` for Jerisha anonymous session,
 * `"admin"` for the protected `/admin` dashboard) so opening both in the same browser
 * never overwrites each other's authentication session.
 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

export const ADMIN_UID = "N9YBHvaX8WdJFSOF5xYCbMutRhJ2";

const env = typeof window !== "undefined" && window.__FIREBASE_ENV__ ? window.__FIREBASE_ENV__ : {};

export const firebaseConfig = {
  apiKey: env.FIREBASE_API_KEY || "AIzaSyD0H0EQcV2WP9W3V05jqBqmre6eYlyoQIU",
  authDomain: env.FIREBASE_AUTH_DOMAIN || "gegjer-713df.firebaseapp.com",
  projectId: env.FIREBASE_PROJECT_ID || "gegjer-713df",
  storageBucket: env.FIREBASE_STORAGE_BUCKET || "gegjer-713df.firebasestorage.app",
  messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID || "806330500685",
  appId: env.FIREBASE_APP_ID || "1:806330500685:web:db04c179865deb4b953e04",
  measurementId: env.FIREBASE_MEASUREMENT_ID || "G-ZDQLRDV7LF"
};

export function isFirebaseConfigured() {
  return (
    Boolean(firebaseConfig.apiKey) &&
    !firebaseConfig.apiKey.includes("PASTE_YOUR_") &&
    Boolean(firebaseConfig.appId) &&
    !firebaseConfig.appId.includes("PASTE_YOUR_") &&
    Boolean(firebaseConfig.projectId)
  );
}

const instances = {};

function initNamedServices(appName) {
  if (!isFirebaseConfigured()) {
    throw new Error("Firebase Web App configuration is incomplete in scripts/firebase-config.js.");
  }

  if (!instances[appName]) {
    const app = appName === "default" ? initializeApp(firebaseConfig) : initializeApp(firebaseConfig, appName);
    const auth = getAuth(app);
    let db;
    try {
      db = initializeFirestore(app, {
        experimentalAutoDetectLongPolling: true,
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        })
      });
    } catch {
      db = getFirestore(app);
    }
    instances[appName] = { app, auth, db };
  }

  return instances[appName];
}

export function getFirebaseServices() {
  return initNamedServices("default");
}

export function getAdminFirebaseServices() {
  return initNamedServices("admin");
}
