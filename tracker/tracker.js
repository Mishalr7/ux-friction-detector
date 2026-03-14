(function () {
  "use strict";

  /* -----------------------------
     CONFIG
  ----------------------------- */

  const API_BASE = window.UX_FRICTION_API || "http://localhost:3001";
  const WEBSITE_ID = window.UX_FRICTION_WEBSITE_ID || "demo";

  const BATCH_SIZE = 1;   // send immediately
  const FLUSH_MS = 1000;  // flush every second

  console.log("[UXFriction] Tracker loaded");
  console.log("[UXFriction] API:", API_BASE);
  console.log("[UXFriction] Website ID:", WEBSITE_ID);

  /* -----------------------------
     SESSION
  ----------------------------- */

  function guid() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
      const r = (Math.random() * 16) | 0;
      const v = c === "x" ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }

  const sessionId =
    sessionStorage.getItem("ux_friction_sid") || guid();

  sessionStorage.setItem("ux_friction_sid", sessionId);

  console.log("[UXFriction] Session:", sessionId);

  /* -----------------------------
     STATE
  ----------------------------- */

  let queue = [];
  let lastScrollDepth = 0;

  /* -----------------------------
     ELEMENT INFO
  ----------------------------- */

  function isInteractive(el) {
    if (!el || !el.tagName) return false;

    const tag = el.tagName.toLowerCase();
    const role = el.getAttribute?.("role");
    const href = el.getAttribute?.("href");

    if (tag === "button") return true;
    if (tag === "a" && href) return true;
    if (tag === "input" || tag === "select" || tag === "textarea") return true;
    if (role === "button" || role === "link") return true;
    if (el.onclick) return true;

    return false;
  }

  function getElementInfo(el) {
    if (!el)
      return {
        tag: "unknown",
        id: "",
        className: "",
        text: "",
        isInteractive: false,
      };

    return {
      tag: (el.tagName || "").toLowerCase(),
      id: (el.id || "").slice(0, 100),
      className:
        typeof el.className === "string"
          ? el.className.slice(0, 200)
          : "",
      text: (el.textContent || "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 100),
      isInteractive: isInteractive(el),
    };
  }

  /* -----------------------------
     SCROLL DEPTH
  ----------------------------- */

  function getScrollDepth() {
    const doc = document.documentElement;
    const body = document.body;

    const scrollTop =
      window.pageYOffset || doc.scrollTop || body.scrollTop || 0;

    const scrollHeight =
      (doc.scrollHeight || body.scrollHeight) -
      (window.innerHeight || doc.clientHeight);

    if (scrollHeight <= 0) return 0;

    return Math.round((scrollTop / scrollHeight) * 100);
  }

  /* -----------------------------
     EVENT PUSH
  ----------------------------- */

  function push(eventType, payload) {
    const scrollDepth = getScrollDepth();

    const event = {
      type: eventType,
      pageUrl: window.location.href,
      timestamp: new Date().toISOString(),
      scrollDepth: scrollDepth,
      x: payload.x,
      y: payload.y,
      elementTag: payload.elementTag,
      elementId: payload.elementId,
      elementClass: payload.elementClass,
      elementText: payload.elementText,
      isInteractive: payload.isInteractive,
    };

    console.log("[UXFriction] Event:", event);

    queue.push(event);

    if (queue.length >= BATCH_SIZE) flush();
  }

  /* -----------------------------
     SEND EVENTS
  ----------------------------- */

  function flush() {
    if (queue.length === 0) return;

    const batch = queue.splice(0, 50);

    console.log("[UXFriction] Sending batch:", batch);

    fetch(API_BASE + "/api/events/ingest", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        websiteId: WEBSITE_ID,
        sessionId: sessionId,
        events: batch,
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        console.log("[UXFriction] Server response:", data);
      })
      .catch((err) => {
        console.error("[UXFriction] Failed to send events:", err);
      });
  }

  /* -----------------------------
     CLICK TRACKING
  ----------------------------- */

  document.addEventListener(
    "click",
    function (e) {
      const info = getElementInfo(e.target);

      push("click", {
        x: e.clientX,
        y: e.clientY,
        elementTag: info.tag,
        elementId: info.id,
        elementClass: info.className,
        elementText: info.text,
        isInteractive: info.isInteractive,
      });
    },
    { capture: true, passive: true }
  );

  /* -----------------------------
     SCROLL TRACKING
  ----------------------------- */

  window.addEventListener(
    "scroll",
    function () {
      const depth = getScrollDepth();

      if (depth !== lastScrollDepth) {
        lastScrollDepth = depth;

        push("scroll", {
          x: 0,
          y: 0,
          elementTag: "",
          elementId: "",
          elementClass: "",
          elementText: "",
          isInteractive: false,
        });
      }
    },
    { passive: true }
  );

  /* -----------------------------
     MOUSE MOVE TRACKING
  ----------------------------- */

  let lastMove = 0;

  document.addEventListener(
    "mousemove",
    function (e) {
      const now = Date.now();

      if (now - lastMove < 200) return;

      lastMove = now;

      const info = getElementInfo(e.target);

      push("mousemove", {
        x: e.clientX,
        y: e.clientY,
        elementTag: info.tag,
        elementId: info.id,
        elementClass: info.className,
        elementText: info.text,
        isInteractive: info.isInteractive,
      });
    },
    { passive: true }
  );

  /* -----------------------------
     AUTO FLUSH
  ----------------------------- */

  setInterval(flush, FLUSH_MS);

  window.addEventListener("beforeunload", flush);
})();