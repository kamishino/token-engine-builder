// Atom: Button. Real shared renderer; content is textContent-safe.
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderButton(container, selection, content) {
  const variant = selection?.variantId || "default";
  const wrapper = el("div", "dss-button dss-button--" + variant);
  const button = el("button", "dss-button__control", content?.label || "Save note");
  button.type = content?.type || "button";
  if (content?.disabled) button.disabled = true;
  const feedback = el("p", "dss-button__feedback", content?.feedback || "Fixture feedback: this button only changes sandbox state; nothing is saved or sent.");
  feedback.hidden = true;
  button.addEventListener("click", () => {
    feedback.hidden = false;
  });
  wrapper.append(button, feedback);
  container.appendChild(wrapper);
}
