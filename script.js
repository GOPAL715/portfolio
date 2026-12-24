/* script.js: all interactive behavior for the portfolio. Language: JavaScript (browser DOM APIs, no framework). */
(function () {
  "use strict";

  /* ---------- Theme toggle: light or dark mode - JavaScript (DOM, localStorage, View Transitions API) ---------- */
  var themeToggle = document.getElementById("themeToggle");
  var rootEl = document.documentElement;
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var touchOnly = window.matchMedia ? window.matchMedia("(hover: none)").matches : false;
  var themeTransitionId = 0;

  /* Venom cursor effect: swaps the pointer for a symbiote head only when dark mode turns on - JavaScript + CSS */
  var venomCursorTimers = [];
  function stopVenomCursor() {
    venomCursorTimers.forEach(function (id) { clearTimeout(id); });
    venomCursorTimers = [];
    rootEl.classList.remove("venom-cursor-on", "venom-cursor-bite");
  }
  function playVenomCursor(animate) {
    stopVenomCursor();
    rootEl.classList.add("venom-cursor-on");
    if (animate) {
      venomCursorTimers.push(setTimeout(function () { rootEl.classList.add("venom-cursor-bite"); }, 140));
      venomCursorTimers.push(setTimeout(function () { rootEl.classList.remove("venom-cursor-bite"); }, 380));
      venomCursorTimers.push(setTimeout(function () { rootEl.classList.add("venom-cursor-bite"); }, 620));
      venomCursorTimers.push(setTimeout(function () { rootEl.classList.remove("venom-cursor-bite"); }, 860));
    }
    venomCursorTimers.push(setTimeout(function () {
      rootEl.classList.remove("venom-cursor-on", "venom-cursor-bite");
      venomCursorTimers = [];
    }, animate ? 1150 : 900));
  }
  /* Safety cleanup: restore the normal pointer if the tab hides or the window loses focus - JavaScript events */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopVenomCursor();
  });
  window.addEventListener("blur", stopVenomCursor);
  document.addEventListener("mouseleave", stopVenomCursor);
  /* Warm up the cursor images so the first theme click swaps instantly - JavaScript (Image) */
  ["venom-cursor.svg", "venom-cursor-bite.svg"].forEach(function (src) {
    var img = new Image();
    img.src = src;
  });

  /* Keep button label and pressed state in sync with the theme - JavaScript */
  function syncThemeToggle() {
    if (!themeToggle) return;
    var isLight = rootEl.dataset.theme === "light";
    themeToggle.setAttribute("aria-pressed", String(isLight));
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  }

  /* Apply a theme: set the data-theme attribute, save it, refresh the button - JavaScript */
  function applyTheme(next) {
    rootEl.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
    syncThemeToggle();
    movePill(currentActiveLink());
  }

  /* Organic blob polygon: swells fast from the button, writhes with tendrils
     ahead of the front, then settles so the final frame covers the viewport. */
  function venomClipFrames(cx, cy, maxR) {
    var count = 72;
    var steps = 24;
    var frames = [];
    for (var s = 0; s <= steps; s++) {
      var p = s / steps;
      var grow = 1 - Math.pow(1 - p, 1.55);
      var amp = 0.34 * Math.sin(Math.PI * Math.min(1, p * 1.08)) * Math.pow(1 - p, 0.35);
      var coords = [];
      for (var i = 0; i < count; i++) {
        var a = (i / count) * Math.PI * 2;
        var wob = Math.sin(3 * a + 0.9 + p * 6.5) * 0.48 +
                  Math.sin(5 * a - 0.4 - p * 8.3) * 0.3 +
                  Math.sin(8 * a + 1.6 + p * 13.0) * 0.22;
        var fingers = Math.pow(Math.max(0, Math.sin(4 * a + p * 8.2 + 0.7)), 5) * 0.7 +
                      Math.pow(Math.max(0, Math.sin(7 * a - p * 10.5 + 2.1)), 9) * 0.45;
        var r = maxR * grow * (1 + amp * (wob + fingers * (1.15 - p)));
        coords.push((cx + Math.cos(a) * r).toFixed(1) + "px " + (cy + Math.sin(a) * r).toFixed(1) + "px");
      }
      frames.push("polygon(" + coords.join(", ") + ")");
    }
    return frames;
  }

  /* Animate the theme change: generate clip-path shapes and run them with the View Transitions API - JavaScript + CSS */
  function switchTheme(next, event) {
    var pointerType = event && event.pointerType;
    var isPointerClick = !!event && event.detail > 0 && pointerType !== "touch" && !(touchOnly && !pointerType);
    var canAnimate = !(reduceMotion && reduceMotion.matches);
    if (next === "dark") {
      if (isPointerClick) playVenomCursor(canAnimate);
    } else {
      stopVenomCursor();
    }
    if (!document.startViewTransition || !themeToggle || !canAnimate) {
      applyTheme(next);
      return;
    }
    var rect = themeToggle.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var w = window.innerWidth;
    var h = window.innerHeight;
    var far = Math.max(
      Math.hypot(cx, cy),
      Math.hypot(w - cx, cy),
      Math.hypot(cx, h - cy),
      Math.hypot(w - cx, h - cy)
    );
    var frames = venomClipFrames(cx, cy, far * 1.06);
    var id = ++themeTransitionId;
    rootEl.classList.add("theme-venom");
    var transition;
    try {
      transition = document.startViewTransition(function () { applyTheme(next); });
    } catch (e) {
      rootEl.classList.remove("theme-venom");
      applyTheme(next);
      return;
    }
    transition.ready.then(function () {
      var anim = rootEl.animate(
        { clipPath: frames },
        { duration: 1050, easing: "linear", fill: "both", pseudoElement: "::view-transition-new(root)" }
      );
      anim.finished.catch(function () {});
    }).catch(function () {});
    function cleanup() {
      if (id === themeTransitionId) rootEl.classList.remove("theme-venom");
    }
    transition.finished.then(cleanup, cleanup);
  }

  /* Click listener on the theme button - JavaScript event */
  if (themeToggle) {
    themeToggle.addEventListener("click", function (e) {
      switchTheme(rootEl.dataset.theme === "light" ? "dark" : "light", e);
    });
  }
  syncThemeToggle();

  /* ---------- Footer year: writes the current year into the page - JavaScript (Date) ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Mobile nav toggle: opens and closes the hamburger menu - JavaScript (DOM events + ARIA attributes) ---------- */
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

  /* ---------- Scroll-reveal animations - JavaScript (IntersectionObserver API) ---------- */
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

  /* ---------- Skill filter: button clicks hide or show cards by category - JavaScript (DOM events) ---------- */
  wireFilter("[data-skill-filter]", "[data-skill]", "skill");

  /* ---------- Project filter: same helper reused for project categories - JavaScript (DOM events) ---------- */
  wireFilter("[data-project-filter]", "[data-category]", "project");

  /* Shared filter helper - JavaScript (classList, data-* attributes) */
  function wireFilter(btnSelector, cardSelector, kind) {
    var buttons = document.querySelectorAll(btnSelector);
    var cards = document.querySelectorAll(cardSelector);
    if (!buttons.length || !cards.length) return;
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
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
        if (kind === "project") {
          var moreVisible = document.querySelector(".more-projects [data-category]:not(.is-hidden)");
          if (moreVisible) document.querySelector(".more-projects").open = true;
        }
      });
    });
  }

  /* ---------- Active nav link and sliding pill while scrolling - JavaScript (IntersectionObserver + DOM) ---------- */
  var navLinks = document.querySelectorAll("[data-nav]");
  var navPill = document.getElementById("navPill");
  var mobileQuery = window.matchMedia("(max-width: 920px)");

  /* Move the highlight pill onto a link (or hide it on mobile) - JavaScript */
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

  /* Mark one nav link active based on the section in view - JavaScript */
  function setActiveNav(id) {
    var current = null;
    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("nav-active", isActive);
      if (isActive) current = link;
    });
    movePill(current);
  }

  /* Find the link matching the current scroll position - JavaScript */
  function currentActiveLink() {
    return document.querySelector(".main-nav a.nav-active");
  }

  /* Section list and observer: watch each section to update the active link - JavaScript */
  var sections = ["home", "about", "projects", "experience", "skills", "play", "education", "contact"]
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

  /* ---------- Copy email button: copies the address to the clipboard - JavaScript (Clipboard API) ---------- */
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

  /* ---------- Reduced motion helper: checks the visitor's motion preference - JavaScript (matchMedia) ---------- */
  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Hero role typewriter: cycles job titles letter by letter - JavaScript (setTimeout + strings) ---------- */
  var typer = document.getElementById("roleTyper");
  if (typer && !reducedMotion.matches) {
    var phrases = ["Software Developer", "Building ideas into products", "Creating useful experiences"];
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

  /* ---------- Back-to-top button: appears after scrolling and scrolls to top - JavaScript (scroll event + requestAnimationFrame) ---------- */
  var backTop = document.getElementById("backTop");
  var scrollTicking = false;
  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(function () {
      scrollTicking = false;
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

  /* ---------- 3D tilt on cards: mouse movement rotates the card - JavaScript (mousemove + CSS transforms) ---------- */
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

  /* ---------- Cyber-Heist teaser: 60-second puzzle blitz - JavaScript (DOM, setInterval, Math.random) ----------
     The real game validates server-side and never sends/stores the answer,
     this teaser is purely for play, generated and checked in the browser. */
  var gameCard = document.getElementById("gameCard");
  if (gameCard) {
    var el = {
      score: document.getElementById("gameScore"),
      solved: document.getElementById("gameSolved"),
      streak: document.getElementById("gameStreak"),
      clock: document.getElementById("gameClock"),
      bar: document.getElementById("gameTimerBar"),
      type: document.getElementById("gameType"),
      prompt: document.getElementById("gamePrompt"),
      hint: document.getElementById("gameHint"),
      form: document.getElementById("gameForm"),
      answer: document.getElementById("gameAnswer"),
      submit: document.getElementById("gameSubmit"),
      feedback: document.getElementById("gameFeedback"),
      start: document.getElementById("gameStart")
    };
    /* Word bank and game state - JavaScript variables */
    var WORDS = ["JAVA", "CYBER", "SECRET", "PUZZLE", "CIPHER", "HEIST", "SIGNAL", "VECTOR", "MATRIX"];
    var state = { playing: false, timeLeft: 60, timerId: null, score: 0, solved: 0, streak: 0, lastType: "", current: null };

    /* Small helpers: random number, random item, shuffle letters - JavaScript */
    function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    function scramble(s) {
      var guard = 0, out = s;
      while (out === s && guard < 12) {
        var a = s.split("");
        for (var i = a.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1));
          var t = a[i]; a[i] = a[j]; a[j] = t;
        }
        out = a.join("");
        guard++;
      }
      return out;
    }

    /* Puzzle generator: builds one random puzzle of four types - JavaScript (strings, arrays, Math.random) */
    function makePuzzle() {
      var types = ["cipher", "sequence", "anagram", "arithmetic"], type, guard = 0;
      do { type = pick(types); guard++; } while (type === state.lastType && guard < 8);
      state.lastType = type;

      if (type === "cipher") {
        var word = pick(WORDS), shift = rand(2, 8);
        var enc = word.split("").map(function (ch) {
          return String.fromCharCode(((ch.charCodeAt(0) - 65 + shift) % 26) + 65);
        }).join(" ");
        return {
          type: "Cipher · decode the word",
          prompt: enc,
          hint: "Caesar cipher, each letter shifted forward by " + shift + ".",
          answer: word.toLowerCase()
        };
      }
      if (type === "sequence") {
        var kind = rand(0, 2), start = rand(2, 12), terms = [], answer;
        if (kind === 0) {
          var step = rand(2, 9);
          for (var i = 0; i < 4; i++) terms.push(start + i * step);
          answer = String(start + 4 * step);
        } else if (kind === 1) {
          var mult = rand(2, 3), v = start;
          for (var j = 0; j < 4; j++) { terms.push(v); v *= mult; }
          answer = String(v);
        } else {
          for (var k = 0; k < 4; k++) terms.push(start + k * k);
          answer = String(start + 16);
        }
        return { type: "Sequence · what's next?", prompt: terms.join(", ") + ", ?", hint: "Look for steady addition, multiplication, or squares.", answer: answer };
      }
      if (type === "anagram") {
        var w = pick(WORDS);
        return { type: "Anagram · unscramble it", prompt: scramble(w), hint: "Letters are shuffled, think like a hacker.", answer: w.toLowerCase() };
      }
      var a = rand(3, 19), b = rand(3, 14);
      if (rand(0, 1) === 0) {
        return { type: "Arithmetic · missing number", prompt: a + " + ? = " + (a + b), hint: "Simple addition.", answer: String(b) };
      }
      return { type: "Arithmetic · missing number", prompt: b + " × ? = " + (a * b), hint: "Think times tables.", answer: String(a) };
    }

    /* Update the scoreboard numbers and timer bar - JavaScript (DOM) */
    function renderStats() {
      el.score.textContent = String(state.score);
      el.solved.textContent = String(state.solved);
      el.streak.textContent = String(state.streak);
      el.clock.textContent = String(state.timeLeft);
      el.bar.style.width = (state.timeLeft / 60) * 100 + "%";
    }
    /* Show the right or wrong feedback message - JavaScript (DOM + CSS class) */
    function setFeedback(text, kind) {
      el.feedback.textContent = text;
      el.feedback.className = "game-feedback" + (kind ? " " + kind : "");
    }
    /* Load the next puzzle into the page - JavaScript */
    function nextPuzzle() {
      if (!state.playing) return;
      state.current = makePuzzle();
      el.type.textContent = state.current.type;
      el.prompt.textContent = state.current.prompt;
      el.hint.textContent = state.current.hint;
      el.answer.value = "";
      el.answer.focus({ preventScroll: true });
    }
    /* End the round: stop the timer, disable inputs, show the result - JavaScript */
    function endGame() {
      state.playing = false;
      if (state.timerId) clearInterval(state.timerId);
      state.timerId = null;
      el.answer.disabled = true;
      el.submit.disabled = true;
      el.start.disabled = false;
      el.start.textContent = "Play Again (60s Blitz)";
      el.type.textContent = "Blitz complete";
      el.prompt.textContent = state.score + " XP · " + state.solved + " solved";
      el.hint.textContent = "Nice run. The full game adds progression, bosses, duels and tournaments.";
      setFeedback("Time! " + state.solved + " puzzle" + (state.solved === 1 ? "" : "s") + " cracked. Try the live game for the real leaderboard.", "good");
      renderStats();
    }
    /* Start the round: reset state, enable inputs, run a one-second countdown - JavaScript (setInterval) */
    function startGame() {
      state.playing = true; state.timeLeft = 60; state.score = 0; state.solved = 0; state.streak = 0; state.lastType = "";
      el.answer.disabled = false;
      el.submit.disabled = false;
      el.start.disabled = true;
      el.start.textContent = "Blitz running…";
      renderStats();
      nextPuzzle();
      setFeedback("Go! Wrong answers reset your streak. Streaks pay bonus XP.", null);
      if (state.timerId) clearInterval(state.timerId);
      state.timerId = setInterval(function () {
        state.timeLeft -= 1;
        if (state.timeLeft <= 0) { state.timeLeft = 0; renderStats(); endGame(); return; }
        renderStats();
      }, 1000);
    }

    /* Event listeners: start button and answer form submit - JavaScript */
    el.start.addEventListener("click", startGame);
    el.form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!state.playing || !state.current) return;
      var guess = el.answer.value.trim().toLowerCase();
      if (!guess) return;
      if (guess === state.current.answer) {
        state.streak += 1;
        var gained = 100 + (state.streak - 1) * 25;
        state.score += gained;
        state.solved += 1;
        setFeedback("Solved! +" + gained + " XP" + (state.streak > 1 ? " · streak ×" + state.streak : ""), "good");
        renderStats();
        setTimeout(nextPuzzle, 650);
      } else {
        state.streak = 0;
        setFeedback("Not quite, streak reset. Check the hint and try again.", "bad");
        renderStats();
        gameCard.classList.remove("game-shake");
        void gameCard.offsetWidth; // restart CSS animation
        gameCard.classList.add("game-shake");
        el.answer.select();
      }
    });
    renderStats();
  }

  /* ---------- Contact form: builds a mailto link from the fields - JavaScript (form submit event + encodeURIComponent) ---------- */
  var hireForm = document.getElementById("hireForm");
  if (hireForm) {
    hireForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("hireName").value.trim();
      var email = document.getElementById("hireEmail").value.trim();
      var subject = document.getElementById("hireSubject").value.trim() || "Hello Gopal, from your portfolio";
      var message = document.getElementById("hireMessage").value.trim();
      var body = message + "\n\n" + name + " (" + email + ")";
      var note = document.getElementById("hireNote");
      window.location.href =
        "mailto:gopalgudipati8@gmail.com?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);
      if (note) note.textContent = "Opening your mail app with the message prefilled…";
    });
  }

  /* ---------- GitHub activity strip: live repo list - JavaScript (Fetch API + DOM) ---------- */
  var activityList = document.getElementById("activityList");
  if (activityList && window.fetch) {
    var LANG_COLORS = { Java: "#b07219", TypeScript: "#3178c6", JavaScript: "#e8d44d", HTML: "#e34c26", CSS: "#a074c4", Python: "#3572a5", Shell: "#89e051", Vue: "#41b883" };
    function relativeTime(iso) {
      var secs = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
      if (secs < 3600) return Math.max(1, Math.floor(secs / 60)) + "m ago";
      if (secs < 86400) return Math.floor(secs / 3600) + "h ago";
      var days = Math.floor(secs / 86400);
      if (days < 30) return days + (days === 1 ? " day ago" : " days ago");
      return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    }
    var ctrl = "AbortController" in window ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 6000) : null;
    fetch("https://api.github.com/users/GOPAL715/repos?per_page=30&sort=pushed&direction=desc", { signal: ctrl ? ctrl.signal : undefined })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (repos) {
        if (timer) clearTimeout(timer);
        var fresh = repos.filter(function (repo) { return repo.name !== "GOPAL715" && repo.name !== "demo" && !repo.fork; }).slice(0, 4);
        if (!fresh.length) return;
        activityList.textContent = "";
        fresh.forEach(function (repo) {
          var li = document.createElement("li");
          if (repo.language) {
            var dot = document.createElement("span");
            dot.className = "activity-dot";
            dot.style.background = LANG_COLORS[repo.language] || "#8b949e";
            dot.setAttribute("aria-hidden", "true");
            li.appendChild(dot);
          }
          var a = document.createElement("a");
          a.href = repo.html_url;
          a.target = "_blank";
          a.rel = "noopener";
          a.textContent = repo.name;
          li.appendChild(a);
          li.appendChild(document.createTextNode(" pushed "));
          var time = document.createElement("time");
          time.dateTime = repo.pushed_at;
          time.textContent = relativeTime(repo.pushed_at);
          li.appendChild(time);
          activityList.appendChild(li);
        });
      })
      .catch(function () { /* keep the static fallback items already in the HTML */ });
  }

  /* ---------- Spider-Man companion - JavaScript + inline SVG (requestAnimationFrame, pointer events) ----------
     Spidey starts out hanging in the top-left corner, then webs the pointer
     and swings after the cursor like a little pet, settling just beside it.
     In dark mode his suit swaps to Venom. On touch screens a tap calls him
     over. After a long pause he dozes off. */
  (function initSpideyPet() {
    /* Feature checks: only run on devices with a mouse, pen or touch, and not for reduced motion - JavaScript */
    if (!window.matchMedia) return;
    var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    var coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    if (!finePointer && !coarsePointer) return;
    if (reducedMotion && reducedMotion.matches) return;
    if (!document.createElementNS) return;

    /* SVG helper: create an SVG element with attributes - JavaScript (createElementNS) */
    var NS = "http://www.w3.org/2000/svg";
    function svgEl(tag, attrs) {
      var node = document.createElementNS(NS, tag);
      if (attrs) Object.keys(attrs).forEach(function (k) { node.setAttribute(k, attrs[k]); });
      return node;
    }

    /* Sprite size and resting offset from the cursor - JavaScript constants */
    var SCALE = 2;
    var PIVOT_X = 15;
    var PIVOT_Y = 2;
    var REST_X = -16;
    var REST_Y = 28;
    var MAX_STEP = 12;
    /* Build the SVG sprite: each character of the pixel grid becomes an SVG rect - JavaScript + SVG */
    var PALETTE = { K: "#101116", R: "#e23636", D: "#9e1725", B: "#2c63d9", U: "#1d3d8c", W: "#f8f5ed" };
    var SPRITE = [
      "..............KK....",
      ".............KRRK...",
      ".............KRRK...",
      ".............KBUK...",
      "....KKKKKKKK.KBUK...",
      "...KRRRRRRRRKKBUK...",
      "..KRRRRRRRRRRKBUK...",
      "..KRRWWKRWWKRKBUK...",
      "..KRWWWKRWWWKKBUK...",
      "..KRWWWKRWWWKKBUK...",
      "..KRRWKKRWWKRKBUK...",
      "..KRRRRRRRRRRKBUK...",
      "...KRRRRRRRRKKBUK...",
      "....KKKRRRKKKKBUK...",
      "......KRRRKKBBUK....",
      "....KKRRRRRRBBUUK...",
      "...KBRRRRRRRRBBUUK..",
      "...KBRRRRRRRRBBUUK..",
      "...KBRRRRRRRRBBUUK..",
      "....KBKBBBBKBBUK....",
      "....KKKBBBBKKKK.....",
      ".....KBBBBBBK.......",
      ".....KBBBBBBK.......",
      "....KKBBBBBBKK......",
      "...KRRDKBBKRRDK.....",
      "...KRRDKKKKRRDK....."
    ];

    /* Dozing sprite: a copy of the grid with closed eyes - JavaScript (Array.map + replace) */
    var SPRITE_DOZE = SPRITE.map(function (row, y) {
      if (y === 7 || y === 8 || y === 10) return row.replace(/W/g, "R");
      if (y === 9) return row.replace(/W/g, "D");
      return row;
    });

    /* Venom palette and sprite: black symbiote skin with white eyes, teeth, tongue and chest emblem - JavaScript + SVG */
    var PALETTE_VENOM = { K: "#2b2f3c", V: "#15171f", S: "#3a4053", W: "#f4f7ff", M: "#4a0c1a", T: "#e02d4f" };
    var SPRITE_VENOM = [
      "..............KK....",
      ".............KWWK...",
      ".............KVVK...",
      ".............KSSK...",
      "....KKKKKKKK.KSSK...",
      "...KVVVVVVVVKKSSK...",
      "..KVVVVVVVVVVKSSK...",
      "..KVWWWVWWWWVKSSK...",
      "..KWWWWVWWWWWKSSK...",
      "..KWWWWVWWWWWKSSK...",
      "..KVWWWVWWWWVKSSK...",
      "..KVVWWVWWVVVKSSK...",
      "...KVVMMMMMVKKSSK...",
      "....KKWVWVWVKKSSK...",
      "......KVVTTVKSSK....",
      "....KKVVVVVVSSSSK...",
      "...KSVVVWVWVVSSSK...",
      "...KSVVWWWWVVSSSK...",
      "...KSVVVWVWVVSSSK...",
      "....KSKVVVVKSSSK....",
      "....KKKVVVVKKKK.....",
      ".....KVVVVVVK.......",
      ".....KVVVVVVK.......",
      "....KKVVVVVVKK......",
      "...KVVVKVVKVVVK.....",
      "...KVVVKKKKVVVK....."
    ];

    /* Venom doze: close the eye rows and keep the emblem and tongue - JavaScript (Array.map + replace) */
    var SPRITE_VENOM_DOZE = SPRITE_VENOM.map(function (row, y) {
      if (y >= 7 && y <= 10) return row.replace(/W/g, "V");
      return row;
    });

    function buildSprite(rows, palette) {
      var group = svgEl("g", { class: "spidey-sprite", "shape-rendering": "crispEdges" });
      rows.forEach(function (row, y) {
        var x = 0;
        while (x < row.length) {
          var ch = row.charAt(x);
          if (ch === "." || !palette[ch]) { x++; continue; }
          var start = x;
          while (x < row.length && row.charAt(x) === ch) x++;
          group.appendChild(svgEl("rect", {
            x: ((start - PIVOT_X) * SCALE).toString(),
            y: ((y - PIVOT_Y) * SCALE).toString(),
            width: ((x - start) * SCALE).toString(),
            height: SCALE.toString(),
            fill: palette[ch]
          }));
        }
      });
      return group;
    }

    /* Build one full-screen SVG overlay with web line, splat and rig - JavaScript + SVG DOM */
    var svg = svgEl("svg", { class: "spidey-pet", "aria-hidden": "true", focusable: "false" });
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");

    /* Web line: a shadow path under a light path, both updated every frame - SVG */
    var webShadow = svgEl("path", { class: "spidey-web-shadow", d: "" });
    var webLine = svgEl("path", { class: "spidey-web-line", d: "" });

    /* Splat at the pointer: eight rays plus a center dot, drawn twice for depth - SVG */
    var splat = svgEl("g", { class: "spidey-splat", transform: "translate(0 0)" });
    var splatShadow = svgEl("g", { class: "spidey-splat-shadow" });
    var splatWeb = svgEl("g", { class: "spidey-splat-web" });
    var splatRays = [
      [0, -7.5, 0, 7.5], [-7.5, 0, 7.5, 0],
      [-5.2, -5.2, 5.2, 5.2], [-5.2, 5.2, 5.2, -5.2]
    ];
    splatRays.forEach(function (r) {
      [splatShadow, splatWeb].forEach(function (g) {
        g.appendChild(svgEl("line", { x1: r[0], y1: r[1], x2: r[2], y2: r[3] }));
      });
    });
    splatShadow.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 3.1 }));
    splatWeb.appendChild(svgEl("circle", { cx: 0, cy: 0, r: 1.9 }));
    splat.appendChild(splatShadow);
    splat.appendChild(splatWeb);

    /* Rig: the group that holds the Spidey and Venom skins, poses and z marks, moved every frame - SVG */
    var rig = svgEl("g", { class: "spidey-rig" });
    var skinSpidey = svgEl("g", { class: "spidey-skin spidey-skin-spidey" });
    var poseAwake = buildSprite(SPRITE, PALETTE);
    poseAwake.classList.add("spidey-pose-awake");
    var poseDoze = buildSprite(SPRITE_DOZE, PALETTE);
    poseDoze.classList.add("spidey-pose-doze");
    skinSpidey.appendChild(poseAwake);
    skinSpidey.appendChild(poseDoze);
    var skinVenom = svgEl("g", { class: "spidey-skin spidey-skin-venom" });
    var venomAwake = buildSprite(SPRITE_VENOM, PALETTE_VENOM);
    venomAwake.classList.add("spidey-pose-awake");
    var venomDoze = buildSprite(SPRITE_VENOM_DOZE, PALETTE_VENOM);
    venomDoze.classList.add("spidey-pose-doze");
    skinVenom.appendChild(venomAwake);
    skinVenom.appendChild(venomDoze);
    rig.appendChild(skinSpidey);
    rig.appendChild(skinVenom);
    var zzz = svgEl("g", { class: "spidey-zzz" });
    var z1 = svgEl("text", { x: "-23", y: "-3" });
    z1.textContent = "z";
    var z2 = svgEl("text", { x: "-12", y: "-12" });
    z2.textContent = "z";
    zzz.appendChild(z1);
    zzz.appendChild(z2);
    rig.appendChild(zzz);

    svg.appendChild(webShadow);
    svg.appendChild(webLine);
    svg.appendChild(splat);
    svg.appendChild(rig);
    document.body.appendChild(svg);

    /* Bounds and clamping: keep the whole rotated sprite inside the viewport - JavaScript (math) */
    var LOCAL_BOUNDS = { minX: -26, maxX: 6, minY: -4, maxY: 48 };
    function rotatedExtents(deg) {
      var rad = deg * Math.PI / 180;
      var cos = Math.cos(rad), sin = Math.sin(rad);
      var corners = [
        [LOCAL_BOUNDS.minX, LOCAL_BOUNDS.minY], [LOCAL_BOUNDS.maxX, LOCAL_BOUNDS.minY],
        [LOCAL_BOUNDS.maxX, LOCAL_BOUNDS.maxY], [LOCAL_BOUNDS.minX, LOCAL_BOUNDS.maxY]
      ];
      var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      corners.forEach(function (c) {
        var x = c[0] * cos - c[1] * sin;
        var y = c[0] * sin + c[1] * cos;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      });
      return { minX: minX, maxX: maxX, minY: minY, maxY: maxY };
    }
    function clampGrip(deg, vw, vh) {
      var ext = rotatedExtents(deg);
      var pad = 4;
      var loX = pad - ext.minX, hiX = vw - pad - ext.maxX;
      var loY = pad - ext.minY, hiY = vh - pad - ext.maxY;
      if (loX > hiX) { state.gx = (loX + hiX) / 2; state.vx = 0; }
      else if (state.gx < loX) { state.gx = loX; if (state.vx < 0) state.vx = 0; }
      else if (state.gx > hiX) { state.gx = hiX; if (state.vx > 0) state.vx = 0; }
      if (loY > hiY) { state.gy = (loY + hiY) / 2; state.vy = 0; }
      else if (state.gy < loY) { state.gy = loY; if (state.vy < 0) state.vy = 0; }
      else if (state.gy > hiY) { state.gy = hiY; if (state.vy > 0) state.vy = 0; }
    }
    /* State object: every value the animation needs in one place - JavaScript object */
    var state = {
      shown: false,
      disabled: false,
      dozing: false,
      touch: false,
      touchId: null,
      ax: 0, ay: 0,
      gx: 0, gy: 0, vx: 0, vy: 0,
      angle: 0, calm: 1, pulse: 0, doze: 0,
      lastX: 0, lastY: 0, lastMoveAt: 0,
      lastNow: 0, raf: 0
    };

    /* Wake Spidey from his doze when the pointer moves - JavaScript */
    function wake() {
      state.doze = 0;
      if (state.dozing) {
        state.dozing = false;
        svg.classList.remove("is-dozing");
      }
    }

    /* Start the animation loop once (unless the tab is hidden) - JavaScript (requestAnimationFrame) */
    function ensureLoop() {
      if (state.raf || document.hidden) return;
      state.lastNow = performance.now();
      state.raf = requestAnimationFrame(tick);
    }

    /* Hide the pet and stop the loop - JavaScript */
    function hidePet() {
      if (!state.shown) return;
      state.shown = false;
      svg.classList.remove("is-visible");
      if (state.raf) {
        cancelAnimationFrame(state.raf);
        state.raf = 0;
      }
    }

    /* Move the web anchor to a new point - JavaScript */
    function moveAnchor(x, y) {
      var dx = x - state.lastX, dy = y - state.lastY;
      var dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 0.5) {
        state.ax = x; state.ay = y;
        state.lastX = x; state.lastY = y;
        state.pulse = Math.min(1, state.pulse + Math.min(0.75, dist / 80));
      }
      state.lastMoveAt = performance.now();
      wake();
      ensureLoop();
    }

    /* Pointer handlers: mouse and pen move, touch tap and drag - JavaScript events */
    function onPointerMove(e) {
      if (state.disabled) return;
      if (e.pointerType === "touch") {
        if (e.pointerId !== state.touchId) return;
      } else {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        state.touch = false;
      }
      moveAnchor(e.clientX, e.clientY);
    }

    function onPointerDown(e) {
      if (state.disabled) return;
      if (e.pointerType !== "touch") return;
      state.touchId = e.pointerId;
      state.touch = true;
      moveAnchor(e.clientX, e.clientY);
    }

    function onPointerUp(e) {
      if (e.pointerId === state.touchId) state.touchId = null;
    }

    /* Animation loop: spring motion, web curve, splat and rotation - JavaScript (requestAnimationFrame) + SVG */
    function tick(now) {
      state.raf = 0;
      if (!state.shown || document.hidden) return;
      var dt = Math.min(2.4, Math.max(0.35, (now - state.lastNow) / 16.6667));
      state.lastNow = now;

      var tx = state.ax + REST_X;
      var ty = state.ay + REST_Y;
      var friction = Math.pow(0.74, dt);
      var pull = 0.18 * dt;
      state.vx = (state.vx + (tx - state.gx) * pull) * friction;
      state.vy = (state.vy + (ty - state.gy) * pull) * friction;
      var speed = Math.sqrt(state.vx * state.vx + state.vy * state.vy);
      if (speed > MAX_STEP) {
        var cap = MAX_STEP / speed;
        state.vx *= cap;
        state.vy *= cap;
      }
      state.gx += state.vx * dt;
      state.gy += state.vy * dt;

      var vw = window.innerWidth, vh = window.innerHeight;
      var tiltTarget = Math.max(-28, Math.min(28, -state.vx * 1.45));
      for (var pass = 0; pass < 2; pass++) {
        state.angle += (tiltTarget - state.angle) * Math.min(1, 0.16 * dt);
        clampGrip(state.angle, vw, vh);
      }

      var speedSq = state.vx * state.vx + state.vy * state.vy;
      var idleFor = now - state.lastMoveAt;
      var calmTarget = (idleFor > 200 && speedSq < 0.04) ? 1 : 0;
      state.calm += (calmTarget - state.calm) * Math.min(1, 0.1 * dt);
      state.pulse *= Math.pow(0.88, dt);

      var dozeTarget = (idleFor > 10000 && speedSq < 0.04) ? 1 : 0;
      state.doze += (dozeTarget - state.doze) * Math.min(1, 0.05 * dt);
      var dozingNow = state.doze > 0.5;
      if (dozingNow !== state.dozing) {
        state.dozing = dozingNow;
        svg.classList.toggle("is-dozing", dozingNow);
      }

      var breath = 1 - state.doze * 0.55;
      var sway = state.calm * breath * Math.sin(now * 0.0021) * 2.2;
      var bob = state.calm * Math.sin(now * 0.0021 + 1.3) * 0.8 * (1 + state.doze * 0.4);
      var renderGy = state.gy + bob;

      var mx = (state.ax + state.gx) / 2;
      var my = (state.ay + renderGy) / 2;
      var len = Math.sqrt((state.gx - state.ax) * (state.gx - state.ax) + (renderGy - state.ay) * (renderGy - state.ay)) || 1;
      var nx = -(renderGy - state.ay) / len;
      var ny = (state.gx - state.ax) / len;
      var bend = state.calm * 2.1 * Math.sin(now * 0.0021 + 0.5);
      var cx = mx + nx * bend, cy = my + ny * bend;
      var d = "M" + state.ax.toFixed(1) + " " + state.ay.toFixed(1) +
              " Q" + cx.toFixed(1) + " " + cy.toFixed(1) +
              " " + state.gx.toFixed(1) + " " + renderGy.toFixed(1);
      webShadow.setAttribute("d", d);
      webLine.setAttribute("d", d);

      var splatScale = 0.82 + state.pulse * 0.32;
      splat.setAttribute("transform",
        "translate(" + state.ax.toFixed(1) + " " + state.ay.toFixed(1) + ") scale(" + splatScale.toFixed(3) + ")");
      var splatAlpha = state.touch ? state.pulse * 0.9 : 0.66 + state.pulse * 0.28;
      splat.setAttribute("opacity", splatAlpha.toFixed(2));

      rig.setAttribute("transform",
        "translate(" + state.gx.toFixed(2) + " " + renderGy.toFixed(2) + ") rotate(" + (state.angle + sway).toFixed(2) + ")");
      zzz.setAttribute("transform", "translate(0 " + (Math.sin(now * 0.0025) * 1.4).toFixed(2) + ")");

      state.raf = requestAnimationFrame(tick);
    }

    /* Initial placement: visible right away in the top-left corner - JavaScript */
    // Start visible, hanging in the top-left corner before the pointer moves.
    // On touch screens hang just below the sticky header so the logo stays clear.
    var startNow = performance.now();
    var startAx = 48, startAy = 4;
    if (!finePointer) {
      var siteHeader = document.querySelector(".site-header");
      startAx = 26;
      startAy = siteHeader ? Math.round(siteHeader.getBoundingClientRect().bottom) : 56;
    }
    state.shown = true;
    state.ax = startAx;
    state.ay = startAy;
    state.gx = state.ax + REST_X;
    state.gy = state.ay + REST_Y;
    state.lastX = state.ax;
    state.lastY = state.ay;
    state.lastMoveAt = startNow;
    state.calm = 1;
    clampGrip(0, window.innerWidth, window.innerHeight);
    svg.classList.add("is-visible");
    ensureLoop();

    /* Input listeners: mouse and pen movement, touch tap and drag, reduced motion changes - JavaScript events */
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerUp, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) {
        if (state.raf) { cancelAnimationFrame(state.raf); state.raf = 0; }
      } else if (state.shown) {
        ensureLoop();
      }
    });
    if (reducedMotion && reducedMotion.addEventListener) {
      reducedMotion.addEventListener("change", function (e) {
        if (e.matches) {
          state.disabled = true;
          hidePet();
          svg.remove();
        }
      });
    }
  })();

  /* ---------- PWA service worker: enables offline caching - JavaScript (Service Worker API) ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline cache is progressive enhancement */ });
    });
  }
})();

