/**
 * VamoKora — flagship project detail.
 *
 * Commits and release come from the GitHub API; models, handlers and tests come
 * from stats.json, which VamoKora's own CI publishes on every push to main.
 * Nothing in this file may be softened into a claim the code does not support.
 * In particular: the service worker is an OFFLINE FALLBACK, never "offline
 * support" and never "works offline" — it caches nothing, by design.
 */

export type SpecFigure = {
  value: string;
  label: string;
};

/**
 * Every figure that moves with the code. getFootpalLive() refreshes them once
 * a day. The fallback is what renders when that fetch fails: exact values for
 * commits and release as of 6 Nov 2026, and floors for the rest, so
 * the page never shows an empty, zero, or overstated figure.
 */
export type FootpalLive = {
  release: string;
  commits: string;
  models: string;
  routeFiles: string;
  handlers: string;
  testFiles: string;
  testBlocks: string;
};

export const footpalLiveFallback: FootpalLive = {
  // From VamoKora's stats branch and git history on 6 Nov 2026 (v2.182.0):
  // 34 models, 124 route files, 167 handlers, 188 test files, 2,225 test blocks.
  release: "v2.182.0",
  commits: "1,253",
  models: "30+",
  routeFiles: "120+",
  handlers: "160+",
  testFiles: "180+",
  testBlocks: "2,200+",
};

/**
 * Hero headline, derived from the same live counts as the spec block so the
 * two can never disagree again. The previous headline was typed by hand in
 * content/portfolio-content.json and went stale (27/109/175 vs the live
 * 31/145/1305), which is exactly the class of bug this file exists to prevent.
 *
 * Floors carry a "+" ("25+"); the plus is stripped for the headline's grammar
 * ("25-model"), which can only understate — never overstate — the figure.
 */
export function footpalHeroHeadline(live: FootpalLive): string {
  const count = (value: string) => value.replace("+", "");
  return (
    `VamoKora runs on a ${count(live.models)}-model Postgres schema, ` +
    `${count(live.handlers)} HTTP handlers, and ${count(live.testBlocks)} test blocks.`
  );
}

/**
 * Verified counts, rendered as static text — never animated up from a zero
 * state. The previous stat row derived its number from an animation's starting
 * value and shipped a literal "0+" whenever that animation didn't run.
 */
export function footpalSpec(live: FootpalLive): SpecFigure[] {
  return [
    { value: live.models, label: "Postgres models" },
    {
      value: live.handlers,
      label: `HTTP handlers across ${live.routeFiles} route files`,
    },
    {
      value: live.testBlocks,
      label: `test blocks across ${live.testFiles} test files`,
    },
    { value: live.commits, label: "commits" },
    { value: live.release, label: "current release" },
  ];
}

/**
 * Hero strip. Deliberately carries only what the headline and subheadline do
 * not already say — the release state, not the counts.
 */
export function footpalRelease(live: FootpalLive): SpecFigure[] {
  return [
    { value: live.release, label: "current release" },
    { value: live.commits, label: "commits" },
    { value: "Jun 2026", label: "building since" },
  ];
}

export const footpalStack = [
  "Next.js 16",
  "TypeScript",
  "PostgreSQL (Neon)",
  "Prisma",
  "Expo (React Native)",
  "Web Push",
  "Sentry",
  "Vercel",
];

export type Decision = {
  /** Leads with what was built. Never a problem statement or a characterization. */
  title: string;
  body: string;
  /** What the choice cost. The page's argument is that every decision has one. */
  tradeoff: string;
};

/**
 * Order matters: the first three are featured as cards. Lead with the measured
 * result. Session auth sits just outside the top three because "wrote my own
 * auth" reads as a red flag before the reasoning is seen.
 */
