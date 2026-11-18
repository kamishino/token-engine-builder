/* Workspace explorer: reads two packaged endpoints and renders local views.
   All workspace text is bound as text; no artifact body is fetched. */

const state = {
  model: null,
  workspace: null,
  view: 'map',
  skill: 'kami-design-guide',
  artifact: null,
  stale: false,
};

const NODE_POSITIONS = {
  'kami-design-guide': { x: 320, y: 60 },
  'kami-design-site-plan': { x: 160, y: 180 },
  'kami-design-prototype': { x: 480, y: 180 },
  'kami-design-tokens': { x: 480, y: 310 },
  'kami-design-token-setup': { x: 160, y: 310 },
};

const EDGES = {
  'kami-design-guide>kami-design-site-plan': { d: 'M250 92 V128 H160 V148', label: 'Structure unclear', lx: 320, ly: 120 },
  'kami-design-guide>kami-design-prototype': {
    d: 'M390 92 V128 H480 V148',
    label: 'Visual exploration or revision',
    lx: 470,
    ly: 120,
  },
  'kami-design-guide>kami-design-tokens': {
    d: 'M412 74 H612 V310 H592',
    label: 'Application token work',
    lx: 520,
    ly: 66,
  },
  'kami-design-guide>kami-design-token-setup': {
    d: 'M228 74 H28 V310 H48',
    label: 'Missing prerequisites',
    lx: 130,
    ly: 66,
  },
  'kami-design-site-plan>kami-design-prototype': {
    d: 'M270 172 H366',
    label: 'Confirmed plan',
    lx: 320,
    ly: 164,
  },
  'kami-design-prototype>kami-design-site-plan': {
    d: 'M370 190 H274',
    label: 'Structure change',
    lx: 320,
    ly: 204,
  },
  'kami-design-prototype>kami-design-tokens': {
    d: 'M480 212 V276',
    label: 'Accepted evidence + authorization',
    lx: 468,
    ly: 246,
    anchor: 'end',
  },
  'kami-design-tokens>kami-design-token-setup': {
    d: 'M370 298 H274',
    label: 'Human invokes setup',
    lx: 320,
    ly: 292,
  },
  'kami-design-token-setup>kami-design-tokens': {
    d: 'M270 322 H366',
    label: 'Engine and paths',
    lx: 320,
    ly: 338,
  },
};

const RELATION_LABELS = {
  'indexed-by': 'Indexed by the workspace index',
  'record-for': 'Record for',
  'bound-plan': 'Bound plan for',
  'associated-plan': 'Associated by index scope',
  'derived-output': 'Derived output of',
  'review-of': 'Review of',
  handoff: 'Indexed handoff',
};

const KIND_LABELS = {
  index: 'index',
  plan: 'plan',
  'prototype-source': 'prototype source',
  'prototype-record': 'experiment record',
  'prototype-output': 'generated output',
  'client-exports': 'client exports',
  'review-workspace': 'review workspace',
  'review-output': 'review output',
  'review-snapshot': 'review snapshot',
  handoff: 'handoff',
  'application-path': 'application path',
  archive: 'inactive archive',
};

const OWNER_LABELS = {
  'kami-design-guide': 'Kami Design Guide',
  'kami-design-site-plan': 'Kami Design Site Plan',
  'kami-design-prototype': 'Kami Design Prototype',
  'kami-design-tokens': 'Kami Design Tokens',
  'kami-design-token-setup': 'Kami Design Token Setup',
  unassigned: 'Workspace itself',
};

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

const byId = (id) => document.getElementById(id);

let mapBuilt = false;
let listBuilt = false;

function setStatus(message, tone) {
  const status = byId('status');
  if (!status) return;
  status.textContent = message;
  if (tone) status.dataset.tone = tone;
  else delete status.dataset.tone;
}

