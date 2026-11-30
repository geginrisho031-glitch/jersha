/**
 * Jersha's Make-a-Wish Controller (Explicit Save Wish Button)
 * - Silently signs Jersha in via Firebase Anonymous Auth
 * - Saves a NEW Firestore document in `birthday_wish_messages` ONLY when she presses "Save Wish ❤️"
 * - Typing or pressing Backspace never creates extra documents
 * - Clears the textarea after each successful save and shows "Wish saved ❤️"
 * - Preserves all previously saved wishes in Firestore and `/admin/`
 */
import { firebaseConfig, getFirebaseServices, isFirebaseConfigured } from "./firebase-config.js";
import { ensureAnonymousUser } from "./auth-service.js";
import { MAX_WISH_CHARS, WISH_MESSAGES_COLLECTION, createWishMessage, recordHugButtonClick } from "./wish-service.js";

const WRITE_ACK_TIMEOUT_MS = 10000;

function withTimeout(promise, ms, timeoutCode, timeoutMessage) {
  let timer = null;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(timeoutMessage);
      err.code = timeoutCode;
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

function initMakeAWish() {
  const textarea = document.getElementById("wishTextarea");
  const charCount = document.getElementById("wishCharCount");
  const saveBtn = document.getElementById("saveWishBtn");
  const feedbackEl = document.getElementById("wishFeedback");

  if (!textarea || !saveBtn || !feedbackEl) return;

  let currentUid = null;
  let authReadyPromise = null;
  let isSaving = false;
  let feedbackTimer = null;

  function tr(key, fallback) {
    return window.JERSHA_I18N ? window.JERSHA_I18N.t(key) : fallback;
  }

  function logFirebaseWishError(operation, err) {
    let authUser = null;
    let firestoreReady = false;
    let databaseId = "(default)";

    try {
      const services = getFirebaseServices();
      authUser = services.auth ? services.auth.currentUser : null;
      firestoreReady = Boolean(services.db);
      if (services.db && services.db._databaseId && services.db._databaseId.database) {
        databaseId = services.db._databaseId.database;
      }
    } catch {
      firestoreReady = false;
    }

    const activeUid = (authUser && authUser.uid) || currentUid || null;
    console.error(`[Make-a-Wish Firebase Error] (${operation})`, {
      errorCode: err && err.code ? err.code : "unknown",
      errorMessage: err && err.message ? err.message : String(err),
      errorStack: err && err.stack ? err.stack : null,
      projectId: firebaseConfig.projectId,
      databaseId,
      authenticated: Boolean(authUser),
      uid: activeUid,
      isAnonymous: authUser ? Boolean(authUser.isAnonymous) : false,
      firestoreInitialized: firestoreReady,
      collection: WISH_MESSAGES_COLLECTION,
      documentPath: `${WISH_MESSAGES_COLLECTION}/<auto-id>`
    });
  }

  function updateCharCount() {
    if (charCount) {
      charCount.textContent = `${textarea.value.length} / ${MAX_WISH_CHARS}`;
    }
  }

  function showFeedback(type, message, autoHideMs = 0) {
    if (feedbackTimer) {
      clearTimeout(feedbackTimer);
      feedbackTimer = null;
    }
    feedbackEl.className = `wish-feedback is-${type}`;
    feedbackEl.textContent = message;
    feedbackEl.hidden = false;

    if (autoHideMs > 0) {
      feedbackTimer = setTimeout(() => {
        feedbackEl.hidden = true;
        feedbackEl.textContent = "";
      }, autoHideMs);
    }
  }

  function hideFeedback() {
    if (feedbackTimer) {
      clearTimeout(feedbackTimer);
      feedbackTimer = null;
    }
    feedbackEl.hidden = true;
    feedbackEl.textContent = "";
  }

  async function ensureReadySession() {
    if (currentUid) return currentUid;
    if (!authReadyPromise) {
      authReadyPromise = ensureAnonymousUser()
        .then((user) => {
          currentUid = user.uid;
          return currentUid;
        })
        .catch((err) => {
          authReadyPromise = null;
          throw err;
        });
    }
    return authReadyPromise;
  }

  async function handleSaveWish() {
    if (isSaving) return;

    const textToSave = textarea.value.slice(0, MAX_WISH_CHARS);
    if (textToSave.trim().length === 0) {
      showFeedback("error", tr("wish_empty_err", "Please write a wish before saving 💗"), 3000);
      textarea.focus();
      return;
    }

    if (!isFirebaseConfigured()) {
      showFeedback("error", "Firebase configuration is incomplete in scripts/firebase-config.js.");
      return;
    }

    if (navigator.onLine === false) {
      showFeedback("error", tr("wish_offline_err", "You appear to be offline. Please reconnect and tap Save Wish again."));
      return;
    }

    isSaving = true;
    saveBtn.disabled = true;
    const btnSpan = saveBtn.querySelector("span");
    if (btnSpan) btnSpan.textContent = tr("wish_saving_btn", "Saving…");
    hideFeedback();

    try {
      const uid = await ensureReadySession();
      await withTimeout(
        createWishMessage(uid, textToSave),
        WRITE_ACK_TIMEOUT_MS,
        "firestore-blocked-or-timeout",
        "Firestore write timed out (connection offline or blocked by browser shield/ad-blocker)."
      );

      textarea.value = "";
      updateCharCount();
      showFeedback("success", tr("wish_saved_ok", "Wish saved ❤️"), 3600);
    } catch (err) {
      logFirebaseWishError("createWishMessage", err);
      const code = err && err.code ? String(err.code) : "unknown";
      const message = err && err.message ? err.message : String(err);
      if (code === "firestore-blocked-or-timeout") {
        showFeedback("error", "Could not reach Firestore (check network or browser ad-blocker). Your wish is still in the box.");
      } else {
        showFeedback("error", `${code}: ${message}`);
      }
    } finally {
      isSaving = false;
      saveBtn.disabled = false;
      if (btnSpan) btnSpan.textContent = tr("wish_save_btn", "Save Wish ❤️");
    }
  }

  textarea.addEventListener("input", () => {
    updateCharCount();
    if (!feedbackEl.hidden && feedbackEl.classList.contains("is-error")) {
      hideFeedback();
    }
  });

  saveBtn.addEventListener("click", handleSaveWish);

  if (isFirebaseConfigured()) {
    ensureReadySession().catch((err) => {
      logFirebaseWishError("ensureAnonymousUser", err);
    });
  }
}

function initHugButtonTracking() {
  const hugBtn = document.getElementById("oneLastHugBtn");
  if (!hugBtn || hugBtn.dataset.hugTracked === "1") return;
  hugBtn.dataset.hugTracked = "1";

  let inFlightAuth = null;

  async function resolveVisitorUid() {
    const { auth } = getFirebaseServices();
    if (auth && auth.currentUser && auth.currentUser.uid) {
      return auth.currentUser.uid;
    }
    if (!inFlightAuth) {
      inFlightAuth = ensureAnonymousUser().finally(() => {
        inFlightAuth = null;
      });
    }
    const user = await withTimeout(
      inFlightAuth,
      WRITE_ACK_TIMEOUT_MS,
      "auth/timeout",
      "Anonymous sign-in timed out."
    );
    return user && user.uid ? user.uid : null;
  }

  hugBtn.addEventListener("click", () => {
    if (!isFirebaseConfigured()) return;

    (async () => {
      try {
        const uid = await resolveVisitorUid();
        await withTimeout(
          recordHugButtonClick(uid),
          WRITE_ACK_TIMEOUT_MS,
          "firestore/write-timeout",
          "Recording hug click timed out."
        );
      } catch (err) {
        console.warn("[Hug Click Tracking Warning]", {
          errorCode: err && err.code ? err.code : "unknown",
          errorMessage: err && err.message ? err.message : String(err)
        });
      }
    })();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMakeAWish();
  initHugButtonTracking();
});
