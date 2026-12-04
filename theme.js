/* Light / dark theme.
   Loaded in <head> (not deferred) so the right colours apply before first paint.
   Default follows the visitor's system setting; clicking the toggle overrides it
   and the choice is remembered on this device. */
(function () {
  var root = document.documentElement;
  var KEY = "theme";
  var media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function systemTheme() {
    return media && media.matches ? "dark" : "light";
  }
  function label(theme) {
    return theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
  }
  function apply(theme) {
    root.setAttribute("data-theme", theme);
    var buttons = document.querySelectorAll(".theme-toggle");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute("aria-label", label(theme));
      buttons[i].setAttribute("title", label(theme));
    }
  }

  apply(stored() || systemTheme());

  // Follow system changes until the visitor picks a theme themselves.
  if (media) {
    var onChange = function () { if (!stored()) apply(systemTheme()); };
    if (media.addEventListener) media.addEventListener("change", onChange);
    else if (media.addListener) media.addListener(onChange);
  }

  document.addEventListener("DOMContentLoaded", function () {
    apply(root.getAttribute("data-theme"));
  });

  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".theme-toggle");
    if (!btn) return;
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    try { localStorage.setItem(KEY, next); } catch (err) {}
    apply(next);
  });
})();