async function api(path) {
  const response = await fetch(path, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    let detail = `${response.status} ${response.statusText}`;
    try {
      const body = await response.json();
      if (typeof body.error === 'string') detail = body.error;
    } catch {
      // Keep the status line when the body is not JSON.
    }
    throw new Error(detail);
  }
  return response.json();
}

const skillById = (id) => state.model?.skills.find((skill) => skill.id === id) ?? null;

const artifactById = (id) =>
  state.workspace?.artifacts.find((artifact) => artifact.id === id) ?? null;

function badge(text, stateName) {
  const node = el('span', 'explorer-badge', text);
  if (stateName) node.dataset.state = stateName;
  return node;
}

function renderTime() {
  const node = byId('observed-at');
  if (!node || !state.workspace) return;
  const observed = new Date(state.workspace.observedAt);
  const label = Number.isNaN(observed.getTime()) ? state.workspace.observedAt : observed.toLocaleString();
  node.textContent = state.stale ? `${label} (previous observation)` : label;
  byId('hub-path').textContent = state.workspace.workspacePath;
}

function renderViewButtons() {
  for (const button of document.querySelectorAll('[data-view]')) {
    button.setAttribute('aria-pressed', String(button.dataset.view === state.view));
  }
  byId('map-panel').hidden = state.view !== 'map';
  byId('workspace-panel').hidden = state.view !== 'workspace';
}

function buildMap() {
  if (mapBuilt || !state.model) return;
  mapBuilt = true;
  const edges = byId('map-edges');
  const nodes = byId('map-nodes');
  for (const edge of state.model.edges) {
    const geometry = EDGES[`${edge.from}>${edge.to}`];
    if (!geometry) continue;
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', geometry.d);
    path.setAttribute('marker-end', 'url(#edge-arrow)');
    path.setAttribute('class', `edge edge--${edge.kind}`);
    path.setAttribute('data-edge', `${edge.from}>${edge.to}`);
    edges.append(path);
    const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    label.setAttribute('x', String(geometry.lx));
    label.setAttribute('y', String(geometry.ly));
    label.setAttribute('class', 'edge-label');
    if (geometry.anchor) label.dataset.anchor = geometry.anchor;
    label.textContent = geometry.label ?? edge.label;
    edges.append(label);
  }
  for (const skill of state.model.skills) {
    const position = NODE_POSITIONS[skill.id];
    if (!position) continue;
    const button = el('button', 'skill-node');
    button.type = 'button';
    button.dataset.skill = skill.id;
    button.setAttribute('aria-pressed', String(skill.id === state.skill));
    button.style.left = `${(position.x / 640) * 100}%`;
    button.style.top = `${(position.y / 400) * 100}%`;
    button.append(el('span', 'skill-node__name', skill.title));
    button.append(el('span', 'skill-node__meta', skill.invocation));
    button.addEventListener('click', () => selectSkill(skill.id));
    nodes.append(button);
  }
}

function connectionText(skillId) {
  if (!state.model) return '';
  const names = new Map(state.model.skills.map((skill) => [skill.id, skill.title]));
  const parts = [];
  // The row lists what this skill hands on; incoming links stay in its detail.
  for (const edge of state.model.edges) {
    if (edge.from !== skillId) continue;
    const suffix = edge.kind === 'forward' ? '' : ` (${edge.kind})`;
    parts.push(`${edge.label} → ${names.get(edge.to) ?? edge.to}${suffix}`);
  }
  return parts.length === 0 ? 'Receives work from other disciplines.' : parts.join(' · ');
}

function buildSkillList() {
  if (listBuilt || !state.model) return;
  listBuilt = true;
  const list = byId('skill-list');
  for (const skill of state.model.skills) {
    const item = el('li');
    const button = el('button', 'skill-row');
    button.type = 'button';
    button.dataset.skill = skill.id;
    button.setAttribute('aria-pressed', String(skill.id === state.skill));
    button.append(el('span', 'skill-node__name', skill.title));
    button.append(el('span', 'skill-node__meta', skill.invocation));
    button.addEventListener('click', () => selectSkill(skill.id));
    item.append(button);
    const links = el('p', 'skill-row__links', connectionText(skill.id));
    item.append(links);
    list.append(item);
  }
}

