---
name: website-plan
---

# Website Plan

Structural plan for: Northline laptops (worked example) Status: confirmed — updated 2026-11-15 Owner: example author

> Representative prototype case: a small store selling refurbished laptops. Names, prices and specifications are sample data. The style direction is a candidate to evaluate, not an accepted brand.

## Purpose and audience

Sell inspected, graded refurbished laptops to people who need a working machine without a new-machine price. A successful visit ends with a simulated order the visitor can understand, or with the visitor leaving informed about condition and warranty.

## Goals

- Compare three models and choose one — visible condition, specification, price and warranty in one place.
- Complete a purchase flow — cart, checkout and a confirmation that states what happened.
- Answer the warranty question before buying — stated per model, with support limits clear.

## Sources and reference roles

| Source | Kind | Role | Evidence status |
| --- | --- | --- | --- |
| Poco Electronics storefront | design reference | supplies visual directions for an electronics shop | observed (home page destinations inspected) |
| This example brief | project requirement | supplies goals and page coverage | observed |
| Unsplash headphone photograph | visual stand-in | supplies an illustrative product image only | observed (image loads; licence page unreachable during planning) |

## Sitemap

```text
home
├── listing
│   └── product
├── cart
│   └── checkout
│       └── confirmation
└── support
```

## Page inventory

| ID | Parent ID | Label | Page type | Required? | Reason / goal | Ownership | Evidence | Representative content |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| home | — | Home | landing | yes | Start browsing and establish trust in refurbs | internal | observed | hero claim, three reasons, two featured models |
| listing | home | Laptops | product listing | yes | Compare the available models | internal | observed | three sample models |
| product | listing | Laptop detail | product detail | yes | Assess one model, condition and warranty, then add to cart | internal | observed | `?item=atlas-14` and the other two IDs |
| cart | home | Cart | cart | yes | Review and change the selection | internal | observed | empty state, one line, removal |
| checkout | cart | Checkout | checkout step | yes | Collect simulated contact details | internal | observed | name, email, city with validation |
| confirmation | checkout | Order simulation | confirmation | yes | Show the local outcome without claiming a real order | internal | observed | summary, or empty state |
| support | home | Laptop support | support | yes | Answer warranty and after-purchase questions | internal | observed | warranty, returns boundary |
| payment | checkout | Card payment | external boundary | yes | Real card authorisation belongs to a provider | external boundary | proposed | none (boundary text) |

## Journeys and required states

| ID | User goal | Entry page | Steps (page / action / state) | Success condition | Required empty and error states | External boundary |
| --- | --- | --- | --- | --- | --- | --- |
| purchase | Buy one laptop | home | home → listing → product (add to cart) → cart → checkout → confirmation | Confirmation names buyer, item count and total; cart is empty afterwards | empty cart, unknown product item, invalid checkout fields, cart cleared | card payment provider |
| warranty-question | Check warranty before buying | home | home → listing → product (read warranty) → support | Warranty term and support limits are readable | unknown product item | none |

## Representative style-trial set

| Page ID | Why it is representative                                |
| ------- | ------------------------------------------------------- |
| home    | Densest composition: hero, claims list and card grid    |
| listing | Repeated card composition with external imagery         |
| product | Two-column detail layout with a local action and status |

The trial does not include the checkout form; the complete overview does.

## Open decisions

| Decision | Why it matters | Recommendation | Status |
| --- | --- | --- | --- |
| Real payment and order submission | Determines whether checkout is internal or external | Keep the provider as an external boundary in the prototype | open |
| Returns policy detail | Support page content | Add when the business supplies the policy; prototype names the gap | open |
| Final brand, typography and colour | Visual acceptance | Evaluate one candidate style, then confirm | open |

## Structural approval

- Structure confirmed by: example author
- Date: 2026-11-15
- Confirmed scope: seven internal destinations and one external payment boundary; purchase and warranty journeys.
- Explicitly out of scope: accounts, blog, returns workflow, real payments, order history.
- Notes: approval covers structure only; the Poco-derived visual direction remains a candidate until reviewed.
