(function () {
  document.querySelectorAll(".record-fold video").forEach(function (video) {
    var panel = video.closest("details");
    if (panel) {
      panel.addEventListener("toggle", function () {
        if (!panel.open) video.pause();
      });
    }
  });

  var root = document.documentElement;
  var button = document.querySelector(".theme-toggle");
  var label = document.querySelector(".toggle-label");

  if (!button || !label) {
    return;
  }

  function setTheme(theme) {
    root.dataset.theme = theme;
    localStorage.setItem("theme", theme);
    var targetTheme = theme === "light" ? "dark" : "light";
    button.setAttribute("aria-label", "Switch to " + targetTheme + " theme");
    label.textContent = targetTheme.charAt(0).toUpperCase() + targetTheme.slice(1);
  }

  setTheme(root.dataset.theme || "dark");

  button.addEventListener("click", function () {
    setTheme(root.dataset.theme === "light" ? "dark" : "light");
  });
})();


// Mark the nav link of the section in view (Publications on the Work page, Contact on the home page)
// and let same-page links glide to their section.
(function () {
  var header = document.querySelector("header");
  var nav = header && header.querySelector("nav");
  if (!nav) {
    return;
  }

  function pageName(path) {
    var name = (path.split("/").pop() || "index").replace(/\.html$/, "");
    return name || "index";
  }

  var here = pageName(location.pathname);
  var spies = [];
  Array.prototype.forEach.call(nav.querySelectorAll('a[href*="#"]'), function (link) {
    var parts = link.getAttribute("href").split("#");
    var target = document.getElementById(parts[1]);
    if (target && pageName(parts[0] || here) === here) {
      spies.push({ link: link, target: target });
    }
  });
  var current = null;
  var pending = false;

  function update() {
    pending = false;
    if (!spies.length) {
      return;
    }
    var top = header.getBoundingClientRect().bottom;
    var line = top + window.innerHeight * 0.3;
    var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    var active = null;
    spies.forEach(function (spy) {
      var box = spy.target.getBoundingClientRect();
      var reached = box.top <= line || (atEnd && box.top < window.innerHeight);
      if (reached && box.bottom > top + 40) {
        active = spy;
      }
    });
    if (active === current) {
      return;
    }
    if (current) {
      current.link.removeAttribute("aria-current");
    }
    current = active;
    nav.classList.toggle("has-location", !!active);
    if (active) {
      active.link.setAttribute("aria-current", "location");
      // On phones the nav scrolls sideways; keep the marked link visible
      var navBox = nav.getBoundingClientRect();
      var linkBox = active.link.getBoundingClientRect();
      if (linkBox.left < navBox.left) {
        nav.scrollLeft -= navBox.left - linkBox.left;
      } else if (linkBox.right > navBox.right) {
        nav.scrollLeft += linkBox.right - navBox.right;
      }
    }
  }

  function schedule() {
    if (!pending) {
      pending = true;
      window.requestAnimationFrame(update);
    }
  }

  // Same-page links glide to their section
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.addEventListener("click", function (event) {
    var link = event.target.closest ? event.target.closest('a[href*="#"]') : null;
    if (!link || link.classList.contains("skip-link") || event.defaultPrevented ||
        event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    var url = new URL(link.href, location.href);
    var target = url.hash && document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target || url.origin !== location.origin || pageName(url.pathname) !== here) {
      return;
    }
    event.preventDefault();
    history.pushState(null, "", url.hash);
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("hashchange", schedule);
  update();
})();