function updateMapSelection() {
  for (const node of document.querySelectorAll('[data-skill]')) {
    node.setAttribute('aria-pressed', String(node.dataset.skill === state.skill));
  }
  for (const edge of document.querySelectorAll('[data-edge]')) {
    const [from, to] = edge.dataset.edge.split('>');
    const active = from === state.skill || to === state.skill;
    edge.classList.toggle('is-active', active);
    edge.classList.toggle('is-dim', !active);
  }
}

function selectSkill(id) {
  state.skill = id;
  updateMapSelection();
  renderSkillDetail();
  if (state.view === 'workspace') markOwnedGroup();
}

function detailSection(title, items) {
  const section = el('section', 'detail-section');
  section.append(el('h3', undefined, title));
  if (items.length === 0) {
    section.append(el('p', 'empty-note', 'None recorded.'));
    return section;
  }
  const list = el('ul');
  for (const item of items) list.append(el('li', undefined, item));
  section.append(list);
  return section;
}

function renderSkillDetail() {
  const skill = skillById(state.skill);
  const title = byId('detail-title');
  const body = byId('detail-body');
  body.replaceChildren();
  if (!skill) {
    title.textContent = 'Select a skill';
    body.append(el('p', 'empty-note', 'Choose a skill to see what it reads, owns and hands on.'));
    return;
  }
  title.textContent = skill.title;
  const meta = el(
    'p',
    'detail-note',
    `${skill.invocation} · ${skill.id} · this view neither runs the skill nor grants approval.`,
  );
  body.append(el('p', undefined, skill.purpose), meta);
  body.append(detailSection('Example request', [skill.example]));
  body.append(detailSection('Reads', [...skill.inputs]));
  body.append(detailSection('Owns and produces', [...skill.outputs]));
  body.append(detailSection('Human decisions', [...skill.decisions]));
  body.append(detailSection('Where it returns', [...skill.returns]));
  if (state.model) {
    const connections = [];
    const names = new Map(state.model.skills.map((entry) => [entry.id, entry.title]));
    for (const edge of state.model.edges) {
      const suffix = edge.kind === 'forward' ? '' : ` (${edge.kind})`;
      if (edge.from === state.skill) connections.push(`${edge.label} → ${names.get(edge.to) ?? edge.to}${suffix}`);
      if (edge.to === state.skill) connections.push(`${edge.label} ← ${names.get(edge.from) ?? edge.from}${suffix}`);
    }
    body.append(detailSection('Handoffs', connections));
  }
  if (state.skill === 'kami-design-prototype') {
    body.append(
      el(
        'p',
        'detail-note',
        'A changed destination or journey returns to the site planner as an amendment or a separately approved prototype plan. A changed button label stays a prototype revision.',
      ),
    );
    body.append(
      el(
        'p',
        'detail-note',
        'Accepted visual evidence still does not authorize application token adoption; that needs its own decision through the token owner.',
      ),
    );
  }
}

function markOwnedGroup() {
  for (const group of document.querySelectorAll('[data-owner]')) {
    group.dataset.owned = String(group.dataset.owner === state.skill);
  }
}

function renderApplication() {
  const host = byId('application-fields');
  host.replaceChildren();
  const fields = state.workspace?.applicationFields ?? [];
  if (fields.length === 0) {
    host.append(
      el(
        'p',
        'empty-note',
        'No application target is recorded in this workspace. That is a recorded state, not a missing mandatory step.',
      ),
    );
    return;
  }
  const list = el('dl', 'application-list');
  for (const field of fields) {
    const row = el('div', 'field-row');
    row.append(el('dt', undefined, field.name));
    const value = el('dd');
    const text = el('span', 'mono', field.value);
    value.append(text);
    value.append(el('span', 'explorer-badge', `recorded · ${field.source.path}:${field.source.line}`));
    row.append(value);
    list.append(row);
  }
  host.append(list);
  const configured = fields.some(
    (field) => !/^(none|n\/a|not configured|not set|—|-)$/i.test(field.value.trim()),
  );
  if (!configured) {
    host.append(
      el(
        'p',
        'empty-note',
        'Application token work is not configured here. That is a recorded state, not a missing mandatory step.',
      ),
    );
  }
}

