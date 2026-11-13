// Atom: Badge. Real shared renderer; content is textContent-safe.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderBadge(container, selection, content) {
  const variant = selection?.variantId || "default";
  const badge = el("span", "dss-badge dss-badge--" + variant, content?.label || "Draft");
  container.appendChild(badge);
}
