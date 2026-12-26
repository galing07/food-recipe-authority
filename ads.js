// Adsterra loader: consent-gated + anti-bot-gated + Turnstile-gated (when a
// Site Key is configured), lazy, staggered. Loads only real codes from
// config.js. Fail-closed: if antibot.js is missing, the visitor looks like a
// bot/crawler, or Turnstile is configured but not verified, no ad code loads
// (content unaffected). Empty turnstile.siteKey keeps consent+antibot only.
(function () {
  "use strict";
  var c = (window.SITE_CONFIG || {}).adsterra || {};
  var ALIAS = { "in-content": "banner728" };
  var loaded = false;
  function consent() { try { return localStorage.getItem("ss_cookie_consent") === "all"; } catch (e) { return false; } }
  function capOk(kind) {
    try {
      var m = JSON.parse(sessionStorage.getItem("ss_ad_mounts_v1") || "{}");
      if ((m.total || 0) >= 20 || (m[kind] || 0) >= 6) return false;
      m.total = (m.total || 0) + 1; m[kind] = (m[kind] || 0) + 1;
      sessionStorage.setItem("ss_ad_mounts_v1", JSON.stringify(m));
      return true;
    } catch (e) { return true; }
  }
  function inject(el, code) {
    var d = document.createElement("div");
    d.innerHTML = code;
    el.appendChild(d);
    [].slice.call(d.querySelectorAll("script")).forEach(function (old) {
      var s = document.createElement("script");
      [].slice.call(old.attributes).forEach(function (a) { s.setAttribute(a.name, a.value); });
      s.text = old.text;
      old.replaceWith(s);
    });
  }
  function load() {
    if (loaded || !consent()) return;
    if (!window.SS_ANTIBOT) return;
    window.SS_ANTIBOT.whenHuman(function () {
      if (loaded || !consent()) return;
      var siteKey = (((window.SITE_CONFIG || {}).turnstile || {}).siteKey || "").trim();
      if (siteKey) {
        if (!window.SS_TURNSTILE) return; // configured but gate missing: fail-closed
        window.SS_TURNSTILE.whenVerified(mountAll);
      } else mountAll();
    });
  }
  function mountAll() {
      if (loaded || !consent()) return;
      loaded = true;
      var used = {};
      var slots = [].slice.call(document.querySelectorAll("[data-adsterra]"));
      slots.forEach(function (el, i) {
        var raw = el.getAttribute("data-adsterra");
        var kind = ALIAS[raw] || raw;
        var code = c[kind];
        if (!code || used[kind]) return;
        used[kind] = 1;
        var mount = function () { if (capOk(kind)) setTimeout(function () { inject(el, code); }, 600 * i); };
        if ("IntersectionObserver" in window) {
          var io = new IntersectionObserver(function (en) {
            if (en[0].isIntersecting) { io.disconnect(); mount(); }
          }, { rootMargin: "200px" });
          io.observe(el);
        } else mount();
      });
      if (c.socialBar && /\/(recipes|categories|guides)\//.test(location.pathname) && capOk("socialBar")) {
        setTimeout(function () { inject(document.body, c.socialBar); }, 1500);
      }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load); else load();
  document.addEventListener("ss-consent", load);
})();
