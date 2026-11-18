/* Electronics-store example: shared sample data, site chrome and page renderers. */

export interface Product {
  readonly id: string;
  readonly name: string;
  readonly price: number;
  readonly summary: string;
  readonly condition: string;
  readonly warranty: string;
  readonly image: string;
  readonly imageAlt: string;
}

export interface CartLine {
  id: string;
  quantity: number;
}

export interface SimulatedOrder {
  name: string;
  email: string;
  city: string;
  total: number;
  items: number;
}

export interface StoreState {
  cart: CartLine[];
  order: SimulatedOrder | null;
}

export interface PageContext<S> {
  state: S;
  params: URLSearchParams;
  navigate(id: string, params?: Record<string, string>): void;
}

export interface PageView {
  element: HTMLElement;
  destroy?(): void;
}

export interface SiteShell extends PageView {
  updateCart(): void;
}

export const PRODUCTS: readonly Product[] = [
  {
    id: 'atlas-14',
    name: 'Atlas 14 laptop',
    price: 2199,
    summary: '14-inch refurbished laptop, 16 GB memory, 512 GB storage.',
    condition: 'Refurbished · Grade A',
    warranty: '12-month limited warranty',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    imageAlt: 'Headphones on a yellow background (disclosed stock stand-in)',
  },
  {
    id: 'nimbus-13',
    name: 'Nimbus 13 laptop',
    price: 1749,
    summary: '13-inch refurbished laptop, 8 GB memory, 256 GB storage.',
    condition: 'Refurbished · Grade B',
    warranty: '6-month limited warranty',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    imageAlt: 'Headphones on a yellow background (disclosed stock stand-in)',
  },
  {
    id: 'sonora-15',
    name: 'Sonora 15 laptop',
    price: 2799,
    summary: '15-inch refurbished laptop, 32 GB memory, 1 TB storage.',
    condition: 'Refurbished · Grade A',
    warranty: '12-month limited warranty',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    imageAlt: 'Headphones on a yellow background (disclosed stock stand-in)',
  },
];

export function productById(id: string): Product | null {
  return PRODUCTS.find((product) => product.id === id) ?? null;
}

export function formatPrice(value: number): string {
  return `$${value.toLocaleString('en-US')}`;
}

function el<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = doc.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function cartCount(state: StoreState): number {
  return state.cart.reduce((sum, line) => sum + line.quantity, 0);
}

function cartTotal(state: StoreState): number {
  return state.cart.reduce((sum, line) => {
    const product = productById(line.id);
    return sum + (product ? product.price * line.quantity : 0);
  }, 0);
}

/** Shared header, main region and footer for every page of the site. */
export function renderSite(doc: Document, state: StoreState, content: HTMLElement): SiteShell {
  const page = el(doc, 'div', 'site-page');
  const header = el(doc, 'header', 'site-header page-grid');
  header.dataset.pageGrid = '';
  const inner = el(doc, 'div', 'site-header-inner');
  const brand = el(doc, 'a', 'site-brand', 'Northline laptops');
  brand.href = '#/home';
  const nav = el(doc, 'nav', 'site-nav');
  nav.setAttribute('aria-label', 'Main');
  for (const [label, id] of [
    ['Laptops', 'listing'],
    ['Cart', 'cart'],
    ['Support', 'support'],
  ] as const) {
    const link = el(doc, 'a', 'site-nav-link', label);
    link.href = `#/${id}`;
    nav.append(link);
  }
  const cart = el(doc, 'a', 'site-cart', '');
  cart.href = '#/cart';
  inner.append(brand, nav, cart);
  header.append(inner);

  const main = el(doc, 'main', 'site-main page-grid');
  main.dataset.pageGrid = '';
  main.append(content);
  const footer = el(doc, 'footer', 'site-footer page-grid');
  footer.dataset.pageGrid = '';
  footer.append(
    el(doc, 'p', '', 'Representative prototype data. Nothing is ordered, charged or stored.'),
    el(
      doc,
      'p',
      'site-footer-note',
      'Illustrative image: Unsplash headphones, used as a disclosed stand-in under the Unsplash licence.',
    ),
  );
  page.append(header, main, footer);

  const updateCart = (): void => {
    cart.textContent = `Cart · ${cartCount(state)}`;
  };
  updateCart();

  return { element: page, updateCart, destroy() {} };
}

