/* Case-study copy is based on the project repositories; avoid live metrics that age quickly - JavaScript */
window.CASE_STUDY_CONTENT = {
  "staynest": {
    tagline: "A rental experience connecting guests, hosts and administrators through one platform.",
    overview: [
      "StayNest brings together the different sides of a property rental journey. Guests discover homes and make bookings; hosts create listings and manage availability; administrators review listings and oversee platform operations.",
      "The challenge was to coordinate these workflows across two applications while keeping permissions and business rules on the server. The customer experience and the host/admin portal share one backend and a common data model."
    ],
    stats: [["2", "Connected applications"], ["3", "Core user journeys"], ["1", "Shared backend"]],
    experienceIntro: "A booking involves more than one screen: each participant has a distinct responsibility.",
    features: [
      ["Guests discover and book", "Search by destination, dates and guest count; compare listings and prices; then book instantly or request approval where required."],
      ["Hosts manage properties", "Create a listing in stages, save drafts, manage availability and respond to booking requests in the host portal."],
      ["Administrators review", "Review submitted properties, approve or request changes, and manage users, bookings and platform settings."],
      ["Support along the way", "The project documents notifications, demo payments and an optional AI concierge. Availability depends on deployment configuration."]
    ],
    archSummary: "Both frontends communicate independently with the shared API. The API applies business rules and persists data in PostgreSQL; Redis and external integrations support configured deployments.",
    flow: [["Customer application", "Search, property details, bookings and trips"], ["Host / admin portal", "Listings, calendars, booking and moderation workflows"], ["Shared API", "Authentication, authorization and business rules"], ["PostgreSQL", "Users, listings and booking data; schema migrations"]],
    decisions: [
      ["Permissions at the API", "Different roles have different responsibilities. The backend authorizes sensitive listing, booking and moderation operations instead of relying on hidden UI controls."],
      ["A listing review workflow", "Hosts can prepare drafts and submit them for review. Administrators can approve, reject or request changes before a property becomes searchable."],
      ["Server-controlled payment amounts", "The project documentation describes calculating payment amounts from the booking on the server, supporting idempotent payment operations and a demo mode for local use."],
      ["Versioned database changes", "Liquibase migrations capture schema changes so application environments can evolve with an explicit database history."]
    ],
    challenges: [["One API, two experiences", "Customer and management interfaces need consistent data and error responses while exposing different actions to different users."], ["Booking and availability", "A reservation needs to reflect both property availability and its booking status. The project handles business rules in backend services rather than relying on the browser alone."]],
    outcomes: ["A full-stack rental application covering property discovery, listing management and moderation.", "A shared backend supporting separate customer and host/admin journeys.", "A local Docker setup and documented demo payment flow; third-party integrations depend on configuration."]
  },
  "cyber-heist": {
    tagline: "A cyberpunk puzzle RPG where players solve, progress and compete across solo and multiplayer modes.",
    overview: ["Cyber-Heist combines puzzle solving with an RPG progression loop. Players take on missions and bosses, earn rewards, unlock skills and compete through duels, live rooms and tournaments.", "The central design challenge is fairness: the browser presents the game, but the server generates and judges puzzles and controls rewards. The project also includes mobile application shells around the web experience."],
    stats: [["Solo", "Missions and boss fights"], ["Live", "Rooms and duels"], ["Server", "Puzzle judging and rewards"]],
    experienceIntro: "The same puzzle engine supports several ways to play.",
    features: [["Solve missions", "Take on puzzles, earn experience and coins, and spend resources on skills and equipment."], ["Face bosses", "Progress through multi-phase encounters where successful answers and energy management matter."], ["Play together", "Join live rooms with a code, challenge other players, or compete in weekly tournaments."], ["Track progress", "Achievements, streaks and mastery feedback give players reasons to return and practice."]],
    archSummary: "A React client communicates with the game API. The backend manages puzzle generation and progression, persists data in PostgreSQL, and uses WebSockets for real-time features.",
    flow: [["Web / mobile client", "React interface and mobile shells"], ["Game API", "Puzzle judging, progression and authentication"], ["Real-time layer", "WebSocket-powered multiplayer features"], ["PostgreSQL", "Game state, users and migration history"]],
    decisions: [["Server-side judging", "The server derives a puzzle from its type, difficulty and seed. The client submits an answer instead of declaring its own score or reward."], ["Shared puzzle contract", "Puzzle providers follow a common interface so the game can support different families and validate their registration."], ["Rotating sessions", "A short-lived access token and rotating refresh token support sign-in; the project documents storing a hash of the refresh token server-side."]],
    challenges: [["Protecting progression", "Rewards, energy and outcomes are server-managed, with transactional and concurrency safeguards for competing requests."], ["Multiplayer coordination", "Live rooms and duels add synchronization concerns on top of the single-player puzzle lifecycle."]],
    outcomes: ["A playable puzzle RPG combining missions, progression and multiplayer modes.", "A server-led architecture for judging answers and assigning rewards.", "Web deployment plus Android and iOS project shells; store availability should be checked separately."]
  },
  "smart-todo": {
    tagline: "A task manager designed around planning, recurring work and reminders that run on the server.",
    stack: ["React", "TypeScript", "Supabase", "PostgreSQL", "pg_cron", "Edge Functions", "PWA", "Vitest", "Playwright"],
    overview: ["Smart Todo brings tasks, recurring schedules, calendar views and sharing into one application. Users can plan their work, see upcoming tasks and choose reminder channels.", "Its central challenge is delivering reminders without depending on an open browser. A database scheduler invokes server-side processing, while access policies and application logic protect each user's tasks."],
    stats: [["60 sec", "Scheduler interval"], ["PWA", "Installable app shell"], ["RLS", "Database access policies"]],
    experienceIntro: "From creating a task to keeping track of it later, each feature supports a practical planning workflow.",
    features: [["Plan the work", "Create tasks with priorities, tags, subtasks and dates; see them in day, week and month views."], ["Repeat and share", "Set recurring schedules and share a task with view-only or edit access."], ["Get reminders", "Server-side processing supports in-app reminders, with optional browser push and configured email delivery."], ["Work across timezones", "Times are stored in UTC and presented in each user's timezone; recurring schedules account for local time."]],
    archSummary: "The React app uses Supabase authentication and PostgreSQL. A database schedule invokes a server-side reminder function; delivery channels depend on user and deployment configuration.",
    flow: [["React PWA", "Task, calendar and account screens"], ["Supabase Auth + database", "User identity, task data and row-level policies"], ["Scheduled processing", "pg_cron and pg_net invoke reminder processing"], ["Notifications", "In-app, optional push and configured email"]],
    decisions: [["Server-side scheduling", "A database schedule calls an Edge Function every minute, so due reminders are processed independently of an open browser."], ["Private task data", "PostgreSQL row-level security policies restrict access to task data, including shared-task workflows."], ["Timezone-aware recurrence", "Task times are stored in UTC while recurring schedules use the user's timezone to keep local times meaningful."], ["A privacy-conscious offline shell", "The installable shell is cached, but authenticated API data is not cached offline; task creation is unavailable while offline."]],
    challenges: [["Processing safely", "Repeated or overlapping scheduler runs need safeguards around claiming and processing due reminders."], ["Sharing carefully", "Task owners can grant view or edit access without giving recipients ownership of the task."]],
    outcomes: ["A task manager with recurring tasks, calendar planning and sharing.", "Server-side reminder processing with optional notification channels.", "An installable application with an offline shell and documented offline limitations."]
  },
  "fittrack": {
    tagline: "A fitness and nutrition companion combining detailed tracking with AI-assisted features.",
    overview: ["AI FitTrack brings workouts, food, health metrics and progress into one application. Users can log individual exercise sets and food items, review trends and work towards personal goals.", "The project explores how AI assistance can fit into a health-tracking workflow: provider calls are made by the backend, food-scan results can be corrected by users, and coaching suggestions require review."],
    stats: [["Workouts", "Set-level tracking"], ["Nutrition", "Food-item logging"], ["AI", "Optional assisted features"]],
    experienceIntro: "The product connects day-to-day tracking with longer-term progress.",
    features: [["Train", "Plan workouts, log sets and review exercise history and progress."], ["Log food", "Build meals manually or use the photo scanner when configured; users can correct identified items and portions."], ["Understand progress", "Review metrics, habits and trends, with supported health integrations where configured."], ["Explore coaching", "An AI coach uses user data to provide insights; proposed target changes require user confirmation."]],
    archSummary: "The React application communicates with a Spring Boot API backed by PostgreSQL. AI and health integrations are handled on the server and require their respective configuration.",
    flow: [["React application", "Workouts, meals, goals and progress"], ["Spring Boot API", "Authentication, ownership and application logic"], ["PostgreSQL", "User-scoped tracking data and migrations"], ["Optional services", "AI provider and health integrations"]],
    decisions: [["User-owned data", "The project documents server-side ownership checks that scope health and fitness data to the signed-in account."], ["Backend AI integration", "Provider credentials stay on the server. When no AI provider is configured, the documented fallback and scanning limitations apply."], ["Useful detail, fewer assumptions", "Workout sets and individual foods form the data model; missing nutrition values are presented as not recorded rather than fabricated."], ["User confirmation", "Coach suggestions and proposed changes are reviewed before being applied, according to the project documentation."]],
    challenges: [["Food scanning is an estimate", "A photo cannot precisely measure every ingredient or portion, so the experience lets users review and correct results."], ["Combining health sources", "Manual entries and integration data may differ in units, timestamps or completeness; the project supports per-field source selection."]],
    outcomes: ["A fitness and nutrition application with granular logging and progress views.", "Optional AI-assisted scanning and coaching, subject to provider configuration.", "A web app and mobile project shells; platform distribution and integrations have documented prerequisites."]
  }
};
