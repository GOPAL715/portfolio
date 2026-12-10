/* Gopal Gudipati — portfolio interactions */
(function () {
  "use strict";

  /* ---------- Theme toggle (light / dark) ---------- */
  var themeToggle = document.getElementById("themeToggle");
  function syncThemeToggle() {
    if (!themeToggle) return;
    var isLight = document.documentElement.dataset.theme === "light";
    themeToggle.setAttribute("aria-pressed", String(isLight));
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  }
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
      syncThemeToggle();
      movePill(currentActiveLink());
    });
  }
  syncThemeToggle();

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.getElementById("navToggle");
  var mainNav = document.getElementById("mainNav");
  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var open = mainNav.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    mainNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mainNav.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Scroll-reveal animations ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Skill filter ---------- */
  wireFilter("[data-skill-filter]", "[data-skill]", "skill");

  /* ---------- Project filter ---------- */
  wireFilter("[data-project-filter]", "[data-category]", "project");

  function wireFilter(btnSelector, cardSelector, kind) {
    var buttons = document.querySelectorAll(btnSelector);
    var cards = document.querySelectorAll(cardSelector);
    if (!buttons.length || !cards.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        var filter = btn.getAttribute(
          kind === "skill" ? "data-skill-filter" : "data-project-filter"
        );
        cards.forEach(function (card) {
          var value =
            kind === "skill"
              ? card.getAttribute("data-skill")
              : card.getAttribute("data-category");
          var matches =
            filter === "all" || (value && value.split(" ").indexOf(filter) !== -1);
          card.classList.toggle("is-hidden", !matches);
          if (matches) card.classList.add("visible");
        });
      });
    });
  }

  /* ---------- Active nav link + sliding pill on scroll ---------- */
  var navLinks = document.querySelectorAll("[data-nav]");
  var navPill = document.getElementById("navPill");
  var mobileQuery = window.matchMedia("(max-width: 920px)");

  function movePill(link) {
    if (!navPill) return;
    if (!link || mobileQuery.matches) {
      navPill.classList.remove("visible");
      return;
    }
    navPill.style.left = link.offsetLeft + "px";
    navPill.style.top = link.offsetTop + "px";
    navPill.style.width = link.offsetWidth + "px";
    navPill.style.height = link.offsetHeight + "px";
    navPill.classList.add("visible");
  }

  function setActiveNav(id) {
    var current = null;
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("nav-active", isActive);
      if (isActive) current = link;
    });
    movePill(current);
  }

  function currentActiveLink() {
    return document.querySelector(".main-nav a.nav-active");
  }

  var sections = ["home", "about", "skills", "experience", "projects", "education", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActiveNav(entry.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    sections.forEach(function (s) { sectionObserver.observe(s); });
  }

  /* Pill follows the hovered link, then slides back to the active section */
  navLinks.forEach(function (link) {
    link.addEventListener("mouseenter", function () { movePill(link); });
    link.addEventListener("mouseleave", function () { movePill(currentActiveLink()); });
  });

  /* Keep the pill aligned on resize / after fonts load */
  window.addEventListener("resize", function () { movePill(currentActiveLink()); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { movePill(currentActiveLink()); });
  }
  window.addEventListener("load", function () { movePill(currentActiveLink()); });

  /* ---------- Copy email ---------- */
  var copyBtn = document.getElementById("copyEmail");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var email = "gopalgudipati8@gmail.com";
      function done() {
        copyBtn.textContent = "Copied ✓";
        setTimeout(function () { copyBtn.textContent = "Copy"; }, 2000);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, function () {
          copyBtn.textContent = "Please copy the email link";
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = email;
        document.body.appendChild(ta);
        ta.select();
        var copied = false;
        try { copied = document.execCommand("copy"); } catch (e) { /* noop */ }
        document.body.removeChild(ta);
        if (copied) done();
        else copyBtn.textContent = "Please copy the email link";
      }
    });
  }

  /* ---------- Reduced motion helper ---------- */
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Hero role typewriter ---------- */
  var typer = document.getElementById("roleTyper");
  if (typer && !reducedMotion.matches) {
    var phrases = ["Backend Developer", "Software Developer", "Full-Stack Developer"];
    var phraseIdx = 0;
    var charIdx = phrases[0].length;
    var deleting = false;
    (function tick() {
      var word = phrases[phraseIdx];
      typer.textContent = word.slice(0, charIdx);
      var delay = deleting ? 38 : 72;
      if (!deleting && charIdx === word.length) { delay = 1700; deleting = true; }
      else if (deleting && charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        delay = 320;
      } else {
        charIdx += deleting ? -1 : 1;
      }
      setTimeout(tick, delay);
    })();
  }

  /* ---------- Scroll progress bar + back-to-top button ---------- */
  var progressBar = document.getElementById("scrollProgress");
  var backTop = document.getElementById("backTop");
  var scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      scrollTicking = false;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
      if (progressBar) progressBar.style.width = pct + "%";
      if (backTop) backTop.classList.toggle("show", window.scrollY > 600);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (backTop) {
    backTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
    });
  }

  /* ---------- 3D tilt on cards (fine-pointer devices only) ---------- */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reducedMotion.matches) {
    document.querySelectorAll(".project-card, .skill-card, .mini-card, .edu-card").forEach(function (card) {
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "perspective(900px) rotateX(" + (py * -5).toFixed(2) + "deg) rotateY(" + (px * 5).toFixed(2) + "deg) translateY(-3px)";
      });
      card.addEventListener("mouseleave", function () { card.style.transform = ""; });
    });
  }
})();
