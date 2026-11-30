/**
 * Firebase Authentication Service
 * - Jerisha: Silent Anonymous Authentication on `[DEFAULT]` Firebase App
 * - Admin: Email/Password Authentication on isolated `"admin"` Firebase App, strictly checked against ADMIN_UID
 */
import {
  browserLocalPersistence,
  onAuthStateChanged,
  setPersistence,
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { ADMIN_UID, getAdminFirebaseServices, getFirebaseServices } from "./firebase-config.js";

function waitForInitialAuthUser(auth) {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user || null);
    });
  });
}

export async function ensureAnonymousUser() {
  const { auth } = getFirebaseServices();
  await setPersistence(auth, browserLocalPersistence).catch(() => {});

  const existing = auth.currentUser || (await waitForInitialAuthUser(auth));
  if (existing && existing.isAnonymous) {
    return existing;
  }
  if (existing && !existing.isAnonymous) {
    await signOut(auth).catch(() => {});
  }

  const credential = await signInAnonymously(auth);
  if (!credential.user || !credential.user.uid) {
    throw new Error("Anonymous authentication succeeded without a valid user UID.");
  }
  return credential.user;
}

export async function signInAdmin(email, password) {
  const { auth } = getAdminFirebaseServices();
  await setPersistence(auth, browserLocalPersistence).catch(() => {});

  const credential = await signInWithEmailAndPassword(auth, email, password);
  if (!credential.user || credential.user.uid !== ADMIN_UID) {
    await signOut(auth);
    const err = new Error("Unauthorized account. Only the configured administrator may access this dashboard.");
    err.code = "auth/unauthorized-admin";
    throw err;
  }
  return credential.user;
}

export function observeAdminAuth({ onAuthorized, onUnauthenticated, onUnauthorized }) {
  const { auth } = getAdminFirebaseServices();
  return onAuthStateChanged(auth, async (user) => {
    if (!user) {
      if (typeof onUnauthenticated === "function") onUnauthenticated();
      return;
    }

    if (user.uid === ADMIN_UID) {
      if (typeof onAuthorized === "function") onAuthorized(user);
      return;
    }

    await signOut(auth).catch(() => {});
    if (typeof onUnauthorized === "function") onUnauthorized(user);
  });
}

export async function logoutAdmin() {
  const { auth } = getAdminFirebaseServices();
  await signOut(auth);
}
