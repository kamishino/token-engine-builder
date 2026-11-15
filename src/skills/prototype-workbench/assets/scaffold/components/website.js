/**
 * Optional multi-page website composition for a workbench project.
 *
 * A website project exports `website` from components/project.js. This module
 * validates that descriptor, routes pages inside the existing Preview sandbox,
 * and renders the developer-facing sitemap/coverage overview. Single-page
 * projects keep using renderPreview and never import this module.
 */

const ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STAGES = new Set(['style-trial', 'website-overview']);

function fail(message) {
  throw new Error(`Invalid website: ${message}`);
}

function isText(value) {
  return typeof value === 'string' && value.trim() !== '';
}

function validatePages(website) {
  const byId = new Map();
  for (const page of website.pages) {
    if (!page || typeof page !== 'object') fail('every page must be an object');
    if (!isText(page.id)) fail('every page requires a non-empty id');
    if (!ID_PATTERN.test(page.id)) fail(`page id "${page.id}" must be kebab-case (a-z, 0-9, hyphen)`);
    if (byId.has(page.id)) fail(`duplicate page id "${page.id}"`);
    if (!isText(page.label)) fail(`page "${page.id}" requires a non-empty label`);
    if (!isText(page.type)) fail(`page "${page.id}" requires a non-empty type`);
    if (typeof page.required !== 'boolean') fail(`page "${page.id}" requires a boolean required flag`);
    if (page.required && !isText(page.reason))
      fail(`required page "${page.id}" must state a reason`);
    if (page.render !== undefined && typeof page.render !== 'function')
      fail(`page "${page.id}" render must be a function when present`);
    if (page.external !== undefined && !isText(page.external))
      fail(`page "${page.id}" external must be a non-empty boundary description when present`);
    if (page.render && page.external !== undefined)
      fail(`page "${page.id}" cannot be both rendered and an external boundary`);
    byId.set(page.id, page);
  }
  for (const page of website.pages) {
    if (page.parentId !== undefined) {
      if (!isText(page.parentId)) fail(`page "${page.id}" parentId must be a non-empty id`);
      if (!byId.has(page.parentId)) fail(`page "${page.id}" names unknown parent "${page.parentId}"`);
      if (page.parentId === page.id) fail(`page "${page.id}" cannot be its own parent`);
    }
  }
  for (const page of website.pages) {
    const seen = new Set();
    let cursor = page;
    while (cursor && cursor.parentId !== undefined) {
      if (seen.has(cursor.id)) fail(`hierarchy cycle at page "${cursor.id}"`);
      seen.add(cursor.id);
      cursor = byId.get(cursor.parentId);
    }
  }
  return byId;
}

function validateFlows(website, byId) {
  if (!Array.isArray(website.flows)) fail('flows must be an array');
  const flowIds = new Set();
  for (const flow of website.flows) {
    if (!flow || typeof flow !== 'object') fail('every flow must be an object');
    if (!isText(flow.id)) fail('every flow requires a non-empty id');
    if (!ID_PATTERN.test(flow.id)) fail(`flow id "${flow.id}" must be kebab-case (a-z, 0-9, hyphen)`);
    if (flowIds.has(flow.id)) fail(`duplicate flow id "${flow.id}"`);
    flowIds.add(flow.id);
    if (!isText(flow.label)) fail(`flow "${flow.id}" requires a non-empty label`);
    if (!isText(flow.success)) fail(`flow "${flow.id}" requires a success condition`);
    if (!Array.isArray(flow.pageIds) || flow.pageIds.length === 0)
      fail(`flow "${flow.id}" requires at least one page`);
    for (const pageId of flow.pageIds) {
      if (!byId.has(pageId)) fail(`flow "${flow.id}" names unknown page "${pageId}"`);
    }
  }
}

function validateAvailability(website, byId) {
  for (const page of website.pages) {
    if (page.required && !page.render && page.external === undefined)
      fail(`required internal page "${page.id}" is neither rendered nor an external boundary`);
  }
  for (const flow of website.flows) {
    for (const pageId of flow.pageIds) {
      const page = byId.get(pageId);
      if (!page.render && page.external === undefined)
        fail(`flow "${flow.id}" includes unavailable page "${pageId}"`);
    }
  }
}

/**
 * Validate a website descriptor before any DOM mutation.
 * Style trials may leave non-entry pages unrendered; a completed overview may not.
 */
