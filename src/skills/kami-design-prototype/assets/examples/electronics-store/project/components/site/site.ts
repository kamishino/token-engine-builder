/* Electronics-store example: page renderers bound to the confirmed website plan. */

import sitePlan from 'virtual:workbench-site-plan';
import { bindWebsitePlan } from '../../../components/website.js';
import type { PageContext, PageView, StoreState } from '../storefront/storefront.ts';
import {
  renderCart,
  renderCheckout,
  renderConfirmation,
  renderHome,
  renderListing,
  renderProduct,
  renderSupport,
} from '../storefront/storefront.ts';

type PageRenderer = (doc: Document, context: PageContext<StoreState>) => PageView;

/** Wrap a page renderer in the prototype's page-mount contract. */
const mount =
  (render: PageRenderer) =>
  (container: HTMLElement, context: PageContext<StoreState>): { destroy(): void } => {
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
  createState: (): StoreState => ({ cart: [], order: null }),
});
