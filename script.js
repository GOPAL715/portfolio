/* Gopal Gudipati: portfolio interactions */
(function () {
  "use strict";

  /* ---------- Theme toggle (light / dark) with symbiote spread ---------- */
  var themeToggle = document.getElementById("themeToggle");
  var rootEl = document.documentElement;
  var reduceMotion = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var themeTransitionId = 0;

  function syncThemeToggle() {
    if (!themeToggle) return;
    var isLight = rootEl.dataset.theme === "light";
    themeToggle.setAttribute("aria-pressed", String(isLight));
    themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  }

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

  function switchTheme(next) {
    if (!document.startViewTransition || !themeToggle || (reduceMotion && reduceMotion.matches)) {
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

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      switchTheme(rootEl.dataset.theme === "light" ? "dark" : "light");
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

  /* ---------- Cyber-Heist teaser: 60-second puzzle blitz (client-side demo) ----------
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
    var WORDS = ["JAVA", "CYBER", "SECRET", "PUZZLE", "CIPHER", "HEIST", "SIGNAL", "VECTOR", "MATRIX"];
    var state = { playing: false, timeLeft: 60, timerId: null, score: 0, solved: 0, streak: 0, lastType: "", current: null };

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

    function renderStats() {
      el.score.textContent = String(state.score);
      el.solved.textContent = String(state.solved);
      el.streak.textContent = String(state.streak);
      el.clock.textContent = String(state.timeLeft);
      el.bar.style.width = (state.timeLeft / 60) * 100 + "%";
    }
    function setFeedback(text, kind) {
      el.feedback.textContent = text;
      el.feedback.className = "game-feedback" + (kind ? " " + kind : "");
    }
    function nextPuzzle() {
      if (!state.playing) return;
      state.current = makePuzzle();
      el.type.textContent = state.current.type;
      el.prompt.textContent = state.current.prompt;
      el.hint.textContent = state.current.hint;
      el.answer.value = "";
      el.answer.focus({ preventScroll: true });
    }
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

  /* ---------- Hire-me contact form (mailto composer, no backend) ---------- */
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

  /* ---------- GitHub activity strip (live API, static HTML fallback) ---------- */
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

  /* ---------- PWA service worker ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline cache is progressive enhancement */ });
    });
  }
})();
