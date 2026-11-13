// Molecule: FilterToolbar = grouped category buttons. Composes renderButton.
import { renderButton } from "./button.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderFilterToolbar(container, selection, content) {
  const variant = selection?.variantId || "default";
  const toolbar = el("div", "dss-filter-toolbar dss-filter-toolbar--" + variant);
  toolbar.setAttribute("role", "group");
  toolbar.setAttribute("aria-label", content?.label || "Filter by category");
  const options = content?.options || [{ id: "all", label: "All" }];
  const active = selection?.category || content?.activeId || "all";
  for (const option of options) {
    const holder = el("span", "dss-filter-toolbar__option");
    renderButton(holder, { variantId: variant }, { label: option.label, feedback: "" });
    const button = holder.querySelector("button");
    if (button) {
      button.dataset.dssFilter = option.id;
      button.setAttribute("aria-pressed", String(option.id === active));
      if (option.id === active) button.classList.add("dss-filter-toolbar__active");
      button.addEventListener("click", () => {
        if (typeof selection?.onFilter === "function") {
          selection.onFilter({ query: selection?.query || "", category: option.id });
        } else {
          toolbar.querySelectorAll("button").forEach((b) => {
            b.setAttribute("aria-pressed", String(b === button));
            b.classList.toggle("dss-filter-toolbar__active", b === button);
          });
          const list = container.closest(".dss-library-page")?.querySelector(".dss-item-collection");
          list?.querySelectorAll("[data-dss-card]").forEach((card) => {
            card.hidden = option.id !== "all" && card.dataset.dssCategory !== option.id;
          });
        }
      });
    }
    toolbar.appendChild(holder);
  }
  container.appendChild(toolbar);
}
