/**
 * Private Firebase Administrator Dashboard Controller (`/admin/`)
 * - Authorizes ONLY ADMIN_UID via Firebase Auth + Firestore Security Rules
 * - Rejects and redirects unauthorized accounts away from the dashboard
 * - Displays real-time Wish History (`birthday_wish_messages` ordered newest-first)
 *   alongside preserved `birthday_wishes` data
 * - Supports individual message deletion with confirmation and Logout
 */
import { isFirebaseConfigured } from "./firebase-config.js";
import { logoutAdmin, observeAdminAuth, signInAdmin } from "./auth-service.js";
import {
  clearAllHugButtonClicks,
  deleteHugButtonClick,
  deleteWishDocument,
  deleteWishMessage,
  subscribeBirthdayWishes,
  subscribeHugButtonClicks,
  subscribeWishMessages
} from "./wish-service.js";

function formatTimestamp(ts) {
  if (!ts) return "Pending server timestamp...";
  try {
    const date = typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
    return `${new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata"
    }).format(date)} (IST)`;
  } catch {
    return String(ts);
  }
}

function initAdminPage() {
  const loginCard = document.getElementById("adminLoginCard");
  const dashboardCard = document.getElementById("adminDashboardCard");
  const loginForm = document.getElementById("adminLoginForm");
  const emailInput = document.getElementById("adminEmail");
  const passwordInput = document.getElementById("adminPassword");
  const loginBtn = document.getElementById("adminLoginBtn");
  const authError = document.getElementById("adminAuthError");
  const dashError = document.getElementById("adminDashError");

  const totalCountEl = document.getElementById("adminTotalWishes");
  const senderNameEl = document.getElementById("adminSenderName");
  const createdAtEl = document.getElementById("adminCreatedAt");
  const updatedAtEl = document.getElementById("adminUpdatedAt");
  const wishTextEl = document.getElementById("adminWishText");
  const deleteBtn = document.getElementById("adminDeleteBtn");
  const deleteConfirm = document.getElementById("adminDeleteConfirm");
  const confirmDeleteBtn = document.getElementById("adminConfirmDeleteBtn");
  const cancelDeleteBtn = document.getElementById("adminCancelDeleteBtn");
  const logoutBtn = document.getElementById("adminSignOutBtn");

  const historyBadge = document.getElementById("adminHistoryBadge");
  const historyList = document.getElementById("adminHistoryList");
  const hugTotalBadge = document.getElementById("adminHugTotalBadge");
  const hugTotalCount = document.getElementById("adminHugTotalCount");
  const hugClicksList = document.getElementById("adminHugClicksList");
  const clearHugClicksBtn = document.getElementById("adminClearHugClicksBtn");
  const clearHugConfirm = document.getElementById("adminClearHugConfirm");
  const confirmClearHugBtn = document.getElementById("adminConfirmClearHugBtn");
  const cancelClearHugBtn = document.getElementById("adminCancelClearHugBtn");

  if (!loginCard || !dashboardCard) return;

  let unsubscribeMessages = null;
  let unsubscribeLegacyWishes = null;
  let unsubscribeHugClicks = null;
  let wishMessages = [];
  let legacyWishes = [];
  let hugClicks = [];
  let currentLegacyLatest = null;

  function showError(el, message) {
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = "";
    } else {
      el.hidden = false;
      el.textContent = message;
    }
  }

  function handleListenerError(err) {
    const code = err && err.code ? String(err.code) : "unknown";
    console.error("[Admin Firestore Error]", {
      errorCode: code,
      errorMessage: err && err.message ? err.message : String(err),
      errorStack: err && err.stack ? err.stack : null
    });
    if (code === "permission-denied") {
      showError(
        dashError,
        "Missing or insufficient permissions. Publish firestore.rules in Firebase Console -> Firestore Database -> Rules for project gegjer-713df."
      );
    } else {
      showError(dashError, (err && err.message) || "Firestore connection error.");
    }
  }

  function displaySender(name) {
    // Firestore rules store `senderName: "Jerisha"` for compatibility; display "Jersha" consistently in UI
    return !name || name === "Jerisha" ? "Jersha" : name;
  }

  function renderOverview() {
    deleteConfirm.hidden = true;
    const total = wishMessages.length + legacyWishes.length;
    if (totalCountEl) totalCountEl.textContent = String(total);

    if (wishMessages.length > 0) {
      const latestMsg = wishMessages[0];
      currentLegacyLatest = legacyWishes.length > 0 ? legacyWishes[0] : null;
      senderNameEl.textContent = displaySender(latestMsg.senderName);
      createdAtEl.textContent = formatTimestamp(latestMsg.createdAt);
      updatedAtEl.textContent = formatTimestamp(latestMsg.updatedAt || latestMsg.createdAt);
      if (typeof latestMsg.wishText === "string" && latestMsg.wishText.trim().length > 0) {
        wishTextEl.textContent = latestMsg.wishText;
        wishTextEl.classList.remove("is-empty");
      } else {
        wishTextEl.textContent = "Jersha cleared this draft.";
        wishTextEl.classList.add("is-empty");
      }
      deleteBtn.hidden = !currentLegacyLatest;
      return;
    }

    if (legacyWishes.length > 0) {
      const latest = legacyWishes[0];
      currentLegacyLatest = latest;
      senderNameEl.textContent = displaySender(latest.senderName);
      createdAtEl.textContent = formatTimestamp(latest.createdAt);
      updatedAtEl.textContent = formatTimestamp(latest.updatedAt || latest.createdAt);
      if (typeof latest.wishText === "string" && latest.wishText.trim().length > 0) {
        wishTextEl.textContent = latest.wishText;
        wishTextEl.classList.remove("is-empty");
      } else {
        wishTextEl.textContent = "Jersha cleared her wish text.";
        wishTextEl.classList.add("is-empty");
      }
      deleteBtn.hidden = false;
      return;
    }

    currentLegacyLatest = null;
    senderNameEl.textContent = "Jersha";
    createdAtEl.textContent = "—";
    updatedAtEl.textContent = "—";
    wishTextEl.textContent = "No birthday wish has been saved yet.";
    wishTextEl.classList.add("is-empty");
    deleteBtn.hidden = true;
  }

  function renderHistoryList() {
    if (!historyList || !historyBadge) return;
    const count = wishMessages.length;
    historyBadge.textContent = count === 1 ? "1 message" : `${count} messages`;
    historyList.innerHTML = "";

    if (count === 0) {
      const emptyEl = document.createElement("p");
      emptyEl.className = "admin-history-empty";
      emptyEl.id = "adminHistoryEmpty";
      emptyEl.textContent = "No wishes in history yet.";
      historyList.appendChild(emptyEl);
      return;
    }

    const frag = document.createDocumentFragment();
    wishMessages.forEach((msg, index) => {
      const messageNumber = count - index; // Newest message has highest number (#N down to #1)
      const card = document.createElement("article");
      card.className = "history-item";
      card.dataset.messageId = msg.id;

      const top = document.createElement("div");
      top.className = "history-item-top";

      const numBadge = document.createElement("span");
      numBadge.className = "history-item-num";
      numBadge.textContent = `Wish ${messageNumber}`;

      const meta = document.createElement("span");
      meta.className = "history-item-meta";
      const displayTime = formatTimestamp(msg.updatedAt || msg.createdAt);
      meta.textContent = `${displaySender(msg.senderName)} • ${displayTime}`;

      top.appendChild(numBadge);
      top.appendChild(meta);

      const textEl = document.createElement("p");
      textEl.className = "history-item-text";
      if (typeof msg.wishText === "string" && msg.wishText.trim().length > 0) {
        textEl.textContent = msg.wishText;
      } else {
        textEl.textContent = "Draft cleared by Jersha.";
        textEl.classList.add("is-empty");
      }

      const actions = document.createElement("div");
      actions.className = "history-item-actions";

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-ghost history-delete-btn";
      delBtn.textContent = "Delete";

      const confirmRow = document.createElement("div");
      confirmRow.className = "history-confirm-row";
      confirmRow.hidden = true;

      const confirmLabel = document.createElement("span");
      confirmLabel.textContent = "Delete this wish message permanently?";

      const confirmBtns = document.createElement("div");
      confirmBtns.className = "history-confirm-btns";

      const yesBtn = document.createElement("button");
      yesBtn.type = "button";
      yesBtn.className = "btn-romantic history-confirm-yes";
      yesBtn.textContent = "Yes, Delete";

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "btn-ghost history-delete-btn";
      cancelBtn.textContent = "Cancel";

      delBtn.addEventListener("click", () => {
        delBtn.hidden = true;
        confirmRow.hidden = false;
      });

      cancelBtn.addEventListener("click", () => {
        confirmRow.hidden = true;
        delBtn.hidden = false;
      });

      yesBtn.addEventListener("click", async () => {
        showError(dashError, "");
        yesBtn.disabled = true;
        try {
          await deleteWishMessage(msg.id);
        } catch (err) {
          handleListenerError(err);
          yesBtn.disabled = false;
        }
      });

      confirmBtns.appendChild(yesBtn);
      confirmBtns.appendChild(cancelBtn);
      confirmRow.appendChild(confirmLabel);
      confirmRow.appendChild(confirmBtns);

      actions.appendChild(delBtn);
      actions.appendChild(confirmRow);

      card.appendChild(top);
      card.appendChild(textEl);
      card.appendChild(actions);
      frag.appendChild(card);
    });

    historyList.appendChild(frag);
  }

  function renderHugActivity() {
    if (!hugClicksList || !hugTotalBadge) return;
    const count = hugClicks.length;
    hugTotalBadge.textContent = count === 1 ? "1 click" : `${count} clicks`;
    if (hugTotalCount) {
      hugTotalCount.textContent = String(count);
    }
    if (clearHugClicksBtn) {
      clearHugClicksBtn.hidden = count === 0;
    }
    if (count === 0 && clearHugConfirm) {
      clearHugConfirm.hidden = true;
    }
    hugClicksList.innerHTML = "";

    if (count === 0) {
      const emptyEl = document.createElement("p");
      emptyEl.className = "admin-history-empty";
      emptyEl.id = "adminHugEmpty";
      emptyEl.textContent = "No hug clicks recorded yet.";
      hugClicksList.appendChild(emptyEl);
      return;
    }

    const frag = document.createDocumentFragment();
    hugClicks.forEach((click, index) => {
      const clickNumber = count - index;
      const card = document.createElement("article");
      card.className = "history-item";
      card.dataset.hugClickId = click.id;

      const top = document.createElement("div");
      top.className = "history-item-top";

      const numBadge = document.createElement("span");
      numBadge.className = "history-item-num";
      numBadge.textContent = `Click #${clickNumber}`;

      const timeEl = document.createElement("span");
      timeEl.className = "history-item-meta";
      timeEl.textContent = formatTimestamp(click.clickedAt);

      top.appendChild(numBadge);
      top.appendChild(timeEl);

      const meta = document.createElement("div");
      meta.className = "history-item-meta";
      const eventLabel = click.eventType || "hug_button_click";
      meta.textContent = click.visitorUid
        ? `Event: ${eventLabel} • UID: ${click.visitorUid}`
        : `Event: ${eventLabel}`;

      const actions = document.createElement("div");
      actions.className = "history-item-actions";

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-ghost history-delete-btn hug-delete-btn";
      delBtn.textContent = "Delete";

      delBtn.addEventListener("click", async () => {
        showError(dashError, "");
        delBtn.disabled = true;
        delBtn.textContent = "Deleting...";
        try {
          await deleteHugButtonClick(click.id);
        } catch (err) {
          handleListenerError(err);
          delBtn.disabled = false;
          delBtn.textContent = "Delete";
        }
      });

      actions.appendChild(delBtn);
      card.appendChild(top);
      card.appendChild(meta);
      card.appendChild(actions);
      frag.appendChild(card);
    });

    hugClicksList.appendChild(frag);
  }

  function startRealtimeListeners() {
    stopRealtimeListeners();

    unsubscribeMessages = subscribeWishMessages(
      (items) => {
        showError(dashError, "");
        wishMessages = items;
        renderOverview();
        renderHistoryList();
      },
      handleListenerError
    );

    unsubscribeLegacyWishes = subscribeBirthdayWishes(
      (items) => {
        legacyWishes = items;
        renderOverview();
      },
      handleListenerError
    );

    unsubscribeHugClicks = subscribeHugButtonClicks(
      (items) => {
        hugClicks = items;
        renderHugActivity();
      },
      handleListenerError
    );
  }

  function stopRealtimeListeners() {
    if (unsubscribeMessages) {
      unsubscribeMessages();
      unsubscribeMessages = null;
    }
    if (unsubscribeLegacyWishes) {
      unsubscribeLegacyWishes();
      unsubscribeLegacyWishes = null;
    }
    if (unsubscribeHugClicks) {
      unsubscribeHugClicks();
      unsubscribeHugClicks = null;
    }
    wishMessages = [];
    legacyWishes = [];
    hugClicks = [];
    currentLegacyLatest = null;
    renderHugActivity();
  }

  if (!isFirebaseConfigured()) {
    showError(authError, "Add your Firebase Web App config in scripts/firebase-config.js to enable login.");
    return;
  }

  observeAdminAuth({
    onAuthorized: () => {
      showError(authError, "");
      loginCard.hidden = true;
      dashboardCard.hidden = false;
      startRealtimeListeners();
    },
    onUnauthenticated: () => {
      stopRealtimeListeners();
      dashboardCard.hidden = true;
      loginCard.hidden = false;
    },
    onUnauthorized: () => {
      stopRealtimeListeners();
      dashboardCard.hidden = true;
      loginCard.hidden = false;
      window.location.replace("../index.html");
    }
  });

  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    showError(authError, "");

    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if (!email || !password) {
      showError(authError, "Please enter your administrator email and password.");
      return;
    }

    loginBtn.disabled = true;
    try {
      await signInAdmin(email, password);
      passwordInput.value = "";
    } catch (err) {
      passwordInput.value = "";
      if (err && err.code === "auth/unauthorized-admin") {
        showError(authError, err.message);
        setTimeout(() => {
          window.location.replace("../index.html");
        }, 900);
      } else {
        showError(authError, (err && err.message) || "Sign in failed.");
      }
    } finally {
      loginBtn.disabled = false;
    }
  });

  deleteBtn.addEventListener("click", () => {
    deleteBtn.hidden = true;
    deleteConfirm.hidden = false;
  });

  cancelDeleteBtn.addEventListener("click", () => {
    deleteConfirm.hidden = true;
    if (currentLegacyLatest) deleteBtn.hidden = false;
  });

  confirmDeleteBtn.addEventListener("click", async () => {
    if (!currentLegacyLatest || !currentLegacyLatest.id) return;
    showError(dashError, "");
    confirmDeleteBtn.disabled = true;
    try {
      await deleteWishDocument(currentLegacyLatest.id);
      deleteConfirm.hidden = true;
    } catch (err) {
      handleListenerError(err);
    } finally {
      confirmDeleteBtn.disabled = false;
    }
  });

  if (clearHugClicksBtn && clearHugConfirm && confirmClearHugBtn && cancelClearHugBtn) {
    clearHugClicksBtn.addEventListener("click", () => {
      showError(dashError, "");
      clearHugClicksBtn.hidden = true;
      clearHugConfirm.hidden = false;
    });

    cancelClearHugBtn.addEventListener("click", () => {
      clearHugConfirm.hidden = true;
      clearHugClicksBtn.hidden = hugClicks.length === 0;
    });

    confirmClearHugBtn.addEventListener("click", async () => {
      showError(dashError, "");
      confirmClearHugBtn.disabled = true;
      cancelClearHugBtn.disabled = true;
      confirmClearHugBtn.textContent = "Clearing...";
      try {
        await clearAllHugButtonClicks();
        clearHugConfirm.hidden = true;
      } catch (err) {
        handleListenerError(err);
      } finally {
        confirmClearHugBtn.disabled = false;
        cancelClearHugBtn.disabled = false;
        confirmClearHugBtn.textContent = "Yes, Clear All";
        clearHugClicksBtn.hidden = hugClicks.length === 0 || !clearHugConfirm.hidden;
      }
    });
  }

  logoutBtn.addEventListener("click", async () => {
    stopRealtimeListeners();
    await logoutAdmin();
  });
}

document.addEventListener("DOMContentLoaded", initAdminPage);
