// Cloudflare Turnstile gate for Adsterra loading ONLY (SEO-safe).
// Content is never blocked: every visitor and search/AI crawler reads every
// page exactly as before. Turnstile runs only after (1) cookie consent = all,
// (2) antibot.js human gate passed (crawlers/bots never reach it, so the
// widget script never even loads for them), and (3) at least one Adsterra
// code is configured. Verified once per browser session (sessionStorage).
// Widget mode: Managed + appearance "interaction-only" — invisible unless
// Cloudflare decides an interaction is needed.
// Needs Sabira's widget for food-recipe-authority.vercel.app: public Site Key
// in config.js (turnstile.siteKey), Secret Key only in Vercel env
// TURNSTILE_SECRET_KEY (read by /api/turnstile/verify, never in this repo).
// Empty siteKey = Turnstile off, ads keep consent+antibot behavior.
(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {};
  var siteKey = ((cfg.turnstile || {}).siteKey || "").trim();
  var ads = cfg.adsterra || {};
  var hasAds = Object.keys(ads).some(function (k) { return !!ads[k]; });
  var SESSION_KEY = "ss_turnstile_ok_v1";
  var callbacks = [];
  var started = false;
  var done = false;

  function sessionOk() {
    try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch (e) { return false; }
  }
  function consent() {
    try { return localStorage.getItem("ss_cookie_consent") === "all"; } catch (e) { return false; }
  }
  function pass() {
    if (done) return;
    done = true;
    try { sessionStorage.setItem(SESSION_KEY, "1"); } catch (e) {}
    document.documentElement.setAttribute("data-turnstile", "ok");
    callbacks.splice(0).forEach(function (cb) { try { cb(); } catch (e) {} });
  }

  window.SS_TURNSTILE = {
    enabled: !!siteKey,
    verified: function () { return !siteKey || done || sessionOk(); },
    whenVerified: function (cb) {
      if (!siteKey || done || sessionOk()) { cb(); return; }
      callbacks.push(cb);
      maybeStart();
    }
  };

  if (!siteKey) return; // off until Sabira supplies the Site Key
  if (sessionOk()) { done = true; return; }

  function maybeStart() {
    if (started || done || !hasAds || !consent() || !window.SS_ANTIBOT) return;
    window.SS_ANTIBOT.whenHuman(start);
  }

  function start() {
    if (started || done || !consent()) return;
    started = true;
    var box = document.createElement("div");
    box.id = "ss-turnstile";
    box.setAttribute("aria-label", "Human verification for advertising");
    box.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:9998";
    document.body.appendChild(box);

    var settled = false;
    function fail() { // fail-closed for ads only; content untouched
      if (settled) return;
      settled = true;
      box.remove();
      document.documentElement.setAttribute("data-turnstile", "failed");
    }
    var timer = setTimeout(fail, 20000);

    function render() {
      if (!window.turnstile) return fail();
      try {
        window.turnstile.render(box, {
          sitekey: siteKey,
          appearance: "interaction-only",
          action: "adsterra-gate",
          callback: function (token) {
            fetch("/api/turnstile/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ token: token })
            }).then(function (r) { return r.json(); }).then(function (d) {
              clearTimeout(timer);
              if (d && d.success) { settled = true; box.remove(); pass(); }
              else fail();
            }).catch(function () { clearTimeout(timer); fail(); });
          },
          "error-callback": function () { clearTimeout(timer); fail(); },
          "expired-callback": function () { /* token unused yet; widget re-issues */ }
        });
      } catch (e) { clearTimeout(timer); fail(); }
    }

    if (window.turnstile) render();
    else {
      var s = document.createElement("script");
      s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      s.async = true;
      s.onload = render;
      s.onerror = function () { clearTimeout(timer); fail(); };
      document.head.appendChild(s);
    }
  }

  document.addEventListener("ss-consent", maybeStart);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", maybeStart);
  else maybeStart();
})();