function productCard(doc: Document, product: Product): HTMLElement {
  const card = el(doc, 'article', 'site-card');
  const image = el(doc, 'img', 'site-card-image');
  image.src = product.image;
  image.alt = product.imageAlt;
  image.loading = 'lazy';
  const title = el(doc, 'h3', 'site-card-title', product.name);
  const price = el(doc, 'p', 'site-price', formatPrice(product.price));
  const note = el(doc, 'p', 'site-meta', product.condition);
  const link = el(doc, 'a', 'site-card-link', 'View details');
  link.href = `#/product?item=${product.id}`;
  card.append(image, title, note, price, link);
  return card;
}

export function renderHome(doc: Document, { state }: PageContext<StoreState>): SiteShell {
  const wrap = el(doc, 'div', 'site-home');
  const hero = el(doc, 'section', 'site-hero');
  hero.append(
    el(doc, 'p', 'site-eyebrow', 'Refurbished laptops, checked twice'),
    el(doc, 'h1', 'site-title', 'A laptop that still has years of work in it.'),
    el(
      doc,
      'p',
      'site-lead',
      'Three refurbished models, each inspected, graded and sold with a stated warranty.',
    ),
  );
  const cta = el(doc, 'a', 'site-button', 'Browse laptops');
  cta.href = '#/listing';
  hero.append(cta);
  wrap.append(hero);

  const why = el(doc, 'section', 'site-section');
  why.append(el(doc, 'h2', 'site-h2', 'Why buy refurbished here'));
  const claims = el(doc, 'ul', 'site-claims');
  for (const claim of [
    'Every model is inspected and graded before listing.',
    'Warranty length is stated on the product page, not buried in a policy.',
    'Prices include the condition and configuration shown, with no upsell step.',
  ]) {
    claims.append(el(doc, 'li', '', claim));
  }
  why.append(claims);
  wrap.append(why);

  const featured = el(doc, 'section', 'site-section');
  featured.append(el(doc, 'h2', 'site-h2', 'Two models people ask about'));
  const grid = el(doc, 'div', 'site-grid');
  for (const product of PRODUCTS.slice(0, 2)) grid.append(productCard(doc, product));
  featured.append(grid);
  wrap.append(featured);
  return renderSite(doc, state, wrap);
}

export function renderListing(doc: Document, { state }: PageContext<StoreState>): SiteShell {
  const wrap = el(doc, 'div', 'site-listing');
  wrap.append(el(doc, 'h1', 'site-title', 'All refurbished laptops'));
  wrap.append(
    el(
      doc,
      'p',
      'site-lead',
      'Three models in stock in this prototype. Prices and grades are representative.',
    ),
  );
  const grid = el(doc, 'div', 'site-grid');
  for (const product of PRODUCTS) grid.append(productCard(doc, product));
  wrap.append(grid);
  return renderSite(doc, state, wrap);
}

