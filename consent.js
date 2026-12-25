// Cookie consent: ads.js only loads Adsterra when ss_cookie_consent=all.
// Without this banner that gate could never pass, even with real codes.
(function () {
  "use strict";
  var KEY = "ss_cookie_consent";
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    document.dispatchEvent(new CustomEvent("ss-consent", { detail: v }));
  }
  function show() {
    if (get() || document.getElementById("ss-consent")) return;
    var box = document.createElement("div");
    box.id = "ss-consent";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-label", "Cookie consent");
    box.style.cssText = "position:fixed;left:16px;bottom:16px;z-index:9999;max-width:320px;background:#fff;color:#26352a;border:1px solid #e5ddcb;border-radius:14px;padding:16px 18px;box-shadow:0 8px 30px rgba(0,0,0,.15);font:14px/1.5 Georgia,serif";
    box.innerHTML =
      '<p style="margin:0 0 12px">We use cookies to remember your language and, with your permission, to show advertising. See our <a href="/privacy.html" style="color:#b3541e">Privacy Policy</a>.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" data-ss-consent="all" style="background:#b3541e;color:#fff;border:0;border-radius:999px;padding:8px 16px;cursor:pointer;font:inherit">Agree</button>' +
      '<button type="button" data-ss-consent="necessary" style="background:transparent;color:#26352a;border:1px solid #ccc;border-radius:999px;padding:8px 16px;cursor:pointer;font:inherit">Only necessary</button>' +
      "</div>";
    box.addEventListener("click", function (e) {
      var v = e.target && e.target.getAttribute && e.target.getAttribute("data-ss-consent");
      if (!v) return;
      set(v);
      box.remove();
    });
    document.body.appendChild(box);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show);
  else show();
})();
