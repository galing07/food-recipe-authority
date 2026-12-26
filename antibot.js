// Saffron & Sage anti-bot (client-side, ads protection only).
// Content is NEVER blocked: search/AI crawlers and all visitors can read every
// page (SEO/GEO safe). This only decides whether Adsterra code may load, so
// bots/headless browsers do not create invalid ad impressions.
// Turnstile (turnstile.js) runs after this human gate, ads only, once a Site
// Key for this domain is configured; crawlers/bots never reach it.
(function () {
  "use strict";
  var ua = navigator.userAgent || "";
  // Known search / AI / social crawlers: allowed to crawl (robots.txt allows
  // them explicitly), but ads must not load for them.
  var CRAWLER = /googlebot|bingbot|duckduckbot|baiduspider|yandexbot|applebot|gptbot|chatgpt-user|claudebot|claude-web|perplexitybot|google-extended|ccbot|facebookexternalhit|twitterbot|linkedinbot|slackbot|telegrambot|whatsapp/i;
  var isCrawler = CRAWLER.test(ua);

  function botScore() {
    if (isCrawler) return 99; // ads off, content untouched
    var s = 0;
    if (navigator.webdriver) s += 4;
    if (/headlesschrome|phantomjs|nightmare|puppeteer|playwright|selenium/i.test(ua)) s += 4;
    if (window.callPhantom || window._phantom || window.__nightmare) s += 4;
    if (!navigator.languages || !navigator.languages.length) s += 2;
    if (!navigator.hardwareConcurrency) s += 1;
    if (screen && (screen.width === 0 || screen.height === 0)) s += 2;
    // Desktop Chrome with zero plugins + no window.chrome is a headless tell;
    // mobile Safari/Firefox legitimately lack these, so only score desktop UA.
    var desktop = !/mobile|android|iphone|ipad/i.test(ua);
    if (desktop && /chrome\//i.test(ua) && !window.chrome) s += 2;
    if (desktop && navigator.plugins && navigator.plugins.length === 0 && /chrome\//i.test(ua)) s += 1;
    return s;
  }

  var score = botScore();
  var started = Date.now();
  var interacted = false;
  var callbacks = [];
  var fired = false;

  function mark() { interacted = true; check(); }
  ["pointerdown", "keydown", "touchstart", "scroll", "mousemove"].forEach(function (ev) {
    window.addEventListener(ev, mark, { passive: true, once: true });
  });
  document.addEventListener("visibilitychange", check);

  // Human = low bot score + page actually visible + (real interaction after a
  // short dwell, or a longer visible dwell for passive readers).
  function human() {
    if (score >= 3) return false;
    if (document.visibilityState && document.visibilityState !== "visible") return false;
    var dwell = Date.now() - started;
    return (interacted && dwell >= 1200) || dwell >= 5000;
  }
  function check() {
    if (fired || !human()) return;
    fired = true;
    window.__ssAdsAllowed = true;
    document.documentElement.setAttribute("data-ads-allowed", "1");
    callbacks.splice(0).forEach(function (cb) { try { cb(); } catch (e) {} });
  }
  var timer = setInterval(function () { check(); if (fired) clearInterval(timer); }, 500);
  setTimeout(function () { clearInterval(timer); }, 120000);

  // Anti-right-click (except form fields / editable text) + image drag block.
  document.addEventListener("contextmenu", function (e) {
    var t = e.target;
    if (t && t.closest && t.closest("input,textarea,select,[contenteditable]")) return;
    e.preventDefault();
  });
  document.addEventListener("dragstart", function (e) {
    if (e.target && /^(IMG|VIDEO)$/.test(e.target.tagName)) e.preventDefault();
  });

  window.__ssBotScore = score;
  window.__ssAdsAllowed = false;
  window.SS_ANTIBOT = {
    score: score,
    isCrawler: isCrawler,
    human: human,
    whenHuman: function (cb) { if (fired) cb(); else callbacks.push(cb); }
  };
})();
