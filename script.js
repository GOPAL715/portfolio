/* Gopal Gudipati: portfolio interactions */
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

  var sections = ["home", "projects", "experience", "skills", "about", "play", "education", "contact"]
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

  /* ---------- Command palette (Ctrl/Cmd+K) ---------- */
  var palette = document.getElementById("palette");
  var paletteBtn = document.getElementById("paletteBtn");
  var paletteInput = document.getElementById("paletteInput");
  var paletteList = document.getElementById("paletteList");
  if (palette && paletteInput && paletteList) {
    var COMMANDS = [
      { label: "Go to Projects", hint: "Section", href: "#projects" },
      { label: "Go to Experience", hint: "Section", href: "#experience" },
      { label: "Go to Skills", hint: "Section", href: "#skills" },
      { label: "Go to About", hint: "Section", href: "#about" },
      { label: "Play the Cyber-Heist teaser", hint: "Section", href: "#play" },
      { label: "Go to Education", hint: "Section", href: "#education" },
      { label: "Go to Contact", hint: "Section", href: "#contact" },
      { label: "Cyber-Heist case study", hint: "Case study", href: "case-study.html?project=cyber-heist" },
      { label: "StayNest case study", hint: "Case study", href: "case-study.html?project=staynest" },
      { label: "Smart Todo case study", hint: "Case study", href: "case-study.html?project=smart-todo" },
      { label: "AI FitTrack case study", hint: "Case study", href: "case-study.html?project=fittrack" },
      { label: "Writing index", hint: "Article", href: "writing.html" },
      { label: "Writing: the puzzle engine deep dive", hint: "Article", href: "writing-puzzle-engine.html" },
      { label: "Writing: the database scheduler deep dive", hint: "Article", href: "writing-db-scheduler.html" },
      { label: "Cyber-Heist live demo", hint: "External", href: "https://cyber-heist-nine.vercel.app", external: true },
      { label: "StayNest live demo", hint: "External", href: "https://stay-nest-delta.vercel.app", external: true },
      { label: "Smart Todo live demo", hint: "External", href: "https://smart-todo-murex.vercel.app", external: true },
      { label: "AI FitTrack live demo", hint: "External", href: "https://fitness-tracker-sepia-nine.vercel.app", external: true },
      { label: "Air Pollution live demo", hint: "External", href: "https://smart-air-pollution-detection.onrender.com", external: true },
      { label: "GitHub profile", hint: "External", href: "https://github.com/GOPAL715", external: true },
      { label: "LinkedIn profile", hint: "External", href: "https://www.linkedin.com/in/v-s-s-s-gopal-gudipati/", external: true },
      { label: "Email Gopal", hint: "Email", href: "mailto:gopalgudipati8@gmail.com" },
      { label: "Download resume PDF", hint: "File", href: "Gopal-Gudipati-Resume.pdf", download: "Gopal-Gudipati-Resume.pdf" },
      { label: "Toggle light/dark theme", hint: "Action", action: "theme" }
    ];
    var activeIndex = 0;
    var visibleCommands = COMMANDS.slice();
    var lastFocus = null;

    function renderPalette(filter) {
      var q = (filter || "").trim().toLowerCase();
      visibleCommands = COMMANDS.filter(function (c) {
        return !q || (c.label + " " + c.hint).toLowerCase().indexOf(q) !== -1;
      });
      activeIndex = 0;
      paletteList.textContent = "";
      if (!visibleCommands.length) {
        var empty = document.createElement("li");
        empty.className = "palette-empty";
        empty.textContent = "No matches. Try \"projects\", \"demo\" or \"contact\".";
        paletteList.appendChild(empty);
        return;
      }
      visibleCommands.forEach(function (cmd, i) {
        var li = document.createElement("li");
        li.className = "palette-item" + (i === activeIndex ? " active" : "");
        var a = document.createElement("a");
        a.href = cmd.href || "#";
        a.textContent = cmd.label;
        if (cmd.external) { a.target = "_blank"; a.rel = "noopener"; }
        if (cmd.download) a.download = cmd.download;
        var hint = document.createElement("span");
        hint.className = "palette-hint";
        hint.textContent = cmd.hint;
        a.appendChild(hint);
        a.addEventListener("mouseenter", function () { setActive(i); });
        a.addEventListener("click", function (e) {
          if (cmd.action === "theme") {
            e.preventDefault();
            closePalette();
            if (themeToggle) themeToggle.click();
          } else {
            closePalette();
          }
        });
        li.appendChild(a);
        paletteList.appendChild(li);
      });
    }
    function setActive(i) {
      if (!visibleCommands.length) return;
      activeIndex = (i + visibleCommands.length) % visibleCommands.length;
      paletteList.querySelectorAll(".palette-item").forEach(function (li, j) {
        li.classList.toggle("active", j === activeIndex);
      });
      var activeEl = paletteList.querySelectorAll(".palette-item")[activeIndex];
      if (activeEl) activeEl.scrollIntoView({ block: "nearest" });
    }
    function activateCurrent() {
      var cmd = visibleCommands[activeIndex];
      if (!cmd) return;
      if (cmd.action === "theme") {
        closePalette();
        if (themeToggle) themeToggle.click();
        return;
      }
      closePalette();
      if (cmd.external) {
        window.open(cmd.href, "_blank", "noopener");
      } else if (cmd.download) {
        var a = document.createElement("a");
        a.href = cmd.href;
        a.download = cmd.download;
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        window.location.href = cmd.href;
      }
    }
    function openPalette() {
      lastFocus = document.activeElement;
      palette.hidden = false;
      paletteInput.value = "";
      renderPalette("");
      paletteInput.focus();
    }
    function closePalette() {
      palette.hidden = true;
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    if (paletteBtn) paletteBtn.addEventListener("click", openPalette);
    palette.addEventListener("click", function (e) { if (e.target === palette) closePalette(); });
    paletteInput.addEventListener("input", function () { renderPalette(paletteInput.value); });
    paletteInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(activeIndex + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(activeIndex - 1); }
      else if (e.key === "Enter") { e.preventDefault(); activateCurrent(); }
      else if (e.key === "Escape") { e.preventDefault(); closePalette(); }
    });
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        if (palette.hidden) openPalette(); else closePalette();
      }
    });
  }

  /* ---------- PWA service worker ---------- */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () { /* offline cache is progressive enhancement */ });
    });
  }
})();
