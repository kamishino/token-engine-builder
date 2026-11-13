// Design System Sandbox registry — single metadata source for the workbench.
// Browser-safe: exports metadata + resolvers only. mountSpecimen dynamically
// imports the real page/component implementation; nothing here eagerly imports
// project CSS or components into the shell. Sandbox-owned: no app tokens,
// no app components, no dashboard chrome styles.

export const project = {
  name: "Design System Sandbox",
  description: "Independent design playground",
  mode: "sandbox"
};

export const definitions = [
  {
    id: "foundations",
    label: "Foundations",
    group: "Foundations",
    atomicLevel: null,
    purpose: "Live documentation of the sandbox color, type and spacing tokens, read from the emitted build/tokens.css.",
    source: { path: "pages/foundations.js", anchor: "renderFoundations" },
    props: [
      { name: "title", type: "string", required: false, description: "Foundations heading text" },
      { name: "intro", type: "string", required: false, description: "Short introduction to the token display" }
    ],
    slots: [],
    states: ["default", "empty"],
    tokenBindings: ["--semantic-color-text-primary", "--semantic-color-text-secondary", "--semantic-color-border-default", "--semantic-color-border-strong", "--semantic-color-border-focus", "--component-button-bg", "--component-button-text", "--component-card-bg", "--component-card-border", "--component-input-bg", "--component-input-border", "--component-badge-bg", "--component-badge-text", "--component-button-font-size", "--component-input-font-size", "--component-badge-font-size", "--component-button-padding-x", "--component-button-padding-y", "--component-input-padding-x", "--component-card-padding", "--component-badge-padding-x"],
    composes: []
  },
  {
    id: "button",
    label: "Button",
    group: "Atoms",
    atomicLevel: "atom",
    purpose: "Primary sandbox action control with fixture-only local feedback.",
    source: { path: "components/button.js", anchor: "renderButton" },
    props: [
      { name: "label", type: "string", required: false, description: "Button text" },
      { name: "disabled", type: "boolean", required: false, description: "Disabled state flag" },
      { name: "feedback", type: "string", required: false, description: "Fixture feedback text shown after click" }
    ],
    slots: [],
    states: ["default", "disabled"],
    tokenBindings: ["--component-button-bg", "--component-button-bg-hover", "--component-button-text", "--component-button-focus-ring", "--component-button-disabled-bg", "--component-button-disabled-text", "--component-button-radius", "--component-button-padding-x", "--component-button-padding-y", "--component-button-font-size"],
    composes: []
  },
  {
    id: "input",
    label: "Input",
    group: "Atoms",
    atomicLevel: "atom",
    purpose: "Labelled sandbox text field with hint text.",
    source: { path: "components/input.js", anchor: "renderInput" },
    props: [
      { name: "id", type: "string", required: false, description: "Field id used for the label association" },
      { name: "label", type: "string", required: false, description: "Visible label text" },
      { name: "placeholder", type: "string", required: false, description: "Placeholder text" },
      { name: "disabled", type: "boolean", required: false, description: "Disabled state flag" }
    ],
    slots: [],
    states: ["default", "disabled"],
    tokenBindings: ["--component-input-bg", "--component-input-text", "--component-input-border", "--component-input-focus-border", "--component-input-disabled-bg", "--component-input-disabled-text", "--component-input-radius", "--component-input-padding-x", "--component-input-padding-y", "--component-input-font-size", "--semantic-color-text-primary", "--semantic-color-text-secondary"],
    composes: []
  },
  {
    id: "badge",
    label: "Badge",
    group: "Atoms",
    atomicLevel: "atom",
    purpose: "Small category or status label.",
    source: { path: "components/badge.js", anchor: "renderBadge" },
    props: [{ name: "label", type: "string", required: false, description: "Badge text" }],
    slots: [],
    states: ["default"],
    tokenBindings: ["--component-badge-bg", "--component-badge-text", "--component-badge-border", "--component-badge-radius", "--component-badge-padding-x", "--component-badge-padding-y", "--component-badge-font-size"],
    composes: []
  },
  {
    id: "search-field",
    label: "Search field",
    group: "Molecules",
    atomicLevel: "molecule",
    purpose: "Search input with clear control; filters the library in the sandbox.",
    source: { path: "components/search-field.js", anchor: "renderSearchField" },
    props: [
      { name: "label", type: "string", required: false, description: "Search label text" },
      { name: "placeholder", type: "string", required: false, description: "Placeholder text" }
    ],
    slots: [],
    states: ["default"],
    tokenBindings: ["--component-input-bg", "--component-input-text", "--component-input-border", "--component-input-focus-border", "--component-input-radius", "--component-input-padding-x", "--component-input-padding-y", "--component-input-font-size", "--component-button-padding-y", "--component-button-padding-x", "--component-button-radius", "--component-button-font-size", "--component-badge-bg", "--component-badge-text", "--component-badge-border", "--semantic-color-text-primary", "--semantic-color-text-secondary"],
    composes: ["input"]
  },
  {
    id: "filter-toolbar",
    label: "Filter toolbar",
    group: "Molecules",
    atomicLevel: "molecule",
    purpose: "Category filter buttons for the library collection.",
    source: { path: "components/filter-toolbar.js", anchor: "renderFilterToolbar" },
    props: [
      { name: "options", type: "array", required: false, description: "Array of { id, label } filter options" },
      { name: "activeId", type: "string", required: false, description: "Initially active option id" }
    ],
    slots: [],
    states: ["default"],
    tokenBindings: ["--component-button-bg", "--component-button-text", "--component-button-padding-y", "--component-button-padding-x", "--component-button-radius", "--component-button-font-size", "--component-badge-bg", "--component-badge-text", "--component-badge-border"],
    composes: ["button"]
  },
  {
    id: "page-header",
    label: "Page header",
    group: "Organisms",
    atomicLevel: "organism",
    purpose: "Eyebrow, title, description and actions for a sandbox page.",
    source: { path: "components/page-header.js", anchor: "renderPageHeader" },
    props: [
      { name: "eyebrow", type: "string", required: false, description: "Eyebrow text above the title" },
      { name: "title", type: "string", required: false, description: "Page title text" },
      { name: "description", type: "string", required: false, description: "Supporting description text" },
      { name: "actions", type: "array", required: false, description: "Array of { label } action descriptors" }
    ],
    slots: [],
    states: ["default"],
    tokenBindings: ["--semantic-color-text-primary", "--semantic-color-text-secondary", "--component-button-bg", "--component-button-text", "--component-button-padding-y", "--component-button-padding-x", "--component-button-radius", "--component-button-font-size"],
    composes: ["button"]
  },
  {
    id: "item-collection",
    label: "Item collection",
    group: "Organisms",
    atomicLevel: "organism",
    purpose: "Browsable collection of library studies in grid or list arrangement.",
    source: { path: "components/item-collection.js", anchor: "renderItemCollection" },
    props: [
      { name: "title", type: "string", required: false, description: "Collection heading text" },
      { name: "items", type: "array", required: false, description: "Array of { id, heading, body, category, meta } entries" }
    ],
    slots: [],
    states: ["default", "empty"],
    tokenBindings: ["--component-card-bg", "--component-card-bg-hover", "--component-card-text", "--component-card-border", "--component-card-radius", "--component-card-padding", "--component-button-bg", "--component-button-text", "--component-button-padding-y", "--component-button-padding-x", "--component-button-radius", "--component-button-font-size", "--component-badge-bg", "--component-badge-text", "--component-badge-border", "--component-badge-padding-x", "--component-badge-padding-y", "--component-badge-radius", "--component-badge-font-size", "--semantic-color-text-primary", "--semantic-color-text-secondary", "--semantic-color-border-strong"],
    composes: ["badge"]
  },
  {
    id: "workspace-layout",
    label: "Workspace layout",
    group: "Templates",
    atomicLevel: "template",
    purpose: "Page-level template: header, collection main area and reading aside.",
    source: { path: "components/workspace-layout.js", anchor: "renderWorkspaceLayout" },
    props: [
      { name: "header", type: "object", required: false, description: "PageHeader content object" },
      { name: "collection", type: "object", required: false, description: "ItemCollection content object" },
      { name: "asideTitle", type: "string", required: false, description: "Aside heading text" },
      { name: "asideBody", type: "string", required: false, description: "Aside body text" }
    ],
    slots: [],
    states: ["default", "empty"],
    tokenBindings: ["--component-card-bg", "--component-card-border", "--component-card-radius", "--component-card-padding", "--semantic-color-text-primary", "--semantic-color-text-secondary"],
    composes: ["page-header", "item-collection"]
  },
  {
    id: "library-page",
    label: "Library page",
    group: "Pages",
    atomicLevel: "page",
    purpose: "Complete library page: header, search, category filter and the study collection.",
    source: { path: "pages/library-page.js", anchor: "renderLibraryPage" },
    props: [
      { name: "header", type: "object", required: false, description: "PageHeader content object" },
      { name: "title", type: "string", required: false, description: "Collection heading text" },
      { name: "items", type: "array", required: false, description: "Array of study entries" }
    ],
    slots: [],
    states: ["default", "empty"],
    tokenBindings: ["--semantic-color-text-primary", "--semantic-color-text-secondary", "--component-card-bg", "--component-card-bg-hover", "--component-card-text", "--component-card-border", "--component-card-radius", "--component-card-padding", "--component-button-bg", "--component-button-text", "--component-button-padding-y", "--component-button-padding-x", "--component-button-radius", "--component-button-font-size", "--component-input-bg", "--component-input-text", "--component-input-border", "--component-input-focus-border", "--component-input-radius", "--component-input-padding-x", "--component-input-padding-y", "--component-input-font-size", "--component-badge-bg", "--component-badge-text", "--component-badge-border", "--component-badge-padding-x", "--component-badge-padding-y", "--component-badge-radius", "--component-badge-font-size", "--semantic-color-border-strong"],
    composes: ["page-header", "search-field", "filter-toolbar", "item-collection"]
  },
  {
    id: "item-detail",
    label: "Item detail",
    group: "Pages",
    atomicLevel: "page",
    purpose: "Single study detail with reference table, bookmark action and related studies.",
    source: { path: "pages/item-detail.js", anchor: "renderItemDetail" },
    props: [
      { name: "item", type: "object", required: false, description: "Study entry { heading, body, category, meta }" },
      { name: "related", type: "array", required: false, description: "Array of related study entries" }
    ],
    slots: [],
    states: ["default", "empty"],
    tokenBindings: ["--semantic-color-text-primary", "--semantic-color-text-secondary", "--semantic-color-border-default", "--component-card-bg", "--component-card-text", "--component-card-border", "--component-card-radius", "--component-card-padding", "--component-button-bg", "--component-button-text", "--component-button-padding-y", "--component-button-padding-x", "--component-button-radius", "--component-button-font-size", "--component-badge-bg", "--component-badge-text", "--component-badge-border", "--component-badge-padding-x", "--component-badge-padding-y", "--component-badge-radius", "--component-badge-font-size", "--component-input-font-size"],
    composes: ["button", "badge"]
  }
];

