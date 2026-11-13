// Molecule: SearchField = label + input + clear. Composes renderInput.
import { renderInput } from "./input.js";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderSearchField(container, selection, content) {
  const variant = selection?.variantId || "default";
  const wrapper = el("div", "dss-search-field dss-search-field--" + variant);
  renderInput(wrapper, { variantId: variant }, {
    id: "search",
    name: "query",
    label: content?.label || "Search the library",
    type: "search",
    placeholder: content?.placeholder || "Search Layout studies, Brand kit, Interaction notes",
    value: selection?.query || content?.value || "",
    hint: content?.hint || ""
  });
  const input = wrapper.querySelector("input");
  if (input) {
    input.addEventListener("input", () => {
      if (typeof selection?.onFilter === "function") {
        selection.onFilter({ query: input.value, category: selection?.category || "all" });
      } else {
        // Standalone specimen fallback: filter sibling cards in place.
        const list = container.closest(".dss-library-page")?.querySelector(".dss-item-collection");
        const terms = input.value.trim().toLowerCase();
        list?.querySelectorAll("[data-dss-card]").forEach((card) => {
          card.hidden = Boolean(terms) && !card.textContent.toLowerCase().includes(terms);
        });
      }
    });
  }
  const clear = el("button", "dss-search-field__clear", "Clear");
  clear.type = "button";
  clear.addEventListener("click", () => {
    if (input) {
      input.value = "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.focus();
    }
  });
  wrapper.appendChild(clear);
  container.appendChild(wrapper);
}