function artifactButton(artifact) {
  const button = el('button', 'artifact-button');
  button.type = 'button';
  button.dataset.artifact = artifact.id;
  button.setAttribute('aria-pressed', String(artifact.id === state.artifact));
  button.append(el('span', 'artifact-button__label', artifact.label));
  button.append(el('span', 'artifact-button__path', artifact.recordedPath));
  const badges = el('span', 'explorer-badge-row');
  badges.append(badge(KIND_LABELS[artifact.kind] ?? artifact.kind));
  badges.append(badge(artifact.existence, artifact.existence));
  if (artifact.planRevision) badges.append(badge('plan revision recorded'));
  button.append(badges);
  button.addEventListener('click', () => {
    state.artifact = artifact.id;
    renderWorkspace();
    renderArtifactDetail();
  });
  return button;
}

function renderWorkspace() {
  renderApplication();
  const host = byId('workspace-owners');
  host.replaceChildren();
  const artifacts = state.workspace?.artifacts ?? [];
  const owners = [...(state.model?.skills.map((skill) => skill.id) ?? []), 'unassigned'];
  for (const owner of owners) {
    const owned = artifacts.filter((artifact) => artifact.owner === owner);
    // Empty groups stay quiet unless the selected skill is the one with none.
    if (owned.length === 0 && owner !== state.skill) continue;
    const group = el('section', 'owner-group');
    group.dataset.owner = owner;
    group.dataset.owned = String(owner === state.skill);
    group.append(el('h2', undefined, OWNER_LABELS[owner] ?? owner));
    if (owner === state.skill) {
      group.append(el('p', 'owner-note', 'This group is owned by the selected skill.'));
    }
    if (owned.length === 0) {
      group.append(el('p', 'empty-note', 'No artifacts of this kind are indexed.'));
    } else {
      const list = el('ul', 'artifact-list');
      for (const artifact of owned) {
        const item = el('li');
        item.append(artifactButton(artifact));
        list.append(item);
      }
      group.append(list);
    }
    host.append(group);
  }

  const warnings = state.workspace?.warnings ?? [];
  const details = byId('warnings');
  const list = byId('warnings-list');
  list.replaceChildren();
  details.hidden = warnings.length === 0;
  for (const warning of warnings) {
    const line = warning.line === null ? warning.path : `${warning.path}:${warning.line}`;
    list.append(el('li', undefined, `${line} — ${warning.message}`));
  }
}

function relatedArtifacts(artifact) {
  if (!state.workspace) return [];
  const entries = [];
  const names = new Map((state.workspace.artifacts ?? []).map((item) => [item.id, item.label]));
  for (const relation of state.workspace.relations) {
    if (relation.from === artifact.id) {
      const other = names.get(relation.to);
      if (other !== undefined) {
        entries.push(`${RELATION_LABELS[relation.kind] ?? relation.kind} → ${other}`);
      }
    } else if (relation.to === artifact.id) {
      const other = names.get(relation.from);
      if (other !== undefined) {
        entries.push(`${RELATION_LABELS[relation.kind] ?? relation.kind} ← ${other}`);
      }
    }
  }
  return entries;
}

