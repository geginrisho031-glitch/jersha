(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isLowPerf =
    prefersReducedMotion ||
    (typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 2) ||
    (typeof navigator.deviceMemory === "number" && navigator.deviceMemory <= 2);

  if (isLowPerf && !prefersReducedMotion) {
    document.body.classList.add("is-low-perf");
  }

  function i18nArrays() {
    return window.JERSHA_I18N
      ? window.JERSHA_I18N.getArrays()
      : {
          reasons: [],
          flowers: [],
          letter: []
        };
  }

  function i18nText(key, fallback) {
    return window.JERSHA_I18N ? window.JERSHA_I18N.t(key) : fallback;
  }

  /* ==========================================================================
     1. AMBIENT 3D WHITE & PINK HEARTS, TWINKLING STARS & OPENING PETALS
     ========================================================================== */
  function initAmbientAndOpeningFx() {
    const container = document.getElementById("ambientHearts");
    const openingFx = document.getElementById("openingFx");

    if (container) {
      const heartTotal = prefersReducedMotion ? 5 : isLowPerf ? 10 : 18;
      const starTotal = prefersReducedMotion ? 8 : isLowPerf ? 14 : 22;
      const frag = document.createDocumentFragment();

      for (let i = 0; i < heartTotal; i++) {
        const heart = document.createElement("span");
        const isWhite = i % 2 === 0;
        heart.className = `ambient-heart ${isWhite ? "ambient-heart--white" : "ambient-heart--pink"}`;
        heart.textContent = isWhite ? "🤍" : "💗";
        heart.style.left = `${(i * 5.3 + (i % 3) * 2.1) % 96}%`;
        heart.style.fontSize = isWhite ? `${14 + (i % 3) * 3}px` : `${12 + (i % 4) * 3}px`;
        heart.style.setProperty("--dur", `${10 + (i % 6) * 2}s`);
        heart.style.setProperty("--delay", `${-(i * 1.25)}s`);
        heart.style.setProperty("--drift", `${(i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 6)}px`);
        heart.style.setProperty("--scale", `${0.76 + (i % 3) * 0.15}`);
        heart.style.setProperty("--max-opacity", isWhite ? "0.86" : "0.52");
        frag.appendChild(heart);
      }

      for (let s = 0; s < starTotal; s++) {
        const star = document.createElement("span");
        star.className = "ambient-star";
        star.style.left = `${(s * 13.7 + 4) % 95}%`;
        star.style.top = `${(s * 17.3 + 5) % 92}%`;
        star.style.setProperty("--size", `${3 + (s % 4) * 1.5}px`);
        star.style.setProperty("--dur", `${2.4 + (s % 5) * 0.7}s`);
        star.style.setProperty("--delay", `${-(s * 0.4)}s`);
        frag.appendChild(star);
      }

      container.appendChild(frag);
    }

    if (openingFx) {
      const petalTotal = prefersReducedMotion ? 4 : isLowPerf ? 8 : 14;
      const frag = document.createDocumentFragment();
      for (let p = 0; p < petalTotal; p++) {
        const petal = document.createElement("span");
        petal.className = "petal";
        petal.style.left = `${(p * 7.2 + (p % 3) * 2) % 96}%`;
        petal.style.setProperty("--dur", `${7.5 + (p % 4) * 1.4}s`);
        petal.style.setProperty("--delay", `${-(p * 0.9)}s`);
        petal.style.setProperty("--drift", `${(p % 2 === 0 ? 1 : -1) * (24 + (p % 3) * 14)}px`);
        frag.appendChild(petal);
      }
      openingFx.appendChild(frag);
    }

    const wishStarsLayer = document.getElementById("wishStarsLayer");
    if (wishStarsLayer) {
      const fragWish = document.createDocumentFragment();
      const totalWishFx = prefersReducedMotion ? 8 : isLowPerf ? 12 : 18;
      for (let w = 0; w < totalWishFx; w++) {
        const el = document.createElement("span");
        if (w % 3 === 0) {
          const isWhite = w % 2 === 0;
          el.className = `ambient-heart ${isWhite ? "ambient-heart--white" : "ambient-heart--pink"}`;
          el.textContent = isWhite ? "🤍" : "💗";
          el.style.left = `${(w * 5.2 + 4) % 94}%`;
          el.style.fontSize = isWhite ? "14px" : "15px";
          el.style.setProperty("--dur", `${8 + (w % 4) * 2}s`);
          el.style.setProperty("--delay", `${-(w * 0.9)}s`);
          el.style.setProperty("--max-opacity", isWhite ? "0.86" : "0.56");
        } else {
          el.className = "ambient-star";
          el.style.left = `${(w * 11.3 + 6) % 94}%`;
          el.style.top = `${(w * 15.7 + 7) % 90}%`;
          el.style.setProperty("--size", `${4 + (w % 3) * 1.5}px`);
          el.style.setProperty("--dur", `${2.2 + (w % 4) * 0.7}s`);
          el.style.setProperty("--delay", `${-(w * 0.35)}s`);
        }
        fragWish.appendChild(el);
      }
      wishStarsLayer.appendChild(fragWish);
    }
  }

  /* ==========================================================================
     2. FEATURE 1 & 2: GIFT-OPENING INTRO + PINK/WHITE FLOWER BLOOM TRANSITION
     ========================================================================== */
  let flowerTimers = [];

  function clearFlowerTransition() {
    flowerTimers.forEach((t) => clearTimeout(t));
    flowerTimers = [];
    const overlay = document.getElementById("flowerTransitionOverlay");
    const layer = document.getElementById("bloomLayer");
    if (overlay) {
      overlay.classList.remove("is-active");
      overlay.hidden = true;
    }
    if (layer) layer.innerHTML = "";
  }

  function createBloomFlowerSvg(variant) {
    if (variant === "white-blossom") {
      const petals = Array.from({ length: 8 }, (_, i) =>
        `<ellipse cx="50" cy="23" rx="9" ry="19" fill="#FFFFFF" opacity="0.92" transform="rotate(${i * 45} 50 50)"/>`
      ).join("");
      return `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">${petals}<circle cx="50" cy="50" r="12" fill="#F7B6C8"/></svg>`;
    }
    if (variant === "rose-gold") {
      const petals = Array.from({ length: 6 }, (_, i) =>
        `<ellipse cx="50" cy="24" rx="13" ry="19" fill="#FCE8EE" opacity="0.9" transform="rotate(${i * 60} 50 50)"/>`
      ).join("");
      return `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">${petals}<circle cx="50" cy="50" r="11" fill="#D8A0A8"/></svg>`;
    }
    // Primary pink / deep rose 5-petal flower
    const petalColor = variant === "deep-pink" ? "#F7B6C8" : "#FF8FB1";
    const centerColor = variant === "deep-pink" ? "#D85B83" : "#FFF0F5";
    const petals = Array.from({ length: 5 }, (_, i) =>
      `<ellipse cx="50" cy="25" rx="15" ry="20" fill="${petalColor}" opacity="0.88" transform="rotate(${i * 72} 50 50)"/>`
    ).join("");
    return `<svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">${petals}<circle cx="50" cy="50" r="9.5" fill="${centerColor}"/></svg>`;
  }

  function triggerFlowerTransition(origin, onNextSceneReady) {
    const overlay = document.getElementById("flowerTransitionOverlay");
    const layer = document.getElementById("bloomLayer");
    if (!overlay || !layer || prefersReducedMotion) {
      if (typeof onNextSceneReady === "function") onNextSceneReady();
      return;
    }

    clearFlowerTransition();
    overlay.hidden = false;
    void overlay.offsetWidth;
    overlay.classList.add("is-active");

    const ox = origin && typeof origin.x === "number" ? origin.x : 50;
    const oy = origin && typeof origin.y === "number" ? origin.y : 55;
    const count = isLowPerf ? 18 : 28;
    const variants = ["pink", "white-blossom", "deep-pink", "rose-gold", "pink", "white-blossom"];
    const items = [];

    for (let i = 0; i < count; i++) {
      const ring = i / count;
      const angle = i * 2.39996;
      const radius = 5 + ring * 74;
      const x = Math.max(4, Math.min(96, ox + Math.cos(angle) * radius));
      const y = Math.max(4, Math.min(96, oy + Math.sin(angle) * radius * 0.88));
      const dist = Math.hypot(x - ox, y - oy);
      const size = 62 + ((i * 29) % 72);
      const variant = variants[i % variants.length];

      const el = document.createElement("div");
      el.className = "bloom-flower";
      el.style.left = `${x}%`;
      el.style.top = `${y}%`;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.setProperty("--bloom-delay", `${Math.round(dist * 7.2)}ms`);
      el.style.setProperty("--bloom-dur", `${680 + (i % 4) * 90}ms`);
      el.style.setProperty("--rot-start", `${-28 + (i % 5) * 11}deg`);
      el.style.setProperty("--rot-end", `${-12 + (i % 7) * 5}deg`);
      el.style.setProperty("--rot-shrink", `${20 + (i % 4) * 9}deg`);
      el.style.setProperty("--shrink-delay", `${Math.round((count - i) * 12)}ms`);
      el.innerHTML = createBloomFlowerSvg(variant);
      layer.appendChild(el);
      items.push(el);
    }

    const petals = [];
    const petalCount = isLowPerf ? 12 : 24;
    for (let p = 0; p < petalCount; p++) {
      const petal = document.createElement("div");
      petal.className = "bloom-petal";
      petal.style.left = `${ox + ((p % 5) - 2) * 8}%`;
      petal.style.top = `${oy + ((p % 4) - 1.5) * 8}%`;
      const ang = (p / petalCount) * Math.PI * 2 + (p % 3) * 0.25;
      const dist = 100 + (p % 5) * 58;
      petal.style.setProperty("--pdx", `${Math.round(Math.cos(ang) * dist)}px`);
      petal.style.setProperty("--pdy", `${Math.round(Math.sin(ang) * dist - 24)}px`);
      petal.style.setProperty("--prot", `${-180 + (p % 7) * 60}deg`);
      layer.appendChild(petal);
      petals.push(petal);
    }

    const sparks = [];
    const sparkCount = isLowPerf ? 10 : 18;
    for (let s = 0; s < sparkCount; s++) {
      const sp = document.createElement("div");
      sp.className = "bloom-spark";
      const spSize = 6 + (s % 4) * 3;
      sp.style.width = `${spSize}px`;
      sp.style.height = `${spSize}px`;
      sp.style.left = `${8 + ((s * 17) % 84)}%`;
      sp.style.top = `${16 + ((s * 23) % 72)}%`;
      sp.style.setProperty("--spark-delay", `${120 + (s % 6) * 110}ms`);
      sp.style.setProperty("--sdx", `${((s % 2 === 0 ? 1 : -1) * (16 + (s % 4) * 12))}px`);
      sp.style.setProperty("--sdy", `${-(36 + (s % 5) * 16)}px`);
      layer.appendChild(sp);
      sparks.push(sp);
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        items.forEach((el) => el.classList.add("is-bloomed"));
        petals.forEach((p) => p.classList.add("is-flying"));
        sparks.forEach((sp) => sp.classList.add("is-glowing"));
      });
    });

    flowerTimers.push(
      setTimeout(() => {
        if (typeof onNextSceneReady === "function") onNextSceneReady();
        items.forEach((el) => {
          el.classList.remove("is-bloomed");
          el.classList.add("is-shrinking");
        });
      }, 1450)
    );

    flowerTimers.push(
      setTimeout(() => {
        overlay.classList.remove("is-active");
      }, 2050)
    );

    flowerTimers.push(
      setTimeout(() => {
        overlay.hidden = true;
        layer.innerHTML = "";
      }, 2580)
    );
  }

  function initEnvelopeOpening() {
    const openingSection = document.getElementById("opening");
    const stage = document.getElementById("envelopeStage");
    const envelope3d = document.getElementById("envelope3d");
    const openBtn = document.getElementById("openSurpriseBtn");
    const sealBtn = document.getElementById("waxSealBtn");
    const enterWrap = document.getElementById("openingEnterWrap");
    const enterBtn = document.getElementById("enterExperienceBtn");
    const navDots = document.getElementById("sectionNavDots");

    if (!openingSection || !stage || !openBtn || !enterWrap || !enterBtn) return;

    let isOpened = false;
    let isExiting = false;
    let exitTimer = null;

    function openEnvelope() {
      if (isOpened || isExiting) return;
      isOpened = true;

      openingSection.classList.add("is-opened");
      stage.classList.add("is-open");
      openBtn.hidden = true;
      enterWrap.hidden = false;
      enterBtn.disabled = false;
      requestAnimationFrame(() => {
        enterWrap.classList.add("is-ready");
      });

      if (navDots) navDots.classList.remove("is-visible");
    }

    function enterAfterEnvelope(e) {
      if (!isOpened || isExiting) return;
      isExiting = true;
      enterBtn.disabled = true;

      const origin = {
        x: e && e.clientX ? (e.clientX / window.innerWidth) * 100 : 50,
        y: e && e.clientY ? (e.clientY / window.innerHeight) * 100 : 58
      };

      const exitMs = prefersReducedMotion ? 0 : 460;
      openingSection.classList.add("is-envelope-exiting");

      exitTimer = setTimeout(() => {
        exitTimer = null;
        openingSection.classList.remove("is-slide-active", "is-envelope-exiting");
        openingSection.hidden = true;
        document.body.classList.remove("is-locked");
        initScrollObservers();

        triggerFlowerTransition(origin, () => {
          if (typeof window.__goToSlide === "function") {
            window.__goToSlide("#bow-scene");
          }
        });
      }, exitMs);
    }

    openBtn.addEventListener("click", openEnvelope);
    if (sealBtn) {
      sealBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openEnvelope();
      });
    }
    if (envelope3d) {
      envelope3d.style.cursor = "pointer";
      envelope3d.addEventListener("click", () => {
        if (!isOpened) openEnvelope();
      });
    }
    enterBtn.addEventListener("click", enterAfterEnvelope);

    window.__resetEnvelope = () => {
      if (exitTimer) {
        clearTimeout(exitTimer);
        exitTimer = null;
      }
      clearFlowerTransition();
      isOpened = false;
      isExiting = false;
      openingSection.hidden = false;
      openingSection.classList.remove("is-opened", "is-envelope-exiting");
      stage.classList.remove("is-open");
      enterWrap.classList.remove("is-ready");
      enterWrap.hidden = true;
      enterBtn.disabled = false;
      openBtn.disabled = false;
      openBtn.hidden = false;
      if (navDots) navDots.classList.remove("is-visible");
      if (typeof window.__goToSlide === "function") {
        window.__goToSlide("#opening", { immediate: true });
      }
      document.body.classList.add("is-locked");
    };
  }

  /* ==========================================================================
     4. FEATURE 3: INTERACTIVE 3D PINK HEART & BOW-AND-ARROW
     ========================================================================== */
  function initBowAndArrow() {
    const touchZone = document.getElementById("bowTouchZone");
    const svg = document.getElementById("bowStage");
    const bowString = document.getElementById("bowString");
    const arrowGroup = document.getElementById("arrowGroup");
    const trajPath = document.getElementById("bowTrajectory");
    const heartGlow = document.getElementById("bowHeartGlow");
    const heartTarget = document.getElementById("bowHeartTarget");
    const missHint = document.getElementById("bowMissHint");
    const idleHint = document.getElementById("bowIdleHint");
    const pinkWipe = document.getElementById("pinkWipe");
    const quickShootBtn = document.getElementById("bowQuickShootBtn");
    const bowSection = document.getElementById("bow-scene");

    if (!touchZone || !svg || !bowString || !arrowGroup || !trajPath || !heartTarget || !pinkWipe) return;

    const BOW_ORIGIN = { x: 86, y: 336 };
    const GRAVITY = 410;
    const MAX_PULL = 125;

    const bowState = {
      dragging: false,
      flying: false,
      hit: false,
      pointerId: null,
      downSvg: { x: 86, y: 336 },
      pullVec: { x: 0, y: 0 },
      flightRaf: null,
      idleTimer: null,
      hitTimer: null
    };

    function svgPoint(clientX, clientY) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const ctm = svg.getScreenCTM();
      return ctm ? pt.matrixTransform(ctm.inverse()) : { x: 180, y: 220 };
    }

    function getHeartCenterInSvg() {
      const rect = heartTarget.getBoundingClientRect();
      if (!rect || rect.width === 0) {
        return { x: 210, y: 115 };
      }
      return svgPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    }

    function resetVisuals() {
      bowString.setAttribute("d", "M -34 -40 Q -8 0 38 34");
      arrowGroup.setAttribute("transform", `translate(${BOW_ORIGIN.x}, ${BOW_ORIGIN.y}) rotate(-42)`);
      arrowGroup.style.opacity = "1";
      trajPath.setAttribute("opacity", "0");
      touchZone.setAttribute("aria-valuenow", "0");
      if (heartGlow) {
        heartGlow.style.transform = "scale(1)";
        heartGlow.style.opacity = "0.88";
      }
    }

    function scheduleIdleHint() {
      if (bowState.idleTimer) clearTimeout(bowState.idleTimer);
      if (idleHint) idleHint.classList.remove("is-visible");
      if (!bowState.hit && !bowState.flying) {
        bowState.idleTimer = setTimeout(() => {
          if (!bowState.dragging && !bowState.hit && idleHint) {
            idleHint.classList.add("is-visible");
          }
        }, 3200);
      }
    }

    function updatePullVisuals(pullX, pullY) {
      const mag = Math.hypot(pullX, pullY);
      const ratio = Math.min(1, mag / MAX_PULL);
      touchZone.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));

      const angleRad = Math.atan2(-pullY, -pullX);
      const angleDeg = (angleRad * 180) / Math.PI;
      const notchOffset = ratio * 34;
      const ax = BOW_ORIGIN.x + Math.cos(angleRad + Math.PI) * notchOffset;
      const ay = BOW_ORIGIN.y + Math.sin(angleRad + Math.PI) * notchOffset;
      const sx = Math.cos(angleRad + Math.PI) * notchOffset;
      const sy = Math.sin(angleRad + Math.PI) * notchOffset;

      bowString.setAttribute("d", `M -34 -40 Q ${sx.toFixed(1)} ${sy.toFixed(1)} 38 34`);
      arrowGroup.setAttribute("transform", `translate(${ax.toFixed(1)}, ${ay.toFixed(1)}) rotate(${angleDeg.toFixed(1)})`);

      if (heartGlow) {
        heartGlow.style.transform = `scale(${(1 + ratio * 0.65).toFixed(2)})`;
        heartGlow.style.opacity = `${(0.88 + ratio * 0.12).toFixed(2)}`;
      }

      if (mag > 14) {
        const speed = 330 + ratio * 580;
        const vx = Math.cos(angleRad) * speed;
        const vy = Math.sin(angleRad) * speed;
        let d = `M ${ax.toFixed(1)} ${ay.toFixed(1)}`;
        for (let step = 1; step <= 13; step++) {
          const t = step * 0.045;
          const px = ax + vx * t;
          const py = ay + vy * t + 0.5 * GRAVITY * t * t;
          d += ` L ${px.toFixed(1)} ${py.toFixed(1)}`;
        }
        trajPath.setAttribute("d", d);
        trajPath.setAttribute("opacity", Math.min(0.9, ratio * 1.1).toFixed(2));
      } else {
        trajPath.setAttribute("opacity", "0");
      }
    }

    function onArrowHit() {
      arrowGroup.style.opacity = "0";
      heartTarget.classList.add("is-shattered");
      if (missHint) missHint.textContent = "Direct Hit! 💘✨";
      if (quickShootBtn) quickShootBtn.hidden = true;
      pinkWipe.classList.add("is-expanding");

      const confettiLayer = document.getElementById("confettiLayer");
      if (confettiLayer && !prefersReducedMotion) {
        const frag = document.createDocumentFragment();
        for (let i = 0; i < 14; i++) {
          const h = document.createElement("span");
          const isWhite = i % 2 === 0;
          h.className = `confetti-heart-rise ${isWhite ? "white-heart-glow" : ""}`;
          h.textContent = isWhite ? "🤍" : "💗";
          h.style.left = `${22 + ((i * 4.5) % 56)}%`;
          h.style.fontSize = `${16 + (i % 3) * 4}px`;
          h.style.setProperty("--dur", `${2.2 + Math.random() * 0.9}s`);
          h.style.setProperty("--dx", `${(Math.random() - 0.5) * 90}px`);
          frag.appendChild(h);
        }
        confettiLayer.appendChild(frag);
      }

      if (navigator.vibrate) {
        navigator.vibrate([35, 25, 65]);
      }

      bowState.hitTimer = setTimeout(() => {
        pinkWipe.classList.remove("is-expanding");
        if (typeof window.__goToSlide === "function") {
          window.__goToSlide("#bday-reveal");
        } else {
          const revealSec = document.getElementById("bday-reveal");
          if (revealSec) revealSec.classList.add("is-revealed");
        }
      }, 900);
    }

    function launchArrow(pullX, pullY) {
      const mag = Math.hypot(pullX, pullY);
      if (mag < 20) {
        resetVisuals();
        scheduleIdleHint();
        return;
      }

      bowState.flying = true;
      trajPath.setAttribute("opacity", "0");
      bowString.setAttribute("d", "M -34 -40 Q -8 0 38 34");

      const ratio = Math.min(1, mag / MAX_PULL);
      const angleRad = Math.atan2(-pullY, -pullX);
      const speed = 330 + ratio * 580;
      const vx = Math.cos(angleRad) * speed;
      let vy = Math.sin(angleRad) * speed;

      const notchOffset = ratio * 34;
      let x = BOW_ORIGIN.x + Math.cos(angleRad + Math.PI) * notchOffset;
      let y = BOW_ORIGIN.y + Math.sin(angleRad + Math.PI) * notchOffset;
      const heartSvg = getHeartCenterInSvg();
      let prevTime = performance.now();

      function stepFlight(now) {
        const dt = Math.min(0.035, (now - prevTime) / 1000);
        prevTime = now;

        x += vx * dt;
        vy += GRAVITY * dt;
        y += vy * dt;

        const deg = (Math.atan2(vy, vx) * 180) / Math.PI;
        arrowGroup.setAttribute("transform", `translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${deg.toFixed(1)})`);

        const tipX = x + Math.cos(Math.atan2(vy, vx)) * 34;
        const tipY = y + Math.sin(Math.atan2(vy, vx)) * 34;
        if (Math.hypot(tipX - heartSvg.x, tipY - heartSvg.y) < 58) {
          bowState.flying = false;
          bowState.hit = true;
          onArrowHit();
          return;
        }

        if (x > 410 || x < -50 || y > 480 || y < -60) {
          bowState.flying = false;
          arrowGroup.style.opacity = "0";
          if (missHint) missHint.textContent = "Almost! Pull back toward the heart 💗";
          setTimeout(() => {
            if (!bowState.hit) {
              resetVisuals();
              scheduleIdleHint();
            }
          }, 420);
          return;
        }

        bowState.flightRaf = requestAnimationFrame(stepFlight);
      }

      bowState.flightRaf = requestAnimationFrame(stepFlight);
    }

    touchZone.addEventListener("pointerdown", (e) => {
      if (bowState.flying || bowState.hit) return;
      if (touchZone.setPointerCapture) {
        try {
          touchZone.setPointerCapture(e.pointerId);
        } catch {
          // Ignore unsupported pointer capture
        }
      }
      bowState.dragging = true;
      bowState.pointerId = e.pointerId;
      if (idleHint) idleHint.classList.remove("is-visible");
      if (bowState.idleTimer) clearTimeout(bowState.idleTimer);
      bowState.downSvg = svgPoint(e.clientX, e.clientY);
      bowState.pullVec = { x: 0, y: 0 };
    });

    touchZone.addEventListener("pointermove", (e) => {
      if (!bowState.dragging || e.pointerId !== bowState.pointerId) return;
      const cur = svgPoint(e.clientX, e.clientY);
      let dx = cur.x - bowState.downSvg.x;
      let dy = cur.y - bowState.downSvg.y;
      const len = Math.hypot(dx, dy);
      if (len > MAX_PULL) {
        dx = (dx / len) * MAX_PULL;
        dy = (dy / len) * MAX_PULL;
      }
      bowState.pullVec = { x: dx, y: dy };
      updatePullVisuals(dx, dy);
    });

    function handleRelease(e) {
      if (!bowState.dragging || e.pointerId !== bowState.pointerId) return;
      bowState.dragging = false;
      bowState.pointerId = null;
      launchArrow(bowState.pullVec.x, bowState.pullVec.y);
    }

    touchZone.addEventListener("pointerup", handleRelease);
    touchZone.addEventListener("pointercancel", handleRelease);

    function aimShotAtHeart() {
      if (bowState.hit) return;
      if (bowState.flying) {
        if (bowState.flightRaf) cancelAnimationFrame(bowState.flightRaf);
        bowState.flying = false;
      }
      if (idleHint) idleHint.classList.remove("is-visible");
      resetVisuals();
      const hc = getHeartCenterInSvg();
      const dx = BOW_ORIGIN.x - hc.x;
      const dy = BOW_ORIGIN.y - (hc.y - 14);
      const len = Math.hypot(dx, dy) || 1;
      const px = (dx / len) * 98;
      const py = (dy / len) * 98;
      updatePullVisuals(px, py);
      setTimeout(() => launchArrow(px, py), 140);
    }

    if (quickShootBtn) {
      quickShootBtn.addEventListener("click", aimShotAtHeart);
    }
    touchZone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        aimShotAtHeart();
      }
    });

    window.__activateBowSlide = () => {
      scheduleIdleHint();
    };

    resetVisuals();

    window.__resetBowScene = () => {
      if (bowState.flightRaf) cancelAnimationFrame(bowState.flightRaf);
      if (bowState.idleTimer) clearTimeout(bowState.idleTimer);
      if (bowState.hitTimer) clearTimeout(bowState.hitTimer);
      bowState.dragging = false;
      bowState.flying = false;
      bowState.hit = false;
      bowState.pointerId = null;
      heartTarget.classList.remove("is-shattered");
      pinkWipe.classList.remove("is-expanding");
      if (missHint) missHint.textContent = i18nText("bow_hint", "Pull back & aim for the heart 💗");
      if (quickShootBtn) quickShootBtn.hidden = false;
      resetVisuals();
    };
  }

  /* ==========================================================================
     5. FEATURE 4: ANIMATED HEART TREE FOR JERSHA (LIGHTWEIGHT CANVAS)
     ========================================================================== */
  function initHeartTree() {
    const section = document.getElementById("heart-tree");
    const stage = document.getElementById("treeStage");
    const svg = document.getElementById("heartTreeSvg");
    const shadow = document.getElementById("treeShadow");
    const trunkGroup = document.getElementById("treeTrunk");
    const upperGroup = document.getElementById("treeBranchesUpper");
    const canvas = document.getElementById("treeCanvas");
    if (!section || !stage || !svg || !trunkGroup || !upperGroup || !canvas || !canvas.getContext) return;

    const ctx = canvas.getContext("2d");
    const HEART_POLY = Array.from({ length: 100 }, (_, i) => {
      const t = (i / 100) * Math.PI * 2;
      return {
        x: 16 * Math.pow(Math.sin(t), 3),
        y: 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
      };
    });

    function isPointInHeart(px, py) {
      let inside = false;
      for (let i = 0, j = HEART_POLY.length - 1; i < HEART_POLY.length; j = i++) {
        const xi = HEART_POLY[i].x, yi = HEART_POLY[i].y;
        const xj = HEART_POLY[j].x, yj = HEART_POLY[j].y;
        if ((yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi) {
          inside = !inside;
        }
      }
      return inside;
    }

    let rafId = null;
    let treeVisible = false;
    let started = false;
    let blossoms = [];
    let fallingHearts = [];
    let sparkles = [];
    let startTime = 0;
    let textTimer = null;
    let w = 340;
    let h = 300;
    let groundY = 288;

    function buildAndStartTree() {
      if (started) return;
      started = true;

      section.classList.remove("is-zoomed-in", "is-canopy-glow", "is-crown-full", "is-text-visible");
      requestAnimationFrame(() => {
        section.classList.add("is-zoomed-in");
      });

      const rect = stage.getBoundingClientRect();
      w = Math.max(280, rect.width || 350);
      h = Math.max(300, rect.height || 360);
      const dpr = Math.min(window.devicePixelRatio || 1, isLowPerf ? 1.5 : 2);

      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Noticeably larger heart canopy filling most of the zoomed stage
      const scale = Math.min((w * 0.94) / 32, (h * 0.72) / 29);
      const heartHeight = 29 * scale;
      const heartCenterY = Math.max(6, h * 0.02) + 12 * scale;
      const heartTipY = heartCenterY + 17 * scale;
      const cx = w * 0.5;
      groundY = Math.min(h - 8, heartTipY + Math.max(68, heartHeight * 0.36));
      const trunkTopY = heartTipY + 2;

      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      if (shadow) {
        shadow.setAttribute("cx", cx.toFixed(1));
        shadow.setAttribute("cy", groundY.toFixed(1));
        shadow.setAttribute("rx", (w * 0.19).toFixed(1));
      }

      const branchDrawDelay = prefersReducedMotion ? 0 : 480;
      trunkGroup.innerHTML = `
        <path class="tree-path" data-delay="${branchDrawDelay}" data-dur="720" d="M ${cx} ${groundY} C ${cx - 3} ${(groundY + trunkTopY) * 0.52}, ${cx + 3} ${(groundY + trunkTopY) * 0.52 + 8}, ${cx} ${trunkTopY}" stroke-width="18" />
        <path class="tree-path" data-delay="${branchDrawDelay + 140}" data-dur="360" d="M ${cx - 5} ${groundY - 2} C ${cx - 18} ${groundY}, ${cx - 29} ${groundY + 2}, ${cx - 38} ${groundY + 3}" stroke-width="6.5" />
        <path class="tree-path" data-delay="${branchDrawDelay + 160}" data-dur="360" d="M ${cx + 5} ${groundY - 2} C ${cx + 18} ${groundY}, ${cx + 29} ${groundY + 2}, ${cx + 38} ${groundY + 3}" stroke-width="6.5" />
      `;

      upperGroup.innerHTML = `
        <path class="tree-path" data-delay="${branchDrawDelay + 420}" data-dur="560" d="M ${cx} ${trunkTopY + 8} C ${cx - 24} ${trunkTopY - 28}, ${cx - 64} ${trunkTopY - 62}, ${cx - 94} ${trunkTopY - 94}" stroke-width="5" />
        <path class="tree-path" data-delay="${branchDrawDelay + 460}" data-dur="560" d="M ${cx} ${trunkTopY + 8} C ${cx + 24} ${trunkTopY - 28}, ${cx + 64} ${trunkTopY - 62}, ${cx + 94} ${trunkTopY - 94}" stroke-width="5" />
        <path class="tree-path" data-delay="${branchDrawDelay + 500}" data-dur="540" d="M ${cx} ${trunkTopY + 6} C ${cx - 4} ${trunkTopY - 48}, ${cx + 4} ${trunkTopY - 90}, ${cx} ${trunkTopY - 122}" stroke-width="4" />
        <path class="tree-path" data-delay="${branchDrawDelay + 540}" data-dur="460" d="M ${cx - 46} ${trunkTopY - 46} C ${cx - 62} ${trunkTopY - 64}, ${cx - 74} ${trunkTopY - 82}, ${cx - 82} ${trunkTopY - 104}" stroke-width="3" />
        <path class="tree-path" data-delay="${branchDrawDelay + 560}" data-dur="460" d="M ${cx + 46} ${trunkTopY - 46} C ${cx + 62} ${trunkTopY - 64}, ${cx + 74} ${trunkTopY - 82}, ${cx + 82} ${trunkTopY - 104}" stroke-width="3" />
      `;

      const paths = Array.from(svg.querySelectorAll(".tree-path"));
      paths.forEach((p) => {
        const len = p.getTotalLength();
        p.style.transition = "none";
        p.style.strokeDasharray = `${len}`;
        p.style.strokeDashoffset = prefersReducedMotion ? "0" : `${len}`;
      });

      if (!prefersReducedMotion) {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            paths.forEach((p) => {
              const delay = p.dataset.delay || "0";
              const dur = p.dataset.dur || "600";
              p.style.transition = `stroke-dashoffset ${dur}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`;
              p.style.strokeDashoffset = "0";
            });
          });
        });
      }

      // Lush romantic pink, blush, rose, and pearl white heart & opening-flower canopy
      const blossomCount = prefersReducedMotion ? 260 : isLowPerf ? 400 : 580;
      const palette = ["#FFFFFF", "#FFF0F5", "#FFD1E0", "#FF8FB1", "#F7B6C8", "#E66C95", "#D85B83"];
      blossoms = [];
      for (let i = 0; i < blossomCount; i++) {
        let mx = 0, my = 0;
        for (let a = 0; a < 40; a++) {
          const rx = -16 + Math.random() * 32;
          const ry = -17 + Math.random() * 29;
          if (isPointInHeart(rx, ry)) {
            mx = rx;
            my = ry;
            break;
          }
        }
        const bx = cx + mx * scale;
        const by = heartCenterY - my * scale;
        blossoms.push({
          x: bx,
          y: by,
          dist: Math.hypot(bx - cx, by - trunkTopY),
          size: 10.5 + Math.random() * 10.5,
          rot: Math.random() * Math.PI * 2,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 0.84 + Math.random() * 0.16,
          isHeart: Math.random() < 0.42,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 1 + Math.random() * 1.1,
          swayAmp: 1.6 + Math.random() * 1.6,
          delay: 0
        });
      }
      blossoms.sort((a, b) => a.dist - b.dist);
      const maxDist = blossoms[blossoms.length - 1]?.dist || 1;
      // Camera zooms in (0..900ms), branches grow (480..1500ms), canopy blooms gradually (1050..3250ms)
      const bloomStart = prefersReducedMotion ? 0 : 1050;
      const bloomSpan = prefersReducedMotion ? 0 : 2150;
      blossoms.forEach((b) => {
        b.delay = bloomStart + (b.dist / maxDist) * bloomSpan + (prefersReducedMotion ? 0 : Math.random() * 140);
      });

      sparkles = Array.from({ length: isLowPerf ? 14 : 26 }, () => ({
        x: Math.random() * w,
        y: Math.random() * groundY,
        r: 1.4 + Math.random() * 2.1,
        phase: Math.random() * Math.PI * 2
      }));
      fallingHearts = [];
      startTime = performance.now();

      setTimeout(() => {
        if (treeVisible) section.classList.add("is-canopy-glow");
      }, prefersReducedMotion ? 10 : 1200);

      textTimer = setTimeout(() => {
        section.classList.add("is-crown-full", "is-text-visible");
      }, prefersReducedMotion ? 40 : bloomStart + bloomSpan + 240);

      if (!rafId) rafId = requestAnimationFrame(renderTreeFrame);
    }

    function backOut(t) {
      const s = 1.70158;
      const u = t - 1;
      return 1 + (s + 1) * u * u * u + s * u * u;
    }

    function drawMiniHeart(x, y, size, rot, color, alpha) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = color;
      const s = size * 0.48;
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 1.4, -s * 0.1, -s * 0.85, -s * 1.3, 0, -s * 0.42);
      ctx.bezierCurveTo(s * 0.85, -s * 1.3, s * 1.4, -s * 0.1, 0, s);
      ctx.fill();
      ctx.restore();
    }

    let lastFrame = performance.now();
    function renderTreeFrame(now) {
      rafId = null;
      if (!treeVisible && !prefersReducedMotion) return;

      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;
      const elapsed = prefersReducedMotion ? 9999 : now - startTime;
      const sec = elapsed * 0.001;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < sparkles.length; i++) {
        const sp = sparkles[i];
        const a = 0.28 + 0.62 * (0.5 + 0.5 * Math.sin(sec * 2.4 + sp.phase));
        ctx.fillStyle = `rgba(255, 255, 255, ${a.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = 0; i < blossoms.length; i++) {
        const b = blossoms[i];
        if (elapsed < b.delay) continue;
        // Individual flower bud -> bloom -> petal-opening ease
        const rawT = Math.min(1, (elapsed - b.delay) / 520);
        const sc = prefersReducedMotion ? 1 : rawT < 1 ? backOut(rawT) : 1;
        const openT = prefersReducedMotion ? 1 : Math.min(1, Math.max(0, (rawT - 0.18) / 0.82));
        const swayOn = !prefersReducedMotion && rawT >= 1;
        const sx = swayOn ? Math.sin(sec * b.swaySpeed + b.swayPhase) * b.swayAmp : 0;
        const sy = swayOn ? Math.cos(sec * b.swaySpeed * 0.8 + b.swayPhase) * (b.swayAmp * 0.6) : 0;

        if (b.isHeart) {
          drawMiniHeart(b.x + sx, b.y + sy, b.size * sc, b.rot, b.color, b.alpha * Math.min(1, sc));
        } else {
          ctx.save();
          ctx.globalAlpha = b.alpha * Math.min(1, rawT * 1.4);
          ctx.translate(b.x + sx, b.y + sy);
          ctx.rotate(b.rot + openT * 0.35);
          ctx.scale(sc, sc);
          ctx.fillStyle = b.color;
          const r = b.size * (0.22 + 0.1 * openT);
          const d = b.size * (0.1 + 0.17 * openT);
          for (let p = 0; p < 5; p++) {
            const a = (p * Math.PI * 2) / 5;
            ctx.beginPath();
            ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * 1.18, r * (0.65 + 0.25 * openT), a, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = b.color === "#FFFFFF" ? "#FF8FB1" : "rgba(255, 255, 255, 0.96)";
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (!prefersReducedMotion && elapsed > 1400) {
        if (fallingHearts.length < 30 && Math.random() < 0.22) {
          const src = blossoms[Math.floor(Math.random() * blossoms.length)];
          if (src) {
            fallingHearts.push({
              x: src.x,
              y: src.y,
              vx: -14 + Math.random() * 28,
              vy: 24 + Math.random() * 26,
              rot: Math.random() * Math.PI * 2,
              vRot: (Math.random() - 0.5) * 2.2,
              size: 6.5 + Math.random() * 5.5,
              isPetal: Math.random() < 0.55,
              color: Math.random() > 0.4 ? "#FF8FB1" : "#FFFFFF",
              phase: Math.random() * Math.PI * 2
            });
          }
        }

        for (let i = fallingHearts.length - 1; i >= 0; i--) {
          const fh = fallingHearts[i];
          fh.x += (fh.vx + Math.sin(sec * 2 + fh.phase) * 14) * dt;
          fh.y += fh.vy * dt;
          fh.rot += fh.vRot * dt;
          if (fh.y > groundY + 14) {
            fallingHearts.splice(i, 1);
            continue;
          }
          const alpha = 0.88 * Math.max(0, 1 - Math.max(0, (fh.y - (groundY - 30)) / 42));
          if (fh.isPetal) {
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.translate(fh.x, fh.y);
            ctx.rotate(fh.rot);
            ctx.fillStyle = fh.color;
            ctx.beginPath();
            ctx.ellipse(0, 0, fh.size * 0.65, fh.size * 0.36, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else {
            drawMiniHeart(fh.x, fh.y, fh.size, fh.rot, fh.color, alpha);
          }
        }
      }

      if (!prefersReducedMotion && treeVisible) {
        rafId = requestAnimationFrame(renderTreeFrame);
      }
    }

    window.__startHeartTree = () => {
      treeVisible = true;
      if (!started) {
        buildAndStartTree();
      } else if (!rafId && !prefersReducedMotion) {
        lastFrame = performance.now();
        rafId = requestAnimationFrame(renderTreeFrame);
      }
    };

    window.__pauseHeartTree = () => {
      treeVisible = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    window.__resetHeartTree = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (textTimer) {
        clearTimeout(textTimer);
        textTimer = null;
      }
      started = false;
      treeVisible = false;
      section.classList.remove("is-zoomed-in", "is-canopy-glow", "is-crown-full", "is-text-visible");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }

  /* ==========================================================================
     6. REASONS WHY YOU ARE SPECIAL - 7 3D GLASS FLIP CARDS
     ========================================================================== */
  function initSpecialReasons() {
    const grid = document.getElementById("reasonsGrid");
    const progress = document.getElementById("reasonsProgress");
    if (!grid || !progress) return;

    const revealedSet = new Set();

    function updateProgressText(total) {
      progress.textContent = `${revealedSet.size} of ${total} revealed`;
    }

    function renderReasons() {
      const reasons = i18nArrays().reasons;
      const reasonPrefix = i18nText("reason_prefix", "Reason");
      const flipHint = i18nText("reason_flip_hint", "Tap to flip");
      grid.innerHTML = "";
      const frag = document.createDocumentFragment();

      reasons.forEach((reason, idx) => {
        const cardBtn = document.createElement("button");
        cardBtn.type = "button";
        cardBtn.className = "flip-card reveal-on-scroll";
        cardBtn.setAttribute("aria-pressed", "false");
        cardBtn.setAttribute("aria-label", `${reasonPrefix} ${idx + 1}`);

        const isWhiteHeart = idx % 2 === 0;
        const iconHtml = isWhiteHeart ? '<span class="white-heart-glow">🤍</span>' : "💗";

        cardBtn.innerHTML = `
          <div class="flip-card-inner">
            <div class="flip-face flip-face--front">
              <span class="flip-num">${idx + 1}</span>
              <span class="flip-prompt">${reasonPrefix} #${idx + 1}</span>
              <span class="flip-hint">${flipHint}</span>
            </div>
            <div class="flip-face flip-face--back">
              <span class="flip-num">${idx + 1}</span>
              <p class="flip-reason-text">${reason}</p>
              <span class="flip-icon" aria-hidden="true">${iconHtml}</span>
            </div>
          </div>
        `;

        cardBtn.addEventListener("click", () => {
          const flipped = cardBtn.classList.toggle("is-flipped");
          cardBtn.setAttribute("aria-pressed", flipped ? "true" : "false");
          revealedSet.add(idx);
          updateProgressText(reasons.length);
        });

        frag.appendChild(cardBtn);
      });

      grid.appendChild(frag);
      updateProgressText(reasons.length);
    }

    renderReasons();

    window.__resetReasons = () => {
      revealedSet.clear();
      grid.querySelectorAll(".flip-card").forEach((c) => {
        c.classList.remove("is-flipped");
        c.setAttribute("aria-pressed", "false");
      });
      updateProgressText(i18nArrays().reasons.length);
    };
  }

  /* ==========================================================================
     7. INTERACTIVE 3D FLOWER GARDEN (SVG ROSES, BUTTERFLIES, PETALS)
     ========================================================================== */
  const FLOWER_PALETTES = [
    { color1: "#FFF0F5", color2: "#F7B6C8", color3: "#D85B83" },
    { color1: "#FFFFFF", color2: "#FFF0F5", color3: "#D8A0A8" },
    { color1: "#FFF0F5", color2: "#FF8FB1", color3: "#A34470" },
    { color1: "#FCE8EE", color2: "#FF8FB1", color3: "#D85B83" },
    { color1: "#FFFFFF", color2: "#FCE8EE", color3: "#D8A0A8" },
    { color1: "#FFFFFF", color2: "#F7B6C8", color3: "#A34470" }
  ];

  function createFlowerSvg(palette, idx) {
    const id = `grad-${idx}`;
    return `
      <svg class="flower-svg" viewBox="0 0 100 130" aria-hidden="true">
        <defs>
          <radialGradient id="${id}" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stop-color="${palette.color1}"/>
            <stop offset="58%" stop-color="${palette.color2}"/>
            <stop offset="100%" stop-color="${palette.color3}"/>
          </radialGradient>
        </defs>
        <path d="M50 124 Q47 92 50 56" stroke="#6E9E7A" stroke-width="4.2" fill="none" stroke-linecap="round"/>
        <path d="M50 96 Q30 88 26 76 Q40 76 50 90 Z" fill="#82B48E"/>
        <path d="M50 86 Q70 78 74 66 Q60 66 50 80 Z" fill="#6E9E7A"/>

        <g class="flower-head">
          <g class="flower-petal-outer">
            <ellipse cx="50" cy="30" rx="16" ry="20" fill="${palette.color2}" opacity="0.9"/>
            <ellipse cx="32" cy="44" rx="18" ry="15" transform="rotate(-28 32 44)" fill="${palette.color2}" opacity="0.9"/>
            <ellipse cx="68" cy="44" rx="18" ry="15" transform="rotate(28 68 44)" fill="${palette.color2}" opacity="0.9"/>
            <ellipse cx="38" cy="56" rx="16" ry="13" transform="rotate(22 38 56)" fill="${palette.color3}" opacity="0.85"/>
            <ellipse cx="62" cy="56" rx="16" ry="13" transform="rotate(-22 62 56)" fill="${palette.color3}" opacity="0.85"/>
          </g>
          <circle cx="50" cy="44" r="17" fill="url(#${id})"/>
          <path d="M40 42 C42 32, 58 32, 60 44 C59 53, 43 54, 42 45 C42 39, 53 38, 54 44" stroke="#FFFFFF" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.78"/>
        </g>
      </svg>
    `;
  }

  function initFlowerGarden() {
    const meadow = document.getElementById("gardenMeadow");
    const sky = document.getElementById("gardenSky");
    const msgBox = document.getElementById("gardenMessageBox");
    const msgText = document.getElementById("gardenMessageText");
    if (!meadow || !msgBox || !msgText) return;

    if (sky) {
      const fragSky = document.createDocumentFragment();
      const skyParticles = prefersReducedMotion ? 5 : 12;
      for (let i = 0; i < skyParticles; i++) {
        const isWhiteHeart = i % 3 === 1;
        const el = document.createElement("span");
        if (isWhiteHeart) {
          el.className = "ambient-heart ambient-heart--white";
          el.textContent = "🤍";
          el.style.fontSize = "13px";
          el.style.left = `${12 + i * 7}%`;
          el.style.setProperty("--dur", `${6 + (i % 3) * 2}s`);
          el.style.setProperty("--delay", `${-(i * 0.8)}s`);
          el.style.setProperty("--drift", "12px");
          el.style.setProperty("--scale", "0.85");
          el.style.setProperty("--max-opacity", "0.8");
        } else {
          el.className = "petal";
          el.style.left = `${10 + ((i * 8.5) % 82)}%`;
          el.style.setProperty("--dur", `${6.5 + (i % 4) * 1.2}s`);
          el.style.setProperty("--delay", `${-(i * 0.7)}s`);
          el.style.setProperty("--drift", `${(i % 2 === 0 ? 1 : -1) * 18}px`);
        }
        fragSky.appendChild(el);
      }
      sky.appendChild(fragSky);
    }

    function renderGarden() {
      const flowers = i18nArrays().flowers;
      meadow.innerHTML = "";
      msgText.textContent = i18nText("garden_prompt", "Tap any flower to make it bloom 🤍");
      const frag = document.createDocumentFragment();

      flowers.forEach((flower, idx) => {
        const palette = FLOWER_PALETTES[idx % FLOWER_PALETTES.length];
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "flower-spot";
        btn.setAttribute("aria-label", `${flower.label}`);
        btn.innerHTML = `${createFlowerSvg(palette, idx)}<span class="flower-badge">${flower.label}</span>`;

        btn.addEventListener("click", () => {
          btn.classList.add("is-bloomed");
          msgText.textContent = flower.message;
          msgBox.classList.remove("is-pop");
          void msgBox.offsetWidth;
          msgBox.classList.add("is-pop");
        });

        frag.appendChild(btn);
      });

      meadow.appendChild(frag);
    }

    renderGarden();
    window.__resetGarden = renderGarden;
  }

  /* ==========================================================================
     9. FEATURE 7: PERSONALIZED TANGLISH LOVE LETTER (ENVELOPE SLIDE + TYPEWRITER)
     ========================================================================== */
  let startLetterTypingFn = null;

  function initLoveLetter() {
    const envelopeWrap = document.getElementById("glassEnvelopeWrap");
    const container = document.getElementById("letterBody");
    const skipBtn = document.getElementById("letterSkipBtn");
    const replayBtn = document.getElementById("letterReplayBtn");
    if (!container || !skipBtn || !replayBtn) return;

    let timerId = null;
    let hasStarted = false;

    function renderFullLetter() {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
      if (envelopeWrap) envelopeWrap.classList.add("is-open");
      const paragraphs = i18nArrays().letter;
      container.innerHTML = "";
      paragraphs.forEach((text) => {
        const p = document.createElement("p");
        p.className = "letter-paragraph";
        p.textContent = text;
        container.appendChild(p);
      });
      skipBtn.hidden = true;
      replayBtn.hidden = false;
      container.scrollTop = 0;
    }

    function startTyping() {
      if (envelopeWrap) envelopeWrap.classList.add("is-open");
      const paragraphs = i18nArrays().letter;
      if (prefersReducedMotion) {
        renderFullLetter();
        return;
      }

      if (timerId) clearTimeout(timerId);
      container.innerHTML = "";
      container.scrollTop = 0;
      skipBtn.hidden = false;
      replayBtn.hidden = true;

      let pIndex = 0;
      let charIndex = 0;
      let currentP = null;
      const cursor = document.createElement("span");
      cursor.className = "typing-cursor";

      function step() {
        const activeParagraphs = i18nArrays().letter;
        if (pIndex >= activeParagraphs.length) {
          cursor.remove();
          skipBtn.hidden = true;
          replayBtn.hidden = false;
          return;
        }

        const chars = Array.from(activeParagraphs[pIndex]);
        if (!currentP) {
          currentP = document.createElement("p");
          currentP.className = "letter-paragraph";
          container.appendChild(currentP);
          currentP.appendChild(cursor);
          container.scrollTop = container.scrollHeight;
        }

        if (charIndex < chars.length) {
          const ch = chars[charIndex];
          cursor.insertAdjacentText("beforebegin", ch);
          charIndex++;
          container.scrollTop = container.scrollHeight;
          const delay = ch === "." || ch === "," || ch === "!" ? 45 : 16;
          timerId = setTimeout(step, delay);
        } else {
          pIndex++;
          charIndex = 0;
          currentP = null;
          timerId = setTimeout(step, 240);
        }
      }

      timerId = setTimeout(step, 360);
    }

    startLetterTypingFn = () => {
      if (hasStarted) return;
      hasStarted = true;
      startTyping();
    };

    skipBtn.addEventListener("click", renderFullLetter);
    replayBtn.addEventListener("click", () => {
      hasStarted = true;
      startTyping();
    });

    window.__resetLetter = () => {
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
      hasStarted = false;
      if (envelopeWrap) envelopeWrap.classList.remove("is-open");
      container.innerHTML = "";
      skipBtn.hidden = false;
      replayBtn.hidden = true;
    };
  }

  /* ==========================================================================
     10. FEATURE 5: INTERACTIVE MULTI-LAYER PINK BIRTHDAY CAKE
     ========================================================================== */
  function initBirthdayCake() {
    const cakeSection = document.getElementById("cake");
    const cake = document.getElementById("cake3d");
    const beam = document.getElementById("cakeBeam");
    const caption = document.getElementById("cakeCaption");
    const particles = document.getElementById("cakeParticles");
    const blowBtn = document.getElementById("blowCandlesBtn");
    const relightBtn = document.getElementById("relightCandlesBtn");
    const tapArea = document.getElementById("cakeTapArea");
    const wishBanner = document.getElementById("wishBanner");
    const confettiLayer = document.getElementById("confettiLayer");

    if (!cake || !blowBtn || !wishBanner) return;

    const layers = Array.from(cake.querySelectorAll(".cake-layer")).sort(
      (a, b) => Number(a.dataset.layer) - Number(b.dataset.layer)
    );
    let buildTimers = [];
    let hasBuilt = false;

    if (particles) {
      const sparkCount = prefersReducedMotion ? 5 : 14;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < sparkCount; i++) {
        const spark = document.createElement("span");
        const isWhite = i % 3 === 1;
        spark.className = `cake-spark ${isWhite ? "cake-spark--white" : ""}`;
        spark.style.left = `${14 + ((i * 7.2) % 72)}%`;
        spark.style.bottom = `${35 + (i % 4) * 32}px`;
        spark.style.setProperty("--dur", `${2.8 + (i % 4) * 0.7}s`);
        spark.style.setProperty("--delay", `${-(i * 0.45)}s`);
        frag.appendChild(spark);
      }
      particles.appendChild(frag);
    }

    function clearBuildTimers() {
      buildTimers.forEach((t) => clearTimeout(t));
      buildTimers = [];
    }

    function runCakeBuildAnimation() {
      if (hasBuilt || prefersReducedMotion) return;
      hasBuilt = true;
      clearBuildTimers();

      if (beam) beam.classList.remove("is-on", "is-fade");
      if (caption) {
        caption.textContent = "Baking something sweet...";
        caption.style.opacity = "1";
      }
      layers.forEach((l) => l.classList.remove("is-placed"));

      buildTimers.push(setTimeout(() => beam && beam.classList.add("is-on"), 120));
      layers.forEach((layer, idx) => {
        buildTimers.push(
          setTimeout(() => {
            layer.classList.add("is-placed");
          }, 260 + idx * 280)
        );
      });
      buildTimers.push(
        setTimeout(() => {
          if (beam) beam.classList.add("is-fade");
          if (caption) caption.textContent = "Close your eyes & make a wish ✨";
        }, 320 + layers.length * 280)
      );
    }

    function launchCakeCelebration() {
      if (!confettiLayer || prefersReducedMotion) return;

      confettiLayer.innerHTML = "";
      const colors = ["#FFFDF9", "#F6ECE5", "#D9A5AD", "#B86B77", "#6B1D2F", "#C89D66"];
      const frag = document.createDocumentFragment();

      for (let i = 0; i < 42; i++) {
        const piece = document.createElement("span");
        piece.className = "confetti-piece";
        piece.style.left = `${(i * 2.4 + Math.random() * 5) % 98}%`;
        piece.style.width = `${7 + Math.random() * 6}px`;
        piece.style.height = `${10 + Math.random() * 6}px`;
        piece.style.borderRadius = "3px";
        piece.style.background = colors[i % colors.length];
        piece.style.setProperty("--dur", `${2.5 + Math.random() * 1.5}s`);
        piece.style.setProperty("--dx", `${(Math.random() - 0.5) * 150}px`);
        piece.style.setProperty("--rot", `${(Math.random() > 0.5 ? 1 : -1) * (260 + Math.random() * 340)}deg`);
        piece.style.animationDelay = `${Math.random() * 0.35}s`;
        frag.appendChild(piece);
      }

      for (let h = 0; h < 20; h++) {
        const heart = document.createElement("span");
        const isWhite = h % 2 === 0;
        heart.className = `confetti-heart-rise ${isWhite ? "white-heart-glow" : ""}`;
        heart.textContent = isWhite ? "🤍" : "💗";
        heart.style.left = `${6 + ((h * 4.7) % 88)}%`;
        heart.style.fontSize = `${16 + (h % 3) * 5}px`;
        heart.style.setProperty("--dur", `${2.8 + Math.random() * 1.4}s`);
        heart.style.setProperty("--dx", `${(Math.random() - 0.5) * 80}px`);
        heart.style.animationDelay = `${Math.random() * 0.45}s`;
        frag.appendChild(heart);
      }

      confettiLayer.appendChild(frag);
      setTimeout(() => {
        confettiLayer.innerHTML = "";
      }, 4800);
    }

    function blowOutCandles() {
      if (cake.classList.contains("is-blown")) return;
      layers.forEach((l) => l.classList.add("is-placed"));
      cake.classList.add("is-blown");
      wishBanner.classList.add("is-visible");
      if (caption) caption.style.opacity = "0";
      blowBtn.hidden = true;
      if (relightBtn) relightBtn.hidden = false;
      launchCakeCelebration();
      if (typeof window.__scheduleCakeNext === "function") {
        window.__scheduleCakeNext();
      }
    }

    function relightCandles() {
      if (typeof window.__cancelSlideAuto === "function") {
        window.__cancelSlideAuto();
      }
      cake.classList.remove("is-blown");
      wishBanner.classList.remove("is-visible");
      if (caption) {
        caption.textContent = "Close your eyes & make a wish ✨";
        caption.style.opacity = "1";
      }
      if (relightBtn) relightBtn.hidden = true;
      blowBtn.hidden = false;
    }

    blowBtn.addEventListener("click", blowOutCandles);
    if (tapArea) tapArea.addEventListener("click", blowOutCandles);
    if (relightBtn) relightBtn.addEventListener("click", relightCandles);

    window.__startCakeBuild = () => {
      runCakeBuildAnimation();
    };

    window.__resetCake = () => {
      clearBuildTimers();
      hasBuilt = false;
      relightCandles();
      layers.forEach((l) => l.classList.add("is-placed"));
      if (beam) beam.classList.remove("is-on", "is-fade");
    };
  }

  /* ==========================================================================
     11. BIRTHDAY COUNTDOWN (JANUARY 4, 2027 - ASIA/KOLKATA TIMEZONE)
     ========================================================================== */
  function initCountdown() {
    const grid = document.getElementById("countdownGrid");
    const celebration = document.getElementById("countdownCelebration");
    const note = document.getElementById("countdownNote");
    const daysEl = document.getElementById("cdDays");
    const hoursEl = document.getElementById("cdHours");
    const minutesEl = document.getElementById("cdMinutes");
    const secondsEl = document.getElementById("cdSeconds");

    if (!grid || !celebration || !daysEl || !hoursEl || !minutesEl || !secondsEl) return;

    const BIRTHDAY_IST_MS = Date.parse("2027-01-04T00:00:00+05:30");

    function pad(num) {
      return String(num).padStart(2, "0");
    }

    function updateCountdown(nowInput) {
      const nowMs = nowInput instanceof Date ? nowInput.getTime() : Date.now();
      const diffMs = BIRTHDAY_IST_MS - nowMs;

      if (diffMs <= 0) {
        daysEl.textContent = "00";
        hoursEl.textContent = "00";
        minutesEl.textContent = "00";
        secondsEl.textContent = "00";
        grid.hidden = false;
        celebration.classList.add("is-active");
        if (note) {
          note.textContent = i18nText("cd_note_bday", "Happy January 4, 2027! Wishing you the sweetest birthday ever.");
        }
        return false;
      }

      grid.hidden = false;
      celebration.classList.remove("is-active");
      if (note) {
        note.textContent = i18nText("cd_note", "Every moment leading up to midnight in IST brings your special day closer.");
      }

      const totalSeconds = Math.floor(diffMs / 1000);
      daysEl.textContent = pad(Math.floor(totalSeconds / 86400));
      hoursEl.textContent = pad(Math.floor((totalSeconds % 86400) / 3600));
      minutesEl.textContent = pad(Math.floor((totalSeconds % 3600) / 60));
      secondsEl.textContent = pad(totalSeconds % 60);
      return true;
    }

    updateCountdown();
    const intervalId = setInterval(() => {
      if (!updateCountdown()) clearInterval(intervalId);
    }, 1000);

    window.__evaluateBirthdayCountdownAt = updateCountdown;
  }

  /* ==========================================================================
     12. FEATURE 8: FINAL BIRTHDAY CELEBRATION & FULL REPLAY WITHOUT REFRESH
     ========================================================================== */
  function initFinale() {
    const finaleSection = document.getElementById("finale");
    const petalsLayer = document.getElementById("petalsLayer");
    const canvas = document.getElementById("finaleConfettiCanvas");
    const hugBtn = document.getElementById("oneLastHugBtn");
    const hugOverlay = document.getElementById("hugOverlay");
    const replayBtn = document.getElementById("replayExperienceBtn");
    const confettiLayer = document.getElementById("confettiLayer");

    if (petalsLayer) {
      const count = prefersReducedMotion ? 6 : isLowPerf ? 10 : 18;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const petal = document.createElement("span");
        petal.className = "petal";
        petal.style.left = `${(i * 5.8 + (i % 3) * 2) % 98}%`;
        petal.style.setProperty("--dur", `${7 + (i % 5) * 1.4}s`);
        petal.style.setProperty("--delay", `${-(i * 0.85)}s`);
        petal.style.setProperty("--drift", `${(i % 2 === 0 ? 1 : -1) * (25 + (i % 4) * 14)}px`);
        frag.appendChild(petal);
      }
      petalsLayer.appendChild(frag);
    }

    // Pink, white & soft gold confetti + periodic firework particle bursts active while #finale is in view
    if (canvas && canvas.getContext && finaleSection && !prefersReducedMotion) {
      const ctx = canvas.getContext("2d");
      let w = 0, h = 0, rafId = null, visible = false;
      const pieces = [];
      const bursts = [];
      const colors = ["#FF8FB1", "#FFF0F5", "#F7B6C8", "#D85B83", "#FFFFFF", "#F9DC9C"];

      function resize() {
        const rect = finaleSection.getBoundingClientRect();
        w = Math.max(rect.width, 300);
        h = Math.max(rect.height, 480);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resize();
      window.addEventListener("resize", resize);

      function spawnBurst() {
        const bx = w * (0.2 + Math.random() * 0.6);
        const by = h * (0.14 + Math.random() * 0.34);
        const count = isLowPerf ? 10 : 18;
        for (let k = 0; k < count; k++) {
          const ang = (k / count) * Math.PI * 2 + Math.random() * 0.2;
          const spd = 45 + Math.random() * 75;
          bursts.push({
            x: bx,
            y: by,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.5,
            r: 2 + Math.random() * 2.2,
            color: colors[k % colors.length]
          });
        }
      }

      let lastT = performance.now();
      let spawnT = 0;
      let burstT = 1.4;
      function tick(now) {
        rafId = null;
        if (!visible) return;
        const dt = Math.min(0.05, (now - lastT) / 1000);
        lastT = now;
        spawnT += dt;
        burstT += dt;

        ctx.clearRect(0, 0, w, h);

        if (burstT > (isLowPerf ? 2.4 : 1.65) && bursts.length < 70) {
          burstT = 0;
          spawnBurst();
        }

        for (let b = bursts.length - 1; b >= 0; b--) {
          const sp = bursts[b];
          sp.life += dt;
          if (sp.life >= sp.maxLife) {
            bursts.splice(b, 1);
            continue;
          }
          sp.x += sp.vx * dt;
          sp.y += sp.vy * dt;
          sp.vy += 38 * dt;
          const alpha = Math.max(0, 1 - sp.life / sp.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = sp.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        if (spawnT > (isLowPerf ? 0.35 : 0.22) && pieces.length < (isLowPerf ? 28 : 48)) {
          spawnT = 0;
          pieces.push({
            x: Math.random() * w,
            y: -12,
            vx: -18 + Math.random() * 36,
            vy: 50 + Math.random() * 55,
            size: 5 + Math.random() * 5,
            rot: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 4,
            color: colors[Math.floor(Math.random() * colors.length)],
            isGlowDot: Math.random() < 0.35
          });
        }

        for (let i = pieces.length - 1; i >= 0; i--) {
          const p = pieces[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;
          if (p.y > h + 20) {
            pieces.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalAlpha = 0.85 * Math.max(0, 1 - Math.max(0, (p.y - (h - 70)) / 70));
          ctx.fillStyle = p.color;
          if (p.isGlowDot) {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.42, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillRect(-p.size * 0.5, -p.size * 0.3, p.size, p.size * 0.6);
          }
          ctx.restore();
        }

        rafId = requestAnimationFrame(tick);
      }

      window.__setFinaleCanvasActive = (active) => {
        visible = Boolean(active);
        if (visible) {
          resize();
          if (!rafId) {
            lastT = performance.now();
            rafId = requestAnimationFrame(tick);
          }
        } else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      };
    }

    let hugTimeout = null;
    if (hugBtn && hugOverlay) {
      hugBtn.addEventListener("click", () => {
        if (hugTimeout) clearTimeout(hugTimeout);
        hugOverlay.classList.remove("is-active");
        void hugOverlay.offsetWidth;
        hugOverlay.classList.add("is-active");
        hugOverlay.setAttribute("aria-hidden", "false");

        if (confettiLayer && !prefersReducedMotion) {
          const frag = document.createDocumentFragment();
          for (let i = 0; i < 16; i++) {
            const heart = document.createElement("span");
            const isWhite = i % 2 === 0;
            heart.className = `confetti-heart-rise ${isWhite ? "white-heart-glow" : ""}`;
            heart.textContent = isWhite ? "🤍" : "💗";
            heart.style.left = `${8 + ((i * 5.5) % 84)}%`;
            heart.style.fontSize = `${18 + (i % 3) * 5}px`;
            heart.style.setProperty("--dur", `${2.4 + Math.random() * 1.2}s`);
            heart.style.setProperty("--dx", `${(Math.random() - 0.5) * 90}px`);
            frag.appendChild(heart);
          }
          confettiLayer.appendChild(frag);
        }

        hugTimeout = setTimeout(() => {
          hugOverlay.classList.remove("is-active");
          hugOverlay.setAttribute("aria-hidden", "true");
          if (confettiLayer) confettiLayer.innerHTML = "";
        }, 2500);
      });
    }

    window.__replayBirthdayExperience = () => {
      if (typeof window.__cancelSlideAuto === "function") window.__cancelSlideAuto();
      if (confettiLayer) confettiLayer.innerHTML = "";
      if (hugOverlay) {
        hugOverlay.classList.remove("is-active");
        hugOverlay.setAttribute("aria-hidden", "true");
      }
      const bdayRevealSec = document.getElementById("bday-reveal");
      if (bdayRevealSec) bdayRevealSec.classList.remove("is-revealed");
      if (typeof window.__resetBowScene === "function") window.__resetBowScene();
      if (typeof window.__resetHeartTree === "function") window.__resetHeartTree();
      if (typeof window.__resetReasons === "function") window.__resetReasons();
      if (typeof window.__resetGarden === "function") window.__resetGarden();
      if (typeof window.__resetLetter === "function") window.__resetLetter();
      if (typeof window.__resetCake === "function") window.__resetCake();
      if (finaleSection) finaleSection.classList.remove("is-revealed");
      if (typeof window.__resetEnvelope === "function") window.__resetEnvelope();
    };

    if (replayBtn) {
      replayBtn.addEventListener("click", window.__replayBirthdayExperience);
    }
  }

  /* ==========================================================================
     12B. PAGE-SPECIFIC BACKGROUND MUSIC CONTROLLER
     ========================================================================== */
  const MUSIC_ROMANTIC_SRC = "./romantic.mp3";
  const MUSIC_CAKE_SRC = "./Happy-Birthday-My-SnapYT.App.mp3";
  const CAKE_SCENE_ID = "#cake";
  const TARGET_MUSIC_VOLUME = 0.72;

  let musicController = null;

  function initBackgroundMusic() {
    if (musicController) return musicController;

    const btn = document.getElementById("bgMusicControlBtn");
    const btnIcon = btn ? btn.querySelector(".bg-music-btn__icon") : null;
    const btnLabel = btn ? btn.querySelector(".bg-music-btn__label") : null;

    const romanticAudio = new Audio(MUSIC_ROMANTIC_SRC);
    romanticAudio.loop = true;
    romanticAudio.preload = "auto";
    romanticAudio.volume = TARGET_MUSIC_VOLUME;

    const birthdayAudio = new Audio(MUSIC_CAKE_SRC);
    birthdayAudio.loop = true;
    birthdayAudio.preload = "auto";
    birthdayAudio.volume = TARGET_MUSIC_VOLUME;

    let activeSceneId = currentSlideId || "#opening";
    let userPaused = false;
    let autoplayBlocked = false;
    let wasPlayingBeforeHide = false;
    let birthdayUnlocked = false;
    let switchToken = 0;
    let fadeTimer = null;

    function clearFadeTimer() {
      if (fadeTimer) {
        clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }

    function isBirthdayScene(sceneId) {
      return sceneId === CAKE_SCENE_ID;
    }

    function updateMusicButton() {
      if (!btn) return;
      const isPlaying = !romanticAudio.paused || !birthdayAudio.paused;

      btn.classList.remove("is-playing", "is-needs-gesture", "is-compact");

      if (userPaused) {
        btn.classList.add("is-compact");
        btn.setAttribute("aria-pressed", "false");
        btn.setAttribute("aria-label", "Resume background music");
        btn.setAttribute("title", "Resume background music");
        if (btnIcon) btnIcon.textContent = "🔇";
        if (btnLabel) btnLabel.textContent = "Music Off";
        return;
      }

      if (isPlaying && !autoplayBlocked) {
        btn.classList.add("is-playing", "is-compact");
        btn.setAttribute("aria-pressed", "true");
        btn.setAttribute("aria-label", "Pause background music");
        btn.setAttribute("title", "Pause background music");
        if (btnIcon) btnIcon.textContent = "🎵";
        if (btnLabel) btnLabel.textContent = "Music On";
        return;
      }

      btn.classList.add("is-needs-gesture");
      btn.setAttribute("aria-pressed", "false");
      btn.setAttribute("aria-label", "Play background music");
      btn.setAttribute("title", "Tap to start background music");
      if (btnIcon) btnIcon.textContent = "🎵";
      if (btnLabel) btnLabel.textContent = "Play Music";
    }

    function stopOtherTrackImmediately(targetTrack) {
      const other = targetTrack === birthdayAudio ? romanticAudio : birthdayAudio;
      clearFadeTimer();
      if (!other.paused) {
        other.pause();
      }
      if (other === birthdayAudio) {
        other.currentTime = 0;
      }
      other.volume = TARGET_MUSIC_VOLUME;
    }

    function playTrackSafely(track, resetToStart) {
      stopOtherTrackImmediately(track);
      track.muted = false;
      track.volume = TARGET_MUSIC_VOLUME;
      if (resetToStart) {
        try {
          track.currentTime = 0;
        } catch {
          // Ignore seek errors before metadata loads
        }
      }

      let playResult;
      try {
        playResult = track.play();
      } catch (err) {
        autoplayBlocked = true;
        updateMusicButton();
        return;
      }

      if (playResult && typeof playResult.then === "function") {
        playResult
          .then(() => {
            autoplayBlocked = false;
            if (track === birthdayAudio) birthdayUnlocked = true;
            // Guard against race if slide changed while play() resolved
            const expectedTrack = isBirthdayScene(activeSceneId) ? birthdayAudio : romanticAudio;
            if (track !== expectedTrack || userPaused || document.hidden) {
              track.pause();
            }
            updateMusicButton();
          })
          .catch(() => {
            autoplayBlocked = true;
            updateMusicButton();
          });
      } else {
        autoplayBlocked = false;
        updateMusicButton();
      }
    }

    function unlockSecondaryTrackInGesture() {
      if (birthdayUnlocked || isBirthdayScene(activeSceneId)) return;
      try {
        birthdayAudio.muted = true;
        const p = birthdayAudio.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            if (!isBirthdayScene(activeSceneId)) {
              birthdayAudio.pause();
              try {
                birthdayAudio.currentTime = 0;
              } catch {
                // Ignore
              }
            }
            birthdayAudio.muted = false;
            birthdayUnlocked = true;
          }).catch(() => {
            birthdayAudio.muted = false;
          });
        }
      } catch {
        birthdayAudio.muted = false;
      }
    }

    function syncForScene(nextId, prevId) {
      activeSceneId = nextId || "#opening";
      const wantsBirthday = isBirthdayScene(activeSceneId);
      const wasBirthday = prevId === CAKE_SCENE_ID;
      const token = ++switchToken;

      if (!wantsBirthday && !wasBirthday) {
        // Normal page -> normal page: never restart romantic.mp3; keep cake track stopped
        if (!birthdayAudio.paused) {
          birthdayAudio.pause();
        }
        try {
          birthdayAudio.currentTime = 0;
        } catch {
          // Ignore
        }
        if (!userPaused && !document.hidden && romanticAudio.paused) {
          playTrackSafely(romanticAudio, false);
        } else {
          updateMusicButton();
        }
        return;
      }

      if (wantsBirthday && !wasBirthday) {
        // Entering cake scene: smoothly pause romantic.mp3 before starting Happy Birthday
        clearFadeTimer();
        if (romanticAudio.paused) {
          if (!userPaused && !document.hidden) {
            playTrackSafely(birthdayAudio, true);
          } else {
            updateMusicButton();
          }
          return;
        }

        const startVol = romanticAudio.volume || TARGET_MUSIC_VOLUME;
        let step = 0;
        const steps = 4;
        fadeTimer = setInterval(() => {
          if (token !== switchToken || activeSceneId !== CAKE_SCENE_ID) {
            clearFadeTimer();
            return;
          }
          step += 1;
          romanticAudio.volume = Math.max(0, startVol * (1 - step / steps));
          if (step >= steps) {
            clearFadeTimer();
            romanticAudio.pause();
            romanticAudio.volume = TARGET_MUSIC_VOLUME;
            if (!userPaused && !document.hidden) {
              playTrackSafely(birthdayAudio, true);
            } else {
              updateMusicButton();
            }
          }
        }, 40);
        return;
      }

      if (!wantsBirthday && wasBirthday) {
        // Leaving cake scene: stop birthday song immediately & resume romantic.mp3 from previous time
        clearFadeTimer();
        birthdayAudio.pause();
        try {
          birthdayAudio.currentTime = 0;
        } catch {
          // Ignore
        }
        birthdayAudio.volume = TARGET_MUSIC_VOLUME;
        if (!userPaused && !document.hidden) {
          playTrackSafely(romanticAudio, false);
        } else {
          updateMusicButton();
        }
      }
    }

    function handleFirstGesture(e) {
      if (btn && e && e.target && btn.contains(e.target)) return;
      unlockSecondaryTrackInGesture();
      if (userPaused || document.hidden || fadeTimer) return;
      const targetTrack = isBirthdayScene(activeSceneId) ? birthdayAudio : romanticAudio;
      if (targetTrack.paused || autoplayBlocked) {
        playTrackSafely(targetTrack, isBirthdayScene(activeSceneId) && targetTrack.currentTime === 0);
      }
    }

    document.addEventListener("pointerdown", handleFirstGesture, { passive: true });
    document.addEventListener("keydown", handleFirstGesture, { passive: true });

    if (btn) {
      btn.addEventListener("click", () => {
        clearFadeTimer();
        const targetTrack = isBirthdayScene(activeSceneId) ? birthdayAudio : romanticAudio;
        if (userPaused || (!targetTrack.paused && !autoplayBlocked)) {
          if (userPaused) {
            userPaused = false;
            unlockSecondaryTrackInGesture();
            playTrackSafely(targetTrack, false);
          } else {
            userPaused = true;
            autoplayBlocked = false;
            romanticAudio.pause();
            birthdayAudio.pause();
            if (isBirthdayScene(activeSceneId)) {
              try {
                birthdayAudio.currentTime = 0;
              } catch {
                // Ignore
              }
            }
            updateMusicButton();
          }
        } else {
          userPaused = false;
          unlockSecondaryTrackInGesture();
          playTrackSafely(targetTrack, isBirthdayScene(activeSceneId) && targetTrack.currentTime === 0);
        }
      });
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        wasPlayingBeforeHide = !romanticAudio.paused || !birthdayAudio.paused;
        clearFadeTimer();
        romanticAudio.pause();
        birthdayAudio.pause();
        romanticAudio.volume = TARGET_MUSIC_VOLUME;
        birthdayAudio.volume = TARGET_MUSIC_VOLUME;
        updateMusicButton();
      } else if (wasPlayingBeforeHide && !userPaused) {
        wasPlayingBeforeHide = false;
        const targetTrack = isBirthdayScene(activeSceneId) ? birthdayAudio : romanticAudio;
        playTrackSafely(targetTrack, false);
      }
    });

    musicController = {
      syncForScene,
      getState: () => ({
        activeSceneId,
        userPaused,
        autoplayBlocked,
        romanticPlaying: !romanticAudio.paused,
        birthdayPlaying: !birthdayAudio.paused,
        romanticTime: romanticAudio.currentTime,
        birthdayTime: birthdayAudio.currentTime,
        romanticSrc: romanticAudio.getAttribute("src"),
        birthdaySrc: birthdayAudio.getAttribute("src")
      }),
      romanticAudio,
      birthdayAudio
    };

    window.__musicController = musicController;
    syncForScene(activeSceneId, null);
    return musicController;
  }

  /* ==========================================================================
     13. FULL-SCREEN SLIDE DECK ENGINE & NAVIGATION DOTS (ZERO PAGE SCROLL)
     ========================================================================== */
  let deckInitialized = false;
  let currentSlideId = "#opening";
  let slideAutoTimer = null;

  function ensureBdayRevealHearts() {
    const layer = document.getElementById("bdayHeartsLayer");
    if (!layer || layer.children.length > 0) return;
    const total = prefersReducedMotion ? 6 : isLowPerf ? 12 : 20;
    const frag = document.createDocumentFragment();
    for (let i = 0; i < total; i++) {
      const heart = document.createElement("span");
      const isWhite = i % 2 === 0;
      heart.className = `bday-float-heart ${isWhite ? "bday-float-heart--white" : "bday-float-heart--pink"}`;
      heart.textContent = isWhite ? "🤍" : "💗";
      heart.style.left = `${(i * 5.1 + 4) % 94}%`;
      heart.style.fontSize = `${14 + (i % 4) * 4}px`;
      heart.style.setProperty("--dur", `${3.8 + (i % 4) * 0.9}s`);
      heart.style.setProperty("--delay", `${-(i * 0.45)}s`);
      heart.style.setProperty("--drift", `${(i % 2 === 0 ? 1 : -1) * (12 + (i % 3) * 8)}px`);
      frag.appendChild(heart);
    }
    layer.appendChild(frag);
  }

  function cancelSlideAuto() {
    if (slideAutoTimer) {
      clearTimeout(slideAutoTimer);
      slideAutoTimer = null;
    }
  }

  function goToSlide(targetSelector, options = {}) {
    const id = targetSelector && targetSelector.startsWith("#") ? targetSelector : `#${targetSelector}`;
    const nextEl = document.querySelector(id);
    if (!nextEl) return;

    cancelSlideAuto();

    const prevId = currentSlideId;
    const prevEl = prevId && prevId !== id ? document.querySelector(prevId) : null;
    currentSlideId = id;

    if (id !== "#opening") {
      document.body.classList.remove("is-locked");
      initScrollObservers();
    }

    if (musicController) {
      musicController.syncForScene(id, prevId);
    }

    const navDots = document.getElementById("sectionNavDots");
    if (navDots) {
      navDots.classList.toggle("is-visible", id !== "#opening");
      navDots.querySelectorAll(".nav-dot").forEach((dot) => {
        dot.classList.toggle("is-active", dot.dataset.target === id);
      });
    }

    if (prevEl) {
      if (prevId === "#heart-tree" && typeof window.__pauseHeartTree === "function") {
        window.__pauseHeartTree();
      }
      if (prevId === "#finale" && typeof window.__setFinaleCanvasActive === "function") {
        window.__setFinaleCanvasActive(false);
      }

      prevEl.classList.remove("is-slide-active");
      if (!options.immediate && !prefersReducedMotion) {
        prevEl.classList.add("is-slide-leaving");
        setTimeout(() => {
          prevEl.classList.remove("is-slide-leaving");
        }, 560);
      } else {
        prevEl.classList.remove("is-slide-leaving");
      }
    }

    nextEl.hidden = false;
    nextEl.classList.remove("is-slide-leaving");
    const appShell = document.querySelector(".app-shell");
    const expFlow = document.getElementById("experienceFlow");
    if (appShell) {
      appShell.scrollTop = 0;
      appShell.scrollLeft = 0;
    }
    if (expFlow) {
      expFlow.scrollTop = 0;
      expFlow.scrollLeft = 0;
    }
    nextEl.scrollTop = 0;
    nextEl.scrollLeft = 0;
    nextEl.querySelectorAll(".reveal-on-scroll").forEach((el) => el.classList.remove("is-visible"));
    nextEl.classList.add("is-slide-active");
    requestAnimationFrame(() => {
      nextEl.querySelectorAll(".reveal-on-scroll").forEach((el) => el.classList.add("is-visible"));
    });

    if (id === "#bow-scene") {
      if (typeof window.__activateBowSlide === "function") {
        window.__activateBowSlide();
      }
    } else if (id === "#bday-reveal") {
      ensureBdayRevealHearts();
      nextEl.classList.remove("is-revealed");
      void nextEl.offsetWidth;
      requestAnimationFrame(() => {
        nextEl.classList.add("is-revealed");
      });
      if (!prefersReducedMotion) {
        slideAutoTimer = setTimeout(() => {
          if (currentSlideId === "#bday-reveal") goToSlide("#heart-tree");
        }, 2700);
      }
    } else if (id === "#heart-tree") {
      requestAnimationFrame(() => {
        if (typeof window.__startHeartTree === "function") {
          window.__startHeartTree();
        }
      });
      if (!prefersReducedMotion) {
        slideAutoTimer = setTimeout(() => {
          if (currentSlideId === "#heart-tree") goToSlide("#cake");
        }, 5200);
      }
    } else if (id === "#cake") {
      requestAnimationFrame(() => {
        if (typeof window.__startCakeBuild === "function") {
          window.__startCakeBuild();
        }
      });
    } else if (id === "#letter") {
      if (typeof startLetterTypingFn === "function") {
        startLetterTypingFn();
      }
    } else if (id === "#countdown") {
      if (!prefersReducedMotion) {
        slideAutoTimer = setTimeout(() => {
          if (currentSlideId === "#countdown") goToSlide("#finale");
        }, 4500);
      }
    } else if (id === "#finale") {
      nextEl.classList.add("is-revealed");
      if (typeof window.__setFinaleCanvasActive === "function") {
        requestAnimationFrame(() => window.__setFinaleCanvasActive(true));
      }
    }
  }

  window.__goToSlide = goToSlide;
  window.__cancelSlideAuto = cancelSlideAuto;
  window.__scheduleCakeNext = () => {
    if (prefersReducedMotion || currentSlideId !== "#cake") return;
    cancelSlideAuto();
    slideAutoTimer = setTimeout(() => {
      if (currentSlideId === "#cake") goToSlide("#reasons");
    }, 2800);
  };

  function revealVisibleSections() {
    const active = document.querySelector(".story-section.is-slide-active");
    if (!active) return;
    active.querySelectorAll(".reveal-on-scroll").forEach((el) => el.classList.add("is-visible"));
  }

  function initScrollObservers() {
    if (deckInitialized) return;
    deckInitialized = true;

    const navDots = Array.from(document.querySelectorAll(".nav-dot"));
    navDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        if (dot.dataset.target) {
          goToSlide(dot.dataset.target);
        }
      });
    });

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-next-slide], a.scroll-cue[href^='#']");
      if (!trigger) return;
      const target = trigger.getAttribute("data-next-slide") || trigger.getAttribute("href");
      if (target && target.startsWith("#")) {
        e.preventDefault();
        goToSlide(target);
      }
    });

    revealVisibleSections();
  }

  /* ==========================================================================
     BOOT
     ========================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    initAmbientAndOpeningFx();
    initEnvelopeOpening();
    initScrollObservers();
    initBowAndArrow();
    initHeartTree();
    initSpecialReasons();
    initFlowerGarden();
    initLoveLetter();
    initBirthdayCake();
    initCountdown();
    initFinale();
    initBackgroundMusic();
  });
})();
