function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
export function renderButton(container) {
  const button = el('button', 'sample-button', 'Save');
  button.type = 'button';
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    const saved = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(saved));
    button.textContent = saved ? 'Saved' : 'Save';
  });
  container.replaceChildren(button);
}
export function renderCard(container, headingTag = 'h3') {
  const card = el('article', 'sample-card');
  const heading = el(headingTag, 'sample-heading', 'Layout study');
  const body = el('p', 'sample-body sample-measure', 'Template sample card. Replace this neutral copy with the consumer reference content.');
  const host = el('div');
  renderButton(host);
  card.append(heading, body, host);
  container.replaceChildren(card);
}
export function renderPreview(container) {
  const wrap = el('div', 'sample-grid');
  const first = el('div');
  const second = el('div');
  renderCard(first, 'h2');
  renderCard(second, 'h2');
  wrap.append(first, second);
  const title = el('h1', 'sample-title', 'Sample library');
  container.replaceChildren(title, wrap);
}
