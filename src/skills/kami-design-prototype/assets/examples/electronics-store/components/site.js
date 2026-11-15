/* Electronics-store example: renderer map bound to the confirmed website plan. */

import sitePlan from 'virtual:workbench-site-plan';
import {
  renderCart,
  renderCheckout,
  renderConfirmation,
  renderHome,
  renderListing,
  renderProduct,
  renderSupport,
} from './storefront.js';
import { bindWebsitePlan } from './website.js';

/** Wrap a page renderer in the prototype's page-mount contract. */
const mount = (render) => (container, context) => {
  const view = render(container.ownerDocument, context);
  container.append(view.element);
  return { destroy: () => view.destroy?.() };
};

const renderers = {
  home: mount(renderHome),
  listing: mount(renderListing),
  product: mount(renderProduct),
  cart: mount(renderCart),
  checkout: mount(renderCheckout),
  confirmation: mount(renderConfirmation),
  support: mount(renderSupport),
};

export const website = bindWebsitePlan(sitePlan, {
  stage: 'website-overview',
  renderers,
  createState: () => ({ cart: [], order: null }),
});
