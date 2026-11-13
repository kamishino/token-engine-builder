// Native consumer registry — single metadata source for the prototype workbench.
// Browser-safe: exports metadata + resolvers only. mountSpecimen dynamically
// imports the real component implementation; nothing here eagerly imports
// project CSS or components into the shell.

export const definitions = [
  {
    id: "alpha",
    label: "Alpha form",
    atomicLevel: "organism",
    purpose: "Collect ordinary and long-form submissions through one shared form renderer.",
    source: { path: "components.js", anchor: "renderForm" },
    props: [
      { name: "title", description: "Form heading text" },
      { name: "fields", description: "Array of { name, label } field descriptors" },
      { name: "submitLabel", description: "Submit button text" }
    ],
    slots: ["feedback"],
    states: ["default", "empty"],
    tokenBindings: ["--native-ink", "--native-surface", "--native-accent", "--native-gap"],
    composes: ["beta"]
  },
  {
    id: "beta",
    label: "Beta collection",
    atomicLevel: "organism",
    purpose: "Present a browsable collection of items in compact or editorial arrangement.",
    source: { path: "components.js", anchor: "renderCollection" },
    props: [
      { name: "title", description: "Collection heading text" },
      { name: "items", description: "Array of { heading, body } entries" }
    ],
    slots: [],
    states: ["default", "empty"],
    tokenBindings: ["--native-ink", "--native-surface", "--native-accent", "--native-gap"],
    composes: []
  }
];

// Specimens own their local variant names; alpha and beta deliberately reuse
// the same variant IDs (compact / editorial) so identity must come from
// specimenId, never from first-matching variants.
export const specimens = [
  {
    id: "alpha",
    label: "Alpha specimen",
    definitionId: "alpha",
    variants: [
      { id: "compact", label: "Compact" },
      { id: "editorial", label: "Editorial" }
    ],
    stateIds: ["default", "empty"],
    themeIds: ["light"],
    fixtureIds: ["ordinary", "long"]
  },
  {
    id: "beta",
    label: "Beta specimen",
    definitionId: "beta",
    variants: [
      { id: "compact", label: "Compact" },
      { id: "editorial", label: "Editorial" }
    ],
    stateIds: ["default", "empty"],
    themeIds: ["light"],
    fixtureIds: ["ordinary", "long"]
  }
];

export const themes = [
  { id: "light", label: "Light", tokenSource: "tokens.css" }
];

export const fixtures = [
  {
    id: "ordinary",
    label: "Ordinary",
    content: {
      form: {
        title: "Contact the studio",
        fields: [
          { name: "name", label: "Full name" },
          { name: "email", label: "Email address" }
        ],
        submitLabel: "Send"
      },
      collection: {
        title: "Recent work",
        items: [
          { heading: "Studio notes", body: "Rolling notes on the current design pass." },
          { heading: "Field reports", body: "Observations gathered during the last review." }
        ]
      }
    }
  },
  {
    id: "long",
    label: "Long",
    content: {
      form: {
        title: "A much longer form heading that exercises wrapping in narrow layouts",
        fields: [
          { name: "name", label: "Full name" },
          { name: "email", label: "Email address" },
          { name: "organisation", label: "Organisation and team name" },
          { name: "notes", label: "Anything else the team should know before the next review" }
        ],
        submitLabel: "Send the long form"
      },
      collection: {
        title: "A much longer collection heading that exercises wrapping in narrow layouts",
        items: [
          { heading: "First entry with a long heading", body: "Body copy that runs long enough to wrap across several lines in a narrow column." },
          { heading: "Second entry with a long heading", body: "Another long body that keeps the collection tall under the long fixture." },
          { heading: "Third entry with a long heading", body: "A third entry so the long fixture is visibly longer than the ordinary one." },
          { heading: "Fourth entry with a long heading", body: "The final entry in the long fixture collection." }
        ]
      }
    }
  }
];

export const experimentUrls = [
  { id: "beta-layout", url: "experiments/beta-layout.json" }
];

export const defaultSelection = {
  specimenId: "alpha",
  baselineVariantId: "compact",
  candidateVariantId: "editorial",
  fixtureId: "ordinary",
  stateId: "default",
  themeId: "light",
  viewport: { width: 1440, height: 900 }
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
  return params.toString();
}

function requireSpecimen(specimenId) {
  const specimen = specimens.find((s) => s.id === specimenId);
  if (!specimen) throw new Error("Unknown specimenId: " + specimenId);
  return specimen;
}

export function resolveSpecimenUrl(specimenId, selection) {
  requireSpecimen(specimenId);
  return "specimen-preview.html?" + selectionQuery({ ...selection, specimenId });
}

export function resolveAppliedUrl(specimenId, selection) {
  requireSpecimen(specimenId);
  return "applied.html?" + selectionQuery({ ...selection, specimenId });
}

export async function mountSpecimen(container, specimenId, selection) {
  const specimen = requireSpecimen(specimenId);
  const fixture = fixtures.find((f) => f.id === selection.fixtureId);
  if (!fixture) throw new Error("Unknown fixtureId: " + selection.fixtureId);
  // Real shared implementation only, dynamically imported by the renderer.
  const components = await import("./components.js");
  container.textContent = "";
  if (selection.stateId === "empty") {
    const p = document.createElement("p");
    p.className = "native-empty";
    p.textContent = "Nothing to show in the empty state.";
    container.appendChild(p);
    return;
  }
  if (specimenId === "alpha") {
    components.renderForm(container, selection, fixture.content.form);
  } else if (specimenId === "beta") {
    components.renderCollection(container, selection, fixture.content.collection);
  } else {
    throw new Error("No renderer for specimen: " + specimenId);
  }
}