export const footpalDecisions: Decision[] = [
  {
    title: "Batched the game page's reads, cutting load from ~3.3s to ~1.1s",
    body: "Collapsed 8 sequential Prisma reads into one parallel fetch and moved stats computation off first paint, then added three indexes after EXPLAIN showed sequential scans.",
    tradeoff:
      "Measured by hand on the heaviest crew game. There is no benchmark harness, so this is a point measurement, not continuous tracking.",
  },
  {
    title: "Man-of-the-match awards that fire exactly once",
    body: "The award can be triggered by the final vote or by a fallback cron. Both paths run one conditional update guarded on a null timestamp, and the affected-row count decides which trigger won.",
    tradeoff:
      "The guarantee lives in one UPDATE's WHERE clause and its affected-row count, so it holds only as long as that stays a single statement.",
  },
  {
    title: "Crew-scoped isolation enforced in the application layer",
    body: "Independent crews share one database. Access is gated by explicit guard functions — canAccessGame, canManageGame, getUserCrew — invoked per route.",
    tradeoff:
      "No Postgres RLS and no Prisma middleware. Isolation depends on each crew-scoped route calling a guard, and nothing underneath catches one that skips it.",
  },
  {
    title: "Session auth written from scratch, no auth library",
    body: "The cookie carries the plaintext token; the database stores only the SHA-256 hash. Sessions are per-device. A three-tier resolution path — Session row, then legacy hash column, then legacy plaintext — migrated existing accounts on read, without logging anyone out.",
    tradeoff: "Three lookup paths to maintain instead of one.",
  },
  {
    title: "Kickoff times resolved to UTC without a date library",
    body: "Crew-local kickoff times resolve to UTC instants through Intl.DateTimeFormat.formatToParts, so daylight-saving shifts land on the right instant. package.json contains zero date libraries.",
    tradeoff:
      "The conversion logic is mine rather than a library's, including the DST transition days when a local time either does not exist or happens twice.",
  },
  {
    title: "Hand-written service worker serving a branded offline page",
    body: "The service worker is written by hand rather than generated. It serves a branded offline page in place of the browser's error screen. It does not cache pages, API responses, or app JS.",
    tradeoff:
      "Deliberate. Caching rosters and costs would show people stale information, so there is no cached app to fall back on — offline gets a clear page, not a working one.",
  },
  {
    title: "Ratings and cost settlement as pure, unit-tested modules",
    body: "The rating engine is crew-relative: each stat scales against that crew's best player and decays with absence. The settlement module nets per-game cost shares down to a single balance per player pair. Both are pure functions covered by the test suites.",
    tradeoff:
      "Crew-relative ratings do not compare across crews — the same number means different things in different crews.",
  },
  {
    title: "Every Sentry event through one PII-scrubbing chokepoint",
    body: "All error reporting routes through a single scrubbing function before anything leaves the app.",
    tradeoff:
      "Centralizing the scrubbing means one place to audit, and one place every error path has to keep routing through.",
  },
  {
    title: "Privacy page enforced by the build, not by memory",
    body: "Every outside service the app talks to must be named on the privacy page, or a test fails and CI blocks the merge. Deleting an account scrubs every personal field, and a test fails if a new field is missed.",
    tradeoff:
      "The privacy page is load-bearing now — a copy edit can fail CI.",
  },
  {
    title: "No rating shown until a player has three games",
    body: "A new member's card used to open on a bronze rating with six precise-looking stats taken from position baselines: numbers nobody had voted on, about someone who had not played. Under three games the card now shows who the player is (photo, name, position, shirt number) and no rating, tier or stats, reading \"1 of 3 games\" instead.",
    tradeoff:
      "A newcomer's first card is deliberately less exciting. And it is presentation only: the engine still computes the number, so every surface that shows a rating has to respect the gate.",
  },
  {
    title: "Database migrations can only add, enforced by a test",
    body: "Moving from prisma db push to migrate deploy removed the old safety net: a committed DROP COLUMN would simply run against production. A test now scans every migration and fails on a destructive statement unless the file carries a written exception with its reason.",
    tradeoff:
      "Renames and removals take several steps instead of one, and the scan matches statements it knows, so it guards the common mistakes rather than every possible one.",
  },
];
