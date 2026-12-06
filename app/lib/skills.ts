/**
 * The one skills list. The Stack section renders it grouped; the JSON-LD
 * `knowsAbout` reads it flattened.
 *
 * There used to be a second, flat list in PortfolioContent (editable in a
 * since-removed admin panel). The two drifted apart — Swift was in one and not the other —
 * so the flat one was removed. Edit skills here, in code, and only here.
 *
 * Rule: list only what you would take questions on in an interview. The list
 * matches the résumé's, minus Swift: FootyTracker's Swift is AI-assisted, as
 * its copy says. Java, Bash, FastAPI, MySQL, Nginx and Linux were removed on
 * 6 Dec 2026 for the same reason. Do not reintroduce them.
 */
export type SkillCategory = { label: string; skills: string[] };

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    label: "Languages",
    skills: ["TypeScript", "JavaScript (ES6+)", "Python", "SQL"],
  },
  {
    label: "Frontend",
    skills: [
      "React",
      "Next.js (App Router, RSC)",
      "React Native (Expo)",
      "Tailwind CSS",
      "HTML5/CSS3",
    ],
  },
  {
    label: "Backend",
    skills: [
      "Node.js",
      "REST API design",
      "PostgreSQL (Neon)",
      "Prisma ORM",
      "Custom session auth",
    ],
  },
  {
    label: "Tools",
    skills: [
      "Git/GitHub",
      "GitHub Actions (CI/CD)",
      "Vercel",
      "Docker",
      "Sentry",
      "Vitest",
      "Claude Code (daily use)",
    ],
  },
];

export const ALL_SKILLS: string[] = SKILL_CATEGORIES.flatMap((c) => c.skills);