function renderArtifactDetail() {
  const title = byId('detail-title');
  const body = byId('detail-body');
  body.replaceChildren();
  const artifact = state.artifact === null ? null : artifactById(state.artifact);
  if (!artifact) {
    title.textContent = 'This workspace';
    body.append(
      el('p', 'empty-note', 'Select an indexed artifact to see its recorded path, status and links.'),
    );
    return;
  }
  title.textContent = artifact.label;
  const badges = el('p', 'explorer-badge-row');
  badges.append(badge(KIND_LABELS[artifact.kind] ?? artifact.kind));
  badges.append(badge(artifact.existence, artifact.existence));
  badges.append(badge(OWNER_LABELS[artifact.owner] ?? artifact.owner));
  body.append(badges);

  const fields = el('dl', 'detail-fields detail-section');
  const rows = [
    ['Recorded path', artifact.recordedPath],
    ['Resolved path', artifact.resolvedPath ?? 'Not resolved'],
    ['Recorded status', artifact.recordedStatus ?? 'None recorded'],
    ['Source', `${artifact.source.path}:${artifact.source.line} (${artifact.source.field})`],
  ];
  if (artifact.planRevision) rows.push(['Structural revision', artifact.planRevision]);
  for (const [name, value] of rows) {
    fields.append(el('dt', undefined, name));
    const dd = el('dd');
    dd.append(el('span', 'mono', value));
    fields.append(dd);
  }
  body.append(fields);

  if (artifact.recordedFields.length > 0) {
    const recorded = detailSection(
      'Recorded metadata',
      artifact.recordedFields.map(
        (field) => `${field.name}: ${field.value} — ${field.source.path}:${field.source.line}`,
      ),
    );
    body.append(recorded);
  }
  body.append(detailSection('Linked artifacts', relatedArtifacts(artifact)));
  body.append(
    el(
      'p',
      'detail-note',
      'Recorded text is displayed as recorded. Existence is observed now; neither is approval, design acceptance or runtime health.',
    ),
  );

  const actions = el('div', 'detail-actions');
  const copy = el('button', 'btn kami-button', 'Copy path');
  copy.type = 'button';
  copy.dataset.kamiVariant = 'secondary';
  copy.addEventListener('click', async () => {
    const text = artifact.resolvedPath ?? artifact.recordedPath;
    try {
      await navigator.clipboard.writeText(text);
      setStatus('Path copied.');
    } catch {
      setStatus('Copy failed — select the path text and copy it manually.', 'error');
    }
  });
  actions.append(copy);
  body.append(actions);
}

function render() {
  renderTime();
  renderViewButtons();
  if (state.view === 'map') {
    buildMap();
    buildSkillList();
    updateMapSelection();
    renderSkillDetail();
  } else {
    renderWorkspace();
    renderArtifactDetail();
  }
}

async function refresh() {
  const button = byId('refresh');
  button.disabled = true;
  setStatus('Reading workspace…');
  try {
    const next = await api('/api/workspace');
    state.workspace = next;
    state.stale = false;
    if (state.artifact !== null && !next.artifacts.some((item) => item.id === state.artifact)) {
      state.artifact = null;
      setStatus('Workspace re-read. Selected artifact is no longer indexed.');
    } else {
      setStatus('Workspace re-read.');
    }
    render();
  } catch (error) {
    state.stale = true;
    renderTime();
    setStatus(`Refresh failed — showing previous observation (${error.message}).`, 'error');
  } finally {
    button.disabled = false;
  }
}

async function init() {
  for (const button of document.querySelectorAll('[data-view]')) {
    button.addEventListener('click', () => {
      state.view = button.dataset.view;
      render();
    });
  }
  byId('refresh').addEventListener('click', refresh);
  try {
    const [model, workspace] = await Promise.all([api('/api/model'), api('/api/workspace')]);
    state.model = model;
    state.workspace = workspace;
    state.artifact = workspace.artifacts[0]?.id ?? null;
    setStatus('Workspace observed.');
    render();
  } catch (error) {
    setStatus(`Could not read the workspace (${error.message}).`, 'error');
    byId('hub-path').textContent = 'Unavailable';
  }
}

void init();
