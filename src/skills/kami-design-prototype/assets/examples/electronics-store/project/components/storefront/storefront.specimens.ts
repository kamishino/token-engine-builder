import { createIcon } from '../../../components/icons.js';
import { appendSpacingEvidence } from '../../../components/spacing-evidence.js';
import {
  formatPrice,
  PRODUCTS,
  renderCheckout,
  renderSite,
  type PageContext,
  type StoreState,
} from './storefront.ts';

function section(doc: Document, id: string, label: string, chip?: string): HTMLElement {
  const node = doc.createElement('section');
  node.id = id;
  node.className = 'chapter';
  node.dataset.catalogSection = '';
  node.setAttribute('aria-labelledby', `${id}-heading`);
  const heading = doc.createElement('h2');
  heading.id = `${id}-heading`;
  heading.className = 'section-heading';
  heading.tabIndex = -1;
  heading.textContent = label;
  if (chip) {
    const chipNode = doc.createElement('span');
    chipNode.className = 'atomic-chip';
    chipNode.dataset.atomicLevel = chip;
    chipNode.textContent = chip.charAt(0).toUpperCase() + chip.slice(1);
    heading.append(doc.createTextNode(' '), chipNode);
  }
  node.append(heading);
  return node;
}

function note(doc: Document, text: string): HTMLElement {
  const node = doc.createElement('p');
  node.className = 'section-note';
  node.textContent = text;
  return node;
}

function cardMarkup(doc: Document, product: (typeof PRODUCTS)[number]): HTMLElement {
  const card = doc.createElement('article');
  card.className = 'site-card';
  const image = doc.createElement('img');
  image.className = 'site-card-image';
  image.src = product.image;
  image.alt = product.imageAlt;
  image.loading = 'lazy';
  const title = doc.createElement('h3');
  title.className = 'site-card-title';
  title.textContent = product.name;
  const meta = doc.createElement('p');
  meta.className = 'site-meta';
  meta.textContent = product.condition;
  const price = doc.createElement('p');
  price.className = 'site-price';
  price.textContent = formatPrice(product.price);
  const link = doc.createElement('a');
  link.className = 'site-card-link';
  link.href = `./preview.html#/product?item=${product.id}`;
  link.textContent = 'View details';
  card.append(image, title, meta, price, link);
  return card;
}

export function mountStorefrontSpecimens(doc: Document): HTMLElement[] {

  const atoms = section(doc, 'store-action', 'Primary action', 'atom');
  atoms.dataset.projectSource = 'src/project/components/storefront/storefront.specimens.ts';
  atoms.append(note(doc, 'The one action style used by product and cart pages.'));
  const actionHost = doc.createElement('div');
  actionHost.className = 'store-action-demo';
  const action = doc.createElement('button');
  action.type = 'button';
  action.className = 'site-button';
  action.append(createIcon('laptop'), doc.createTextNode(' Add to cart'));
  const actionStatus = doc.createElement('p');
  actionStatus.className = 'site-status';
  actionStatus.setAttribute('role', 'status');
  action.addEventListener('click', () => {
    actionStatus.textContent = 'Catalog demo only. Use the Preview pages for the local flow.';
  });
  actionHost.append(action, actionStatus);
  atoms.append(actionHost);

  const cards = section(doc, 'store-card', 'Product card', 'molecule');
  cards.dataset.projectSource = 'src/project/components/storefront/storefront.specimens.ts';
  cards.append(
    note(doc, 'Image, title, condition, price and one action, shared by listing and home.'),
  );
  const cardHost = doc.createElement('div');
  cardHost.className = 'site-card-wrap';
  const card = cardMarkup(doc, PRODUCTS[0]);
  cardHost.append(card);
  cards.append(cardHost);

  const checkoutSection = section(doc, 'store-checkout', 'Checkout form', 'molecule');
  checkoutSection.dataset.projectSource = 'src/project/components/storefront/storefront.ts';
  checkoutSection.append(
    note(doc, 'Simulated order fields with local validation. No payment details are collected.'),
  );
  const checkoutHost = doc.createElement('div');
  checkoutHost.className = 'site-checkout-demo';
  checkoutHost.setAttribute('lang', 'en');
  const demoState: StoreState = { cart: [{ id: PRODUCTS[0].id, quantity: 1 }], order: null };
  const demoContext: PageContext<StoreState> = {
    state: demoState,
    params: new URLSearchParams(),
    navigate: () => {},
  };
  const checkoutView = renderCheckout(doc, demoContext);
  checkoutHost.append(checkoutView.element);
  checkoutSection.append(checkoutHost);

  const listing = section(doc, 'store-listing', 'Laptop listing', 'organism');
  listing.dataset.projectSource = 'src/project/components/storefront/storefront.specimens.ts';
  listing.append(note(doc, 'The three sample models composed from the shared product card.'));
  const listingHost = doc.createElement('div');
  listingHost.className = 'site-listing-demo';
  const grid = doc.createElement('div');
  grid.className = 'site-grid';
  for (const product of PRODUCTS) grid.append(cardMarkup(doc, product));
  listingHost.append(grid);
  listing.append(listingHost);

  const headerSection = section(doc, 'store-header', 'Site header', 'organism');
  headerSection.dataset.projectSource = 'src/project/components/storefront/storefront.ts';
  headerSection.append(
    note(doc, 'Brand, primary navigation and cart count, shared by every page.'),
  );
  const headerHost = doc.createElement('div');
  headerHost.className = 'site-header-demo';
  const headerState: StoreState = { cart: [{ id: PRODUCTS[0].id, quantity: 2 }], order: null };
  const siteView = renderSite(doc, headerState, doc.createElement('div'));
  const header = siteView.element.querySelector('.site-header');
  if (header) headerHost.append(header);
  headerSection.append(headerHost);

  const pages = section(doc, 'store-pages', 'Website pages', 'templates');
  pages.dataset.projectSource = 'src/project/components/storefront/storefront.specimens.ts';
  pages.append(
    note(
      doc,
      'Every confirmed destination, openable directly in Preview. The dashboard overview carries the full coverage status.',
    ),
  );
  const pageList = doc.createElement('ul');
  pageList.className = 'store-page-list';
  for (const [label, route] of [
    ['Home', 'home'],
    ['Laptops', 'listing'],
    ['Laptop detail', 'product?item=atlas-14'],
    ['Cart', 'cart'],
    ['Checkout', 'checkout'],
    ['Order simulation', 'confirmation'],
    ['Laptop support', 'support'],
  ] as const) {
    const item = doc.createElement('li');
    const link = doc.createElement('a');
    link.href = `./preview.html#/${route}`;
    link.target = '_blank';
    link.rel = 'noreferrer';
    link.textContent = label;
    item.append(link);
    pageList.append(item);
  }
  pages.append(pageList);

  appendSpacingEvidence(cardHost, 'micro', [
    {
      label: 'Card padding',
      target: '.site-card',
      property: 'padding-block-start',
      token: '--sandbox-semantic-spacing-4',
    },
    {
      label: 'Card row gap',
      target: '.site-card',
      property: 'row-gap',
      token: '--sandbox-semantic-spacing-2',
    },
  ]);
  appendSpacingEvidence(listingHost, 'macro', [
    {
      label: 'Listing column gap',
      target: '.site-grid',
      property: 'column-gap',
      token: '--sandbox-semantic-spacing-6',
    },
  ]);

  return [atoms, cards, checkoutSection, listing, headerSection, pages];
}
