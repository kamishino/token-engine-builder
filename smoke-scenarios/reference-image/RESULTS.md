# Results — 2026-11-13 reference-driven run

Method: fresh agent given only the built `skills/prototype-workbench` skill,
this scenario and `reference.png` (1400×4446 source pixels; 494×1568 is the
chat display). It covered the whole observed homepage in the reference order:
SiteHeader → HeroBanner → CategoryRail (8) → «Акції» ProductCollection (8) →
PromoMosaic (3) → «Новинки» (8, shared implementation) → NewsMosaic (5) →
StoreLocator → NewsletterBand → SiteFooter.

Consumer root: `C:/Users/toanh/AppData/Local/Temp/pw-ref-smoke-2-20261113-225029`
Workspace: `…/.prototype-workbench/` (untracked; local `info/exclude` entry;
no tracked `.gitignore` change, no commit). Preview/catalog served by named
service `dnipro-review` (owned, left running):
`python3 -u -m http.server 0 --bind 127.0.0.1 --directory "<workspace>"`
→ port 65241. Dashboard http://127.0.0.1:65241/ Preview
http://127.0.0.1:65241/preview.html. Browser auto-opened by the agent;
final curl 200 on both routes after integration checks.

Inventory: 27 reusable types (8 atoms + 10 molecules + 9 organisms) plus 1
StorefrontTemplate and 1 DniproHomepage instance, documented in the
workspace `reference-analysis.md`. Sales/new collections share
ProductCollection; sale/new badges and large/small cards are variants.

Verification (integration agent, Chromium over HTTP, zero console errors):
catalog has 10 populated chapters, aside flow height 0, main top 64px
desktop / 96px mobile, no overflow at 390px, Fira Sans computed (no serif);
Preview has one h1, 16 product instances, no Basecoat/chrome; Buy
increments the local cart exactly once (0→1→2 checked); search filters
(«перфоратор» → 2) and shows an empty state for unmatched input; newsletter
rejects invalid email and states “Prototype only: no subscription was sent”
for valid input with no submission. A real bug was found and fixed during
the run (newsletter button was type="button").

Assets: logo from official `dnipro-m.ua/img/svgo/dnipro-M-logo.svg`;
promo slides from official `static.dnipro-m.ua/slides/*.webp`; product
photos are inspected Wikimedia Commons subject-matched stand-ins
(per-file provenance in the workspace `assets/manifest-commons.json`);
Ukraine outline from Commons with overlay MapPins; pin positions and
prices/ratings are representative prototype data.

Disclosures: font is Fira Sans as a disclosed sans substitute (exact
original face unknown); all type/color values are estimates; mobile layout
is proposed, not recovered; contrast ratios were not measured
programmatically; 1024×768/320×844 were not screenshot-checked (390px
covered); the catalog organisms specimen shows 4 of 8 collection
instances. Screenshots are in the workspace `screenshots/` folder.

Prior attempt (2026-11-13, same day): recolor-only starter with generic
cards and serif defaults — insufficient fidelity, not a valid generation
demonstration.