export function renderProduct(
  doc: Document,
  { state, params }: PageContext<StoreState>,
): SiteShell {
  const product = productById(params.get('item') ?? '');
  const wrap = el(doc, 'div', 'site-product');
  if (!product) {
    wrap.append(
      el(doc, 'h1', 'site-title', 'That laptop is not in this prototype'),
      el(doc, 'p', 'site-lead', 'The requested model is unknown. Choose one from the listing.'),
    );
    const back = el(doc, 'a', 'site-button', 'Back to laptops');
    back.href = '#/listing';
    wrap.append(back);
    return renderSite(doc, state, wrap);
  }
  const image = el(doc, 'img', 'site-product-image');
  image.src = product.image;
  image.alt = product.imageAlt;
  const details = el(doc, 'div', 'site-product-details');
  details.append(
    el(doc, 'p', 'site-eyebrow', product.condition),
    el(doc, 'h1', 'site-title', product.name),
    el(doc, 'p', 'site-price', formatPrice(product.price)),
    el(doc, 'p', 'site-lead', product.summary),
    el(doc, 'p', 'site-meta', product.warranty),
  );
  const add = el(doc, 'button', 'site-button', 'Add to cart');
  add.type = 'button';
  const status = el(doc, 'p', 'site-status');
  status.setAttribute('role', 'status');
  const site = renderSite(doc, state, wrap);
  add.addEventListener('click', () => {
    const existing = state.cart.find((line) => line.id === product.id);
    if (existing) existing.quantity += 1;
    else state.cart.push({ id: product.id, quantity: 1 });
    site.updateCart();
    status.textContent = `${product.name} added. Cart now holds ${cartCount(state)} item(s).`;
  });
  details.append(add, status);
  wrap.append(image, details);
  return site;
}

export function renderCart(doc: Document, { state }: PageContext<StoreState>): SiteShell {
  const wrap = el(doc, 'div', 'site-cart-page');
  wrap.append(el(doc, 'h1', 'site-title', 'Your cart'));
  const body = el(doc, 'div', 'site-cart-body');
  const status = el(doc, 'p', 'site-status');
  status.setAttribute('role', 'status');
  const site = renderSite(doc, state, wrap);
  wrap.append(body, status);

  const renderLines = (): void => {
    body.replaceChildren();
    if (state.cart.length === 0) {
      body.append(
        el(doc, 'p', 'site-lead', 'Your cart is empty. Nothing has been added in this prototype.'),
      );
      const back = el(doc, 'a', 'site-button', 'Browse laptops');
      back.href = '#/listing';
      body.append(back);
      return;
    }
    const list = el(doc, 'ul', 'site-cart-list');
    for (const line of state.cart) {
      const product = productById(line.id);
      if (!product) continue;
      const item = el(doc, 'li', 'site-cart-line');
      item.append(
        el(doc, 'span', '', `${product.name} × ${line.quantity}`),
        el(doc, 'span', 'site-price', formatPrice(product.price * line.quantity)),
      );
      const remove = el(doc, 'button', 'site-link-button', 'Remove');
      remove.type = 'button';
      remove.addEventListener('click', () => {
        state.cart = state.cart.filter((entry) => entry.id !== product.id);
        site.updateCart();
        renderLines();
        status.textContent = `${product.name} removed. Cart now holds ${cartCount(state)} item(s).`;
      });
      item.append(remove);
      list.append(item);
    }
    const checkout = el(doc, 'a', 'site-button', 'Go to checkout');
    checkout.href = '#/checkout';
    body.append(
      list,
      el(doc, 'p', 'site-total', `Subtotal ${formatPrice(cartTotal(state))}`),
      checkout,
    );
  };

  renderLines();
  return site;
}

interface CheckoutField {
  group: HTMLElement;
  input: HTMLInputElement;
  error: HTMLElement;
}

