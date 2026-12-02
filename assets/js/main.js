/* Agroturystyka Giławy — interakcje strony */
(function () {
  "use strict";

  /* --- Rok w stopce --- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* --- Menu mobilne i dropdown --- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");
  var dropdowns = Array.prototype.slice.call(document.querySelectorAll(".nav-dropdown"));

  function closeDropdowns(except) {
    dropdowns.forEach(function (dd) {
      if (dd === except) return;
      dd.classList.remove("open");
      var btn = dd.querySelector(".nav-dropdown-btn");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  dropdowns.forEach(function (dd) {
    var btn = dd.querySelector(".nav-dropdown-btn");
    if (!btn) return;
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      var willOpen = !dd.classList.contains("open");
      closeDropdowns(dd);
      dd.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".nav-dropdown")) closeDropdowns();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDropdowns();
  });

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (!open) closeDropdowns();
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        closeDropdowns();
      });
    });
  }

  /* --- Scroll-safe interaktywne mapy --- */
  var interactiveMaps = Array.prototype.slice.call(document.querySelectorAll(".map-interactive"));
  if (interactiveMaps.length > 0) {
    var isFinePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    function lockAllMaps(except) {
      interactiveMaps.forEach(function (wrap) {
        if (wrap === except) return;
        wrap.classList.remove("is-active");
      });
    }

    interactiveMaps.forEach(function (wrap) {
      var overlay = wrap.querySelector(".map-overlay");
      var lockBtn = wrap.querySelector(".map-lock");
      var iframe = wrap.querySelector("iframe");

      if (overlay) {
        overlay.addEventListener("click", function () {
          lockAllMaps(wrap);
          wrap.classList.add("is-active");
          if (window.posthog && typeof window.posthog.capture === "function") {
            window.posthog.capture("aktywacja_mapy", {
              mapa: iframe ? (iframe.getAttribute("title") || "") : ""
            });
          }
        });
      }

      if (lockBtn) {
        lockBtn.addEventListener("click", function (e) {
          e.stopPropagation();
          wrap.classList.remove("is-active");
        });
      }

      if (isFinePointer) {
        wrap.addEventListener("mouseleave", function () {
          wrap.classList.remove("is-active");
        });
      }
    });

    document.addEventListener("click", function (e) {
      if (!e.target.closest(".map-interactive")) lockAllMaps();
    });
  }

  /* --- Lightbox galerii --- */
  var gallery = document.getElementById("gallery");
  var lb = document.getElementById("lightbox");
  var lbImg = document.getElementById("lbImg");
  var lbClose = document.getElementById("lbClose");
  var lbPrev = document.getElementById("lbPrev");
  var lbNext = document.getElementById("lbNext");

  if (gallery && lb && lbImg) {
    var items = Array.prototype.slice.call(gallery.querySelectorAll(".g-item"));
    var current = 0;

    function show(i) {
      current = (i + items.length) % items.length;
      var link = items[current];
      lbImg.src = link.getAttribute("href");
      lbImg.alt = link.querySelector("img") ? link.querySelector("img").alt : "";
    }
    function open(i) {
      show(i);
      lb.classList.add("open");
      lb.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
    function close() {
      lb.classList.remove("open");
      lb.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    items.forEach(function (link, i) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        open(i);
      });
    });

    if (lbClose) lbClose.addEventListener("click", close);
    if (lbPrev) lbPrev.addEventListener("click", function () { show(current - 1); });
    if (lbNext) lbNext.addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) {
      if (e.target === lb) close();
    });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
    });
  }
})();