const LIBRARY_ITEMS = [
  { id: "aurora-grid", heading: "Aurora Grid System", body: "A twelve-column layout study with fluid gutters that breathe at narrow widths.", category: "Layout studies", meta: "Grid · Draft" },
  { id: "cerulean-scale", heading: "Cerulean Scale", body: "Brand-kit ramp notes: where the anchor hue holds, where neutral takes over.", category: "Brand kit", meta: "Color · Draft" },
  { id: "interaction-states", heading: "Feedback States", body: "Local-only feedback patterns for empty, error and confirmation moments.", category: "Interaction notes", meta: "States · Draft" },
  { id: "type-hierarchy", heading: "Type Hierarchy", body: "Display, title and body steps on a 4px rhythm, tested at 390px and 1440px.", category: "Brand kit", meta: "Type · Draft" },
  { id: "spacing-rhythm", heading: "Spacing Rhythm", body: "Inset and gap roles mapped to the 4px base unit across cards and toolbars.", category: "Layout studies", meta: "Spacing · Draft" },
  { id: "motion-patterns", heading: "Motion Patterns", body: "Short, reversible transitions that keep focus visible during layout changes.", category: "Interaction notes", meta: "Motion · Draft" }
];

export const specimens = [
  { id: "foundations", label: "Foundations specimen", definitionId: "foundations", variants: [{ id: "default", label: "Default" }], stateIds: ["default", "empty"], themeIds: ["light"], fixtureIds: ["ordinary"] },
  { id: "button", label: "Button specimen", definitionId: "button", variants: [{ id: "default", label: "Default" }], stateIds: ["default", "disabled"], themeIds: ["light"], fixtureIds: ["ordinary"] },
  { id: "input", label: "Input specimen", definitionId: "input", variants: [{ id: "default", label: "Default" }], stateIds: ["default", "disabled"], themeIds: ["light"], fixtureIds: ["ordinary"] },
  { id: "badge", label: "Badge specimen", definitionId: "badge", variants: [{ id: "default", label: "Default" }], stateIds: ["default"], themeIds: ["light"], fixtureIds: ["ordinary"] },
  { id: "search-field", label: "Search field specimen", definitionId: "search-field", variants: [{ id: "default", label: "Default" }], stateIds: ["default"], themeIds: ["light"], fixtureIds: ["ordinary"] },
  { id: "filter-toolbar", label: "Filter toolbar specimen", definitionId: "filter-toolbar", variants: [{ id: "default", label: "Default" }], stateIds: ["default"], themeIds: ["light"], fixtureIds: ["ordinary"] },
  { id: "page-header", label: "Page header specimen", definitionId: "page-header", variants: [{ id: "default", label: "Default" }], stateIds: ["default"], themeIds: ["light"], fixtureIds: ["ordinary"] },
  { id: "item-collection", label: "Item collection specimen", definitionId: "item-collection", variants: [{ id: "grid", label: "Grid" }, { id: "list", label: "List" }], stateIds: ["default", "empty"], themeIds: ["light"], fixtureIds: ["ordinary"] },
  { id: "workspace-layout", label: "Workspace layout specimen", definitionId: "workspace-layout", variants: [{ id: "grid", label: "Grid" }, { id: "list", label: "List" }], stateIds: ["default", "empty"], themeIds: ["light"], fixtureIds: ["ordinary"] },
  { id: "library-page", label: "Library page specimen", definitionId: "library-page", variants: [{ id: "grid", label: "Grid" }, { id: "list", label: "List" }], stateIds: ["default", "empty"], themeIds: ["light"], fixtureIds: ["ordinary"] },
  { id: "item-detail", label: "Item detail specimen", definitionId: "item-detail", variants: [{ id: "grid", label: "Grid" }, { id: "list", label: "List" }], stateIds: ["default", "empty"], themeIds: ["light"], fixtureIds: ["ordinary"] }
];

