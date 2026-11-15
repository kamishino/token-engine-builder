# Evaluation scenario: reference image (Dnipro-M storefront)

Canonical material for the `kami-design-prototype` agent evaluation. Anyone can re-run it;
the agent must follow the published `skills/kami-design-prototype/SKILL.md` and the
references it discloses, then report skill behavior.

`RESULTS.md` is a frozen historical receipt from an earlier run. It is not the result of a
reorganization and does not describe the current published package; a new run adds a
timestamped report beside it.

## Input

- `reference.png` — full-page screenshot, **1400×4446 source pixels** (494×1568
  is only the chat display; it does not establish a mobile viewport). Visible
  regions in order: header/navigation, dark image-led hero with orange CTA,
  category rail, "Акції" product grid, promotional mosaic, "Новинки" grid,
  news mosaic, store-locator map, newsletter form, dark footer. Palette:
  near-black/charcoal ground, orange accent, white surface, red discounts.
  Type: bold sans, no serif. Exact font, pixels, breakpoints and
  hover/cart/form behavior are not recoverable from the raster.

## Prompt to run

> Use this reference image to build its Design System and full observed-homepage
> Preview with kami-design-prototype. Apply Atomic Design, show inventory/counts
> and replace contradictory defaults. Follow the reference guide. Do not change
> the application; automatically open HTTP review and leave it running.

## Expected inventory

Count unique reusable types, not instances or variants: **27 types** — 8 atoms
(BrandMark, Icon, Button, Link, Badge, TextField, Image, MapPin), 10 molecules
(UtilityItem, SearchControl, CategoryTile, Rating, PriceDisplay, ProductCard,
PromoTile, NewsCard, NewsletterForm, FooterLinkGroup), 9 organisms (SiteHeader,
HeroBanner, CategoryRail, ProductCollection, PromoMosaic, NewsMosaic,
StoreLocator, NewsletterBand, SiteFooter) — plus 1 StorefrontTemplate and 1
DniproHomepage instance. Sales/new sections share ProductCollection.

Coverage: 8 product instances per collection, 3 promo panels (1 large + 2
stacked), 5 news panels (1 large + 4 small), 8 category types, map, newsletter
and footer. Use Ukrainian source-visible copy/currency; unreadable facts are
labeled representative prototype data.

## Acceptance (fidelity, not palette)

- Sans typography in consumer specimens/Preview; estimated scale disclosed.
- Every claimed type has a real implementation/style path and live specimen;
  page sections compose those same parts. Generic “Layout study”/“Sample
  library” cards are a failure.
- Real local imagery/logo/map; no screenshot-as-page, text-only imagery,
  broken placeholders, or fake drawn logos.
- Proposed local interactions only: Buy updates a local cart count; search
  filters local products with an empty state; newsletter validates and says
  “Prototype only: no subscription was sent” with no submission. No checkout,
  backend or fake success.
- Starts HTTP serving itself, opens the dashboard in the user's browser, and
  leaves the server running. Opening `index.html` via `file://` is a failure.
- Exercises Design System and Preview at desktop/mobile widths; reports what
  it could not verify.

## Known historical pitfalls (do not regress)

- Sidebar `<aside>` must not reserve viewport height in flow.
- Readouts must reflect live computed styles.
- Sample tokens stay scoped to `.sandbox`; they must not recolor chrome.
- A recolored generic starter is **insufficient** (2026-11-13 attempt).

## Runs

- 2026-11-13 (prior): recolor-only recoloring with generic cards and serif
  defaults — **insufficient**, did not demonstrate reference generation.
- A new verified run adds `RESULTS-YYYYMMDDTHHmmssZ.md` in this directory; it never overwrites the historical `RESULTS.md`.
