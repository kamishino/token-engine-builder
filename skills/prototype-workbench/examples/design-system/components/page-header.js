// Organism: PageHeader = eyebrow + title + description + actions. Composes renderButton.
import { renderButton } from "./button.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderPageHeader(container, selection, content) {
  const variant = selection?.variantId || "default";
  const header = el("header", "dss-page-header dss-page-header--" + variant);
  if (content?.eyebrow) header.appendChild(el("p", "dss-page-header__eyebrow", content.eyebrow));
  header.appendChild(el("h1", "dss-page-header__title", content?.title || "Design System Sandbox"));
  if (content?.description) header.appendChild(el("p", "dss-page-header__description", content.description));
  const actions = el("div", "dss-page-header__actions");
  for (const action of content?.actions || []) {
    renderButton(actions, { variantId: variant }, { label: action.label || action, feedback: action.feedback || "" });
  }
  if (actions.children.length) header.appendChild(actions);
  container.appendChild(header);
}