export const themes = [
  { id: "light", label: "Light", tokenSource: "build/tokens.css" }
];

export const fixtures = [
  {
    id: "ordinary",
    label: "Ordinary",
    content: {
      foundations: {
        title: "Foundations",
        intro: "Color, type and spacing values below are read live from the emitted sandbox tokens (build/tokens.css), never typed twice."
      },
      button: { label: "Bookmark study", feedback: "Fixture feedback: this button only changes sandbox state; nothing is saved or sent." },
      input: { id: "study-title", name: "study-title", label: "Study title", type: "text", placeholder: "Name a study", value: "", hint: "Fixture field: typing here never leaves the sandbox." },
      badge: { label: "Layout studies" },
      searchField: { label: "Search the library", placeholder: "Search Layout studies, Brand kit, Interaction notes" },
      filterToolbar: {
        options: [
          { id: "all", label: "All" },
          { id: "Layout studies", label: "Layout studies" },
          { id: "Brand kit", label: "Brand kit" },
          { id: "Interaction notes", label: "Interaction notes" }
        ],
        activeId: "all"
      },
      pageHeader: {
        eyebrow: "Design System Sandbox",
        title: "Library",
        description: "Layout studies, Brand kit and Interaction notes, assembled from shared sandbox components.",
        actions: [{ label: "New study", feedback: "Fixture feedback: adding a study stays in this sandbox." }]
      },
      collection: { title: "Recent studies", items: LIBRARY_ITEMS },
      workspace: {
        header: {
          eyebrow: "Design System Sandbox",
          title: "Workspace",
          description: "Header, collection and reading pane in one template frame."
        },
        collection: { title: "Recent studies", items: LIBRARY_ITEMS },
        asideTitle: "About this workspace",
        asideBody: "This template keeps the header, the collection and the reading pane in one frame so layout alternatives can be compared at equal conditions."
      },
      library: {
        header: {
          eyebrow: "Design System Sandbox",
          title: "Library",
          description: "Layout studies, Brand kit and Interaction notes, assembled from shared sandbox components."
        },
        title: "Recent studies",
        items: LIBRARY_ITEMS
      },
      detail: { item: LIBRARY_ITEMS[0], related: [LIBRARY_ITEMS[1], LIBRARY_ITEMS[2]] }
    }
  },
  {
    id: "empty",
    label: "Empty",
    content: {
      foundations: { title: "Foundations", intro: "Foundation entries are generated from the emitted tokens; this fixture shows the empty boundary only." },
      button: { label: "Bookmark study" },
      input: { id: "study-title", name: "study-title", label: "Study title", type: "text", placeholder: "Name a study", value: "" },
      badge: { label: "Layout studies" },
      searchField: { label: "Search the library", placeholder: "Search the library" },
      filterToolbar: { options: [{ id: "all", label: "All" }], activeId: "all" },
      pageHeader: { eyebrow: "Design System Sandbox", title: "Library", description: "", actions: [] },
      collection: { title: "Recent studies", items: [] },
      workspace: { header: { title: "Workspace" }, collection: { title: "Recent studies", items: [] }, asideTitle: "About this workspace", asideBody: "" },
      library: { header: { title: "Library" }, title: "Recent studies", items: [] },
      detail: { item: null, related: [] }
    }
  }
];

