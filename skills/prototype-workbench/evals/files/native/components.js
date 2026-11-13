// Shared native component renderers for the prototype-workbench fixture.
// Real reusable renderers: compact/editorial change structural arrangement
// (stacked vs multi-column), not just labels. All content is rendered with
// textContent/createElement — fixture strings are never executed as markup.

// Source-owned default for the ordinary collection page only. Explicit
// specimen variant selection always wins over this default.
export const collectionVariant = "compact";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderForm(container, selection, content) {
  const variantId = selection?.variantId || "compact";
  const form = el("form", "native-form native-form--" + variantId);
  const heading = el("h2", "native-form__title", content?.title || "Form");
  form.appendChild(heading);
  const grid = el("div", "native-form__fields");
  for (const field of content?.fields || []) {
    const wrapper = el("div", "native-field");
    const inputId = "native-field-" + String(field.name || "").replace(/[^A-Za-z0-9_-]/g, "");
    const label = el("label", "native-field__label", field.label || field.name || "");
    label.htmlFor = inputId;
    const input = el("input", "native-field__input");
    input.id = inputId;
    input.name = field.name || "";
    input.type = "text";
    wrapper.append(label, input);
    grid.appendChild(wrapper);
  }
  form.appendChild(grid);
  const submit = el("button", "native-form__submit", content?.submitLabel || "Submit");
  submit.type = "submit";
  form.appendChild(submit);
  const feedback = el("p", "native-form__feedback");
  feedback.hidden = true;
  form.appendChild(feedback);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    // Fixture-only local feedback: no network, no persistence.
    feedback.textContent = "Thanks — this fixture form does not send anything.";
    feedback.hidden = false;
  });
  container.appendChild(form);
}

export function renderCollection(container, selection, content) {
  const variantId = selection?.variantId || collectionVariant;
  const section = el("section", "native-collection native-collection--" + variantId);
  const heading = el("h2", "native-collection__title", content?.title || "Collection");
  section.appendChild(heading);
  const list = el("ul", "native-collection__list");
  for (const item of content?.items || []) {
    const li = el("li", "native-collection__item");
    const itemHeading = el("h3", "native-collection__item-heading", item.heading || "");
    const itemBody = el("p", "native-collection__item-body", item.body || "");
    li.append(itemHeading, itemBody);
    list.appendChild(li);
  }
  section.appendChild(list);
  container.appendChild(section);
}
