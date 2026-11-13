// Page: Foundations = live token swatches (colors / type / spacing) read from
// the emitted sandbox token CSS. Separate from the five atomic levels.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const SWATCHES = [
  { name: "Text primary", token: "--semantic-color-text-primary" },
  { name: "Text secondary", token: "--semantic-color-text-secondary" },
  { name: "Border default", token: "--semantic-color-border-default" },
  { name: "Border strong", token: "--semantic-color-border-strong" },
  { name: "Border focus", token: "--semantic-color-border-focus" },
  { name: "Button background", token: "--component-button-bg" },
  { name: "Button text", token: "--component-button-text" },
  { name: "Card background", token: "--component-card-bg" },
  { name: "Card border", token: "--component-card-border" },
  { name: "Input background", token: "--component-input-bg" },
  { name: "Input border", token: "--component-input-border" },
  { name: "Badge background", token: "--component-badge-bg" },
  { name: "Badge text", token: "--component-badge-text" }
];

export function renderFoundations(container, selection, content) {
  const variant = selection?.variantId || "default";
  const page = el("div", "dss-foundations dss-foundations--" + variant);
  page.appendChild(el("h1", "dss-foundations__title", content?.title || "Foundations"));
  page.appendChild(el("p", "dss-foundations__intro", content?.intro || "Color, type and spacing values below are read live from the emitted sandbox tokens (build/tokens.css), never typed twice."));
  const styles = getComputedStyle(document.documentElement);
  const colors = el("section", "dss-foundations__colors");
  colors.appendChild(el("h2", "dss-foundations__subtitle", "Color"));
  const swatchList = el("ul", "dss-foundations__swatches");
  for (const swatch of SWATCHES) {
    const item = el("li", "dss-foundations__swatch");
    const chip = el("span", "dss-foundations__chip");
    chip.style.backgroundColor = "var(" + swatch.token + ")";
    const value = styles.getPropertyValue(swatch.token).trim();
    item.append(chip, el("span", "dss-foundations__swatch-name", swatch.name), el("code", "dss-foundations__swatch-value", value || swatch.token));
    swatchList.appendChild(item);
  }
  colors.appendChild(swatchList);
  page.appendChild(colors);
  const type = el("section", "dss-foundations__type");
  type.appendChild(el("h2", "dss-foundations__subtitle", "Type"));
  const typeList = el("ul", "dss-foundations__type-list");
  for (const token of ["--component-button-font-size", "--component-input-font-size", "--component-badge-font-size"]) {
    const value = styles.getPropertyValue(token).trim();
    const row = el("li", "dss-foundations__type-row");
    row.appendChild(el("span", "dss-foundations__type-name", token));
    row.appendChild(el("span", "dss-foundations__type-value", value || "unresolved"));
    typeList.appendChild(row);
  }
  type.appendChild(typeList);
  page.appendChild(type);
  const spacing = el("section", "dss-foundations__spacing");
  spacing.appendChild(el("h2", "dss-foundations__subtitle", "Spacing"));
  const spaceList = el("ul", "dss-foundations__space-list");
  for (const token of ["--component-button-padding-x", "--component-button-padding-y", "--component-input-padding-x", "--component-card-padding", "--component-badge-padding-x"]) {
    const value = styles.getPropertyValue(token).trim();
    const row = el("li", "dss-foundations__space-row");
    row.appendChild(el("span", "dss-foundations__space-name", token));
    row.appendChild(el("span", "dss-foundations__space-value", value || "unresolved"));
    spaceList.appendChild(row);
  }
  spacing.appendChild(spaceList);
  page.appendChild(spacing);
  container.appendChild(page);
}
