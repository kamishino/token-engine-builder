// Organism: ItemCollection = titled card grid or list. Composes renderBadge.
// Grid and list are structural alternatives, not re-labelled copies.
import { renderBadge } from "./badge.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderItemCollection(container, selection, content) {
  const variant = selection?.variantId || "grid";
  const section = el("section", "dss-item-collection dss-item-collection--" + variant);
  section.setAttribute("aria-label", content?.title || "Items");
  if (content?.title) section.appendChild(el("h2", "dss-item-collection__title", content.title));
  const items = content?.items || [];
  if (!items.length) {
    section.appendChild(el("p", "dss-item-collection__empty", content?.emptyMessage || "No items match the current search or filter. Clear the search to see the full library."));
    container.appendChild(section);
    return;
  }
  const list = el("ul", "dss-item-collection__list");
  for (const item of items) {
    const card = el("li", "dss-item-collection__card");
    card.dataset.dssCard = "true";
    if (item.category) card.dataset.dssCategory = item.category;
    if (item.id) card.dataset.dssItemId = item.id;
    if (item.category) renderBadge(card, { variantId: variant }, { label: item.category });
    card.appendChild(el("h3", "dss-item-collection__heading", item.heading || item.title || ""));
    card.appendChild(el("p", "dss-item-collection__body", item.body || item.summary || ""));
    if (item.meta) card.appendChild(el("p", "dss-item-collection__meta", item.meta));
    const open = el("button", "dss-item-collection__open", "Open study");
    open.type = "button";
    open.addEventListener("click", () => {
      if (typeof selection?.onOpenItem === "function") selection.onOpenItem(item.id || "");
    });
    card.appendChild(open);
    list.appendChild(card);
  }
  section.appendChild(list);
  container.appendChild(section);
}