export const experimentUrls = [
  { id: "library-layout", url: "experiments/library-layout.json" }
];

export const defaultSelection = {
  specimenId: "library-page",
  baselineVariantId: "grid",
  candidateVariantId: "list",
  fixtureId: "ordinary",
  stateId: "default",
  themeId: "light",
  viewport: { width: 1440, height: 900 },
  viewportMode: "responsive"
};

const CONTENT_KEYS = {
  foundations: "foundations",
  button: "button",
  input: "input",
  badge: "badge",
  "search-field": "searchField",
  "filter-toolbar": "filterToolbar",
  "page-header": "pageHeader",
  "item-collection": "collection",
  "workspace-layout": "workspace",
  "library-page": "library",
  "item-detail": "detail"
};

function selectionQuery(selection) {
  const params = new URLSearchParams({
    specimenId: selection.specimenId || "",
    variantId: selection.variantId || "",
    stateId: selection.stateId || "",
    themeId: selection.themeId || "",
    fixtureId: selection.fixtureId || "",
    width: String(selection.viewport?.width ?? ""),
    height: String(selection.viewport?.height ?? "")
  });
  if (selection.viewportMode) params.set("viewportMode", selection.viewportMode);
  if (selection.query) params.set("query", selection.query);
  if (selection.category) params.set("category", selection.category);
  if (selection.itemId) params.set("itemId", selection.itemId);
  return params.toString();
}

