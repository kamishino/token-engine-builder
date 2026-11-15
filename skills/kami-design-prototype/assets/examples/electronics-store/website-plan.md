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

## Structure

The single `json` block below owns the sitemap, page inventory, journeys and representative trial set. Do not restate those facts in prose or in another file; edit this block and rebuild.

```json
{
  "kind": "website-plan",
  "schemaVersion": 1,
  "title": "Northline laptops",
  "entry": "home",
  "pages": [
    {
      "id": "home",
      "label": "Home",
      "type": "landing",
      "required": true,
      "reason": "Start browsing and establish trust in refurbs.",
      "evidence": "observed",
      "content": "Hero claim, three reasons to buy refurbished, two featured models."
    },
    {
      "id": "listing",
      "label": "Laptops",
      "type": "product listing",
      "parentId": "home",
      "required": true,
      "reason": "Compare the available models.",
      "evidence": "observed",
      "content": "Three sample models."
    },
    {
      "id": "product",
      "label": "Laptop detail",
      "type": "product detail",
      "parentId": "listing",
      "required": true,
      "reason": "Assess one model, its condition and warranty, then add it to the cart.",
      "evidence": "observed",
      "content": "One model per product-instance parameter.",
      "params": { "item": "atlas-14" }
    },
    {
      "id": "cart",
      "label": "Cart",
      "type": "cart",
      "parentId": "home",
      "required": true,
      "reason": "Review and change the selection.",
      "evidence": "observed",
      "content": "Empty state, one line item, removal."
    },
    {
      "id": "checkout",
      "label": "Checkout",
      "type": "checkout step",
      "parentId": "cart",
      "required": true,
      "reason": "Collect simulated contact details.",
      "evidence": "observed",
      "content": "Name, email and city with validation."
    },
    {
      "id": "confirmation",
      "label": "Order simulation",
      "type": "confirmation",
      "parentId": "checkout",
      "required": true,
      "reason": "Show the local outcome without claiming a real order.",
      "evidence": "observed",
      "content": "Summary, or an honest empty state."
    },
    {
      "id": "support",
      "label": "Laptop support",
      "type": "support",
      "parentId": "home",
      "required": true,
      "reason": "Answer warranty and after-purchase questions.",
      "evidence": "observed",
      "content": "Warranty, returns boundary."
    },
    {
      "id": "payment",
      "label": "Card payment",
      "type": "external boundary",
      "parentId": "checkout",
      "required": true,
      "reason": "Real card authorisation belongs to a payment provider.",
      "external": "Card payment and authorisation happen on the payment provider side, never in this prototype.",
      "evidence": "proposed"
    }
  ],
  "flows": [
    {
      "id": "purchase",
      "label": "Buy one laptop",
      "goal": "Buy one laptop",
      "pageIds": ["home", "listing", "product", "cart", "checkout", "confirmation"],
      "success": "Confirmation names the simulated buyer, item count and total, and clears the cart.",
      "requiredStates": ["empty cart", "unknown product item", "invalid checkout fields"],
      "boundary": "Card payment provider"
    },
    {
      "id": "warranty-question",
      "label": "Check warranty coverage before buying",
      "goal": "Check warranty before buying",
      "pageIds": ["home", "listing", "product", "support"],
      "success": "The visitor can read the warranty term on the product page and the support limits.",
      "requiredStates": ["unknown product item"]
    }
  ],
  "trialPageIds": ["home", "listing", "product"]
}
```

## Why these pages

Home establishes the refurbished offer before any comparison. Listing and product detail carry the comparison and the warranty answer, so the visitor can decide before checkout. Cart, checkout and confirmation are the minimum local purchase path; the payment boundary stays external because card authorisation is not ours. Support exists because the warranty question is a named pre-purchase goal, not only an after-sale policy page.

## Open decisions

| Decision | Why it matters | Recommendation | Status |
| --- | --- | --- | --- |
| Real payment and order submission | Determines whether checkout is internal or external | Keep the provider as an external boundary in the prototype | open |
| Returns policy detail | Support page content | Add when the business supplies the policy; prototype names the gap | open |
| Final brand, typography and colour | Visual acceptance | Track in the experiment record `prototypes/electronics-demo/reference-analysis.md`, not in this structural plan | open |

## Structural approval

- Structure confirmed by: example author
- Date: 2026-11-15
- Confirmed scope: seven internal destinations and one external payment boundary; purchase and warranty journeys.
- Explicitly out of scope: accounts, blog, returns workflow, real payments, order history.
- Notes: approval covers structure only; the Poco-derived visual direction remains a candidate until reviewed.
