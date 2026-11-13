// Page: ItemDetail = header + detail table + related studies. Composes atoms.
import { renderButton } from "../components/button.js";
import { renderBadge } from "../components/badge.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderItemDetail(container, selection, content) {
  const variant = selection?.variantId || "grid";
  const item = content?.item || {};
  const page = el("div", "dss-item-detail dss-item-detail--" + variant);
  const back = el("button", "dss-item-detail__back", "Back to library");
  back.type = "button";
  back.addEventListener("click", () => {
    if (typeof selection?.onBack === "function") selection.onBack();
  });
  page.appendChild(back);
  const header = el("header", "dss-item-detail__header");
  if (item.category) renderBadge(header, { variantId: variant }, { label: item.category });
  header.appendChild(el("h1", "dss-item-detail__title", item.heading || item.title || "Study"));
  header.appendChild(el("p", "dss-item-detail__body", item.body || item.summary || ""));
  page.appendChild(header);
  const table = el("table", "dss-item-detail__table");
  const rows = [["Reference", item.meta || "Sandbox fixture"], ["Category", item.category || "—"], ["Status", "Draft — fixture only, never promoted"]];
  for (const [key, value] of rows) {
    const row = el("tr", "");
    row.appendChild(el("th", "", key));
    row.appendChild(el("td", "", value));
    table.appendChild(row);
  }
  page.appendChild(table);
  const feedback = el("p", "dss-item-detail__feedback", "Fixture feedback: bookmarking stays in this sandbox; nothing is saved or sent.");
  feedback.hidden = true;
  const actions = el("div", "dss-item-detail__actions");
  renderButton(actions, { variantId: variant }, { label: "Bookmark study", feedback: "" });
  const bookmark = actions.querySelector("button");
  bookmark?.addEventListener("click", () => { feedback.hidden = false; });
  page.appendChild(actions);
  page.appendChild(feedback);
  const related = content?.related || [];
  if (related.length) {
    const section = el("section", "dss-item-detail__related");
    section.appendChild(el("h2", "dss-item-detail__related-title", "Related studies"));
    for (const entry of related) {
      section.appendChild(el("p", "dss-item-detail__related-item", entry.heading || entry.title || ""));
    }
    page.appendChild(section);
  }
  container.appendChild(page);
}
