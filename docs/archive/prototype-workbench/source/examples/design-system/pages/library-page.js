// Page: LibraryPage = header + search + filter + collection. Composes organisms/molecules.
import { renderPageHeader } from "../components/page-header.js";
import { renderSearchField } from "../components/search-field.js";
import { renderFilterToolbar } from "../components/filter-toolbar.js";
import { renderItemCollection } from "../components/item-collection.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderLibraryPage(container, selection, content) {
  const variant = selection?.variantId || "grid";
  const page = el("div", "dss-library-page dss-library-page--" + variant);
  renderPageHeader(page, { variantId: variant }, content?.header || {
    eyebrow: "Design System Sandbox",
    title: "Library",
    description: "Layout studies, Brand kit and Interaction notes, assembled from shared sandbox components."
  });
  const controls = el("div", "dss-library-page__controls");
  renderSearchField(controls, selection, {});
  renderFilterToolbar(controls, selection, {
    options: [
      { id: "all", label: "All" },
      { id: "Layout studies", label: "Layout studies" },
      { id: "Brand kit", label: "Brand kit" },
      { id: "Interaction notes", label: "Interaction notes" }
    ],
    activeId: selection?.category || "all"
  });
  page.appendChild(controls);
  const items = (content?.items || []).filter((item) => {
    const query = (selection?.query || "").trim().toLowerCase();
    const category = selection?.category || "all";
    const haystack = [item.heading, item.body, item.category, item.meta].filter(Boolean).join(" ").toLowerCase();
    return (!query || haystack.includes(query)) && (category === "all" || item.category === category);
  });
  renderItemCollection(page, selection, { title: content?.title || "Recent studies", items });
  container.appendChild(page);
}