function requireSpecimen(specimenId) {
  const specimen = specimens.find((s) => s.id === specimenId);
  if (!specimen) throw new Error("Unknown specimenId: " + specimenId);
  return specimen;
}

export function resolveSpecimenUrl(specimenId, selection) {
  requireSpecimen(specimenId);
  return "specimen.html?" + selectionQuery({ ...selection, specimenId });
}

export function resolveAppliedUrl(specimenId, selection) {
  requireSpecimen(specimenId);
  return "preview.html?" + selectionQuery({ ...selection, specimenId });
}

// Document-local component stylesheet: each preview document gets its own
// styles/components.css link, loaded lazily only on the mount path below —
// never eagerly when the shell imports this registry for metadata alone.
const componentStyleLoads = new WeakMap();
function ensureComponentStyles(ownerDocument) {
  const existing = componentStyleLoads.get(ownerDocument);
  if (existing) return existing;
  const href = new URL("./styles/components.css", import.meta.url).href;
  const link = ownerDocument.createElement("link");
  link.rel = "stylesheet";
  link.dataset.sandboxComponentsCss = "true";
  link.href = href;
  const load = new Promise((resolve, reject) => {
    link.addEventListener("load", resolve, { once: true });
    link.addEventListener("error", () => reject(new Error("component stylesheet failed to load: " + href)), { once: true });
    ownerDocument.head.appendChild(link);
  });
  const tracked = load.catch((err) => {
    link.remove();
    if (componentStyleLoads.get(ownerDocument) === tracked) componentStyleLoads.delete(ownerDocument);
    throw err;
  });
  componentStyleLoads.set(ownerDocument, tracked);
  return tracked;
}

