# Teja Ramidi — Personal Developer Portfolio

A dark, cinematic developer portfolio built for **Teja Ramidi** (AI & Machine Learning Engineer), featuring a Loki-inspired emerald & forest-black design system, a custom **TR** monogram, a procedural Three.js **"Emerald Core"** sculpture, an interactive **PhysioGraph** physiological graph explorer, project case studies, and live public GitHub telemetry.

---

## Technology Stack

- **Framework:** React 19 + TypeScript (strict mode) + Vite
- **Styling:** Tailwind CSS v4 + centralized CSS custom properties (`src/styles/tokens.css`)
- **Motion:** Framer Motion + Lenis smooth scrolling (with `prefers-reduced-motion` support)
- **3D Graphics:** Three.js + React Three Fiber + React Three Drei (lazy-loaded with SVG/CSS fallback)
- **Icons:** Lucide React
- **Testing & Quality:** Playwright, ESLint, Prettier, TypeScript compiler

---

## Installation & Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional):**
   ```bash
   cp .env.example .env
   ```
   Set `VITE_CONTACT_EMAIL` if you want Email and Copy Email buttons to appear in the Contact section.

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Typecheck, lint, and build:**
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```

5. **Run Playwright end-to-end tests:**
   Start the production preview server in one terminal:
   ```bash
   npm run preview -- --port 4173
   ```
   Then run the test suite:
   ```bash
   npm run test:e2e
   ```

---

## Folder Structure

```text
src/
  components/
    animations/     # BootIntro, CursorGlow
    common/         # TRMonogram, MagneticButton, ErrorBoundary
    layout/         # Footer
    navigation/     # Navbar with scroll progress & mobile drawer
    projects/       # ProjectArtwork, CaseStudyModal
    three/          # EmeraldCoreCanvas (Three.js) & EmeraldCoreFallback (SVG)
  data/
    personal.ts     # Name, roles, bio, email, resumeUrl, profilePhotoUrl
    experience.ts   # Internship / work timeline
    education.ts    # Academic background
    skills.ts       # Categorized technical skills
    projects.ts     # Featured projects, case studies & experiments
    research.ts     # PhysioGraph nodes, directed edges & evaluation metrics
    social.ts       # GitHub, LinkedIn, LeetCode handles
  hooks/            # useActiveSection, useReducedMotion
  sections/         # Hero, About, Experience, Skills, Projects, Research, GitHub, Contact
  services/         # githubService.ts (public REST API + sessionStorage cache)
  styles/           # tokens.css & global.css
  types/            # portfolio.ts TypeScript interfaces
  utils/            # motion.ts presets
```

---

## Updating Content & Assets

- **Personal Information:** Edit `src/data/personal.ts` (roles, location, bio paragraphs, email, `resumeUrl`, `profilePhotoUrl`).
- **Adding Projects:** Add a new `ProjectItem` entry to `src/data/projects.ts`. Set `isExperiment: true` for planned or experimental concepts.
- **Adding Resume PDF:** Place your PDF at `public/resume.pdf` and set `resumeUrl: '/resume.pdf'` in `src/data/personal.ts`.
- **Adding Profile Photo:** Place your portrait in `src/assets/`, import it in `src/data/personal.ts`, and assign it to `profilePhotoUrl`.
- **Changing the Theme:** Update the CSS custom properties in `src/styles/tokens.css` (`--bg-primary`, `--accent-loki`, `--accent-emerald`, `--accent-gold`, etc.).
- **GitHub Integration:** Update `VITE_GITHUB_USERNAME` in `.env` or `src/data/social.ts`. Public GitHub REST API responses are cached in `sessionStorage` for 30 minutes with graceful fallback if rate-limited.

---

## Deployment

### Vercel
1. Connect the repository to Vercel.
2. Build Command: `npm run build`
3. Output Directory: `dist`
4. Add any optional `VITE_*` environment variables in Vercel Project Settings.

### GitHub Pages
1. Set `base` in `vite.config.ts` to `'/<repo-name>/'` if deploying to a project subpath.
2. Run `npm run build` and publish the `dist/` directory via GitHub Actions or `gh-pages`.

---

## Known Limitations

- **GitHub Contribution Calendar:** Unauthenticated GitHub REST API endpoints do not expose the full 365-day contribution graph; the GitHub section displays live public repository counts, star totals, language breakdowns, selected repositories, and recent public events, paired with a stylized emerald pulse grid.
- **LeetCode Stats:** LeetCode does not offer an official unauthenticated CORS-enabled REST API; the portfolio links directly to the verified LeetCode profile without fabricating solve counts.
- **Unconfigured Personal Assets:** `resumeUrl`, `profilePhotoUrl`, and `email` are hidden gracefully until supplied.
