/* case-studies.js: case study content and page renderer. Language: JavaScript (plain objects + DOM). */
(function () {
  "use strict";

  /* Content data: each case study is a JavaScript object holding text and arrays only */
  var STUDIES = {
    "cyber-heist": {
      title: "Cyber-Heist",
      headline: "Cyber-Heist: Server-Authoritative Multiplayer Puzzle Game",
      tagline: "How I built a multiplayer puzzle game where the server is the only referee.",
      role: "Solo build: system design, Spring Boot backend, React frontend, game economy",
      stack: ["Java", "Spring Boot", "Spring Security � JWT", "React 19", "TypeScript", "PostgreSQL", "Flyway", "WebSockets", "Tailwind CSS", "Vite"],
      links: [
        { label: "Live Demo", href: "https://cyber-heist-nine.vercel.app" },
        { label: "Code on GitHub", href: "https://github.com/GOPAL715/Cyber-Heist" },
        { label: "Play the teaser", href: "/#play" }
      ],
      article: { label: "Deep dive: the puzzle engine", href: "writing-puzzle-engine.html" },
      stats: [
        ["22", "Phases shipped"],
        ["7", "Puzzle families"],
        ["23", "Missions on the board"]
      ],
      overview: [
        "Cyber-Heist is a cyberpunk browser game that grew through 22 shipped phases: missions, boss fights, a skill tree, shop and inventory, achievements, realtime duels and weekly tournaments.",
        "Every reward decision is made on the server. The client renders state and submits answers; it is never trusted with XP, coins, damage or win conditions. That single constraint shaped the whole architecture."
      ],
      archSummary: "Two applications behind one versioned REST API, with PostgreSQL as the only source of truth.",
      flow: [
        ["React 19 + Vite SPA", "TypeScript, Tailwind CSS, React Router"],
        ["HTTPS / JSON", "One versioned REST API for every client"],
        ["Spring Boot API", "Spring Security and JWT, JPA services, WebSocket duels"],
        ["PostgreSQL", "Flyway migrations, data-access repositories"]
      ],
      decisions: [
        ["Answers are derived, never stored", "A puzzle is a pure function of type, difficulty and a 64-bit seed. Only the seed is persisted, so a database dump or a DevTools session cannot leak answers. Providers must stay deterministic, and contract tests enforce that for every registered type across all difficulties."],
        ["Fail fast at boot", "PuzzleService collects every PuzzleProvider bean into a registry and crashes startup if a declared type has no provider, or if two providers claim the same type. Misconfiguration becomes a deployment error, never a runtime surprise."],
        ["No body, no cheating", "Trust-critical endpoints declare no request body at all, or exactly two fields (puzzle id and answer). There is nowhere for a client to put a fake price, cost, damage value or score."],
        ["Refresh token rotation", "Login issues a short-lived JWT access token plus an opaque refresh token in an HttpOnly cookie; only its SHA-256 hash is stored. Each refresh revokes the presented token and issues a new pair, and logout revokes server-side."]
      ],
      challenges: [
        ["Double-spend races", "Concurrent purchases, submissions and tournament settlements are serialized with one consistent lock order (profile, then progress, then attempt) backed by database unique constraints, so a replayed request pays exactly once. Dedicated concurrency tests fire these races and assert balances move once."],
        ["Boss fights with real stakes", "Three-phase encounters where one wrong answer loses the fight and the entry energy. Damage, rewards and cooldowns live in database tables, and the client submits only a puzzle id and an answer."],
        ["Realtime duels", "Async puzzle duels between friends over WebSockets, with random-opponent matchmaking and presence. REST remains the source of truth and the fallback transport, and the socket layer stays single-instance by design."]
      ],
      outcomes: [
        "22 phases shipped and deployed, with a live public demo",
        "7 puzzle families (cipher, sequence, pattern, logic, timed, anagram, arithmetic) behind one provider contract, validated before reaching players",
        "Contract, concurrency and integration suites guarding payouts, lock ordering and token rotation"
      ]
    },

    "staynest": {
      title: "StayNest",
      headline: "StayNest: Full-Stack Property Rental Platform",
      tagline: "A rental platform with four user roles and separate customer and host applications.",
      role: "Full-stack build: Spring Boot API, two React applications, data model and deployment",
      stack: ["Java 25", "Spring Boot 4", "React 19", "PostgreSQL", "JWT + Spring Security", "TanStack Query", "Tailwind CSS", "Liquibase", "Docker Compose", "JUnit 5 � Mockito"],
      links: [
        { label: "Live Demo", href: "https://stay-nest-delta.vercel.app" },
        { label: "Code on GitHub", href: "https://github.com/GOPAL715/Stay-Nest" }
      ],
      stats: [
        ["4", "User roles, guest to admin"],
        ["2", "Frontend applications"],
        ["JWT", "Server-side authentication"]
      ],
      overview: [
        "StayNest is an Airbnb-style property rental platform with separate customer and admin/host applications, built as a Spring Boot REST API with a React 19 frontend.",
        "The interesting part is authorization: Guests, Hosts, Property Managers and Admins get different capabilities over listings, bookings, availability and moderation, enforced on the server rather than hidden in the UI."
      ],
      archSummary: "A stateless Spring Boot API serving two React applications, persisted in PostgreSQL.",
      flow: [
        ["Customer React app", "Search, listings, bookings (TanStack Query)"],
        ["Admin / host React app", "Listings, availability, moderation"],
        ["Spring Boot 4 API", "Spring Security and JWT, JPA services by role"],
        ["PostgreSQL", "Liquibase migrations, Hibernate mappings"]
      ],
      decisions: [
        ["Role-based access on the server", "Every workflow (listing, booking, availability, moderation) is authorized server-side by role, with JWT authentication via Spring Security. The UI hides what a role cannot do, but the API enforces it regardless."],
        ["Migrations as code", "Liquibase migrations version the PostgreSQL schema instead of relying on auto-DDL, so every environment rebuilds to the same structure deterministically."],
        ["Tested where it matters", "JUnit 5 and Mockito cover service logic and security-sensitive paths, and Docker Compose runs PostgreSQL locally so development matches production storage."]
      ],
      challenges: [
        ["Two apps, one API", "Customer and admin/host frontends share one API contract. Keeping responses consistent for both, including error shapes that TanStack Query can cache and retry around, drove careful DTO design on the backend."],
        ["Booking state", "Availability and booking status have to stay consistent when several guests look at the same property. That consistency is handled in transactional service logic, not with client-side checks."]
      ],
      outcomes: [
        "Live public demo covering customer and host/admin flows",
        "Role-based workflows for four user types, end to end",
        "Containerized local development with Docker Compose and Liquibase migrations"
      ]
    },

    "smart-todo": {
      title: "Smart Todo",
      headline: "Smart Todo: Production Task Management App",
      tagline: "A task app whose reminders work with the browser closed, because a database scheduler fires them every minute.",
      role: "Full-stack build: React frontend, Supabase backend, scheduling architecture, testing",
      stack: ["React 18", "TypeScript", "Tailwind CSS", "Supabase", "PostgreSQL � RLS", "pg_cron Scheduler", "TanStack Query", "PWA", "Vitest � Playwright"],
      links: [
        { label: "Live Demo", href: "https://smart-todo-murex.vercel.app" },
        { label: "Code on GitHub", href: "https://github.com/GOPAL715/Smart-Todo" }
      ],
      article: { label: "Deep dive: the database scheduler", href: "writing-db-scheduler.html" },
      stats: [
        ["628", "Automated tests"],
        ["60s", "Scheduler interval"],
        ["9/9", "Production health checks"]
      ],
      overview: [
        "Smart Todo started as a to-do list and grew into a production task-management platform: authentication, recurring tasks, sharing, tags, subtasks, calendar views and timezone-aware analytics.",
        "The core engineering problem was reliable reminders. Browsers cannot be trusted to stay open, so scheduling moved into PostgreSQL itself."
      ],
      archSummary: "React frontend on Supabase, with the scheduler living inside the database.",
      flow: [
        ["React 18 PWA", "TypeScript, Tailwind CSS, TanStack Query"],
        ["Supabase", "PostgreSQL with row-level security, Auth, Edge Functions"],
        ["pg_cron + pg_net", "Every minute, the database calls the scheduler function"],
        ["process-reminders Edge Function", "Fan-out to in-app, email and optional Web Push notifications"]
      ],
      decisions: [
        ["The database is the scheduler", "pg_cron invokes a PostgreSQL function every minute, which calls a Supabase Edge Function over pg_net using a scheduler token stored in Vault. Due reminders are locked with SELECT ... FOR UPDATE SKIP LOCKED, so concurrent ticks cannot double-notify."],
        ["Server-side state machines", "Task status transitions (PENDING to IN_PROGRESS to COMPLETED or OVERDUE) are enforced by a database trigger, not by trusting the client. Direct API calls hit the same rules as the UI."],
        ["Timezone correctness", "Times are stored in UTC and converted per user timezone (default Asia/Kolkata) at display time. Recurrence generates the next occurrence in the user timezone, including DST-safe handling."],
        ["Cache nothing authenticated", "The PWA precaches the app shell but deliberately never runtime-caches Supabase responses, so cached data from one account can never leak into another account on a shared browser."]
      ],
      challenges: [
        ["Idempotency under a one-minute heartbeat", "The server scheduler and a client-side fallback can both process the same reminder. Exactly-once behaviour comes from row locking and status checks inside the transaction, not from timing luck."],
        ["Sharing without enumeration", "The share_task RPC returns identical responses for registered, unregistered and self shares, so the API cannot be used to discover which email addresses have accounts."]
      ],
      outcomes: [
        "628 automated unit tests plus pgTAP database suites running in CI on every push",
        "Production health checks every 15 minutes against the live database",
        "Installable PWA with an offline shell and optional Web Push notifications"
      ]
    },

    "fittrack": {
      title: "AI FitTrack",
      headline: "AI FitTrack: Fitness & Nutrition Platform",
      tagline: "Fitness tracking down to the set and the food item, with AI coaching that keeps its keys on the server.",
      role: "Full-stack build: React frontend, Spring Boot backend, AI integration, Fitbit sync",
      stack: ["React 18", "TypeScript", "Vite", "Spring Boot 3.3", "Java 21", "PostgreSQL", "Flyway", "JWT Auth", "AI Coach", "Fitbit API", "Docker", "PWA"],
      links: [
        { label: "Live Demo", href: "https://fitness-tracker-sepia-nine.vercel.app" },
        { label: "Code on GitHub", href: "https://github.com/GOPAL715/Fitness-Tracker" }
      ],
      stats: [
        ["0", "AI keys in the browser"],
        ["2", "AI features (scanner, coach)"],
        ["Fitbit", "Health sync built in"]
      ],
      overview: [
        "AI FitTrack tracks training at the individual set level and nutrition at the individual food item level, alongside health metrics, habits and goals, and turns that data into explainable insights and AI-assisted coaching.",
        "The AI features are the interesting engineering constraint: a photo food scanner with portion estimation and a coaching assistant both need a model provider, and none of that may touch the browser."
      ],
      archSummary: "React frontend and Spring Boot backend on PostgreSQL, with every AI call proxied server-side.",
      flow: [
        ["React + TypeScript PWA", "Workout, nutrition, metrics and habits UI"],
        ["Spring Boot API", "JWT auth, AI Coach endpoint, Fitbit sync"],
        ["PostgreSQL", "Flyway migrations, JPA persistence"],
        ["OpenAI-compatible provider", "Called by the backend only, keys never in the browser"]
      ],
      decisions: [
        ["AI keys never reach the browser", "The AI Coach calls an OpenAI-compatible provider only from the backend, so keys, prompts and provider choice stay server-side and can rotate without a frontend release."],
        ["A granular data model", "Workouts are logged per set and meals per food item. That granularity is what makes the analytics and coaching explanations honest, instead of averages over vague totals."],
        ["Versioned schema", "Flyway migrations own the PostgreSQL schema with JPA mappings on top, so the data model evolves explicitly through deployed versions."]
      ],
      challenges: [
        ["Photo scanning uncertainty", "Photo-based food logging estimates portions rather than measuring them, so results are presented with estimation and confidence context instead of false precision."],
        ["Third-party health sync", "Fitbit data is synchronized into the same metrics model as manual entries, which means reconciling units, timestamps and gaps between two sources."]
      ],
      outcomes: [
        "Set-level workout and item-level nutrition tracking in one multi-user platform",
        "AI photo scanner and backend-only AI Coach in production use",
        "Manual and Fitbit-synced health data unified in a single metrics model"
      ]
    }
  };

  /* DOM helpers: create elements and text safely - JavaScript (DOM API) */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function listInto(container, items, builder) {
    items.forEach(function (item) { container.appendChild(builder(item)); });
  }

  /* Routing: read ?project= from the URL and choose a study or the index - JavaScript (URLSearchParams) */
  var key = new URLSearchParams(window.location.search).get("project");
  Object.keys(window.CASE_STUDY_CONTENT || {}).forEach(function (id) {
    if (STUDIES[id]) Object.assign(STUDIES[id], window.CASE_STUDY_CONTENT[id]);
  });
  var study = key ? STUDIES[key] : null;
  var studyWrap = document.getElementById("csStudy");
  var indexWrap = document.getElementById("csIndex");

  if (!study) {
    studyWrap.hidden = true;
    indexWrap.hidden = false;
    document.title = "Case Studies: Gopal Gudipati";
    var grid = document.getElementById("csIndexGrid");
    Object.keys(STUDIES).forEach(function (k) {
      var s = STUDIES[k];
      var card = el("a", "cs-index-card");
      card.href = "case-study.html?project=" + k;
      card.appendChild(el("h3", null, s.title));
      card.appendChild(el("p", null, s.tagline));
      grid.appendChild(card);
    });
    return;
  }

  /* Renderer: fills the HTML skeleton from the chosen study object - JavaScript (DOM) */
  document.title = s_title(study);
  function s_title(s) { return s.headline + " � Gopal Gudipati"; }

  document.getElementById("csTitle").textContent = study.headline;
  document.getElementById("csKicker").textContent = "Case Study: " + study.title;
  document.getElementById("csTagline").textContent = study.tagline;
  document.getElementById("csRole").textContent = study.role;

  var stack = document.getElementById("csStack");
  study.stack.forEach(function (chip) { stack.appendChild(el("li", null, chip)); });

  var links = document.getElementById("csLinks");
  study.links.forEach(function (l) {
    var a = el("a", "btn btn-outline btn-sm", l.label + " ?");
    a.href = l.href;
    if (l.href.indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener"; }
    links.appendChild(a);
  });


  if (study.article) {
    var art = el("a", "btn btn-accent btn-sm", study.article.label + " ?");
    art.href = study.article.href;
    links.insertBefore(art, links.firstChild);
  }

  var overview = document.getElementById("csOverview");
  study.overview.forEach(function (para) { overview.appendChild(el("p", "cs-body", para)); });

  document.getElementById("csExperienceIntro").textContent = study.experienceIntro || "";
  var features = document.getElementById("csFeatures");
  (study.features || []).forEach(function (item, i) {
    var card = el("article", "cs-feature");
    card.appendChild(el("span", "cs-feature-number", String(i + 1).padStart(2, "0")));
    card.appendChild(el("h3", null, item[0]));
    card.appendChild(el("p", null, item[1]));
    features.appendChild(card);
  });

  document.getElementById("csArchSummary").textContent = study.archSummary;
  var flow = document.getElementById("csFlow");
  study.flow.forEach(function (box, i) {
    var b = el("div", "cs-flow-box");
    b.appendChild(el("strong", null, box[0]));
    b.appendChild(el("span", null, box[1]));
    flow.appendChild(b);
  });

  function cardSection(id, items) {
    var wrap = document.getElementById(id);
    items.forEach(function (item) {
      var c = el("article", "cs-card");
      c.appendChild(el("h3", null, item[0]));
      c.appendChild(el("p", null, item[1]));
      wrap.appendChild(c);
    });
  }
  cardSection("csDecisions", study.decisions);
  cardSection("csChallenges", study.challenges);

  var outcomes = document.getElementById("csOutcomes");
  study.outcomes.forEach(function (o) { outcomes.appendChild(el("li", null, o)); });

  var statsWrap = document.getElementById("csStats");
  if (statsWrap && study.stats) {
    study.stats.forEach(function (s) {
      var tile = el("div", "cs-stat");
      tile.appendChild(el("strong", null, s[0]));
      tile.appendChild(el("span", null, s[1]));
      statsWrap.appendChild(tile);
    });
  }

  var footerLinks = document.getElementById("csFooterLinks");
  Object.keys(STUDIES).forEach(function (k) {
    if (k === key) return;
    var a = el("a", "btn btn-outline btn-sm", STUDIES[k].title + " case study ?");
    a.href = "case-study.html?project=" + k;
    footerLinks.appendChild(a);
  });
})();