export function validateWebsite(website) {
  if (!website || typeof website !== 'object') fail('descriptor must be an object');
  if (!isText(website.title)) fail('title must be a non-empty string');
  if (!STAGES.has(website.stage)) fail(`stage must be "style-trial" or "website-overview", got ${JSON.stringify(website.stage)}`);
  if (!Array.isArray(website.pages) || website.pages.length === 0) fail('pages must be a non-empty array');
  if (website.createState !== undefined && typeof website.createState !== 'function')
    fail('createState must be a function when present');
  const byId = validatePages(website);
  validateFlows(website, byId);
  if (!isText(website.entry)) fail('entry must name a page id');
  const entry = byId.get(website.entry);
  if (!entry) fail(`entry names unknown page "${website.entry}"`);
  if (!entry.render) fail(`entry page "${entry.id}" must be rendered`);
  if (website.stage === 'website-overview') validateAvailability(website, byId);
  return website;
}

function pageStatus(page) {
  if (page.render) return 'available';
  if (page.external !== undefined) return 'external';
  return 'planned';
}

function routeFromHash(hash) {
  const raw = String(hash ?? '').replace(/^#/, '');
  if (raw === '' || raw === '/') return { id: null, params: new URLSearchParams() };
  if (!raw.startsWith('/')) return { id: null, params: new URLSearchParams(), malformed: raw };
  const body = raw.slice(1);
  const queryAt = body.indexOf('?');
  const id = queryAt === -1 ? body : body.slice(0, queryAt);
  const query = queryAt === -1 ? '' : body.slice(queryAt + 1);
  return { id: decodeURIComponent(id), params: new URLSearchParams(query) };
}

function createMessage(doc, title, body, extra) {
  const wrap = doc.createElement('section');
  wrap.className = 'site-page site-page-message';
  wrap.dataset.sitePageStatus = 'message';
  const heading = doc.createElement('h1');
  heading.className = 'sample-h1';
  heading.textContent = title;
  heading.tabIndex = -1;
  wrap.append(heading);
  const note = doc.createElement('p');
  note.className = 'sample-body';
  note.textContent = body;
  wrap.append(note);
  if (extra) wrap.append(extra);
  return wrap;
}

/**
 * Mount multi-page website previewing inside an existing sandbox root.
 * Journey state is created once per document mount and resets on refresh.
 */
export function mountWebsitePreview({ root, website, onPageChange } = {}) {
  if (!root || typeof root.replaceChildren !== 'function')
    throw new Error('mountWebsitePreview requires an element root');
  const doc = root.ownerDocument ?? document;
  const view = doc.defaultView;
  if (!website) throw new Error('mountWebsitePreview requires a website descriptor');
  validateWebsite(website);
  const byId = new Map(website.pages.map((page) => [page.id, page]));
  const state = typeof website.createState === 'function' ? website.createState() : {};
  let pageMount = null;
  let destroyed = false;
  let initialRoute = true;

  function clearPage() {
    pageMount?.destroy?.();
    pageMount = null;
    root.replaceChildren();
  }

  function gonePage() {
    return byId.get(website.entry) ?? null;
  }

  function navigate(id, params = {}) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value !== undefined && value !== null) search.set(key, String(value));
    }
    const query = search.toString();
    const next = `#/${id}${query ? `?${query}` : ''}`;
    if (view.location.hash === next) return;
    view.location.hash = next;
  }

  function renderUnavailable(title, body, entryId) {
    const link = doc.createElement('a');
    link.href = `#/${entryId}`;
    link.textContent = 'Go to the entry page';
    const wrap = createMessage(doc, title, body, link);
    root.replaceChildren(wrap);
    return wrap;
  }

  function route() {
    if (destroyed) return;
    const { id, params, malformed } = routeFromHash(view.location.hash);
    clearPage();
    let focusTarget = null;
    let status = 'available';
    let page = null;

    if (malformed !== undefined) {
      status = 'invalid';
      focusTarget = renderUnavailable(
        'Page not found',
        `This preview cannot open "${malformed}". Choose an available destination below.`,
        website.entry,
      );
    } else {
      page = id === null ? gonePage() : (byId.get(id) ?? null);
      if (id !== null && !page) {
        status = 'invalid';
        focusTarget = renderUnavailable(
          'Page not found',
          `No destination "${id}" is part of this prototype. Choose an available destination below.`,
          website.entry,
        );
      } else if (!page) {
        status = 'invalid';
        focusTarget = renderUnavailable(
          'No entry page',
          'This prototype has no entry page to open.',
          website.entry,
        );
      } else if (page.external !== undefined) {
        status = 'external';
        focusTarget = renderUnavailable(
          `${page.label} happens outside this prototype`,
          page.external,
          website.entry,
        );
      } else if (!page.render) {
        status = 'planned';
        focusTarget = renderUnavailable(
          `${page.label} is not built yet`,
          'This destination is part of the confirmed plan but has no prototype page yet.',
          website.entry,
        );
      } else {
        const wrap = doc.createElement('div');
        wrap.className = 'site-page';
        wrap.dataset.sitePage = page.id;
        root.append(wrap);
        try {
          pageMount = page.render(wrap, { state, params, navigate }) ?? null;
        } catch (error) {
          pageMount = null;
          root.replaceChildren();
          status = 'error';
          focusTarget = renderUnavailable(
            `${page.label} failed to render`,
            error instanceof Error ? error.message : String(error),
            website.entry,
          );
          if (error instanceof Error) focusTarget.dataset.siteRenderError = error.message;
        }
        if (status === 'available') focusTarget = wrap;
      }
    }

    doc.title = page ? `${page.label} · ${website.title}` : website.title;
    root.dataset.siteRoute = page ? page.id : status;
    if (!initialRoute && focusTarget) {
      const heading = focusTarget.querySelector?.('h1');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus();
      } else {
        focusTarget.tabIndex = -1;
        focusTarget.focus();
      }
    }
    initialRoute = false;
    onPageChange?.({ id: page?.id ?? id ?? null, page, status });
  }

  const onHashChange = () => route();
  view.addEventListener('hashchange', onHashChange);
  route();

  return {
    get state() {
      return state;
    },
    navigate,
    destroy() {
      destroyed = true;
      view.removeEventListener('hashchange', onHashChange);
      clearPage();
    },
  };
}

