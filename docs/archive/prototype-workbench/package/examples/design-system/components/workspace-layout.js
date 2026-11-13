// Template: WorkspaceLayout = header + collection + detail aside.
// Composes page-header and item-collection; content varies, structure is stable.
import { renderPageHeader } from "./page-header.js";
import { renderItemCollection } from "./item-collection.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderWorkspaceLayout(container, selection, content) {
  const variant = selection?.variantId || "grid";
  const layout = el("div", "dss-workspace-layout dss-workspace-layout--" + variant);
  renderPageHeader(layout, { variantId: variant }, content?.header || {});
  const main = el("div", "dss-workspace-layout__main");
  renderItemCollection(main, selection, content?.collection || {});
  layout.appendChild(main);
  const aside = el("aside", "dss-workspace-layout__aside");
  aside.appendChild(el("h2", "dss-workspace-layout__aside-title", content?.asideTitle || "About this workspace"));
  aside.appendChild(el("p", "dss-workspace-layout__aside-body", content?.asideBody || "This template keeps the header, the collection and the reading pane in one frame so layout alternatives can be compared at equal conditions."));
  layout.appendChild(aside);
  container.appendChild(layout);
}