async function renderSpecimen(container, specimenId, selection, content) {
  switch (specimenId) {
    case "foundations": {
      const mod = await import("./pages/foundations.js");
      mod.renderFoundations(container, selection, content);
      return;
    }
    case "button": {
      const mod = await import("./components/button.js");
      mod.renderButton(container, selection, content);
      return;
    }
    case "input": {
      const mod = await import("./components/input.js");
      mod.renderInput(container, selection, content);
      return;
    }
    case "badge": {
      const mod = await import("./components/badge.js");
      mod.renderBadge(container, selection, content);
      return;
    }
    case "search-field": {
      const mod = await import("./components/search-field.js");
      mod.renderSearchField(container, selection, content);
      return;
    }
    case "filter-toolbar": {
      const mod = await import("./components/filter-toolbar.js");
      mod.renderFilterToolbar(container, selection, content);
      return;
    }
    case "page-header": {
      const mod = await import("./components/page-header.js");
      mod.renderPageHeader(container, selection, content);
      return;
    }
    case "item-collection": {
      const mod = await import("./components/item-collection.js");
      mod.renderItemCollection(container, selection, content);
      return;
    }
    case "workspace-layout": {
      const mod = await import("./components/workspace-layout.js");
      mod.renderWorkspaceLayout(container, selection, content);
      return;
    }
    case "library-page": {
      const mod = await import("./pages/library-page.js");
      mod.renderLibraryPage(container, selection, content);
      return;
    }
    case "item-detail": {
      const mod = await import("./pages/item-detail.js");
      mod.renderItemDetail(container, selection, content);
      return;
    }
    default:
      throw new Error("No renderer for specimen: " + specimenId);
  }
}

export async function mountSpecimen(container, specimenId, selection) {
  requireSpecimen(specimenId);
  const fixtureId = selection?.fixtureId || "ordinary";
  const fixture = fixtures.find((f) => f.id === fixtureId);
  if (!fixture) throw new Error("Unknown fixtureId: " + fixtureId);
  const stateId = selection?.stateId || "default";
  const viewportMode = selection?.viewportMode || "fixed";
  const effectiveViewport = viewportMode === "responsive"
    ? { width: window.innerWidth, height: window.innerHeight }
    : selection?.viewport || { width: 1440, height: 900 };
  const effectiveSelection = { ...selection, stateId, viewport: effectiveViewport, viewportMode };
  await ensureComponentStyles(container.ownerDocument);
  const key = CONTENT_KEYS[specimenId];
  let content = key ? fixture.content[key] : null;
  if (specimenId === "item-detail" && selection?.itemId && fixture.content.library?.items) {
    const item = fixture.content.library.items.find((entry) => entry.id === selection.itemId);
    if (item) {
      const related = fixture.content.library.items.filter((entry) => entry.id !== item.id).slice(0, 2);
      content = { item, related };
    }
  }
  container.textContent = "";
  if (stateId === "empty") {
    const p = document.createElement("p");
    p.className = "dss-empty-state";
    p.textContent = "Nothing to show in the empty state. Clear the search or filter to see the full library.";
    container.appendChild(p);
    return;
  }
  if (stateId === "error") {
    const p = document.createElement("p");
    p.className = "dss-error-state";
    p.setAttribute("role", "alert");
    p.textContent = "This fixture error is declared, not fetched: no backend request was made.";
    container.appendChild(p);
    return;
  }
  if (stateId === "disabled" && (specimenId === "button" || specimenId === "input")) {
    content = { ...content, disabled: true };
  }
  await renderSpecimen(container, specimenId, effectiveSelection, content);
}
