# DARBAAR Full Responsive, Accessibility, Contrast, Metadata & Performance Audit

**Audit Baseline Date:** 2026-12-09  
**Test Environment:** Next.js 16.4.6 production server (`http://localhost:3030`), Headless Google Chrome via Playwright (`480` full-page checks across `16` routes × `2` themes × `15` viewports/zooms), and Lighthouse Mobile (`375px` Moto G Power profile).  
**Baseline Lighthouse Mobile Scores (`/`):** Performance `70` (TBT `2,990 ms`, LCP `1.7 s`, CLS `0`), Accessibility `96`, Best Practices `96`, SEO `100`.

---

## Overflow & DOM Inspection Script Used

```js
// Executed inside Playwright on every route/theme/viewport
const overflowing = [];
for (const el of document.querySelectorAll("*")) {
  const style = window.getComputedStyle(el);
  if (style.display === "none" || style.visibility === "hidden") continue;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) continue;
  if (rect.right > window.innerWidth + 1) {
    overflowing.push({
      tag: el.tagName.toLowerCase(),
      right: Math.round(rect.right),
      vw: window.innerWidth,
      text: (el.textContent || "").trim().slice(0, 40),
    });
  }
}
```

---

## Real Issues Found (`route | width | problem | fix`)

| route | width | problem | fix |
| :--- | :--- | :--- | :--- |
| All routes | `320` | Header right actions (`right: 331px > 320px`) and menu button overflow right edge of viewport due to `DARBAAR` logo + `whitespace-nowrap` tagline + theme toggle + menu button. | Tighten `< 375px` logo tracking/size, allow tagline wrap or hide tagline under `360px`, and move theme toggle inside mobile drawer below `1024px`. |
| All routes | `1280` | Header right actions (`right: 1341px > 1280px`) and `Private Advisory` CTA (`right: 1329px`) overflow container at `1280px` due to wide `space-x-6` nav spacing. | Adjust desktop nav spacing (`lg:space-x-4 xl:space-x-5`), show desktop nav from `1024px` (`lg:flex`) instead of `1280px`, and keep all header items strictly inside `max-w-7xl`. |
| All routes | `600, 768, 820, 1024` | Desktop navigation hidden up to `1280px` (`xl:flex`) instead of collapsing only below `1024px` (`lg:`). Drawer lacks `100dvh`, focus trap, Escape close, body scroll lock, and `aria-expanded`. | Collapse header into hamburger drawer below `1024px` (`lg:hidden`), set drawer to `100dvh` with focus trap, Escape/route-change close, body lock, Lenis pause, and move utilities inside drawer. |
| `/` | `320–414` | Hero stats row renders `grid-cols-3` even under `480px`, compressing labels; hero does not enforce `min-h-[100svh]`. | Use `grid-cols-1 min-[480px]:grid-cols-3` for stats row and `min-h-[100svh]` on desktop/hero wrapper while avoiding overlap. |
| `/` | `768, 820, 844x390, 1024` | `TrustIntegrity` alternating cards (`STEP 02/04/06`) extend beyond viewport right edge (`right: 786/838/862/1034`) before/during GSAP slide transform. | Add `overflow-hidden` around each step card container and apply alternating X-slide only on `min-width: 1024px` with `pointer: fine`; stack from bottom cleanly on mobile/tablet. |
| `/` | `1280` | `FeaturedCategories` image container scaled `1.2` extends `5px` past `1280px` (`right: 1285`) before clip completes. | Ensure card image wrapper has `overflow-hidden` and `min-w-0` on grid children. |
| `/` (Lighthouse) | `375` | Performance score `70` due to `total-blocking-time: 2,990 ms` (`mainthread-work-breakdown` Other `3.35s` from `feTurbulence` full-screen SVG noise filter + mobile Lenis/Preloader) and `ERR_CONNECTION_REFUSED` to `localhost:5001/api/assets`. | Replace live SVG `feTurbulence` filter with lightweight pre-baked/subtle static CSS grain or low-cost noise, run Lenis/Parallax/CustomCursor only on desktop (`min-width: 1024px` + `pointer: fine`), and eliminate unconfigured `:5001` network error on mount. |
| All routes (Dark Mode) | All widths | `bg-[#FFFFFF]` sections (`TrustIntegrity`, `fine-art`, `timepieces`, `collectibles`) stay pure white in dark mode while headings turn ivory (`ratio 1.22:1`). | Add `html.dark .bg-\[\#FFFFFF\] { background-color: #0E1210 !important; }` and unify dark surface selectors. |
| All routes (Dark Mode) | All widths | `text-[#263A31]` buttons/links/accents (`Consign an Heirloom`, `View Sample Dossier`, `c. 1760`, `94/100`, `darbaar3001@gmail.com`, `Reset Filters`, login/register links) fall to `1.47:1–1.56:1` contrast against `#0E1210`/`#141916`. | Remap dark-mode `.text-\[\#263A31\]` to light sage/ivory (`#B8CEC2` / `#EDE8DF`) while keeping button surfaces crisp. |
| All routes (Dark Mode) | All widths | `Sign Up` header button (`bg-[#C4AC79] text-[#111111]`) gets overridden by `html.dark .text-[#111111]` to ivory text on light gold (`ratio 1.81:1`). | Scope `html.dark` text color overrides so dark text on `#C4AC79` / `#F7F5F0` buttons stays `#111111` (`!important` exception for gold/light buttons). |
| All routes (Light & Dark) | All widths | Muted gold text (`#A68A55` / `#8C7243`) on `#FFFFFF` (`3.29:1`) and `#F7F5F0` (`3.02:1` / `4.19:1`) fails WCAG AA `4.5:1`; `#8C7243` on dark `#141916` (`3.9:1`) also fails. | Use `#745B2D` (`>= 5.4:1`) for small gold text on light surfaces and `#C4AC79` (`>= 7.3:1`) for gold text on dark surfaces. |
| All routes | `320–820` | `92` interactive elements below `44x44` tap target minimum on mobile (utility buttons, footer links, card links, `39px` inputs, `40px` CTA buttons). | Enforce `min-h-[44px]` and `min-w-[44px]` on mobile tap targets (utility controls moved into `>=44px` drawer rows, `min-h-[44px]` inputs/buttons, padded links). |
| All routes | All widths | Missing skip-to-content link (`hasSkipLink: false`), missing `aria-expanded` on hamburger menu button, and missing visible `:focus-visible` style. | Add skip link to `#main-content`, add `aria-expanded={mobileMenuOpen}` + `aria-controls`, and add high-contrast `:focus-visible` rule. |
| `/private-sales`, `/advisory`, `/sell`, `/contact`, `/marketplace`, `/dashboard` | All widths | Skipped heading levels (`h1 -> h3`) in grid cards and section boxes. | Fix heading hierarchy to sequential `h1 -> h2 -> h3` on every route. |
| `/marketplace` | All widths | When 0 items exist, filters and `"Every object below has been documented..."` intro still render above an unrelated `"No Matching Curated Specimens Located"` box. | Hide filters and intro paragraph when `assets.length === 0`; show `"The catalogue is being prepared"` empty state with `/contact` and `/sell` buttons. |
| `/provenance` | `375` | Need explicit `aria-expanded` and `aria-controls` on FAQ accordion buttons with answer HTML always present/accessible in DOM. | Add `aria-expanded`, `aria-controls`, and accessible panel semantics on all FAQ accordion items. |
| `/sell`, `/timepieces`, `/contact`, `/` | All widths | Unverified/overstated claims and forbidden copy (`"guaranteed settlement escrow"`, `"Geneva, Zurich, or Singapore vault corridors"`, `"Geneva and London vault suites"`, `"fiduciary-level guidance"`, `"Encrypted Client Communication Portal"`, `"Permanent Holdings • Live Archival Catalogue"`, `"(0 Holdings)"`). | Apply exact Part C text replacements across `/sell`, `/timepieces`, `/contact`, and `CuratedHoldingsShowcase.tsx`. |
| All routes | All widths | Root `layout.tsx` appends `"| DARBAAR Sovereign Luxury House"`, `og:title`/`twitter:title` leak homepage values on subpages, `twitter:creator` `@DarbaarLuxury` still set, `meta keywords` still rendered on `/fine-art`, `/timepieces`, `/collectibles`, `/private-sales`, `/advisory`, `/provenance`, `/sell`, and several titles exceed 60 chars. | Standardize every route's `title` (`"Page \| DARBAAR"`, `<60` chars), `description` (`140–160` chars), matching `og:*`, `twitter:*`, own `canonical`, `/og-darbaar.png`, remove `meta keywords` and `@DarbaarLuxury` everywhere. |
