---
name: project-actual-structure
description: Actual fruit_2 codebase structure differs from CLAUDE.md description — review accordingly
metadata:
  type: project
---

The actual `fruit_2` repo structure diverges significantly from CLAUDE.md's stated conventions:

- No `src/pages/` directory exists — page-level components (Detail, Cart, Login, Signup, MyPage, AdminPage, ProductAdd, Board) all live under `src/components/`.
- Routing uses legacy `<Routes>`/`<Route>` (BrowserRouter in `main.jsx`) inside `App.jsx`, NOT the `createBrowserRouter` Data API CLAUDE.md mandates.
- Styling is plain CSS class names (`App.css`, etc.), NOT TailwindCSS v4. There's no Tailwind config in dependencies. Inline styles also appear (Detail.jsx, MyPage.jsx).
- React Router DOM is **v7.15.0** (not v6.4+).
- Redux slices all live in a single file `src/store.js` (not a `src/store/` directory with separate slice files).
- Product data lives in `src/db/fruit.js` and `src/db/veggie.js` (JS modules), NOT `src/data/fruits.json`.
- Additional libs in use that CLAUDE.md doesn't mention: framer-motion, axios, react-bootstrap, react-hook-form, zod, styled-components.

**Why:** This matters for reviews. Enforcing CLAUDE.md's "ideal" rules literally (e.g., flagging every component in `src/components/` that's actually a page) would generate noise. The codebase appears to be a learning/legacy project that hasn't been migrated.

**How to apply:** When reviewing, surface the CLAUDE.md/reality mismatch once at the top of the review, then evaluate code against React/Redux best practices generally — not against rules the project demonstrably hasn't adopted. Treat Tailwind/Data-API/pages-directory as "未 migrated", not "violation per line".
