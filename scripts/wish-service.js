/**
 * Cloud Firestore Wish Service
 * - Preserves `birthday_wishes/{uid}` legacy operations for /admin/ compatibility
 * - Manages `birthday_wish_messages/{messageId}` for debounced auto-saved wishes
 * - Guest operations use `[DEFAULT]` Firestore instance; Admin operations use `"admin"` instance
 */
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getAdminFirebaseServices, getFirebaseServices } from "./firebase-config.js";

export const WISHES_COLLECTION = "birthday_wishes";
export const WISH_MESSAGES_COLLECTION = "birthday_wish_messages";
export const HUG_CLICKS_COLLECTION = "hug_button_clicks";
export const MAX_WISH_CHARS = 2000;

function assertValidUid(uid) {
  if (typeof uid !== "string" || uid.trim().length === 0) {
    const err = new Error("Authenticated user UID is missing; refusing Firestore operation.");
    err.code = "unauthenticated";
    throw err;
  }
}

/* ==========================================================================
   Legacy `birthday_wishes` collection (preserved for /admin/ compatibility)
   ========================================================================== */
export async function loadWishForUser(uid) {
  assertValidUid(uid);
  const { db } = getFirebaseServices();
  const docRef = doc(db, WISHES_COLLECTION, uid);
  const snap = await getDoc(docRef);
  if (!snap.exists()) {
    return { exists: false, data: null };
  }
  return { exists: true, data: { id: snap.id, ...snap.data() } };
}

export async function saveWishForUser(uid, rawText, knownExists = null) {
  assertValidUid(uid);
  const { db } = getFirebaseServices();
  const wishText = String(rawText ?? "").slice(0, MAX_WISH_CHARS);
  const docRef = doc(db, WISHES_COLLECTION, uid);

  let exists = knownExists;
  if (exists === null) {
    const snap = await getDoc(docRef);
    exists = snap.exists();
  }

  if (exists) {
    try {
      await updateDoc(docRef, {
        wishText,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      if (err && err.code === "not-found") {
        await setDoc(docRef, {
          senderName: "Jersha",
          wishText,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
      } else {
        throw err;
      }
    }
  } else {
    await setDoc(docRef, {
      senderName: "Jersha",
      wishText,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
  }

  return wishText;
}

export function subscribeBirthdayWishes(onData, onError) {
  const { db } = getAdminFirebaseServices();
  const wishesQuery = query(
    collection(db, WISHES_COLLECTION),
    orderBy("updatedAt", "desc")
  );

  return onSnapshot(
    wishesQuery,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
      }));
      onData(items);
    },
    (err) => {
      if (typeof onError === "function") onError(err);
    }
  );
}

export async function deleteWishDocument(wishId) {
  const { db } = getAdminFirebaseServices();
  await deleteDoc(doc(db, WISHES_COLLECTION, wishId));
}

/* ==========================================================================
   Auto-Saved Wishes (`birthday_wish_messages` collection)
   ========================================================================== */
export async function createWishMessage(uid, rawText) {
  assertValidUid(uid);
  const wishText = String(rawText ?? "").slice(0, MAX_WISH_CHARS);
  if (wishText.trim().length === 0) {
    const err = new Error("Wish text cannot be empty.");
    err.code = "invalid-argument";
    throw err;
  }

  const { db } = getFirebaseServices();
  const colRef = collection(db, WISH_MESSAGES_COLLECTION);
  const docRef = await addDoc(colRef, {
    senderName: "Jersha",
    wishText,
    ownerUid: uid,
    createdAt: serverTimestamp()
  });

  return { id: docRef.id, wishText };
}

export async function updateWishMessage(uid, messageId, rawText) {
  assertValidUid(uid);
  const wishText = String(rawText ?? "").slice(0, MAX_WISH_CHARS);
  if (wishText.trim().length === 0) {
    return { id: messageId || null, wishText: "" };
  }

  if (typeof messageId !== "string" || messageId.trim().length === 0) {
    return createWishMessage(uid, wishText);
  }

  const { db } = getFirebaseServices();
  const docRef = doc(db, WISH_MESSAGES_COLLECTION, messageId);
  try {
    await updateDoc(docRef, {
      wishText
    });
    return { id: messageId, wishText };
  } catch (err) {
    if (err && err.code === "not-found") {
      return createWishMessage(uid, wishText);
    }
    throw err;
  }
}

export function subscribeWishMessages(onData, onError) {
  const { db } = getAdminFirebaseServices();
  const messagesQuery = query(
    collection(db, WISH_MESSAGES_COLLECTION),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    messagesQuery,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
      }));
      onData(items);
    },
    (err) => {
      if (typeof onError === "function") onError(err);
    }
  );
}

export async function deleteWishMessage(messageId) {
  const { db } = getAdminFirebaseServices();
  await deleteDoc(doc(db, WISH_MESSAGES_COLLECTION, messageId));
}

export async function recordHugButtonClick(uid = null) {
  const { auth, db } = getFirebaseServices();
  const visitorUid = uid || (auth && auth.currentUser ? auth.currentUser.uid : null);

  const docRef = await addDoc(collection(db, HUG_CLICKS_COLLECTION), {
    eventType: "hug_button_click",
    clickedAt: serverTimestamp(),
    visitorUid
  });

  return docRef.id;
}

export function subscribeHugButtonClicks(onData, onError) {
  const { db } = getAdminFirebaseServices();
  const clicksQuery = query(
    collection(db, HUG_CLICKS_COLLECTION),
    orderBy("clickedAt", "desc")
  );

  return onSnapshot(
    clicksQuery,
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data()
      }));
      onData(items);
    },
    (err) => {
      if (typeof onError === "function") onError(err);
    }
  );
}

export async function deleteHugButtonClick(clickId) {
  const { db } = getAdminFirebaseServices();
  await deleteDoc(doc(db, HUG_CLICKS_COLLECTION, clickId));
}

export async function clearAllHugButtonClicks() {
  const { db } = getAdminFirebaseServices();
  const snapshot = await getDocs(collection(db, HUG_CLICKS_COLLECTION));
  if (snapshot.empty) return 0;

  const docs = snapshot.docs;
  const BATCH_LIMIT = 500;
  for (let i = 0; i < docs.length; i += BATCH_LIMIT) {
    const batch = writeBatch(db);
    docs.slice(i, i + BATCH_LIMIT).forEach((d) => batch.delete(d.ref));
    await batch.commit();
  }

  return docs.length;
}
