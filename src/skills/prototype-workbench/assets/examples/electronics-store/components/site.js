/* Electronics-store example: confirmed website descriptor and local journey state. */

import {
  renderCart,
  renderCheckout,
  renderConfirmation,
  renderHome,
  renderListing,
  renderProduct,
  renderSupport,
} from './storefront.js';

/** Wrap a page renderer in the prototype's page-mount contract. */
const mount = (render) => (container, context) => {
  const view = render(container.ownerDocument, context);
  container.append(view.element);
  return { destroy: () => view.destroy?.() };
};

export const website = {
  title: 'Northline laptops',
  stage: 'website-overview',
  entry: 'home',
  createState: () => ({ cart: [], order: null }),
  pages: [
    {
      id: 'home',
      label: 'Home',
      type: 'landing',
      required: true,
      reason: 'Entry point that explains the refurbished offer and starts browsing.',
      render: mount(renderHome),
    },
    {
      id: 'listing',
      label: 'Laptops',
      type: 'product listing',
      parentId: 'home',
      required: true,
      reason: 'Lets a visitor compare the available models before choosing one.',
      render: mount(renderListing),
    },
    {
      id: 'product',
      label: 'Laptop detail',
      type: 'product detail',
      parentId: 'listing',
      required: true,
      reason: 'Lets a visitor assess one model, its condition and warranty, then add it to the cart.',
      render: mount(renderProduct),
    },
    {
      id: 'cart',
      label: 'Cart',
      type: 'cart',
      parentId: 'home',
      required: true,
      reason: 'Lets a visitor review and change the selection before claiming an order.',
      render: mount(renderCart),
    },
    {
      id: 'checkout',
      label: 'Checkout',
      type: 'checkout step',
      parentId: 'cart',
      required: true,
      reason: 'Collects the simulated contact details that produce an order outcome.',
      render: mount(renderCheckout),
    },
    {
      id: 'confirmation',
      label: 'Order simulation',
      type: 'confirmation',
      parentId: 'checkout',
      required: true,
      reason:
        'Shows the observable result of the local purchase flow without claiming a real order.',
      render: mount(renderConfirmation),
    },
    {
      id: 'support',
      label: 'Laptop support',
      type: 'support',
      parentId: 'home',
      required: true,
      reason:
        'Answers the pre-purchase warranty and after-purchase support questions the brief names.',
      render: mount(renderSupport),
    },
    {
      id: 'payment',
      label: 'Card payment',
      type: 'external boundary',
      parentId: 'checkout',
      required: true,
      reason: 'A real store delegates card authorisation to a payment provider.',
      external:
        'Card payment and authorisation happen on the payment provider side, never in this prototype.',
    },
  ],
  flows: [
    {
      id: 'purchase',
      label: 'Buy one laptop',
      pageIds: ['home', 'listing', 'product', 'cart', 'checkout', 'confirmation'],
      success:
        'Confirmation names the simulated buyer, the item count and the total, and clears the cart.',
    },
    {
      id: 'warranty-question',
      label: 'Check warranty coverage before buying',
      pageIds: ['home', 'listing', 'product', 'support'],
      success:
        'The visitor can read the warranty term on the product page and the support limits.',
    },
  ],
};