function statusLabel(status) {
  if (status === 'available') return 'Available';
  if (status === 'external') return 'External boundary';
  return 'Planned';
}

/**
 * Render the developer-facing sitemap, coverage and journey summary.
 * This never appears in the consumer Preview.
 */
export function mountWebsiteOverview({ root, website, openPage } = {}) {
  if (!root || typeof root.replaceChildren !== 'function')
    throw new Error('mountWebsiteOverview requires an element root');
  if (!website) throw new Error('mountWebsiteOverview requires a website descriptor');
  validateWebsite(website);
  const doc = root.ownerDocument ?? document;
  const byId = new Map(website.pages.map((page) => [page.id, page]));

  const section = doc.createElement('section');
  section.id = 'website-overview';
  section.className = 'chapter';
  section.dataset.catalogSection = '';
  section.setAttribute('aria-labelledby', 'website-overview-heading');
  const heading = doc.createElement('h2');
  heading.id = 'website-overview-heading';
  heading.className = 'section-heading';
  heading.tabIndex = -1;
  heading.textContent = 'Website overview';
  const note = doc.createElement('p');
  note.className = 'section-note';
  note.textContent =
    website.stage === 'style-trial'
      ? 'Representative style trial. Destinations marked Planned are part of the confirmed plan but have no prototype page yet.'
      : 'Confirmed coverage with every required internal destination available.';
  section.append(heading, note);

  const entryPage = byId.get(website.entry);
  const requiredInternal = website.pages.filter((page) => page.required && page.external === undefined);
  const availableRequired = requiredInternal.filter((page) => page.render);
  const types = new Set(requiredInternal.map((page) => page.type));
  const summary = doc.createElement('p');
  summary.className = 'section-note';
  summary.dataset.siteStage = website.stage;
  summary.textContent = `Entry ${entryPage?.label ?? website.entry} · ${availableRequired.length} of ${requiredInternal.length} required internal destinations available · ${types.size} required page type${types.size === 1 ? '' : 's'} · ${website.flows.length} journey${website.flows.length === 1 ? '' : 's'}`;
  section.append(summary);

  function openLink(page, params) {
    const link = doc.createElement('a');
    link.href = `preview.html#/${page.id}${params ? `?${params}` : ''}`;
    link.dataset.sitePageLink = page.id;
    link.textContent = page.label;
    link.addEventListener('click', (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      if (typeof openPage !== 'function') return;
      event.preventDefault();
      openPage({ id: page.id, params });
    });
    return link;
  }

  const sitemap = doc.createElement('div');
  sitemap.className = 'site-overview-block';
  const sitemapHeading = doc.createElement('h3');
  sitemapHeading.className = 'subsection-heading';
  sitemapHeading.textContent = 'Sitemap';
  const list = doc.createElement('ul');
  list.className = 'site-overview-tree';
  const childrenOf = (parentId) =>
    website.pages.filter((page) =>
      parentId === undefined ? page.parentId === undefined : page.parentId === parentId,
    );
  const walk = (parentId, parent) => {
    for (const page of childrenOf(parentId)) {
      const item = doc.createElement('li');
      const status = pageStatus(page);
      const label = doc.createElement('span');
      label.className = 'site-overview-label';
      if (status === 'available') label.append(openLink(page));
      else label.textContent = page.label;
      const meta = doc.createElement('code');
      meta.className = 'technical-chip';
      meta.textContent = page.type;
      const badge = doc.createElement('span');
      badge.className = 'evidence-badge';
      badge.dataset.siteStatus = status;
      badge.textContent = statusLabel(status);
      item.append(label, doc.createTextNode(' '), meta, doc.createTextNode(' '), badge);
      if (status !== 'available') {
        const missing = doc.createElement('a');
        missing.href = `preview.html#/${page.id}`;
        missing.className = 'site-overview-direct';
        missing.textContent = 'direct';
        missing.title = 'Open this destination directly in Preview';
        item.append(doc.createTextNode(' '), missing);
      }
      parent.append(item);
      if (childrenOf(page.id).length > 0) {
        const nested = doc.createElement('ul');
        item.append(nested);
        walk(page.id, nested);
      }
    }
  };
  const treeRoot = doc.createElement('ul');
  treeRoot.className = 'site-overview-tree';
  walk(undefined, treeRoot);
  sitemap.append(sitemapHeading, treeRoot);
  section.append(sitemap);

  const inventory = doc.createElement('div');
  inventory.className = 'site-overview-block';
  const inventoryHeading = doc.createElement('h3');
  inventoryHeading.className = 'subsection-heading';
  inventoryHeading.textContent = 'Page inventory';
  const table = doc.createElement('table');
  table.className = 'spec-table';
  const thead = doc.createElement('thead');
  const headRow = doc.createElement('tr');
  for (const label of ['Destination', 'Type', 'Required', 'Reason', 'Status']) {
    const cell = doc.createElement('th');
    cell.scope = 'col';
    cell.textContent = label;
    headRow.append(cell);
  }
  thead.append(headRow);
  const tbody = doc.createElement('tbody');
  for (const page of website.pages) {
    const status = pageStatus(page);
    const row = doc.createElement('tr');
    const nameCell = doc.createElement('td');
    nameCell.append(status === 'available' ? openLink(page) : doc.createTextNode(page.label));
    const typeCell = doc.createElement('td');
    const typeChip = doc.createElement('code');
    typeChip.className = 'technical-chip';
    typeChip.textContent = page.type;
    typeCell.append(typeChip);
    const requiredCell = doc.createElement('td');
    requiredCell.textContent = page.required ? 'Yes' : 'No';
    const reasonCell = doc.createElement('td');
    reasonCell.textContent = page.reason ?? (page.external === undefined ? '—' : page.external);
    const statusCell = doc.createElement('td');
    const badge = doc.createElement('span');
    badge.className = 'evidence-badge';
    badge.dataset.siteStatus = status;
    badge.textContent = statusLabel(status);
    statusCell.append(badge);
    row.append(nameCell, typeCell, requiredCell, reasonCell, statusCell);
    tbody.append(row);
  }
  table.append(thead, tbody);
  inventory.append(inventoryHeading, table);
  section.append(inventory);

  if (website.flows.length > 0) {
    const journeys = doc.createElement('div');
    journeys.className = 'site-overview-block';
    const journeysHeading = doc.createElement('h3');
    journeysHeading.className = 'subsection-heading';
    journeysHeading.textContent = 'Journeys';
    const flowList = doc.createElement('dl');
    flowList.className = 'site-overview-journeys';
    for (const flow of website.flows) {
      const term = doc.createElement('dt');
      term.textContent = flow.label;
      const detail = doc.createElement('dd');
      const steps = flow.pageIds.map((pageId) => byId.get(pageId)?.label ?? pageId).join(' → ');
      detail.textContent = `${steps} · success: ${flow.success}`;
      flowList.append(term, detail);
    }
    journeys.append(journeysHeading, flowList);
    section.append(journeys);
  }

  root.append(section);

  return {
    section,
    destroy() {
      section.remove();
    },
  };
}