export function renderCheckout(
  doc: Document,
  { state, navigate }: PageContext<StoreState>,
): SiteShell {
  const wrap = el(doc, 'div', 'site-checkout');
  wrap.append(el(doc, 'h1', 'site-title', 'Checkout'));
  const site = renderSite(doc, state, wrap);
  if (state.cart.length === 0) {
    wrap.append(el(doc, 'p', 'site-lead', 'There is nothing to check out.'));
    const back = el(doc, 'a', 'site-button', 'Browse laptops');
    back.href = '#/listing';
    wrap.append(back);
    return site;
  }
  wrap.append(
    el(
      doc,
      'p',
      'site-lead',
      'This is a local simulation. No payment details are collected and nothing is ordered or sent.',
    ),
  );
  const form = el(doc, 'form', 'site-form');
  form.noValidate = true;
  const field = (name: string, label: string, type = 'text'): CheckoutField => {
    const group = el(doc, 'div', 'site-field');
    const labelNode = el(doc, 'label', '', label);
    labelNode.htmlFor = `checkout-${name}`;
    const input = el(doc, 'input');
    input.type = type;
    input.id = `checkout-${name}`;
    input.name = name;
    const error = el(doc, 'p', 'site-field-error');
    error.id = `checkout-${name}-error`;
    input.setAttribute('aria-describedby', error.id);
    group.append(labelNode, input, error);
    return { group, input, error };
  };
  const name = field('name', 'Full name');
  const email = field('email', 'Email', 'email');
  const city = field('city', 'Delivery city');
  const submit = el(doc, 'button', 'site-button', 'Simulate order');
  submit.type = 'submit';
  const status = el(doc, 'p', 'site-status');
  status.setAttribute('role', 'status');
  form.append(name.group, email.group, city.group, submit);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    let valid = true;
    const check = (control: CheckoutField, condition: boolean, message: string): void => {
      control.error.textContent = condition ? '' : message;
      control.input.setAttribute('aria-invalid', String(!condition));
      if (!condition) valid = false;
    };
    check(name, name.input.value.trim() !== '', 'Enter the name for this simulated order.');
    check(
      email,
      /.+@.+\..+/.test(email.input.value.trim()),
      'Enter an email address for the receipt preview.',
    );
    check(city, city.input.value.trim() !== '', 'Enter a delivery city.');
    if (!valid) {
      status.textContent = 'Order not simulated: fix the highlighted fields.';
      return;
    }
    state.order = {
      name: name.input.value.trim(),
      email: email.input.value.trim(),
      city: city.input.value.trim(),
      total: cartTotal(state),
      items: cartCount(state),
    };
    state.cart = [];
    navigate('confirmation');
  });

  wrap.append(form, status);
  return site;
}

export function renderConfirmation(
  doc: Document,
  { state }: PageContext<StoreState>,
): SiteShell {
  const wrap = el(doc, 'div', 'site-confirmation');
  wrap.append(el(doc, 'h1', 'site-title', 'Order simulation'));
  const site = renderSite(doc, state, wrap);
  if (!state.order) {
    wrap.append(
      el(doc, 'p', 'site-lead', 'No simulated order exists in this session. Nothing was ordered.'),
    );
    const back = el(doc, 'a', 'site-button', 'Back to the shop');
    back.href = '#/home';
    wrap.append(back);
    return site;
  }
  wrap.append(
    el(doc, 'p', 'site-lead', `Simulated confirmation for ${state.order.name}.`),
    el(
      doc,
      'p',
      '',
      `${state.order.items} item(s) · ${formatPrice(state.order.total)} · delivery to ${state.order.city}.`,
    ),
    el(
      doc,
      'p',
      'site-status',
      'Nothing was ordered, charged or sent. This page only demonstrates the flow.',
    ),
  );
  const back = el(doc, 'a', 'site-button', 'Return to the shop');
  back.href = '#/home';
  wrap.append(back);
  return site;
}

export function renderSupport(doc: Document, { state }: PageContext<StoreState>): SiteShell {
  const wrap = el(doc, 'div', 'site-support');
  wrap.append(
    el(doc, 'h1', 'site-title', 'Laptop support'),
    el(doc, 'p', 'site-lead', 'What this prototype covers, and what it does not.'),
  );
  const claims = el(doc, 'ul', 'site-claims');
  for (const item of [
    'Warranty length and condition grade are stated on each product page.',
    'A real store would need a returns process, contact channel and service centre; this prototype has none.',
    'No support request is sent from this page, and no account or order history is stored.',
  ]) {
    claims.append(el(doc, 'li', '', item));
  }
  wrap.append(claims);
  const back = el(doc, 'a', 'site-button', 'Back to the shop');
  back.href = '#/home';
  wrap.append(back);
  return renderSite(doc, state, wrap);
}
