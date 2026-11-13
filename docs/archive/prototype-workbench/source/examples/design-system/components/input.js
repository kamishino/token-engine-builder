// Atom: Input. Real shared renderer; content is textContent-safe.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderInput(container, selection, content) {
  const variant = selection?.variantId || "default";
  const wrapper = el("div", "dss-input dss-input--" + variant);
  const fieldId = "dss-input-" + String(content?.id || "field").replace(/[^A-Za-z0-9_-]/g, "");
  const label = el("label", "dss-input__label", content?.label || "Field");
  label.htmlFor = fieldId;
  const input = el("input", "dss-input__control");
  input.id = fieldId;
  input.name = content?.name || content?.id || "field";
  input.type = content?.type || "text";
  input.placeholder = content?.placeholder || "";
  if (content?.value !== undefined) input.value = String(content.value);
  if (content?.disabled) input.disabled = true;
  const hint = el("p", "dss-input__hint", content?.hint || "Fixture field: typing here never leaves the sandbox.");
  wrapper.append(label, input, hint);
  container.appendChild(wrapper);
}
