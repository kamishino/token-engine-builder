import { createFormControl, renderButton, renderCard, renderCollection, renderForms, renderOverviewControls, renderPreview as renderDemoPreview } from './demo.js';

export const typeAliases = {
  small: 'body-sm',
  lead: 'body-lg',
  title: 'h2',
  heading: 'h3',
  price: 'body-lg',
  'card-title': 'body',
};

export function mountCatalog(root) {
  const doc = root?.ownerDocument ?? root;
  const find = (selector) => {
    const node = typeof root?.querySelector === 'function' ? root.querySelector(selector) : doc?.querySelector(selector);
    if (!node) throw new Error(`mountCatalog: missing required mount point ${selector}`);
    return node;
  };
  renderButton(find('#button-specimen'));
  renderCard(find('#card-specimen'));
  renderCollection(find('#collection-specimen'), 'h3');
  for (const variant of ['secondary', 'inverted', 'outlined']) {
    renderButton(find(`#button-${variant}`), variant);
  }
  renderForms(find('#forms-specimen'));
  const overviewControls = find('#overview-controls');
  const overviewType = overviewControls.querySelector('.overview-type');
  renderOverviewControls(overviewControls);
  if (overviewType) overviewControls.prepend(overviewType);
  const micro = find('#spacing-micro');
  const microButton = doc.createElement('button');
  micro.append(
    microButton,
    createFormControl({
      id: 'spacing-field',
      label: 'Field group',
      help: 'Label and help share micro-spacing.',
    }),
  );
  return { destroy() {} };
}

export function renderPreview(root) {
  if (!root) throw new Error('renderPreview requires a root element');
  renderDemoPreview(root);
}
