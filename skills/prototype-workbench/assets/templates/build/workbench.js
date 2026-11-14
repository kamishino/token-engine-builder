//#region \0rolldown/runtime.js
var e = Object.defineProperty, t = (t, n) => {
	let r = {};
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n || e(r, Symbol.toStringTag, { value: "Module" }), r;
}, n = { namespaces: {
	sandbox: {
		sources: [
			"tokens/sandbox/primitive.tokens.json",
			"tokens/sandbox/semantic.tokens.json",
			"tokens/sandbox/component.tokens.json"
		],
		entries: [
			{
				path: "component.bar.bg",
				cssName: "--sandbox-component-bar-bg",
				$type: "color",
				$value: "{semantic.color.action}",
				cssValue: "var(--sandbox-semantic-color-action)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.bar.gap",
				cssName: "--sandbox-component-bar-gap",
				$type: "dimension",
				$value: "{semantic.spacing.2}",
				cssValue: "var(--sandbox-semantic-spacing-2)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.bar.height",
				cssName: "--sandbox-component-bar-height",
				$type: "dimension",
				$value: "{semantic.bar.height}",
				cssValue: "var(--sandbox-semantic-bar-height)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.bg",
				cssName: "--sandbox-component-button-bg",
				$type: "color",
				$value: "{semantic.color.action}",
				cssValue: "var(--sandbox-semantic-color-action)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.border",
				cssName: "--sandbox-component-button-border",
				$type: "color",
				$value: "{semantic.color.text}",
				cssValue: "var(--sandbox-semantic-color-text)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.disabled.bg",
				cssName: "--sandbox-component-button-disabled-bg",
				$type: "color",
				$value: "{semantic.color.disabled.bg}",
				cssValue: "var(--sandbox-semantic-color-disabled-bg)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.disabled.border",
				cssName: "--sandbox-component-button-disabled-border",
				$type: "color",
				$value: "{semantic.color.disabled.border}",
				cssValue: "var(--sandbox-semantic-color-disabled-border)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.disabled.text",
				cssName: "--sandbox-component-button-disabled-text",
				$type: "color",
				$value: "{semantic.color.disabled.text}",
				cssValue: "var(--sandbox-semantic-color-disabled-text)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.height",
				cssName: "--sandbox-component-button-height",
				$type: "dimension",
				$value: "{semantic.control.height}",
				cssValue: "var(--sandbox-semantic-control-height)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.icon.gap",
				cssName: "--sandbox-component-button-icon-gap",
				$type: "dimension",
				$value: "{semantic.micro.icon.gap}",
				cssValue: "var(--sandbox-semantic-micro-icon-gap)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.inverted.bg",
				cssName: "--sandbox-component-button-inverted-bg",
				$type: "color",
				$value: "{semantic.color.text}",
				cssValue: "var(--sandbox-semantic-color-text)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.inverted.text",
				cssName: "--sandbox-component-button-inverted-text",
				$type: "color",
				$value: "{semantic.color.surface}",
				cssValue: "var(--sandbox-semantic-color-surface)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.outlined.bg",
				cssName: "--sandbox-component-button-outlined-bg",
				$type: "color",
				$value: "{semantic.color.canvas}",
				cssValue: "var(--sandbox-semantic-color-canvas)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.outlined.text",
				cssName: "--sandbox-component-button-outlined-text",
				$type: "color",
				$value: "{semantic.color.text}",
				cssValue: "var(--sandbox-semantic-color-text)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.padding.block",
				cssName: "--sandbox-component-button-padding-block",
				$type: "dimension",
				$value: "{semantic.micro.control.inset.block}",
				cssValue: "var(--sandbox-semantic-micro-control-inset-block)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.padding.inline",
				cssName: "--sandbox-component-button-padding-inline",
				$type: "dimension",
				$value: "{semantic.micro.control.inset.inline}",
				cssValue: "var(--sandbox-semantic-micro-control-inset-inline)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.radius",
				cssName: "--sandbox-component-button-radius",
				$type: "dimension",
				$value: "{semantic.radius.md}",
				cssValue: "var(--sandbox-semantic-radius-md)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.secondary.bg",
				cssName: "--sandbox-component-button-secondary-bg",
				$type: "color",
				$value: "{semantic.color.surface}",
				cssValue: "var(--sandbox-semantic-color-surface)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.secondary.text",
				cssName: "--sandbox-component-button-secondary-text",
				$type: "color",
				$value: "{semantic.color.text}",
				cssValue: "var(--sandbox-semantic-color-text)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.selected.bg",
				cssName: "--sandbox-component-button-selected-bg",
				$type: "color",
				$value: "{semantic.color.selected}",
				cssValue: "var(--sandbox-semantic-color-selected)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.selected.text",
				cssName: "--sandbox-component-button-selected-text",
				$type: "color",
				$value: "{semantic.color.on.selected}",
				cssValue: "var(--sandbox-semantic-color-on-selected)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.text",
				cssName: "--sandbox-component-button-text",
				$type: "color",
				$value: "{semantic.color.on.action}",
				cssValue: "var(--sandbox-semantic-color-on-action)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.weight",
				cssName: "--sandbox-component-button-weight",
				$type: "fontWeight",
				$value: "{semantic.weight.medium}",
				cssValue: "var(--sandbox-semantic-weight-medium)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.card.bg",
				cssName: "--sandbox-component-card-bg",
				$type: "color",
				$value: "{semantic.color.surface}",
				cssValue: "var(--sandbox-semantic-color-surface)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.card.border",
				cssName: "--sandbox-component-card-border",
				$type: "color",
				$value: "{semantic.color.border}",
				cssValue: "var(--sandbox-semantic-color-border)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.card.gap",
				cssName: "--sandbox-component-card-gap",
				$type: "dimension",
				$value: "{semantic.micro.card.gap}",
				cssValue: "var(--sandbox-semantic-micro-card-gap)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.card.padding",
				cssName: "--sandbox-component-card-padding",
				$type: "dimension",
				$value: "{semantic.spacing.6}",
				cssValue: "var(--sandbox-semantic-spacing-6)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.card.radius",
				cssName: "--sandbox-component-card-radius",
				$type: "dimension",
				$value: "{semantic.radius.lg}",
				cssValue: "var(--sandbox-semantic-radius-lg)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.catalog.padding",
				cssName: "--sandbox-component-catalog-padding",
				$type: "dimension",
				$value: "{semantic.spacing.6}",
				cssValue: "var(--sandbox-semantic-spacing-6)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.code.font",
				cssName: "--sandbox-component-code-font",
				$type: "fontFamily",
				$value: "{semantic.font.mono}",
				cssValue: "var(--sandbox-semantic-font-mono)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.bg",
				cssName: "--sandbox-component-field-bg",
				$type: "color",
				$value: "{semantic.color.surface}",
				cssValue: "var(--sandbox-semantic-color-surface)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.border",
				cssName: "--sandbox-component-field-border",
				$type: "color",
				$value: "{semantic.color.field.border}",
				cssValue: "var(--sandbox-semantic-color-field-border)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.disabled.bg",
				cssName: "--sandbox-component-field-disabled-bg",
				$type: "color",
				$value: "{semantic.color.disabled.bg}",
				cssValue: "var(--sandbox-semantic-color-disabled-bg)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.disabled.border",
				cssName: "--sandbox-component-field-disabled-border",
				$type: "color",
				$value: "{semantic.color.disabled.border}",
				cssValue: "var(--sandbox-semantic-color-disabled-border)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.disabled.text",
				cssName: "--sandbox-component-field-disabled-text",
				$type: "color",
				$value: "{semantic.color.disabled.text}",
				cssValue: "var(--sandbox-semantic-color-disabled-text)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.error.text",
				cssName: "--sandbox-component-field-error-text",
				$type: "color",
				$value: "{semantic.color.feedback.error.text}",
				cssValue: "var(--sandbox-semantic-color-feedback-error-text)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.gap",
				cssName: "--sandbox-component-field-gap",
				$type: "dimension",
				$value: "{semantic.micro.field.gap}",
				cssValue: "var(--sandbox-semantic-micro-field-gap)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.height",
				cssName: "--sandbox-component-field-height",
				$type: "dimension",
				$value: "{semantic.control.height}",
				cssValue: "var(--sandbox-semantic-control-height)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.help.text",
				cssName: "--sandbox-component-field-help-text",
				$type: "color",
				$value: "{semantic.color.help.text}",
				cssValue: "var(--sandbox-semantic-color-help-text)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.padding.block",
				cssName: "--sandbox-component-field-padding-block",
				$type: "dimension",
				$value: "{semantic.micro.control.inset.block}",
				cssValue: "var(--sandbox-semantic-micro-control-inset-block)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.padding.inline",
				cssName: "--sandbox-component-field-padding-inline",
				$type: "dimension",
				$value: "{semantic.micro.control.inset.inline}",
				cssValue: "var(--sandbox-semantic-micro-control-inset-inline)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.radius",
				cssName: "--sandbox-component-field-radius",
				$type: "dimension",
				$value: "{semantic.radius.md}",
				cssValue: "var(--sandbox-semantic-radius-md)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.readonly.bg",
				cssName: "--sandbox-component-field-readonly-bg",
				$type: "color",
				$value: "{semantic.color.readonly.bg}",
				cssValue: "var(--sandbox-semantic-color-readonly-bg)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.readonly.border",
				cssName: "--sandbox-component-field-readonly-border",
				$type: "color",
				$value: "{semantic.color.readonly.border}",
				cssValue: "var(--sandbox-semantic-color-readonly-border)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.readonly.text",
				cssName: "--sandbox-component-field-readonly-text",
				$type: "color",
				$value: "{semantic.color.readonly.text}",
				cssValue: "var(--sandbox-semantic-color-readonly-text)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.success.text",
				cssName: "--sandbox-component-field-success-text",
				$type: "color",
				$value: "{semantic.color.feedback.success.text}",
				cssValue: "var(--sandbox-semantic-color-feedback-success-text)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.text",
				cssName: "--sandbox-component-field-text",
				$type: "color",
				$value: "{semantic.color.text}",
				cssValue: "var(--sandbox-semantic-color-text)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.focus.color",
				cssName: "--sandbox-component-focus-color",
				$type: "color",
				$value: "{semantic.color.focus}",
				cssValue: "var(--sandbox-semantic-color-focus)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.focus.offset",
				cssName: "--sandbox-component-focus-offset",
				$type: "dimension",
				$value: "{semantic.focus.offset}",
				cssValue: "var(--sandbox-semantic-focus-offset)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.focus.width",
				cssName: "--sandbox-component-focus-width",
				$type: "dimension",
				$value: "{semantic.focus.width}",
				cssValue: "var(--sandbox-semantic-focus-width)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.grid.gap",
				cssName: "--sandbox-component-grid-gap",
				$type: "dimension",
				$value: "{semantic.spacing.4}",
				cssValue: "var(--sandbox-semantic-spacing-4)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.grid.min",
				cssName: "--sandbox-component-grid-min",
				$type: "dimension",
				$value: "{semantic.measure.grid}",
				cssValue: "var(--sandbox-semantic-measure-grid)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.motion.duration",
				cssName: "--sandbox-component-motion-duration",
				$type: "duration",
				$value: "{semantic.duration.fast}",
				cssValue: "var(--sandbox-semantic-duration-fast)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.motion.easing",
				cssName: "--sandbox-component-motion-easing",
				$type: "string",
				$value: "{semantic.easing}",
				cssValue: "var(--sandbox-semantic-easing)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.columns",
				cssName: "--sandbox-component-page-grid-columns",
				$type: "number",
				$value: "{semantic.page.grid.columns}",
				cssValue: "var(--sandbox-semantic-page-grid-columns)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.gap",
				cssName: "--sandbox-component-page-grid-gap",
				$type: "dimension",
				$value: "{semantic.page.grid.gap}",
				cssValue: "var(--sandbox-semantic-page-grid-gap)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.max.lg",
				cssName: "--sandbox-component-page-grid-max-lg",
				$type: "dimension",
				$value: "{semantic.page.grid.max.lg}",
				cssValue: "var(--sandbox-semantic-page-grid-max-lg)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.max.md",
				cssName: "--sandbox-component-page-grid-max-md",
				$type: "dimension",
				$value: "{semantic.page.grid.max.md}",
				cssValue: "var(--sandbox-semantic-page-grid-max-md)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.max.sm",
				cssName: "--sandbox-component-page-grid-max-sm",
				$type: "dimension",
				$value: "{semantic.page.grid.max.sm}",
				cssValue: "var(--sandbox-semantic-page-grid-max-sm)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.max.xl",
				cssName: "--sandbox-component-page-grid-max-xl",
				$type: "dimension",
				$value: "{semantic.page.grid.max.xl}",
				cssValue: "var(--sandbox-semantic-page-grid-max-xl)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.max.xxl",
				cssName: "--sandbox-component-page-grid-max-xxl",
				$type: "dimension",
				$value: "{semantic.page.grid.max.xxl}",
				cssValue: "var(--sandbox-semantic-page-grid-max-xxl)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.padding",
				cssName: "--sandbox-component-page-grid-padding",
				$type: "dimension",
				$value: "{semantic.page.grid.padding}",
				cssValue: "var(--sandbox-semantic-page-grid-padding)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.preview.bottom.padding",
				cssName: "--sandbox-component-preview-bottom-padding",
				$type: "dimension",
				$value: "{semantic.spacing.12}",
				cssValue: "var(--sandbox-semantic-spacing-12)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.preview.inline.padding",
				cssName: "--sandbox-component-preview-inline-padding",
				$type: "dimension",
				$value: "{semantic.spacing.6}",
				cssValue: "var(--sandbox-semantic-spacing-6)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.preview.max",
				cssName: "--sandbox-component-preview-max",
				$type: "dimension",
				$value: "{semantic.measure.page}",
				cssValue: "var(--sandbox-semantic-measure-page)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.preview.top.padding",
				cssName: "--sandbox-component-preview-top-padding",
				$type: "dimension",
				$value: "{semantic.spacing.8}",
				cssValue: "var(--sandbox-semantic-spacing-8)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.swatch.border",
				cssName: "--sandbox-component-swatch-border",
				$type: "color",
				$value: "{semantic.color.border}",
				cssValue: "var(--sandbox-semantic-color-border)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.swatch.gap",
				cssName: "--sandbox-component-swatch-gap",
				$type: "dimension",
				$value: "{semantic.spacing.2}",
				cssValue: "var(--sandbox-semantic-spacing-2)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.swatch.height",
				cssName: "--sandbox-component-swatch-height",
				$type: "dimension",
				$value: "{semantic.swatch.height}",
				cssValue: "var(--sandbox-semantic-swatch-height)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.swatch.radius",
				cssName: "--sandbox-component-swatch-radius",
				$type: "dimension",
				$value: "{semantic.radius.sm}",
				cssValue: "var(--sandbox-semantic-radius-sm)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.swatch.width",
				cssName: "--sandbox-component-swatch-width",
				$type: "dimension",
				$value: "{semantic.swatch.width}",
				cssValue: "var(--sandbox-semantic-swatch-width)",
				source: "tokens/sandbox/component.tokens.json"
			},
			{
				path: "primitive.color.border",
				cssName: "--sandbox-primitive-color-border",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.898039,
						.905882,
						.921569
					]
				},
				cssValue: "oklch(92.758% 0.00581 264.53deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.100",
				cssName: "--sandbox-primitive-color-brand-100",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						.972549,
						.921569
					]
				},
				cssValue: "oklch(98.104% 0.01869 83.064deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.200",
				cssName: "--sandbox-primitive-color-brand-200",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						.972549,
						.921569
					]
				},
				cssValue: "oklch(98.104% 0.01869 83.064deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.300",
				cssName: "--sandbox-primitive-color-brand-300",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						.972549,
						.921569
					]
				},
				cssValue: "oklch(98.104% 0.01869 83.064deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.400",
				cssName: "--sandbox-primitive-color-brand-400",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						.945098,
						.854902
					]
				},
				cssValue: "oklch(96.317% 0.03379 80.312deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.50",
				cssName: "--sandbox-primitive-color-brand-50",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.992157,
						.972549,
						.937255
					]
				},
				cssValue: "oklch(98.053% 0.01304 82.402deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.500",
				cssName: "--sandbox-primitive-color-brand-500",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						.803922,
						.439216
					]
				},
				cssValue: "oklch(87.379% 0.12465 81.431deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.600",
				cssName: "--sandbox-primitive-color-brand-600",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.866667,
						.709804,
						.423529
					]
				},
				cssValue: "oklch(79.316% 0.1026 81.437deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.700",
				cssName: "--sandbox-primitive-color-brand-700",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.741176,
						.619608,
						.4
					]
				},
				cssValue: "oklch(71.444% 0.08233 81.57deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.800",
				cssName: "--sandbox-primitive-color-brand-800",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.615686,
						.529412,
						.376471
					]
				},
				cssValue: "oklch(63.382% 0.06044 81.51deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.900",
				cssName: "--sandbox-primitive-color-brand-900",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.494118,
						.443137,
						.34902
					]
				},
				cssValue: "oklch(55.405% 0.03887 82.734deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.950",
				cssName: "--sandbox-primitive-color-brand-950",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.380392,
						.356863,
						.317647
					]
				},
				cssValue: "oklch(47.374% 0.01748 80.635deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.control.border",
				cssName: "--sandbox-primitive-color-control-border",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.419608,
						.447059,
						.501961
					]
				},
				cssValue: "oklch(55.102% 0.02336 264.36deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.control.disabled.ink",
				cssName: "--sandbox-primitive-color-control-disabled-ink",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.384314,
						.419608,
						.470588
					]
				},
				cssValue: "oklch(52.474% 0.02327 257.51deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.control.disabled.tint",
				cssName: "--sandbox-primitive-color-control-disabled-tint",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.952941,
						.956863,
						.964706
					]
				},
				cssValue: "oklch(96.696% 0.00287 264.54deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.control.readonly.ink",
				cssName: "--sandbox-primitive-color-control-readonly-ink",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.215686,
						.254902,
						.317647
					]
				},
				cssValue: "oklch(37.293% 0.03062 259.73deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.control.tint",
				cssName: "--sandbox-primitive-color-control-tint",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.976471,
						.980392,
						.984314
					]
				},
				cssValue: "oklch(98.463% 0.00171 247.85deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.error.100",
				cssName: "--sandbox-primitive-color-error-100",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.968627,
						.796078,
						.780392
					]
				},
				cssValue: "oklch(87.9% 0.0504 24.232deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.error.200",
				cssName: "--sandbox-primitive-color-error-200",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.945098,
						.658824,
						.631373
					]
				},
				cssValue: "oklch(79.976% 0.08747 25.297deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.error.300",
				cssName: "--sandbox-primitive-color-error-300",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.901961,
						.478431,
						.45098
					]
				},
				cssValue: "oklch(69.951% 0.13485 24.957deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.error.400",
				cssName: "--sandbox-primitive-color-error-400",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.85098,
						.298039,
						.286275
					]
				},
				cssValue: "oklch(60.986% 0.17746 25.135deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.error.50",
				cssName: "--sandbox-primitive-color-error-50",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.980392,
						.901961,
						.894118
					]
				},
				cssValue: "oklch(94.042% 0.02211 24.442deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.error.500",
				cssName: "--sandbox-primitive-color-error-500",
				$type: "color",
				$value: {
					colorSpace: "oklch",
					components: [
						.52,
						.22,
						25
					]
				},
				cssValue: "oklch(52% 0.22 25deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.error.600",
				cssName: "--sandbox-primitive-color-error-600",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.619608,
						0,
						.090196
					]
				},
				cssValue: "oklch(44.054% 0.17856 24.907deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.error.700",
				cssName: "--sandbox-primitive-color-error-700",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.466667,
						.007843,
						.058824
					]
				},
				cssValue: "oklch(35.974% 0.14426 25.099deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.error.800",
				cssName: "--sandbox-primitive-color-error-800",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.321569,
						.019608,
						.039216
					]
				},
				cssValue: "oklch(28.111% 0.10729 24.965deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.error.900",
				cssName: "--sandbox-primitive-color-error-900",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.184314,
						.015686,
						.019608
					]
				},
				cssValue: "oklch(20.004% 0.07041 24.815deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.error.950",
				cssName: "--sandbox-primitive-color-error-950",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.058824,
						.007843,
						.007843
					]
				},
				cssValue: "oklch(11.814% 0.03195 23.337deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.info.100",
				cssName: "--sandbox-primitive-color-info-100",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.858824,
						.952941,
						1
					]
				},
				cssValue: "oklch(95.024% 0.03001 229.2deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.info.200",
				cssName: "--sandbox-primitive-color-info-200",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.627451,
						.870588,
						.992157
					]
				},
				cssValue: "oklch(86.929% 0.07612 230.37deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.info.300",
				cssName: "--sandbox-primitive-color-info-300",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.34902,
						.760784,
						.941176
					]
				},
				cssValue: "oklch(77.041% 0.11657 229.72deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.info.400",
				cssName: "--sandbox-primitive-color-info-400",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						0,
						.65098,
						.858824
					]
				},
				cssValue: "oklch(67.915% 0.13548 230.09deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.info.50",
				cssName: "--sandbox-primitive-color-info-50",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.945098,
						.980392,
						1
					]
				},
				cssValue: "oklch(97.981% 0.01166 231.65deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.info.500",
				cssName: "--sandbox-primitive-color-info-500",
				$type: "color",
				$value: {
					colorSpace: "oklch",
					components: [
						.59,
						.19,
						230
					]
				},
				cssValue: "oklch(59% 0.19 230deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.info.600",
				cssName: "--sandbox-primitive-color-info-600",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						0,
						.439216,
						.584314
					]
				},
				cssValue: "oklch(51.053% 0.10176 230.02deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.info.700",
				cssName: "--sandbox-primitive-color-info-700",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						0,
						.345098,
						.458824
					]
				},
				cssValue: "oklch(43.062% 0.08504 229.18deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.info.800",
				cssName: "--sandbox-primitive-color-info-800",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						0,
						.254902,
						.345098
					]
				},
				cssValue: "oklch(35.134% 0.06985 229.79deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.info.900",
				cssName: "--sandbox-primitive-color-info-900",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						0,
						.168627,
						.231373
					]
				},
				cssValue: "oklch(27.026% 0.05318 228.84deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.info.950",
				cssName: "--sandbox-primitive-color-info-950",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.023529,
						.086275,
						.117647
					]
				},
				cssValue: "oklch(19.029% 0.02752 231.6deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.muted",
				cssName: "--sandbox-primitive-color-muted",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.294118,
						.333333,
						.388235
					]
				},
				cssValue: "oklch(44.611% 0.02631 256.8deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.neutral.100",
				cssName: "--sandbox-primitive-color-neutral-100",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.458824,
						.466667,
						.486275
					]
				},
				cssValue: "oklch(56.918% 0.00802 268.5deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.neutral.200",
				cssName: "--sandbox-primitive-color-neutral-200",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.364706,
						.376471,
						.407843
					]
				},
				cssValue: "oklch(48.919% 0.01329 269.41deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.neutral.300",
				cssName: "--sandbox-primitive-color-neutral-300",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.25098,
						.270588,
						.313725
					]
				},
				cssValue: "oklch(39.006% 0.0198 266.04deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.neutral.400",
				cssName: "--sandbox-primitive-color-neutral-400",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.152941,
						.180392,
						.231373
					]
				},
				cssValue: "oklch(30.021% 0.02563 262.7deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.neutral.50",
				cssName: "--sandbox-primitive-color-neutral-50",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.533333,
						.537255,
						.545098
					]
				},
				cssValue: "oklch(62.988% 0.0032 264.53deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.neutral.500",
				cssName: "--sandbox-primitive-color-neutral-500",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.066667,
						.094118,
						.152941
					]
				},
				cssValue: "oklch(21.008% 0.03176 264.66deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.neutral.600",
				cssName: "--sandbox-primitive-color-neutral-600",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.015686,
						.027451,
						.070588
					]
				},
				cssValue: "oklch(13.118% 0.02635 267.01deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.neutral.700",
				cssName: "--sandbox-primitive-color-neutral-700",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						0,
						0,
						.007843
					]
				},
				cssValue: "oklch(3.8273% 0.02652 264.05deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.neutral.800",
				cssName: "--sandbox-primitive-color-neutral-800",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						0,
						0,
						.007843
					]
				},
				cssValue: "oklch(3.8273% 0.02652 264.05deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.neutral.900",
				cssName: "--sandbox-primitive-color-neutral-900",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						0,
						0,
						.003922
					]
				},
				cssValue: "oklch(3.0379% 0.02105 264.05deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.neutral.950",
				cssName: "--sandbox-primitive-color-neutral-950",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						0,
						0,
						.003922
					]
				},
				cssValue: "oklch(3.0379% 0.02105 264.05deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.success.100",
				cssName: "--sandbox-primitive-color-success-100",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.85098,
						.952941,
						.866667
					]
				},
				cssValue: "oklch(93.921% 0.04007 149.8deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.success.200",
				cssName: "--sandbox-primitive-color-success-200",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.690196,
						.87451,
						.721569
					]
				},
				cssValue: "oklch(86.008% 0.07256 149.71deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.success.300",
				cssName: "--sandbox-primitive-color-success-300",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.486275,
						.772549,
						.545098
					]
				},
				cssValue: "oklch(76.007% 0.11078 149.68deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.success.400",
				cssName: "--sandbox-primitive-color-success-400",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.27451,
						.678431,
						.388235
					]
				},
				cssValue: "oklch(66.88% 0.14466 149.97deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.success.50",
				cssName: "--sandbox-primitive-color-success-50",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.941176,
						.988235,
						.94902
					]
				},
				cssValue: "oklch(97.94% 0.01822 150.56deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.success.500",
				cssName: "--sandbox-primitive-color-success-500",
				$type: "color",
				$value: {
					colorSpace: "oklch",
					components: [
						.58,
						.18,
						150
					]
				},
				cssValue: "oklch(58% 0.18 150deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.success.600",
				cssName: "--sandbox-primitive-color-success-600",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						0,
						.470588,
						.207843
					]
				},
				cssValue: "oklch(50.054% 0.13775 150.03deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.success.700",
				cssName: "--sandbox-primitive-color-success-700",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						0,
						.368627,
						.156863
					]
				},
				cssValue: "oklch(42.122% 0.11591 150.03deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.success.800",
				cssName: "--sandbox-primitive-color-success-800",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.031373,
						.266667,
						.117647
					]
				},
				cssValue: "oklch(34.032% 0.08718 150.2deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.success.900",
				cssName: "--sandbox-primitive-color-success-900",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.043137,
						.168627,
						.082353
					]
				},
				cssValue: "oklch(25.848% 0.05559 150.83deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.success.950",
				cssName: "--sandbox-primitive-color-success-950",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.035294,
						.082353,
						.043137
					]
				},
				cssValue: "oklch(18.062% 0.02679 148.59deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.warning.100",
				cssName: "--sandbox-primitive-color-warning-100",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						.968627,
						.929412
					]
				},
				cssValue: "oklch(97.962% 0.01577 73.683deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.warning.200",
				cssName: "--sandbox-primitive-color-warning-200",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						.968627,
						.929412
					]
				},
				cssValue: "oklch(97.962% 0.01577 73.683deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.warning.300",
				cssName: "--sandbox-primitive-color-warning-300",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						.843137,
						.627451
					]
				},
				cssValue: "oklch(90.044% 0.08344 75.22deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.warning.400",
				cssName: "--sandbox-primitive-color-warning-400",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.992157,
						.690196,
						.156863
					]
				},
				cssValue: "oklch(81.117% 0.16148 75.153deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.warning.50",
				cssName: "--sandbox-primitive-color-warning-50",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						.968627,
						.929412
					]
				},
				cssValue: "oklch(97.962% 0.01577 73.683deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.warning.500",
				cssName: "--sandbox-primitive-color-warning-500",
				$type: "color",
				$value: {
					colorSpace: "oklch",
					components: [
						.72,
						.2,
						75
					]
				},
				cssValue: "oklch(72% 0.2 75deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.warning.600",
				cssName: "--sandbox-primitive-color-warning-600",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.733333,
						.494118,
						0
					]
				},
				cssValue: "oklch(63.971% 0.13494 75.02deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.warning.700",
				cssName: "--sandbox-primitive-color-warning-700",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.611765,
						.411765,
						0
					]
				},
				cssValue: "oklch(56.067% 0.11801 75.509deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.warning.800",
				cssName: "--sandbox-primitive-color-warning-800",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.490196,
						.329412,
						.043137
					]
				},
				cssValue: "oklch(47.918% 0.0969 74.682deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.warning.900",
				cssName: "--sandbox-primitive-color-warning-900",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.356863,
						.258824,
						.113725
					]
				},
				cssValue: "oklch(39.833% 0.0628 74.912deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.warning.950",
				cssName: "--sandbox-primitive-color-warning-950",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.235294,
						.192157,
						.133333
					]
				},
				cssValue: "oklch(32.077% 0.02954 75.012deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.white",
				cssName: "--sandbox-primitive-color-white",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						1,
						1
					]
				},
				cssValue: "oklch(100% 0 0deg)",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.duration.fast",
				cssName: "--sandbox-primitive-duration-fast",
				$type: "duration",
				$value: {
					unit: "ms",
					value: 120
				},
				cssValue: "120ms",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.easing",
				cssName: "--sandbox-primitive-easing",
				$type: "string",
				$value: "ease-out",
				cssValue: "ease-out",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.font.body",
				cssName: "--sandbox-primitive-font-body",
				$type: "fontFamily",
				$value: [
					"Fira Sans",
					"system-ui",
					"sans-serif"
				],
				cssValue: "\"Fira Sans\", system-ui, sans-serif",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.font.display",
				cssName: "--sandbox-primitive-font-display",
				$type: "fontFamily",
				$value: [
					"Playfair Display",
					"georgia",
					"serif"
				],
				cssValue: "\"Playfair Display\", georgia, serif",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.font.mono",
				cssName: "--sandbox-primitive-font-mono",
				$type: "fontFamily",
				$value: [
					"Fira Code",
					"ui-monospace",
					"monospace"
				],
				cssValue: "\"Fira Code\", ui-monospace, monospace",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.measure.body",
				cssName: "--sandbox-primitive-measure-body",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: 42
				},
				cssValue: "42rem",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.measure.grid",
				cssName: "--sandbox-primitive-measure-grid",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: 16
				},
				cssValue: "16rem",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.measure.page",
				cssName: "--sandbox-primitive-measure-page",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: 72
				},
				cssValue: "72rem",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.columns",
				cssName: "--sandbox-primitive-page-grid-columns",
				$type: "number",
				$value: 12,
				cssValue: "12",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.gap",
				cssName: "--sandbox-primitive-page-grid-gap",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: 1.5
				},
				cssValue: "1.5rem",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.max.lg",
				cssName: "--sandbox-primitive-page-grid-max-lg",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 960
				},
				cssValue: "960px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.max.md",
				cssName: "--sandbox-primitive-page-grid-max-md",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 720
				},
				cssValue: "720px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.max.sm",
				cssName: "--sandbox-primitive-page-grid-max-sm",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 540
				},
				cssValue: "540px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.max.xl",
				cssName: "--sandbox-primitive-page-grid-max-xl",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 1140
				},
				cssValue: "1140px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.max.xxl",
				cssName: "--sandbox-primitive-page-grid-max-xxl",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 1320
				},
				cssValue: "1320px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.padding",
				cssName: "--sandbox-primitive-page-grid-padding",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: .75
				},
				cssValue: "0.75rem",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.reference",
				cssName: "--sandbox-primitive-page-grid-reference",
				$type: "string",
				$value: "Bootstrap 5.3-compatible",
				cssValue: "Bootstrap 5.3-compatible",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.system",
				cssName: "--sandbox-primitive-page-grid-system",
				$type: "string",
				$value: "Custom Grid System",
				cssValue: "Custom Grid System",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.1",
				cssName: "--sandbox-primitive-size-1",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 1
				},
				cssValue: "1px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.12",
				cssName: "--sandbox-primitive-size-12",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 12
				},
				cssValue: "12px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.14",
				cssName: "--sandbox-primitive-size-14",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 14
				},
				cssValue: "14px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.16",
				cssName: "--sandbox-primitive-size-16",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 16
				},
				cssValue: "16px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.18",
				cssName: "--sandbox-primitive-size-18",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 18
				},
				cssValue: "18px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.2",
				cssName: "--sandbox-primitive-size-2",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 2
				},
				cssValue: "2px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.20",
				cssName: "--sandbox-primitive-size-20",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 20
				},
				cssValue: "20px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.24",
				cssName: "--sandbox-primitive-size-24",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 24
				},
				cssValue: "24px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.32",
				cssName: "--sandbox-primitive-size-32",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 32
				},
				cssValue: "32px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.4",
				cssName: "--sandbox-primitive-size-4",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 4
				},
				cssValue: "4px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.40",
				cssName: "--sandbox-primitive-size-40",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 40
				},
				cssValue: "40px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.44",
				cssName: "--sandbox-primitive-size-44",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 44
				},
				cssValue: "44px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.48",
				cssName: "--sandbox-primitive-size-48",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 48
				},
				cssValue: "48px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.56",
				cssName: "--sandbox-primitive-size-56",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 56
				},
				cssValue: "56px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.6",
				cssName: "--sandbox-primitive-size-6",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 6
				},
				cssValue: "6px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.64",
				cssName: "--sandbox-primitive-size-64",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 64
				},
				cssValue: "64px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.size.8",
				cssName: "--sandbox-primitive-size-8",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 8
				},
				cssValue: "8px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.1",
				cssName: "--sandbox-primitive-spacing-1",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 4
				},
				cssValue: "4px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.10",
				cssName: "--sandbox-primitive-spacing-10",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 40
				},
				cssValue: "40px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.11",
				cssName: "--sandbox-primitive-spacing-11",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 44
				},
				cssValue: "44px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.12",
				cssName: "--sandbox-primitive-spacing-12",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 48
				},
				cssValue: "48px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.13",
				cssName: "--sandbox-primitive-spacing-13",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 52
				},
				cssValue: "52px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.14",
				cssName: "--sandbox-primitive-spacing-14",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 56
				},
				cssValue: "56px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.15",
				cssName: "--sandbox-primitive-spacing-15",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 60
				},
				cssValue: "60px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.16",
				cssName: "--sandbox-primitive-spacing-16",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 64
				},
				cssValue: "64px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.17",
				cssName: "--sandbox-primitive-spacing-17",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 68
				},
				cssValue: "68px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.18",
				cssName: "--sandbox-primitive-spacing-18",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 72
				},
				cssValue: "72px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.19",
				cssName: "--sandbox-primitive-spacing-19",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 76
				},
				cssValue: "76px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.2",
				cssName: "--sandbox-primitive-spacing-2",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 8
				},
				cssValue: "8px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.20",
				cssName: "--sandbox-primitive-spacing-20",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 80
				},
				cssValue: "80px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.21",
				cssName: "--sandbox-primitive-spacing-21",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 84
				},
				cssValue: "84px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.22",
				cssName: "--sandbox-primitive-spacing-22",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 88
				},
				cssValue: "88px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.23",
				cssName: "--sandbox-primitive-spacing-23",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 92
				},
				cssValue: "92px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.24",
				cssName: "--sandbox-primitive-spacing-24",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 96
				},
				cssValue: "96px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.25",
				cssName: "--sandbox-primitive-spacing-25",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 100
				},
				cssValue: "100px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.26",
				cssName: "--sandbox-primitive-spacing-26",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 104
				},
				cssValue: "104px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.27",
				cssName: "--sandbox-primitive-spacing-27",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 108
				},
				cssValue: "108px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.28",
				cssName: "--sandbox-primitive-spacing-28",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 112
				},
				cssValue: "112px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.29",
				cssName: "--sandbox-primitive-spacing-29",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 116
				},
				cssValue: "116px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.3",
				cssName: "--sandbox-primitive-spacing-3",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 12
				},
				cssValue: "12px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.30",
				cssName: "--sandbox-primitive-spacing-30",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 120
				},
				cssValue: "120px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.31",
				cssName: "--sandbox-primitive-spacing-31",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 124
				},
				cssValue: "124px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.32",
				cssName: "--sandbox-primitive-spacing-32",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 128
				},
				cssValue: "128px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.33",
				cssName: "--sandbox-primitive-spacing-33",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 132
				},
				cssValue: "132px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.34",
				cssName: "--sandbox-primitive-spacing-34",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 136
				},
				cssValue: "136px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.35",
				cssName: "--sandbox-primitive-spacing-35",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 140
				},
				cssValue: "140px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.36",
				cssName: "--sandbox-primitive-spacing-36",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 144
				},
				cssValue: "144px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.37",
				cssName: "--sandbox-primitive-spacing-37",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 148
				},
				cssValue: "148px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.38",
				cssName: "--sandbox-primitive-spacing-38",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 152
				},
				cssValue: "152px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.39",
				cssName: "--sandbox-primitive-spacing-39",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 156
				},
				cssValue: "156px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.4",
				cssName: "--sandbox-primitive-spacing-4",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 16
				},
				cssValue: "16px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.40",
				cssName: "--sandbox-primitive-spacing-40",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 160
				},
				cssValue: "160px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.41",
				cssName: "--sandbox-primitive-spacing-41",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 164
				},
				cssValue: "164px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.42",
				cssName: "--sandbox-primitive-spacing-42",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 168
				},
				cssValue: "168px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.43",
				cssName: "--sandbox-primitive-spacing-43",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 172
				},
				cssValue: "172px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.44",
				cssName: "--sandbox-primitive-spacing-44",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 176
				},
				cssValue: "176px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.45",
				cssName: "--sandbox-primitive-spacing-45",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 180
				},
				cssValue: "180px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.46",
				cssName: "--sandbox-primitive-spacing-46",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 184
				},
				cssValue: "184px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.47",
				cssName: "--sandbox-primitive-spacing-47",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 188
				},
				cssValue: "188px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.48",
				cssName: "--sandbox-primitive-spacing-48",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 192
				},
				cssValue: "192px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.49",
				cssName: "--sandbox-primitive-spacing-49",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 196
				},
				cssValue: "196px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.5",
				cssName: "--sandbox-primitive-spacing-5",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 20
				},
				cssValue: "20px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.50",
				cssName: "--sandbox-primitive-spacing-50",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 200
				},
				cssValue: "200px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.51",
				cssName: "--sandbox-primitive-spacing-51",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 204
				},
				cssValue: "204px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.52",
				cssName: "--sandbox-primitive-spacing-52",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 208
				},
				cssValue: "208px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.53",
				cssName: "--sandbox-primitive-spacing-53",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 212
				},
				cssValue: "212px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.54",
				cssName: "--sandbox-primitive-spacing-54",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 216
				},
				cssValue: "216px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.55",
				cssName: "--sandbox-primitive-spacing-55",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 220
				},
				cssValue: "220px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.56",
				cssName: "--sandbox-primitive-spacing-56",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 224
				},
				cssValue: "224px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.57",
				cssName: "--sandbox-primitive-spacing-57",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 228
				},
				cssValue: "228px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.58",
				cssName: "--sandbox-primitive-spacing-58",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 232
				},
				cssValue: "232px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.59",
				cssName: "--sandbox-primitive-spacing-59",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 236
				},
				cssValue: "236px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.6",
				cssName: "--sandbox-primitive-spacing-6",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 24
				},
				cssValue: "24px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.60",
				cssName: "--sandbox-primitive-spacing-60",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 240
				},
				cssValue: "240px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.61",
				cssName: "--sandbox-primitive-spacing-61",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 244
				},
				cssValue: "244px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.62",
				cssName: "--sandbox-primitive-spacing-62",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 248
				},
				cssValue: "248px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.63",
				cssName: "--sandbox-primitive-spacing-63",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 252
				},
				cssValue: "252px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.64",
				cssName: "--sandbox-primitive-spacing-64",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 256
				},
				cssValue: "256px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.7",
				cssName: "--sandbox-primitive-spacing-7",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 28
				},
				cssValue: "28px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.8",
				cssName: "--sandbox-primitive-spacing-8",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 32
				},
				cssValue: "32px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.spacing.9",
				cssName: "--sandbox-primitive-spacing-9",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 36
				},
				cssValue: "36px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.font.body",
				cssName: "--sandbox-primitive-type-font-body",
				$type: "fontFamily",
				$value: [
					"Fira Sans",
					"system-ui",
					"sans-serif"
				],
				cssValue: "\"Fira Sans\", system-ui, sans-serif",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.font.display",
				cssName: "--sandbox-primitive-type-font-display",
				$type: "fontFamily",
				$value: [
					"Playfair Display",
					"georgia",
					"serif"
				],
				cssValue: "\"Playfair Display\", georgia, serif",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.body",
				cssName: "--sandbox-primitive-type-leading-body",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 24
				},
				cssValue: "24px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.body-lg",
				cssName: "--sandbox-primitive-type-leading-body-lg",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 32
				},
				cssValue: "32px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.body-sm",
				cssName: "--sandbox-primitive-type-leading-body-sm",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 20
				},
				cssValue: "20px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.display",
				cssName: "--sandbox-primitive-type-leading-display",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 56
				},
				cssValue: "56px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.h1",
				cssName: "--sandbox-primitive-type-leading-h1",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 48
				},
				cssValue: "48px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.h2",
				cssName: "--sandbox-primitive-type-leading-h2",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 40
				},
				cssValue: "40px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.h3",
				cssName: "--sandbox-primitive-type-leading-h3",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 32
				},
				cssValue: "32px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.h4",
				cssName: "--sandbox-primitive-type-leading-h4",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 24
				},
				cssValue: "24px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.h5",
				cssName: "--sandbox-primitive-type-leading-h5",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 24
				},
				cssValue: "24px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.h6",
				cssName: "--sandbox-primitive-type-leading-h6",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 24
				},
				cssValue: "24px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.label",
				cssName: "--sandbox-primitive-type-leading-label",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 20
				},
				cssValue: "20px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.leading.note",
				cssName: "--sandbox-primitive-type-leading-note",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 20
				},
				cssValue: "20px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.body",
				cssName: "--sandbox-primitive-type-size-body",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 16
				},
				cssValue: "16px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.body-lg",
				cssName: "--sandbox-primitive-type-size-body-lg",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 20
				},
				cssValue: "20px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.body-sm",
				cssName: "--sandbox-primitive-type-size-body-sm",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 14
				},
				cssValue: "14px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.display",
				cssName: "--sandbox-primitive-type-size-display",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 48
				},
				cssValue: "48px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.h1",
				cssName: "--sandbox-primitive-type-size-h1",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 40
				},
				cssValue: "40px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.h2",
				cssName: "--sandbox-primitive-type-size-h2",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 32
				},
				cssValue: "32px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.h3",
				cssName: "--sandbox-primitive-type-size-h3",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 24
				},
				cssValue: "24px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.h4",
				cssName: "--sandbox-primitive-type-size-h4",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 20
				},
				cssValue: "20px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.h5",
				cssName: "--sandbox-primitive-type-size-h5",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 18
				},
				cssValue: "18px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.h6",
				cssName: "--sandbox-primitive-type-size-h6",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 16
				},
				cssValue: "16px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.label",
				cssName: "--sandbox-primitive-type-size-label",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 14
				},
				cssValue: "14px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.size.note",
				cssName: "--sandbox-primitive-type-size-note",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 14
				},
				cssValue: "14px",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.weight.semibold",
				cssName: "--sandbox-primitive-type-weight-semibold",
				$type: "fontWeight",
				$value: 600,
				cssValue: "600",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.weight.medium",
				cssName: "--sandbox-primitive-weight-medium",
				$type: "fontWeight",
				$value: 500,
				cssValue: "500",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.weight.regular",
				cssName: "--sandbox-primitive-weight-regular",
				$type: "fontWeight",
				$value: 400,
				cssValue: "400",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.weight.semibold",
				cssName: "--sandbox-primitive-weight-semibold",
				$type: "fontWeight",
				$value: 600,
				cssValue: "600",
				source: "tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "semantic.bar.height",
				cssName: "--sandbox-semantic-bar-height",
				$type: "dimension",
				$value: "{primitive.size.16}",
				cssValue: "var(--sandbox-primitive-size-16)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.border.width",
				cssName: "--sandbox-semantic-border-width",
				$type: "dimension",
				$value: "{primitive.size.1}",
				cssValue: "var(--sandbox-primitive-size-1)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.action",
				cssName: "--sandbox-semantic-color-action",
				$type: "color",
				$value: "{primitive.color.brand.500}",
				cssValue: "var(--sandbox-primitive-color-brand-500)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.border",
				cssName: "--sandbox-semantic-color-border",
				$type: "color",
				$value: "{primitive.color.border}",
				cssValue: "var(--sandbox-primitive-color-border)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.canvas",
				cssName: "--sandbox-semantic-color-canvas",
				$type: "color",
				$value: "{primitive.color.white}",
				cssValue: "var(--sandbox-primitive-color-white)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.disabled.bg",
				cssName: "--sandbox-semantic-color-disabled-bg",
				$type: "color",
				$value: "{primitive.color.control.disabled.tint}",
				cssValue: "var(--sandbox-primitive-color-control-disabled-tint)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.disabled.border",
				cssName: "--sandbox-semantic-color-disabled-border",
				$type: "color",
				$value: "{primitive.color.control.border}",
				cssValue: "var(--sandbox-primitive-color-control-border)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.disabled.text",
				cssName: "--sandbox-semantic-color-disabled-text",
				$type: "color",
				$value: "{primitive.color.control.disabled.ink}",
				cssValue: "var(--sandbox-primitive-color-control-disabled-ink)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.error",
				cssName: "--sandbox-semantic-color-error",
				$type: "color",
				$value: "{primitive.color.error.500}",
				cssValue: "var(--sandbox-primitive-color-error-500)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.feedback.error.text",
				cssName: "--sandbox-semantic-color-feedback-error-text",
				$type: "color",
				$value: "{primitive.color.error.600}",
				cssValue: "var(--sandbox-primitive-color-error-600)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.feedback.info.text",
				cssName: "--sandbox-semantic-color-feedback-info-text",
				$type: "color",
				$value: "{primitive.color.info.600}",
				cssValue: "var(--sandbox-primitive-color-info-600)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.feedback.success.text",
				cssName: "--sandbox-semantic-color-feedback-success-text",
				$type: "color",
				$value: "{primitive.color.success.600}",
				cssValue: "var(--sandbox-primitive-color-success-600)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.field.border",
				cssName: "--sandbox-semantic-color-field-border",
				$type: "color",
				$value: "{primitive.color.control.border}",
				cssValue: "var(--sandbox-primitive-color-control-border)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.focus",
				cssName: "--sandbox-semantic-color-focus",
				$type: "color",
				$value: "{primitive.color.neutral.500}",
				cssValue: "var(--sandbox-primitive-color-neutral-500)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.help.text",
				cssName: "--sandbox-semantic-color-help-text",
				$type: "color",
				$value: "{primitive.color.muted}",
				cssValue: "var(--sandbox-primitive-color-muted)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.info",
				cssName: "--sandbox-semantic-color-info",
				$type: "color",
				$value: "{primitive.color.info.500}",
				cssValue: "var(--sandbox-primitive-color-info-500)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.muted",
				cssName: "--sandbox-semantic-color-muted",
				$type: "color",
				$value: "{primitive.color.muted}",
				cssValue: "var(--sandbox-primitive-color-muted)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.on.action",
				cssName: "--sandbox-semantic-color-on-action",
				$type: "color",
				$value: "{primitive.color.neutral.500}",
				cssValue: "var(--sandbox-primitive-color-neutral-500)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.on.selected",
				cssName: "--sandbox-semantic-color-on-selected",
				$type: "color",
				$value: "{primitive.color.white}",
				cssValue: "var(--sandbox-primitive-color-white)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.readonly.bg",
				cssName: "--sandbox-semantic-color-readonly-bg",
				$type: "color",
				$value: "{primitive.color.control.tint}",
				cssValue: "var(--sandbox-primitive-color-control-tint)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.readonly.border",
				cssName: "--sandbox-semantic-color-readonly-border",
				$type: "color",
				$value: "{primitive.color.control.border}",
				cssValue: "var(--sandbox-primitive-color-control-border)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.readonly.text",
				cssName: "--sandbox-semantic-color-readonly-text",
				$type: "color",
				$value: "{primitive.color.control.readonly.ink}",
				cssValue: "var(--sandbox-primitive-color-control-readonly-ink)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.selected",
				cssName: "--sandbox-semantic-color-selected",
				$type: "color",
				$value: "{primitive.color.neutral.500}",
				cssValue: "var(--sandbox-primitive-color-neutral-500)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.success",
				cssName: "--sandbox-semantic-color-success",
				$type: "color",
				$value: "{primitive.color.success.500}",
				cssValue: "var(--sandbox-primitive-color-success-500)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.surface",
				cssName: "--sandbox-semantic-color-surface",
				$type: "color",
				$value: "{primitive.color.white}",
				cssValue: "var(--sandbox-primitive-color-white)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.text",
				cssName: "--sandbox-semantic-color-text",
				$type: "color",
				$value: "{primitive.color.neutral.500}",
				cssValue: "var(--sandbox-primitive-color-neutral-500)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.warning",
				cssName: "--sandbox-semantic-color-warning",
				$type: "color",
				$value: "{primitive.color.warning.500}",
				cssValue: "var(--sandbox-primitive-color-warning-500)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.control.height",
				cssName: "--sandbox-semantic-control-height",
				$type: "dimension",
				$value: "{primitive.size.44}",
				cssValue: "var(--sandbox-primitive-size-44)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.duration.fast",
				cssName: "--sandbox-semantic-duration-fast",
				$type: "duration",
				$value: "{primitive.duration.fast}",
				cssValue: "var(--sandbox-primitive-duration-fast)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.easing",
				cssName: "--sandbox-semantic-easing",
				$type: "string",
				$value: "{primitive.easing}",
				cssValue: "var(--sandbox-primitive-easing)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.focus.offset",
				cssName: "--sandbox-semantic-focus-offset",
				$type: "dimension",
				$value: "{primitive.size.2}",
				cssValue: "var(--sandbox-primitive-size-2)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.focus.width",
				cssName: "--sandbox-semantic-focus-width",
				$type: "dimension",
				$value: "{primitive.size.2}",
				cssValue: "var(--sandbox-primitive-size-2)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.font.body",
				cssName: "--sandbox-semantic-font-body",
				$type: "fontFamily",
				$value: "{primitive.type.font.body}",
				cssValue: "var(--sandbox-primitive-type-font-body)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.font.display",
				cssName: "--sandbox-semantic-font-display",
				$type: "fontFamily",
				$value: "{primitive.type.font.display}",
				cssValue: "var(--sandbox-primitive-type-font-display)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.font.mono",
				cssName: "--sandbox-semantic-font-mono",
				$type: "fontFamily",
				$value: "{primitive.font.mono}",
				cssValue: "var(--sandbox-primitive-font-mono)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.body",
				cssName: "--sandbox-semantic-leading-body",
				$type: "dimension",
				$value: "{primitive.type.leading.body}",
				cssValue: "var(--sandbox-primitive-type-leading-body)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.body-lg",
				cssName: "--sandbox-semantic-leading-body-lg",
				$type: "dimension",
				$value: "{primitive.type.leading.body-lg}",
				cssValue: "var(--sandbox-primitive-type-leading-body-lg)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.body-sm",
				cssName: "--sandbox-semantic-leading-body-sm",
				$type: "dimension",
				$value: "{primitive.type.leading.body-sm}",
				cssValue: "var(--sandbox-primitive-type-leading-body-sm)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.display",
				cssName: "--sandbox-semantic-leading-display",
				$type: "dimension",
				$value: "{primitive.type.leading.display}",
				cssValue: "var(--sandbox-primitive-type-leading-display)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h1",
				cssName: "--sandbox-semantic-leading-h1",
				$type: "dimension",
				$value: "{primitive.type.leading.h1}",
				cssValue: "var(--sandbox-primitive-type-leading-h1)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h2",
				cssName: "--sandbox-semantic-leading-h2",
				$type: "dimension",
				$value: "{primitive.type.leading.h2}",
				cssValue: "var(--sandbox-primitive-type-leading-h2)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h3",
				cssName: "--sandbox-semantic-leading-h3",
				$type: "dimension",
				$value: "{primitive.type.leading.h3}",
				cssValue: "var(--sandbox-primitive-type-leading-h3)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h4",
				cssName: "--sandbox-semantic-leading-h4",
				$type: "dimension",
				$value: "{primitive.type.leading.h4}",
				cssValue: "var(--sandbox-primitive-type-leading-h4)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h5",
				cssName: "--sandbox-semantic-leading-h5",
				$type: "dimension",
				$value: "{primitive.type.leading.h5}",
				cssValue: "var(--sandbox-primitive-type-leading-h5)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h6",
				cssName: "--sandbox-semantic-leading-h6",
				$type: "dimension",
				$value: "{primitive.type.leading.h6}",
				cssValue: "var(--sandbox-primitive-type-leading-h6)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.label",
				cssName: "--sandbox-semantic-leading-label",
				$type: "dimension",
				$value: "{primitive.type.leading.label}",
				cssValue: "var(--sandbox-primitive-type-leading-label)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.note",
				cssName: "--sandbox-semantic-leading-note",
				$type: "dimension",
				$value: "{primitive.type.leading.note}",
				cssValue: "var(--sandbox-primitive-type-leading-note)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.macro.container.gutter",
				cssName: "--sandbox-semantic-macro-container-gutter",
				$type: "dimension",
				$value: "{semantic.spacing.6}",
				cssValue: "var(--sandbox-semantic-spacing-6)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.macro.footer.gap",
				cssName: "--sandbox-semantic-macro-footer-gap",
				$type: "dimension",
				$value: "{semantic.spacing.12}",
				cssValue: "var(--sandbox-semantic-spacing-12)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.macro.section.gap",
				cssName: "--sandbox-semantic-macro-section-gap",
				$type: "dimension",
				$value: "{semantic.spacing.8}",
				cssValue: "var(--sandbox-semantic-spacing-8)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.measure.body",
				cssName: "--sandbox-semantic-measure-body",
				$type: "dimension",
				$value: "{primitive.measure.body}",
				cssValue: "var(--sandbox-primitive-measure-body)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.measure.grid",
				cssName: "--sandbox-semantic-measure-grid",
				$type: "dimension",
				$value: "{primitive.measure.grid}",
				cssValue: "var(--sandbox-primitive-measure-grid)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.measure.page",
				cssName: "--sandbox-semantic-measure-page",
				$type: "dimension",
				$value: "{primitive.measure.page}",
				cssValue: "var(--sandbox-primitive-measure-page)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.micro.card.gap",
				cssName: "--sandbox-semantic-micro-card-gap",
				$type: "dimension",
				$value: "{semantic.spacing.4}",
				cssValue: "var(--sandbox-semantic-spacing-4)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.micro.control.inset.block",
				cssName: "--sandbox-semantic-micro-control-inset-block",
				$type: "dimension",
				$value: "{semantic.spacing.2}",
				cssValue: "var(--sandbox-semantic-spacing-2)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.micro.control.inset.inline",
				cssName: "--sandbox-semantic-micro-control-inset-inline",
				$type: "dimension",
				$value: "{semantic.spacing.4}",
				cssValue: "var(--sandbox-semantic-spacing-4)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.micro.field.gap",
				cssName: "--sandbox-semantic-micro-field-gap",
				$type: "dimension",
				$value: "{semantic.spacing.1}",
				cssValue: "var(--sandbox-semantic-spacing-1)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.micro.icon.gap",
				cssName: "--sandbox-semantic-micro-icon-gap",
				$type: "dimension",
				$value: "{semantic.spacing.2}",
				cssValue: "var(--sandbox-semantic-spacing-2)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.columns",
				cssName: "--sandbox-semantic-page-grid-columns",
				$type: "number",
				$value: "{primitive.page.grid.columns}",
				cssValue: "var(--sandbox-primitive-page-grid-columns)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.gap",
				cssName: "--sandbox-semantic-page-grid-gap",
				$type: "dimension",
				$value: "{semantic.spacing.6}",
				cssValue: "var(--sandbox-semantic-spacing-6)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.max.lg",
				cssName: "--sandbox-semantic-page-grid-max-lg",
				$type: "dimension",
				$value: "{primitive.page.grid.max.lg}",
				cssValue: "var(--sandbox-primitive-page-grid-max-lg)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.max.md",
				cssName: "--sandbox-semantic-page-grid-max-md",
				$type: "dimension",
				$value: "{primitive.page.grid.max.md}",
				cssValue: "var(--sandbox-primitive-page-grid-max-md)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.max.sm",
				cssName: "--sandbox-semantic-page-grid-max-sm",
				$type: "dimension",
				$value: "{primitive.page.grid.max.sm}",
				cssValue: "var(--sandbox-primitive-page-grid-max-sm)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.max.xl",
				cssName: "--sandbox-semantic-page-grid-max-xl",
				$type: "dimension",
				$value: "{primitive.page.grid.max.xl}",
				cssValue: "var(--sandbox-primitive-page-grid-max-xl)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.max.xxl",
				cssName: "--sandbox-semantic-page-grid-max-xxl",
				$type: "dimension",
				$value: "{primitive.page.grid.max.xxl}",
				cssValue: "var(--sandbox-primitive-page-grid-max-xxl)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.padding",
				cssName: "--sandbox-semantic-page-grid-padding",
				$type: "dimension",
				$value: "{semantic.spacing.3}",
				cssValue: "var(--sandbox-semantic-spacing-3)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.reference",
				cssName: "--sandbox-semantic-page-grid-reference",
				$type: "string",
				$value: "{primitive.page.grid.reference}",
				cssValue: "var(--sandbox-primitive-page-grid-reference)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.system",
				cssName: "--sandbox-semantic-page-grid-system",
				$type: "string",
				$value: "{primitive.page.grid.system}",
				cssValue: "var(--sandbox-primitive-page-grid-system)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.radius.lg",
				cssName: "--sandbox-semantic-radius-lg",
				$type: "dimension",
				$value: "{primitive.size.8}",
				cssValue: "var(--sandbox-primitive-size-8)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.radius.md",
				cssName: "--sandbox-semantic-radius-md",
				$type: "dimension",
				$value: "{primitive.size.6}",
				cssValue: "var(--sandbox-primitive-size-6)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.radius.sm",
				cssName: "--sandbox-semantic-radius-sm",
				$type: "dimension",
				$value: "{primitive.size.4}",
				cssValue: "var(--sandbox-primitive-size-4)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.body",
				cssName: "--sandbox-semantic-size-body",
				$type: "dimension",
				$value: "{primitive.type.size.body}",
				cssValue: "var(--sandbox-primitive-type-size-body)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.body-lg",
				cssName: "--sandbox-semantic-size-body-lg",
				$type: "dimension",
				$value: "{primitive.type.size.body-lg}",
				cssValue: "var(--sandbox-primitive-type-size-body-lg)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.body-sm",
				cssName: "--sandbox-semantic-size-body-sm",
				$type: "dimension",
				$value: "{primitive.type.size.body-sm}",
				cssValue: "var(--sandbox-primitive-type-size-body-sm)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.display",
				cssName: "--sandbox-semantic-size-display",
				$type: "dimension",
				$value: "{primitive.type.size.display}",
				cssValue: "var(--sandbox-primitive-type-size-display)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h1",
				cssName: "--sandbox-semantic-size-h1",
				$type: "dimension",
				$value: "{primitive.type.size.h1}",
				cssValue: "var(--sandbox-primitive-type-size-h1)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h2",
				cssName: "--sandbox-semantic-size-h2",
				$type: "dimension",
				$value: "{primitive.type.size.h2}",
				cssValue: "var(--sandbox-primitive-type-size-h2)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h3",
				cssName: "--sandbox-semantic-size-h3",
				$type: "dimension",
				$value: "{primitive.type.size.h3}",
				cssValue: "var(--sandbox-primitive-type-size-h3)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h4",
				cssName: "--sandbox-semantic-size-h4",
				$type: "dimension",
				$value: "{primitive.type.size.h4}",
				cssValue: "var(--sandbox-primitive-type-size-h4)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h5",
				cssName: "--sandbox-semantic-size-h5",
				$type: "dimension",
				$value: "{primitive.type.size.h5}",
				cssValue: "var(--sandbox-primitive-type-size-h5)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h6",
				cssName: "--sandbox-semantic-size-h6",
				$type: "dimension",
				$value: "{primitive.type.size.h6}",
				cssValue: "var(--sandbox-primitive-type-size-h6)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.label",
				cssName: "--sandbox-semantic-size-label",
				$type: "dimension",
				$value: "{primitive.type.size.label}",
				cssValue: "var(--sandbox-primitive-type-size-label)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.note",
				cssName: "--sandbox-semantic-size-note",
				$type: "dimension",
				$value: "{primitive.type.size.note}",
				cssValue: "var(--sandbox-primitive-type-size-note)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.1",
				cssName: "--sandbox-semantic-spacing-1",
				$type: "dimension",
				$value: "{primitive.spacing.1}",
				cssValue: "var(--sandbox-primitive-spacing-1)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.10",
				cssName: "--sandbox-semantic-spacing-10",
				$type: "dimension",
				$value: "{primitive.spacing.10}",
				cssValue: "var(--sandbox-primitive-spacing-10)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.11",
				cssName: "--sandbox-semantic-spacing-11",
				$type: "dimension",
				$value: "{primitive.spacing.11}",
				cssValue: "var(--sandbox-primitive-spacing-11)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.12",
				cssName: "--sandbox-semantic-spacing-12",
				$type: "dimension",
				$value: "{primitive.spacing.12}",
				cssValue: "var(--sandbox-primitive-spacing-12)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.13",
				cssName: "--sandbox-semantic-spacing-13",
				$type: "dimension",
				$value: "{primitive.spacing.13}",
				cssValue: "var(--sandbox-primitive-spacing-13)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.14",
				cssName: "--sandbox-semantic-spacing-14",
				$type: "dimension",
				$value: "{primitive.spacing.14}",
				cssValue: "var(--sandbox-primitive-spacing-14)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.15",
				cssName: "--sandbox-semantic-spacing-15",
				$type: "dimension",
				$value: "{primitive.spacing.15}",
				cssValue: "var(--sandbox-primitive-spacing-15)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.16",
				cssName: "--sandbox-semantic-spacing-16",
				$type: "dimension",
				$value: "{primitive.spacing.16}",
				cssValue: "var(--sandbox-primitive-spacing-16)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.17",
				cssName: "--sandbox-semantic-spacing-17",
				$type: "dimension",
				$value: "{primitive.spacing.17}",
				cssValue: "var(--sandbox-primitive-spacing-17)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.18",
				cssName: "--sandbox-semantic-spacing-18",
				$type: "dimension",
				$value: "{primitive.spacing.18}",
				cssValue: "var(--sandbox-primitive-spacing-18)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.19",
				cssName: "--sandbox-semantic-spacing-19",
				$type: "dimension",
				$value: "{primitive.spacing.19}",
				cssValue: "var(--sandbox-primitive-spacing-19)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.2",
				cssName: "--sandbox-semantic-spacing-2",
				$type: "dimension",
				$value: "{primitive.spacing.2}",
				cssValue: "var(--sandbox-primitive-spacing-2)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.20",
				cssName: "--sandbox-semantic-spacing-20",
				$type: "dimension",
				$value: "{primitive.spacing.20}",
				cssValue: "var(--sandbox-primitive-spacing-20)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.21",
				cssName: "--sandbox-semantic-spacing-21",
				$type: "dimension",
				$value: "{primitive.spacing.21}",
				cssValue: "var(--sandbox-primitive-spacing-21)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.22",
				cssName: "--sandbox-semantic-spacing-22",
				$type: "dimension",
				$value: "{primitive.spacing.22}",
				cssValue: "var(--sandbox-primitive-spacing-22)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.23",
				cssName: "--sandbox-semantic-spacing-23",
				$type: "dimension",
				$value: "{primitive.spacing.23}",
				cssValue: "var(--sandbox-primitive-spacing-23)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.24",
				cssName: "--sandbox-semantic-spacing-24",
				$type: "dimension",
				$value: "{primitive.spacing.24}",
				cssValue: "var(--sandbox-primitive-spacing-24)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.25",
				cssName: "--sandbox-semantic-spacing-25",
				$type: "dimension",
				$value: "{primitive.spacing.25}",
				cssValue: "var(--sandbox-primitive-spacing-25)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.26",
				cssName: "--sandbox-semantic-spacing-26",
				$type: "dimension",
				$value: "{primitive.spacing.26}",
				cssValue: "var(--sandbox-primitive-spacing-26)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.27",
				cssName: "--sandbox-semantic-spacing-27",
				$type: "dimension",
				$value: "{primitive.spacing.27}",
				cssValue: "var(--sandbox-primitive-spacing-27)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.28",
				cssName: "--sandbox-semantic-spacing-28",
				$type: "dimension",
				$value: "{primitive.spacing.28}",
				cssValue: "var(--sandbox-primitive-spacing-28)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.29",
				cssName: "--sandbox-semantic-spacing-29",
				$type: "dimension",
				$value: "{primitive.spacing.29}",
				cssValue: "var(--sandbox-primitive-spacing-29)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.3",
				cssName: "--sandbox-semantic-spacing-3",
				$type: "dimension",
				$value: "{primitive.spacing.3}",
				cssValue: "var(--sandbox-primitive-spacing-3)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.30",
				cssName: "--sandbox-semantic-spacing-30",
				$type: "dimension",
				$value: "{primitive.spacing.30}",
				cssValue: "var(--sandbox-primitive-spacing-30)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.31",
				cssName: "--sandbox-semantic-spacing-31",
				$type: "dimension",
				$value: "{primitive.spacing.31}",
				cssValue: "var(--sandbox-primitive-spacing-31)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.32",
				cssName: "--sandbox-semantic-spacing-32",
				$type: "dimension",
				$value: "{primitive.spacing.32}",
				cssValue: "var(--sandbox-primitive-spacing-32)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.33",
				cssName: "--sandbox-semantic-spacing-33",
				$type: "dimension",
				$value: "{primitive.spacing.33}",
				cssValue: "var(--sandbox-primitive-spacing-33)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.34",
				cssName: "--sandbox-semantic-spacing-34",
				$type: "dimension",
				$value: "{primitive.spacing.34}",
				cssValue: "var(--sandbox-primitive-spacing-34)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.35",
				cssName: "--sandbox-semantic-spacing-35",
				$type: "dimension",
				$value: "{primitive.spacing.35}",
				cssValue: "var(--sandbox-primitive-spacing-35)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.36",
				cssName: "--sandbox-semantic-spacing-36",
				$type: "dimension",
				$value: "{primitive.spacing.36}",
				cssValue: "var(--sandbox-primitive-spacing-36)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.37",
				cssName: "--sandbox-semantic-spacing-37",
				$type: "dimension",
				$value: "{primitive.spacing.37}",
				cssValue: "var(--sandbox-primitive-spacing-37)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.38",
				cssName: "--sandbox-semantic-spacing-38",
				$type: "dimension",
				$value: "{primitive.spacing.38}",
				cssValue: "var(--sandbox-primitive-spacing-38)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.39",
				cssName: "--sandbox-semantic-spacing-39",
				$type: "dimension",
				$value: "{primitive.spacing.39}",
				cssValue: "var(--sandbox-primitive-spacing-39)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.4",
				cssName: "--sandbox-semantic-spacing-4",
				$type: "dimension",
				$value: "{primitive.spacing.4}",
				cssValue: "var(--sandbox-primitive-spacing-4)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.40",
				cssName: "--sandbox-semantic-spacing-40",
				$type: "dimension",
				$value: "{primitive.spacing.40}",
				cssValue: "var(--sandbox-primitive-spacing-40)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.41",
				cssName: "--sandbox-semantic-spacing-41",
				$type: "dimension",
				$value: "{primitive.spacing.41}",
				cssValue: "var(--sandbox-primitive-spacing-41)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.42",
				cssName: "--sandbox-semantic-spacing-42",
				$type: "dimension",
				$value: "{primitive.spacing.42}",
				cssValue: "var(--sandbox-primitive-spacing-42)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.43",
				cssName: "--sandbox-semantic-spacing-43",
				$type: "dimension",
				$value: "{primitive.spacing.43}",
				cssValue: "var(--sandbox-primitive-spacing-43)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.44",
				cssName: "--sandbox-semantic-spacing-44",
				$type: "dimension",
				$value: "{primitive.spacing.44}",
				cssValue: "var(--sandbox-primitive-spacing-44)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.45",
				cssName: "--sandbox-semantic-spacing-45",
				$type: "dimension",
				$value: "{primitive.spacing.45}",
				cssValue: "var(--sandbox-primitive-spacing-45)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.46",
				cssName: "--sandbox-semantic-spacing-46",
				$type: "dimension",
				$value: "{primitive.spacing.46}",
				cssValue: "var(--sandbox-primitive-spacing-46)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.47",
				cssName: "--sandbox-semantic-spacing-47",
				$type: "dimension",
				$value: "{primitive.spacing.47}",
				cssValue: "var(--sandbox-primitive-spacing-47)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.48",
				cssName: "--sandbox-semantic-spacing-48",
				$type: "dimension",
				$value: "{primitive.spacing.48}",
				cssValue: "var(--sandbox-primitive-spacing-48)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.49",
				cssName: "--sandbox-semantic-spacing-49",
				$type: "dimension",
				$value: "{primitive.spacing.49}",
				cssValue: "var(--sandbox-primitive-spacing-49)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.5",
				cssName: "--sandbox-semantic-spacing-5",
				$type: "dimension",
				$value: "{primitive.spacing.5}",
				cssValue: "var(--sandbox-primitive-spacing-5)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.50",
				cssName: "--sandbox-semantic-spacing-50",
				$type: "dimension",
				$value: "{primitive.spacing.50}",
				cssValue: "var(--sandbox-primitive-spacing-50)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.51",
				cssName: "--sandbox-semantic-spacing-51",
				$type: "dimension",
				$value: "{primitive.spacing.51}",
				cssValue: "var(--sandbox-primitive-spacing-51)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.52",
				cssName: "--sandbox-semantic-spacing-52",
				$type: "dimension",
				$value: "{primitive.spacing.52}",
				cssValue: "var(--sandbox-primitive-spacing-52)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.53",
				cssName: "--sandbox-semantic-spacing-53",
				$type: "dimension",
				$value: "{primitive.spacing.53}",
				cssValue: "var(--sandbox-primitive-spacing-53)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.54",
				cssName: "--sandbox-semantic-spacing-54",
				$type: "dimension",
				$value: "{primitive.spacing.54}",
				cssValue: "var(--sandbox-primitive-spacing-54)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.55",
				cssName: "--sandbox-semantic-spacing-55",
				$type: "dimension",
				$value: "{primitive.spacing.55}",
				cssValue: "var(--sandbox-primitive-spacing-55)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.56",
				cssName: "--sandbox-semantic-spacing-56",
				$type: "dimension",
				$value: "{primitive.spacing.56}",
				cssValue: "var(--sandbox-primitive-spacing-56)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.57",
				cssName: "--sandbox-semantic-spacing-57",
				$type: "dimension",
				$value: "{primitive.spacing.57}",
				cssValue: "var(--sandbox-primitive-spacing-57)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.58",
				cssName: "--sandbox-semantic-spacing-58",
				$type: "dimension",
				$value: "{primitive.spacing.58}",
				cssValue: "var(--sandbox-primitive-spacing-58)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.59",
				cssName: "--sandbox-semantic-spacing-59",
				$type: "dimension",
				$value: "{primitive.spacing.59}",
				cssValue: "var(--sandbox-primitive-spacing-59)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.6",
				cssName: "--sandbox-semantic-spacing-6",
				$type: "dimension",
				$value: "{primitive.spacing.6}",
				cssValue: "var(--sandbox-primitive-spacing-6)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.60",
				cssName: "--sandbox-semantic-spacing-60",
				$type: "dimension",
				$value: "{primitive.spacing.60}",
				cssValue: "var(--sandbox-primitive-spacing-60)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.61",
				cssName: "--sandbox-semantic-spacing-61",
				$type: "dimension",
				$value: "{primitive.spacing.61}",
				cssValue: "var(--sandbox-primitive-spacing-61)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.62",
				cssName: "--sandbox-semantic-spacing-62",
				$type: "dimension",
				$value: "{primitive.spacing.62}",
				cssValue: "var(--sandbox-primitive-spacing-62)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.63",
				cssName: "--sandbox-semantic-spacing-63",
				$type: "dimension",
				$value: "{primitive.spacing.63}",
				cssValue: "var(--sandbox-primitive-spacing-63)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.64",
				cssName: "--sandbox-semantic-spacing-64",
				$type: "dimension",
				$value: "{primitive.spacing.64}",
				cssValue: "var(--sandbox-primitive-spacing-64)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.7",
				cssName: "--sandbox-semantic-spacing-7",
				$type: "dimension",
				$value: "{primitive.spacing.7}",
				cssValue: "var(--sandbox-primitive-spacing-7)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.8",
				cssName: "--sandbox-semantic-spacing-8",
				$type: "dimension",
				$value: "{primitive.spacing.8}",
				cssValue: "var(--sandbox-primitive-spacing-8)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.9",
				cssName: "--sandbox-semantic-spacing-9",
				$type: "dimension",
				$value: "{primitive.spacing.9}",
				cssValue: "var(--sandbox-primitive-spacing-9)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.swatch.height",
				cssName: "--sandbox-semantic-swatch-height",
				$type: "dimension",
				$value: "{primitive.size.32}",
				cssValue: "var(--sandbox-primitive-size-32)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.swatch.width",
				cssName: "--sandbox-semantic-swatch-width",
				$type: "dimension",
				$value: "{primitive.size.48}",
				cssValue: "var(--sandbox-primitive-size-48)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.weight.medium",
				cssName: "--sandbox-semantic-weight-medium",
				$type: "fontWeight",
				$value: "{primitive.weight.medium}",
				cssValue: "var(--sandbox-primitive-weight-medium)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.weight.regular",
				cssName: "--sandbox-semantic-weight-regular",
				$type: "fontWeight",
				$value: "{primitive.weight.regular}",
				cssValue: "var(--sandbox-primitive-weight-regular)",
				source: "tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.weight.semibold",
				cssName: "--sandbox-semantic-weight-semibold",
				$type: "fontWeight",
				$value: "{primitive.type.weight.semibold}",
				cssValue: "var(--sandbox-primitive-type-weight-semibold)",
				source: "tokens/sandbox/semantic.tokens.json"
			}
		],
		overrides: [{
			path: "component.catalog.padding",
			cssName: "--sandbox-component-catalog-padding",
			$type: "dimension",
			$value: "{semantic.spacing.4}",
			cssValue: "var(--sandbox-semantic-spacing-4)",
			source: "tokens/sandbox/overrides/mobile.tokens.json"
		}]
	},
	shell: {
		sources: [
			"tokens/shell/primitive.tokens.json",
			"tokens/shell/semantic.tokens.json",
			"tokens/shell/component.tokens.json"
		],
		entries: [
			{
				path: "component.content.max",
				cssName: "--shell-component-content-max",
				$type: "dimension",
				$value: "{semantic.content.max}",
				cssValue: "var(--shell-content-max)",
				source: "tokens/shell/component.tokens.json"
			},
			{
				path: "component.control.height",
				cssName: "--shell-component-control-height",
				$type: "dimension",
				$value: "{semantic.measure.36}",
				cssValue: "var(--shell-measure-36)",
				source: "tokens/shell/component.tokens.json"
			},
			{
				path: "component.header.height",
				cssName: "--shell-component-header-height",
				$type: "dimension",
				$value: "{semantic.header.height}",
				cssValue: "var(--shell-header-height)",
				source: "tokens/shell/component.tokens.json"
			},
			{
				path: "component.overview.inset",
				cssName: "--shell-component-overview-inset",
				$type: "dimension",
				$value: "{semantic.space.5}",
				cssValue: "var(--shell-space-5)",
				source: "tokens/shell/component.tokens.json"
			},
			{
				path: "component.overview.mobile.inset",
				cssName: "--shell-component-overview-mobile-inset",
				$type: "dimension",
				$value: "{semantic.space.4}",
				cssValue: "var(--shell-space-4)",
				source: "tokens/shell/component.tokens.json"
			},
			{
				path: "component.sidebar.external.mobile.width",
				cssName: "--sidebar-mobile-width",
				$type: "dimension",
				$value: "{semantic.sidebar.mobile.width}",
				cssValue: "var(--shell-sidebar-mobile-width)",
				source: "tokens/shell/component.tokens.json"
			},
			{
				path: "component.sidebar.external.width",
				cssName: "--sidebar-width",
				$type: "dimension",
				$value: "{semantic.sidebar.width}",
				cssValue: "var(--shell-sidebar-width)",
				source: "tokens/shell/component.tokens.json"
			},
			{
				path: "component.sidebar.width",
				cssName: "--shell-component-sidebar-width",
				$type: "dimension",
				$value: "{semantic.sidebar.width}",
				cssValue: "var(--shell-sidebar-width)",
				source: "tokens/shell/component.tokens.json"
			},
			{
				path: "component.table.inset",
				cssName: "--shell-component-table-inset",
				$type: "dimension",
				$value: "{semantic.space.3}",
				cssValue: "var(--shell-space-3)",
				source: "tokens/shell/component.tokens.json"
			},
			{
				path: "component.table.mobile.inset",
				cssName: "--shell-component-table-mobile-inset",
				$type: "dimension",
				$value: "{semantic.space.2}",
				cssValue: "var(--shell-space-2)",
				source: "tokens/shell/component.tokens.json"
			},
			{
				path: "primitive.accent",
				cssName: "--shell-primitive-accent",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						.803922,
						.439216
					]
				},
				cssValue: "oklch(87.379% 0.12465 81.431deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.amber.border",
				cssName: "--shell-primitive-atomic-amber-border",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.988235,
						.827451,
						.301961
					]
				},
				cssValue: "oklch(87.897% 0.15342 91.605deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.amber.ink",
				cssName: "--shell-primitive-atomic-amber-ink",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.572549,
						.25098,
						.054902
					]
				},
				cssValue: "oklch(47.319% 0.1247 46.201deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.amber.surface",
				cssName: "--shell-primitive-atomic-amber-surface",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						.984314,
						.921569
					]
				},
				cssValue: "oklch(98.688% 0.0214 95.278deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.blue.border",
				cssName: "--shell-primitive-atomic-blue-border",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.576471,
						.772549,
						.992157
					]
				},
				cssValue: "oklch(80.907% 0.0956 251.81deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.blue.ink",
				cssName: "--shell-primitive-atomic-blue-ink",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.117647,
						.25098,
						.686275
					]
				},
				cssValue: "oklch(42.444% 0.18087 265.64deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.blue.surface",
				cssName: "--shell-primitive-atomic-blue-surface",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.937255,
						.964706,
						1
					]
				},
				cssValue: "oklch(97.048% 0.01418 254.6deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.inset.block",
				cssName: "--shell-primitive-atomic-inset-block",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 2
				},
				cssValue: "2px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.inset.inline",
				cssName: "--shell-primitive-atomic-inset-inline",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 6
				},
				cssValue: "6px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.leading",
				cssName: "--shell-primitive-atomic-leading",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 16
				},
				cssValue: "16px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.neutral.border",
				cssName: "--shell-primitive-atomic-neutral-border",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.819608,
						.835294,
						.858824
					]
				},
				cssValue: "oklch(87.168% 0.00934 258.34deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.neutral.ink",
				cssName: "--shell-primitive-atomic-neutral-ink",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.215686,
						.254902,
						.317647
					]
				},
				cssValue: "oklch(37.293% 0.03062 259.73deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.neutral.surface",
				cssName: "--shell-primitive-atomic-neutral-surface",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.952941,
						.956863,
						.964706
					]
				},
				cssValue: "oklch(96.696% 0.00287 264.54deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.radius",
				cssName: "--shell-primitive-atomic-radius",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 4
				},
				cssValue: "4px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.size",
				cssName: "--shell-primitive-atomic-size",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 11
				},
				cssValue: "11px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.teal.border",
				cssName: "--shell-primitive-atomic-teal-border",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.368627,
						.917647,
						.831373
					]
				},
				cssValue: "oklch(85.488% 0.12508 181.07deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.teal.ink",
				cssName: "--shell-primitive-atomic-teal-ink",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.066667,
						.368627,
						.34902
					]
				},
				cssValue: "oklch(43.697% 0.07052 188.22deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.teal.surface",
				cssName: "--shell-primitive-atomic-teal-surface",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.941176,
						.992157,
						.980392
					]
				},
				cssValue: "oklch(98.358% 0.0142 180.72deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.violet.border",
				cssName: "--shell-primitive-atomic-violet-border",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.768627,
						.709804,
						.992157
					]
				},
				cssValue: "oklch(81.116% 0.10129 293.57deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.violet.ink",
				cssName: "--shell-primitive-atomic-violet-ink",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.356863,
						.129412,
						.713725
					]
				},
				cssValue: "oklch(43.199% 0.21059 292.76deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.atomic.violet.surface",
				cssName: "--shell-primitive-atomic-violet-surface",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.960784,
						.952941,
						1
					]
				},
				cssValue: "oklch(96.914% 0.01606 293.76deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.bg",
				cssName: "--shell-primitive-bg",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						1,
						1,
						1
					]
				},
				cssValue: "oklch(100% 0 0deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.border",
				cssName: "--shell-primitive-border",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.898039,
						.905882,
						.921569
					]
				},
				cssValue: "oklch(92.758% 0.00581 264.53deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.border-width",
				cssName: "--shell-primitive-border-width",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 1
				},
				cssValue: "1px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.content.max",
				cssName: "--shell-primitive-content-max",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 1600
				},
				cssValue: "1600px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.font.body",
				cssName: "--shell-primitive-font-body",
				$type: "fontFamily",
				$value: [
					"Fira Sans",
					"system-ui",
					"sans-serif"
				],
				cssValue: "\"Fira Sans\", system-ui, sans-serif",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.font.display",
				cssName: "--shell-primitive-font-display",
				$type: "fontFamily",
				$value: [
					"Playfair Display",
					"georgia",
					"serif"
				],
				cssValue: "\"Playfair Display\", georgia, serif",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.font.mono",
				cssName: "--shell-primitive-font-mono",
				$type: "fontFamily",
				$value: [
					"Fira Code",
					"ui-monospace",
					"monospace"
				],
				cssValue: "\"Fira Code\", ui-monospace, monospace",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.header.height",
				cssName: "--shell-primitive-header-height",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 64
				},
				cssValue: "64px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.header.mobile",
				cssName: "--shell-primitive-header-mobile",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 96
				},
				cssValue: "96px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.icon.size",
				cssName: "--shell-primitive-icon-size",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 24
				},
				cssValue: "24px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.ink",
				cssName: "--shell-primitive-ink",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.066667,
						.094118,
						.152941
					]
				},
				cssValue: "oklch(21.008% 0.03176 264.66deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.leading.1.1",
				cssName: "--shell-primitive-leading-1-1",
				$type: "number",
				$value: 1.1,
				cssValue: "1.1",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.leading.1.25",
				cssName: "--shell-primitive-leading-1-25",
				$type: "number",
				$value: 1.25,
				cssValue: "1.25",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.34",
				cssName: "--shell-primitive-measure-34",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 20
				},
				cssValue: "20px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.35",
				cssName: "--shell-primitive-measure-35",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 28
				},
				cssValue: "28px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.36",
				cssName: "--shell-primitive-measure-36",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 44
				},
				cssValue: "44px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.38",
				cssName: "--shell-primitive-measure-38",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 40
				},
				cssValue: "40px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.39",
				cssName: "--shell-primitive-measure-39",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 14
				},
				cssValue: "14px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.40",
				cssName: "--shell-primitive-measure-40",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 36
				},
				cssValue: "36px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.41",
				cssName: "--shell-primitive-measure-41",
				$type: "string",
				$value: "62ch",
				cssValue: "62ch",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.42",
				cssName: "--shell-primitive-measure-42",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 1080
				},
				cssValue: "1080px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.43",
				cssName: "--shell-primitive-measure-43",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: 42
				},
				cssValue: "42rem",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.44",
				cssName: "--shell-primitive-measure-44",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: 36
				},
				cssValue: "36rem",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.46",
				cssName: "--shell-primitive-measure-46",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: 5.5
				},
				cssValue: "5.5rem",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.47",
				cssName: "--shell-primitive-measure-47",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: 12
				},
				cssValue: "12rem",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.48",
				cssName: "--shell-primitive-measure-48",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: 44
				},
				cssValue: "44rem",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.51",
				cssName: "--shell-primitive-measure-51",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 18
				},
				cssValue: "18px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.52",
				cssName: "--shell-primitive-measure-52",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 26
				},
				cssValue: "26px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.muted",
				cssName: "--shell-primitive-muted",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.294118,
						.333333,
						.388235
					]
				},
				cssValue: "oklch(44.611% 0.02631 256.8deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.radius.lg",
				cssName: "--shell-primitive-radius-lg",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 12
				},
				cssValue: "12px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.radius.md",
				cssName: "--shell-primitive-radius-md",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 8
				},
				cssValue: "8px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.radius.sm",
				cssName: "--shell-primitive-radius-sm",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 6
				},
				cssValue: "6px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.fail.border",
				cssName: "--shell-primitive-result-fail-border",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.988235,
						.647059,
						.647059
					]
				},
				cssValue: "oklch(80.769% 0.10349 19.571deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.fail.ink",
				cssName: "--shell-primitive-result-fail-ink",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.6,
						.105882,
						.105882
					]
				},
				cssValue: "oklch(44.369% 0.16132 26.899deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.fail.surface",
				cssName: "--shell-primitive-result-fail-surface",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.996078,
						.886275,
						.886275
					]
				},
				cssValue: "oklch(93.564% 0.0309 17.717deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.icon.size",
				cssName: "--shell-primitive-result-icon-size",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 16
				},
				cssValue: "16px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.inset.block",
				cssName: "--shell-primitive-result-inset-block",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 2
				},
				cssValue: "2px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.inset.inline",
				cssName: "--shell-primitive-result-inset-inline",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 8
				},
				cssValue: "8px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.pass.border",
				cssName: "--shell-primitive-result-pass-border",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.52549,
						.937255,
						.67451
					]
				},
				cssValue: "oklch(87.116% 0.13627 154.45deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.pass.ink",
				cssName: "--shell-primitive-result-pass-ink",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.086275,
						.396078,
						.203922
					]
				},
				cssValue: "oklch(44.792% 0.10832 151.33deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.pass.surface",
				cssName: "--shell-primitive-result-pass-surface",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.862745,
						.988235,
						.905882
					]
				},
				cssValue: "oklch(96.241% 0.04338 156.74deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.unavailable.border",
				cssName: "--shell-primitive-result-unavailable-border",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.796078,
						.835294,
						.882353
					]
				},
				cssValue: "oklch(86.898% 0.01985 252.89deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.unavailable.ink",
				cssName: "--shell-primitive-result-unavailable-ink",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.278431,
						.333333,
						.411765
					]
				},
				cssValue: "oklch(44.553% 0.03745 257.28deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.result.unavailable.surface",
				cssName: "--shell-primitive-result-unavailable-surface",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.945098,
						.960784,
						.976471
					]
				},
				cssValue: "oklch(96.826% 0.00685 247.9deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.sidebar.mobile.width",
				cssName: "--shell-primitive-sidebar-mobile-width",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: 18
				},
				cssValue: "18rem",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.sidebar.width",
				cssName: "--shell-primitive-sidebar-width",
				$type: "dimension",
				$value: {
					unit: "rem",
					value: 20
				},
				cssValue: "20rem",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.space.1",
				cssName: "--shell-primitive-space-1",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 4
				},
				cssValue: "4px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.space.2",
				cssName: "--shell-primitive-space-2",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 8
				},
				cssValue: "8px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.space.3",
				cssName: "--shell-primitive-space-3",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 12
				},
				cssValue: "12px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.space.4",
				cssName: "--shell-primitive-space-4",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 16
				},
				cssValue: "16px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.space.5",
				cssName: "--shell-primitive-space-5",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 24
				},
				cssValue: "24px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.space.6",
				cssName: "--shell-primitive-space-6",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 32
				},
				cssValue: "32px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.space.7",
				cssName: "--shell-primitive-space-7",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 48
				},
				cssValue: "48px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.space.8",
				cssName: "--shell-primitive-space-8",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 64
				},
				cssValue: "64px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.surface",
				cssName: "--shell-primitive-surface",
				$type: "color",
				$value: {
					colorSpace: "srgb",
					components: [
						.972549,
						.980392,
						.988235
					]
				},
				cssValue: "oklch(98.415% 0.00341 247.86deg)",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.technical.inset.block",
				cssName: "--shell-primitive-technical-inset-block",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 2
				},
				cssValue: "2px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.technical.inset.inline",
				cssName: "--shell-primitive-technical-inset-inline",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 6
				},
				cssValue: "6px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.technical.leading",
				cssName: "--shell-primitive-technical-leading",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 20
				},
				cssValue: "20px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.technical.radius",
				cssName: "--shell-primitive-technical-radius",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 4
				},
				cssValue: "4px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.technical.size",
				cssName: "--shell-primitive-technical-size",
				$type: "dimension",
				$value: {
					unit: "px",
					value: 12
				},
				cssValue: "12px",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.weight.400",
				cssName: "--shell-primitive-weight-400",
				$type: "fontWeight",
				$value: 400,
				cssValue: "400",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.weight.500",
				cssName: "--shell-primitive-weight-500",
				$type: "fontWeight",
				$value: 500,
				cssValue: "500",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.weight.600",
				cssName: "--shell-primitive-weight-600",
				$type: "fontWeight",
				$value: 600,
				cssValue: "600",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.weight.700",
				cssName: "--shell-primitive-weight-700",
				$type: "fontWeight",
				$value: 700,
				cssValue: "700",
				source: "tokens/shell/primitive.tokens.json"
			},
			{
				path: "semantic.accent",
				cssName: "--shell-accent",
				$type: "color",
				$value: "{primitive.accent}",
				cssValue: "var(--shell-primitive-accent)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.amber.border",
				cssName: "--shell-atomic-amber-border",
				$type: "color",
				$value: "{primitive.atomic.amber.border}",
				cssValue: "var(--shell-primitive-atomic-amber-border)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.amber.ink",
				cssName: "--shell-atomic-amber-ink",
				$type: "color",
				$value: "{primitive.atomic.amber.ink}",
				cssValue: "var(--shell-primitive-atomic-amber-ink)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.amber.surface",
				cssName: "--shell-atomic-amber-surface",
				$type: "color",
				$value: "{primitive.atomic.amber.surface}",
				cssValue: "var(--shell-primitive-atomic-amber-surface)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.blue.border",
				cssName: "--shell-atomic-blue-border",
				$type: "color",
				$value: "{primitive.atomic.blue.border}",
				cssValue: "var(--shell-primitive-atomic-blue-border)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.blue.ink",
				cssName: "--shell-atomic-blue-ink",
				$type: "color",
				$value: "{primitive.atomic.blue.ink}",
				cssValue: "var(--shell-primitive-atomic-blue-ink)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.blue.surface",
				cssName: "--shell-atomic-blue-surface",
				$type: "color",
				$value: "{primitive.atomic.blue.surface}",
				cssValue: "var(--shell-primitive-atomic-blue-surface)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.inset.block",
				cssName: "--shell-atomic-inset-block",
				$type: "dimension",
				$value: "{primitive.atomic.inset.block}",
				cssValue: "var(--shell-primitive-atomic-inset-block)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.inset.inline",
				cssName: "--shell-atomic-inset-inline",
				$type: "dimension",
				$value: "{primitive.atomic.inset.inline}",
				cssValue: "var(--shell-primitive-atomic-inset-inline)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.leading",
				cssName: "--shell-atomic-leading",
				$type: "dimension",
				$value: "{primitive.atomic.leading}",
				cssValue: "var(--shell-primitive-atomic-leading)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.neutral.border",
				cssName: "--shell-atomic-neutral-border",
				$type: "color",
				$value: "{primitive.atomic.neutral.border}",
				cssValue: "var(--shell-primitive-atomic-neutral-border)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.neutral.ink",
				cssName: "--shell-atomic-neutral-ink",
				$type: "color",
				$value: "{primitive.atomic.neutral.ink}",
				cssValue: "var(--shell-primitive-atomic-neutral-ink)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.neutral.surface",
				cssName: "--shell-atomic-neutral-surface",
				$type: "color",
				$value: "{primitive.atomic.neutral.surface}",
				cssValue: "var(--shell-primitive-atomic-neutral-surface)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.radius",
				cssName: "--shell-atomic-radius",
				$type: "dimension",
				$value: "{primitive.atomic.radius}",
				cssValue: "var(--shell-primitive-atomic-radius)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.size",
				cssName: "--shell-atomic-size",
				$type: "dimension",
				$value: "{primitive.atomic.size}",
				cssValue: "var(--shell-primitive-atomic-size)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.teal.border",
				cssName: "--shell-atomic-teal-border",
				$type: "color",
				$value: "{primitive.atomic.teal.border}",
				cssValue: "var(--shell-primitive-atomic-teal-border)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.teal.ink",
				cssName: "--shell-atomic-teal-ink",
				$type: "color",
				$value: "{primitive.atomic.teal.ink}",
				cssValue: "var(--shell-primitive-atomic-teal-ink)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.teal.surface",
				cssName: "--shell-atomic-teal-surface",
				$type: "color",
				$value: "{primitive.atomic.teal.surface}",
				cssValue: "var(--shell-primitive-atomic-teal-surface)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.violet.border",
				cssName: "--shell-atomic-violet-border",
				$type: "color",
				$value: "{primitive.atomic.violet.border}",
				cssValue: "var(--shell-primitive-atomic-violet-border)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.violet.ink",
				cssName: "--shell-atomic-violet-ink",
				$type: "color",
				$value: "{primitive.atomic.violet.ink}",
				cssValue: "var(--shell-primitive-atomic-violet-ink)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.violet.surface",
				cssName: "--shell-atomic-violet-surface",
				$type: "color",
				$value: "{primitive.atomic.violet.surface}",
				cssValue: "var(--shell-primitive-atomic-violet-surface)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.bg",
				cssName: "--shell-bg",
				$type: "color",
				$value: "{primitive.bg}",
				cssValue: "var(--shell-primitive-bg)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.border",
				cssName: "--shell-border",
				$type: "color",
				$value: "{primitive.border}",
				cssValue: "var(--shell-primitive-border)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.border-width",
				cssName: "--shell-border-width",
				$type: "dimension",
				$value: "{primitive.border-width}",
				cssValue: "var(--shell-primitive-border-width)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.content.max",
				cssName: "--shell-content-max",
				$type: "dimension",
				$value: "{primitive.content.max}",
				cssValue: "var(--shell-primitive-content-max)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.focus",
				cssName: "--shell-focus",
				$type: "color",
				$value: "{primitive.ink}",
				cssValue: "var(--shell-primitive-ink)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.font.body",
				cssName: "--shell-font-body",
				$type: "fontFamily",
				$value: "{primitive.font.body}",
				cssValue: "var(--shell-primitive-font-body)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.font.display",
				cssName: "--shell-font-display",
				$type: "fontFamily",
				$value: "{primitive.font.display}",
				cssValue: "var(--shell-primitive-font-display)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.font.mono",
				cssName: "--shell-font-mono",
				$type: "fontFamily",
				$value: "{primitive.font.mono}",
				cssValue: "var(--shell-primitive-font-mono)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.header.height",
				cssName: "--shell-header-height",
				$type: "dimension",
				$value: "{primitive.header.height}",
				cssValue: "var(--shell-primitive-header-height)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.icon.size",
				cssName: "--shell-icon-size",
				$type: "dimension",
				$value: "{primitive.icon.size}",
				cssValue: "var(--shell-primitive-icon-size)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.ink",
				cssName: "--shell-ink",
				$type: "color",
				$value: "{primitive.ink}",
				cssValue: "var(--shell-primitive-ink)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.leading.1.1",
				cssName: "--shell-leading-1-1",
				$type: "number",
				$value: "{primitive.leading.1.1}",
				cssValue: "var(--shell-primitive-leading-1-1)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.leading.1.25",
				cssName: "--shell-leading-1-25",
				$type: "number",
				$value: "{primitive.leading.1.25}",
				cssValue: "var(--shell-primitive-leading-1-25)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.34",
				cssName: "--shell-measure-34",
				$type: "dimension",
				$value: "{primitive.measure.34}",
				cssValue: "var(--shell-primitive-measure-34)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.35",
				cssName: "--shell-measure-35",
				$type: "dimension",
				$value: "{primitive.measure.35}",
				cssValue: "var(--shell-primitive-measure-35)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.36",
				cssName: "--shell-measure-36",
				$type: "dimension",
				$value: "{primitive.measure.36}",
				cssValue: "var(--shell-primitive-measure-36)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.38",
				cssName: "--shell-measure-38",
				$type: "dimension",
				$value: "{primitive.measure.38}",
				cssValue: "var(--shell-primitive-measure-38)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.39",
				cssName: "--shell-measure-39",
				$type: "dimension",
				$value: "{primitive.measure.39}",
				cssValue: "var(--shell-primitive-measure-39)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.40",
				cssName: "--shell-measure-40",
				$type: "dimension",
				$value: "{primitive.measure.40}",
				cssValue: "var(--shell-primitive-measure-40)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.41",
				cssName: "--shell-measure-41",
				$type: "string",
				$value: "{primitive.measure.41}",
				cssValue: "var(--shell-primitive-measure-41)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.42",
				cssName: "--shell-measure-42",
				$type: "dimension",
				$value: "{primitive.measure.42}",
				cssValue: "var(--shell-primitive-measure-42)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.43",
				cssName: "--shell-measure-43",
				$type: "dimension",
				$value: "{primitive.measure.43}",
				cssValue: "var(--shell-primitive-measure-43)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.44",
				cssName: "--shell-measure-44",
				$type: "dimension",
				$value: "{primitive.measure.44}",
				cssValue: "var(--shell-primitive-measure-44)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.46",
				cssName: "--shell-measure-46",
				$type: "dimension",
				$value: "{primitive.measure.46}",
				cssValue: "var(--shell-primitive-measure-46)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.47",
				cssName: "--shell-measure-47",
				$type: "dimension",
				$value: "{primitive.measure.47}",
				cssValue: "var(--shell-primitive-measure-47)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.48",
				cssName: "--shell-measure-48",
				$type: "dimension",
				$value: "{primitive.measure.48}",
				cssValue: "var(--shell-primitive-measure-48)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.51",
				cssName: "--shell-measure-51",
				$type: "dimension",
				$value: "{primitive.measure.51}",
				cssValue: "var(--shell-primitive-measure-51)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.52",
				cssName: "--shell-measure-52",
				$type: "dimension",
				$value: "{primitive.measure.52}",
				cssValue: "var(--shell-primitive-measure-52)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.muted",
				cssName: "--shell-muted",
				$type: "color",
				$value: "{primitive.muted}",
				cssValue: "var(--shell-primitive-muted)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.radius.lg",
				cssName: "--shell-radius-lg",
				$type: "dimension",
				$value: "{primitive.radius.lg}",
				cssValue: "var(--shell-primitive-radius-lg)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.radius.md",
				cssName: "--shell-radius-md",
				$type: "dimension",
				$value: "{primitive.radius.md}",
				cssValue: "var(--shell-primitive-radius-md)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.radius.sm",
				cssName: "--shell-radius-sm",
				$type: "dimension",
				$value: "{primitive.radius.sm}",
				cssValue: "var(--shell-primitive-radius-sm)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.fail.border",
				cssName: "--shell-result-fail-border",
				$type: "color",
				$value: "{primitive.result.fail.border}",
				cssValue: "var(--shell-primitive-result-fail-border)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.fail.ink",
				cssName: "--shell-result-fail-ink",
				$type: "color",
				$value: "{primitive.result.fail.ink}",
				cssValue: "var(--shell-primitive-result-fail-ink)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.fail.surface",
				cssName: "--shell-result-fail-surface",
				$type: "color",
				$value: "{primitive.result.fail.surface}",
				cssValue: "var(--shell-primitive-result-fail-surface)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.icon.size",
				cssName: "--shell-result-icon-size",
				$type: "dimension",
				$value: "{primitive.result.icon.size}",
				cssValue: "var(--shell-primitive-result-icon-size)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.inset.block",
				cssName: "--shell-result-inset-block",
				$type: "dimension",
				$value: "{primitive.result.inset.block}",
				cssValue: "var(--shell-primitive-result-inset-block)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.inset.inline",
				cssName: "--shell-result-inset-inline",
				$type: "dimension",
				$value: "{primitive.result.inset.inline}",
				cssValue: "var(--shell-primitive-result-inset-inline)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.pass.border",
				cssName: "--shell-result-pass-border",
				$type: "color",
				$value: "{primitive.result.pass.border}",
				cssValue: "var(--shell-primitive-result-pass-border)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.pass.ink",
				cssName: "--shell-result-pass-ink",
				$type: "color",
				$value: "{primitive.result.pass.ink}",
				cssValue: "var(--shell-primitive-result-pass-ink)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.pass.surface",
				cssName: "--shell-result-pass-surface",
				$type: "color",
				$value: "{primitive.result.pass.surface}",
				cssValue: "var(--shell-primitive-result-pass-surface)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.unavailable.border",
				cssName: "--shell-result-unavailable-border",
				$type: "color",
				$value: "{primitive.result.unavailable.border}",
				cssValue: "var(--shell-primitive-result-unavailable-border)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.unavailable.ink",
				cssName: "--shell-result-unavailable-ink",
				$type: "color",
				$value: "{primitive.result.unavailable.ink}",
				cssValue: "var(--shell-primitive-result-unavailable-ink)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.unavailable.surface",
				cssName: "--shell-result-unavailable-surface",
				$type: "color",
				$value: "{primitive.result.unavailable.surface}",
				cssValue: "var(--shell-primitive-result-unavailable-surface)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.rhythm.chapter",
				cssName: "--shell-rhythm-chapter",
				$type: "dimension",
				$value: "{primitive.space.8}",
				cssValue: "var(--shell-primitive-space-8)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.rhythm.content",
				cssName: "--shell-rhythm-content",
				$type: "dimension",
				$value: "{primitive.space.4}",
				cssValue: "var(--shell-primitive-space-4)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.rhythm.related",
				cssName: "--shell-rhythm-related",
				$type: "dimension",
				$value: "{primitive.space.2}",
				cssValue: "var(--shell-primitive-space-2)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.rhythm.subsection",
				cssName: "--shell-rhythm-subsection",
				$type: "dimension",
				$value: "{primitive.space.6}",
				cssValue: "var(--shell-primitive-space-6)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.sidebar.mobile.width",
				cssName: "--shell-sidebar-mobile-width",
				$type: "dimension",
				$value: "{primitive.sidebar.mobile.width}",
				cssValue: "var(--shell-primitive-sidebar-mobile-width)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.sidebar.width",
				cssName: "--shell-sidebar-width",
				$type: "dimension",
				$value: "{primitive.sidebar.width}",
				cssValue: "var(--shell-primitive-sidebar-width)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.1",
				cssName: "--shell-space-1",
				$type: "dimension",
				$value: "{primitive.space.1}",
				cssValue: "var(--shell-primitive-space-1)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.2",
				cssName: "--shell-space-2",
				$type: "dimension",
				$value: "{primitive.space.2}",
				cssValue: "var(--shell-primitive-space-2)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.3",
				cssName: "--shell-space-3",
				$type: "dimension",
				$value: "{primitive.space.3}",
				cssValue: "var(--shell-primitive-space-3)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.4",
				cssName: "--shell-space-4",
				$type: "dimension",
				$value: "{primitive.space.4}",
				cssValue: "var(--shell-primitive-space-4)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.5",
				cssName: "--shell-space-5",
				$type: "dimension",
				$value: "{primitive.space.5}",
				cssValue: "var(--shell-primitive-space-5)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.6",
				cssName: "--shell-space-6",
				$type: "dimension",
				$value: "{primitive.space.6}",
				cssValue: "var(--shell-primitive-space-6)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.7",
				cssName: "--shell-space-7",
				$type: "dimension",
				$value: "{primitive.space.7}",
				cssValue: "var(--shell-primitive-space-7)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.8",
				cssName: "--shell-space-8",
				$type: "dimension",
				$value: "{primitive.space.8}",
				cssValue: "var(--shell-primitive-space-8)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.surface",
				cssName: "--shell-surface",
				$type: "color",
				$value: "{primitive.surface}",
				cssValue: "var(--shell-primitive-surface)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.technical.inset.block",
				cssName: "--shell-technical-inset-block",
				$type: "dimension",
				$value: "{primitive.technical.inset.block}",
				cssValue: "var(--shell-primitive-technical-inset-block)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.technical.inset.inline",
				cssName: "--shell-technical-inset-inline",
				$type: "dimension",
				$value: "{primitive.technical.inset.inline}",
				cssValue: "var(--shell-primitive-technical-inset-inline)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.technical.leading",
				cssName: "--shell-technical-leading",
				$type: "dimension",
				$value: "{primitive.technical.leading}",
				cssValue: "var(--shell-primitive-technical-leading)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.technical.radius",
				cssName: "--shell-technical-radius",
				$type: "dimension",
				$value: "{primitive.technical.radius}",
				cssValue: "var(--shell-primitive-technical-radius)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.technical.size",
				cssName: "--shell-technical-size",
				$type: "dimension",
				$value: "{primitive.technical.size}",
				cssValue: "var(--shell-primitive-technical-size)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.weight.400",
				cssName: "--shell-weight-400",
				$type: "fontWeight",
				$value: "{primitive.weight.400}",
				cssValue: "var(--shell-primitive-weight-400)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.weight.500",
				cssName: "--shell-weight-500",
				$type: "fontWeight",
				$value: "{primitive.weight.500}",
				cssValue: "var(--shell-primitive-weight-500)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.weight.600",
				cssName: "--shell-weight-600",
				$type: "fontWeight",
				$value: "{primitive.weight.600}",
				cssValue: "var(--shell-primitive-weight-600)",
				source: "tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.weight.700",
				cssName: "--shell-weight-700",
				$type: "fontWeight",
				$value: "{primitive.weight.700}",
				cssValue: "var(--shell-primitive-weight-700)",
				source: "tokens/shell/semantic.tokens.json"
			}
		],
		overrides: [
			{
				path: "semantic.header.height",
				cssName: "--shell-header-height",
				$type: "dimension",
				$value: "{primitive.header.mobile}",
				cssValue: "var(--shell-primitive-header-mobile)",
				source: "tokens/shell/overrides/mobile.tokens.json"
			},
			{
				path: "semantic.rhythm.chapter",
				cssName: "--shell-rhythm-chapter",
				$type: "dimension",
				$value: "{primitive.measure.38}",
				cssValue: "var(--shell-primitive-measure-38)",
				source: "tokens/shell/overrides/mobile.tokens.json"
			},
			{
				path: "semantic.rhythm.content",
				cssName: "--shell-rhythm-content",
				$type: "dimension",
				$value: "{primitive.space.3}",
				cssValue: "var(--shell-primitive-space-3)",
				source: "tokens/shell/overrides/mobile.tokens.json"
			},
			{
				path: "semantic.rhythm.related",
				cssName: "--shell-rhythm-related",
				$type: "dimension",
				$value: "{primitive.space.2}",
				cssValue: "var(--shell-primitive-space-2)",
				source: "tokens/shell/overrides/mobile.tokens.json"
			},
			{
				path: "semantic.rhythm.subsection",
				cssName: "--shell-rhythm-subsection",
				$type: "dimension",
				$value: "{primitive.space.5}",
				cssValue: "var(--shell-primitive-space-5)",
				source: "tokens/shell/overrides/mobile.tokens.json"
			}
		]
	}
} };
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/token-model.js
function r(e, t = null) {
	return e ? Array.isArray(e) ? e.every((e) => e && typeof e == "object" && !("query" in e) && !("media" in e) && !("entries" in e)) ? [{
		query: t,
		entries: e
	}] : e.map((e) => e && typeof e == "object" && (e.query || e.media) ? {
		query: e.query ?? e.media,
		entries: e.entries ?? []
	} : {
		query: t,
		entries: [e]
	}) : typeof e == "object" ? Object.entries(e).map(([e, t]) => ({
		query: e,
		entries: Array.isArray(t) ? t : [t]
	})) : [] : [];
}
function i(e, t, n) {
	if (typeof e == "string") {
		let t = /^\{([^}]+)\}$/.exec(e.trim());
		return t ? `var(${n(t[1])})` : e;
	}
	if (typeof e == "number") return String(e);
	if (Array.isArray(e)) return t === "fontFamily" ? e.map((e) => /\s/.test(e) ? `'${e}'` : e).join(", ") : t === "cubicBezier" ? `cubic-bezier(${e.join(", ")})` : e.join(", ");
	if (e && typeof e == "object") {
		if ("colorSpace" in e && "components" in e) {
			let [t, n, r] = e.components;
			if (e.colorSpace === "oklch") {
				let i = e.alpha !== void 0 && e.alpha !== 1 ? ` / ${Number((e.alpha * 100).toFixed(2))}%` : "";
				return `oklch(${Number((t * 100).toFixed(4))}% ${n} ${r}deg${i})`;
			}
			let i = (e) => Math.round(Math.min(1, Math.max(0, e)) * 255), [a, o, s] = [
				i(t),
				i(n),
				i(r)
			];
			return e.alpha !== void 0 && e.alpha !== 1 ? `rgba(${a}, ${o}, ${s}, ${e.alpha})` : `#${[
				a,
				o,
				s
			].map((e) => e.toString(16).padStart(2, "0")).join("")}`;
		}
		if ("value" in e && "unit" in e) return e.value === 0 ? "0" : `${e.value}${e.unit}`;
	}
	return String(e);
}
function a(e, { matches: t = () => !1, query: n = null } = {}) {
	if (!e || !Array.isArray(e.entries)) throw Error("createTokenModel requires namespace metadata with an entries array");
	let a = [...e.entries], o = r(e.overrides, n), s = /* @__PURE__ */ new Map(), c = /* @__PURE__ */ new Map();
	for (let e of a) s.set(e.cssName, e), c.set(e.path, e);
	function l() {
		let e = new Map(a.map((e) => [e.cssName, e]));
		for (let n of o) if (!n.query || t(n.query)) for (let t of n.entries ?? []) e.set(t.cssName, t);
		return e;
	}
	function u(e) {
		let t = c.get(e);
		if (!t) throw Error(`Unknown token path: ${e}`);
		return t.cssName;
	}
	return {
		definitions() {
			let e = /* @__PURE__ */ new Map();
			for (let t of l().values()) e.set(t.cssName, t.cssValue);
			return e;
		},
		token(e) {
			return l().get(e) ?? s.get(e) ?? null;
		},
		entryForPath(e) {
			return c.get(e) ?? null;
		},
		toCss(e) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e ?? []) {
				let e = u(n.path);
				t.set(e, i(n.$value, n.$type, u));
			}
			return t;
		}
	};
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/trial-session.js
function o({ root: e, frame: t = null, model: n, onChange: r = () => {} } = {}) {
	if (!e) throw Error("createTrialSession requires a root element");
	if (!n || typeof n.toCss != "function") throw Error("createTrialSession requires a token model with toCss");
	let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new WeakMap(), o = null, s = /* @__PURE__ */ new Map();
	function c(e) {
		if (typeof n.entryForPath == "function") {
			let t = n.entryForPath(e);
			if (t) return t.cssName;
		}
		return `--sandbox-${e.replaceAll(".", "-")}`;
	}
	let l = !1;
	function u(e) {
		if (!l) {
			l = !0;
			for (let t of e) {
				let e = typeof n.token == "function" ? n.token(c(t)) : null;
				e && s.set(t, JSON.stringify(e.$value));
			}
		}
	}
	function d() {
		let e = /* @__PURE__ */ new Map();
		for (let { patches: t } of i.values()) for (let n of t ?? []) e.set(n.path, n);
		return [...e.values()].sort((e, t) => e.path.localeCompare(t.path));
	}
	function f() {
		return n.toCss(d());
	}
	function p() {
		try {
			return t?.contentDocument?.querySelector(".sandbox") ?? null;
		} catch {
			return null;
		}
	}
	function m() {
		let t = p();
		return t && t !== o ? o = t : t || (o = null), o ? [e, o] : [e];
	}
	function h(e) {
		let t = a.get(e);
		return t || (t = /* @__PURE__ */ new Map(), a.set(e, t)), t;
	}
	function g(e, t) {
		let n = h(e);
		for (let r of [...n.keys()]) if (!t.has(r)) {
			let t = n.get(r);
			t.value ? e.style.setProperty(r, t.value, t.priority || void 0) : e.style.removeProperty(r), n.delete(r);
		}
		for (let [r, i] of t) n.has(r) || n.set(r, {
			value: e.style.getPropertyValue(r),
			priority: e.style.getPropertyPriority(r)
		}), e.style.setProperty(r, i, "important");
	}
	function _(e = !0) {
		let t = f();
		for (let e of m()) g(e, t);
		e && r(t);
	}
	function v() {
		for (let e of m()) {
			let t = a.get(e);
			if (t) {
				for (let [n, r] of t) r.value ? e.style.setProperty(n, r.value, r.priority || void 0) : e.style.removeProperty(n);
				t.clear();
			}
		}
	}
	return {
		set(e, t, n = {}) {
			let r = [...t ?? []];
			u(r.map((e) => e.path)), i.set(e, {
				patches: r,
				settings: n
			}), _();
		},
		clear(e) {
			i.delete(e), _();
		},
		clearAll() {
			i.clear(), v(), r(/* @__PURE__ */ new Map());
		},
		syncPreview() {
			_(!1);
		},
		patches() {
			return d();
		},
		overrides() {
			return f();
		},
		groupCount() {
			return i.size;
		},
		revisionBrief() {
			let e = d();
			if (!e.length) return "";
			u(e.map((e) => e.path));
			let t = [
				"# Proposal — applied in session, not saved",
				"",
				"DTCG revision brief. CSS names are derived identifiers, not the source to patch.",
				""
			];
			for (let r of e) {
				let e = c(r.path), i = typeof n.token == "function" ? n.token(e) : null, a = i?.source ?? "tokens/sandbox (unknown source)", o = s.has(r.path) ? s.get(r.path) : JSON.stringify(i?.$value ?? null), l = i ? JSON.stringify(i.$value) : null, u = l !== null && o !== l;
				t.push(`## ${r.path}`, ""), t.push(`- Source: ${a}`), t.push(`- CSS identifier (derived): ${e}`), t.push(`- $type: ${r.$type}`), t.push(`- Before: ${o}`), t.push(`- Proposed: ${JSON.stringify(r.$value)}`), u && t.push("- CONFLICT: authored before-value changed since session start; resolve before persisting."), t.push("");
			}
			let r = [...i.entries()];
			t.push("## Trial settings", "");
			for (let [e, { settings: n }] of r) t.push(`- ${e}: ${n && Object.keys(n).length ? JSON.stringify(n) : "{}"}`);
			return t.push("", "Verify each before-value against the named source file before persisting. A brief is a proposal for the coding agent, not design approval or an accessibility guarantee."), t.join("\n");
		}
	};
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/color-tools.mjs
function s(e, t) {
	return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function c(e, t, n = [
	0,
	0,
	0
]) {
	let r = s(e, t[0]), i = s(e, t[1]), a = s(e, t[2]);
	return n[0] = r, n[1] = i, n[2] = a, n;
}
function l(e) {
	return u(e) === "string";
}
function u(e) {
	return (Object.prototype.toString.call(e).match(/^\[object\s+(.*?)\]$/)[1] || "").toLowerCase();
}
function d(e, { precision: t = 16, unit: n }) {
	return f(e) ? "none" : (e = +p(e, t), e + (n ?? ""));
}
function f(e) {
	return e === null;
}
function p(e, t) {
	if (e === 0) return 0;
	let n = ~~e, r = 0;
	n && t && (r = ~~Math.log10(Math.abs(n)) + 1);
	let i = 10 ** (t - r);
	return Math.floor(e * i + .5) / i;
}
function m(e, t, n) {
	return f(e) || isNaN(e) ? t : f(t) || isNaN(t) ? e : e + (t - e) * n;
}
function h(e, t, n) {
	return (n - e) / (t - e);
}
function g(e, t, n) {
	return !e || !t || e === t || e[0] === t[0] && e[1] === t[1] || isNaN(n) || n === null ? n : m(t[0], t[1], h(e[0], e[1], n));
}
function _(e, t, n) {
	return Math.max(Math.min(n, t), e);
}
function v(e, t) {
	return Math.sign(e) === Math.sign(t) ? e : -e;
}
function y(e, t) {
	return v(Math.abs(e) ** t, e);
}
function b(e, t) {
	return t === 0 ? 0 : e / t;
}
function x(e, t, n = 0, r = e.length) {
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n;
}
function S(e, t) {
	if (e instanceof t) return !0;
	let n = t.name;
	for (; e;) {
		let t = Object.getPrototypeOf(e), r = t?.constructor?.name;
		if (r === n) return !0;
		if (!r || r === "Object") return !1;
		e = t;
	}
	return !1;
}
var C = class {
	type;
	coordMeta;
	coordRange;
	range;
	constructor(e, t) {
		if (typeof e == "object" && (this.coordMeta = e), t && (this.coordMeta = t, this.coordRange = t.range ?? t.refRange), typeof e == "string") {
			let t = e.trim().match(/^(?<type><[a-z]+>)(\[(?<min>-?[.\d]+),\s*(?<max>-?[.\d]+)\])?$/);
			if (!t) throw TypeError(`Cannot parse ${e} as a type definition.`);
			this.type = t.groups.type;
			let { min: n, max: r } = t.groups;
			(n || r) && (this.range = [+n, +r]);
		}
	}
	get computedRange() {
		return this.range ? this.range : this.type === "<percentage>" ? this.percentageRange() : this.type === "<angle>" ? [0, 360] : null;
	}
	get unit() {
		return this.type === "<percentage>" ? "%" : this.type === "<angle>" ? "deg" : "";
	}
	resolve(e) {
		if (this.type === "<angle>") return e;
		let t = this.computedRange, n = this.coordRange;
		return this.type === "<percentage>" && (n ??= this.percentageRange()), g(t, n, e);
	}
	serialize(e, t) {
		let n = this.type === "<percentage>" ? this.percentageRange(100) : this.computedRange, r = this.unit;
		return e = g(this.coordRange, n, e), d(e, {
			unit: r,
			precision: t
		});
	}
	toString() {
		let e = this.type;
		if (this.range) {
			let [t = "", n = ""] = this.range;
			e += `[${t},${n}]`;
		}
		return e;
	}
	percentageRange(e = 1) {
		let t;
		return t = this.coordMeta && this.coordMeta.range || this.coordRange && this.coordRange[0] >= 0 ? [0, 1] : [-1, 1], [t[0] * e, t[1] * e];
	}
	static get(e, t) {
		return S(e, this) ? e : new this(e, t);
	}
}, w = Symbol("instance"), T = class e {
	type;
	name;
	spaceCoords;
	coords;
	id;
	alpha;
	constructor(e, t = e.space) {
		e[w] = this, this.type = "function", this.name = "color", Object.assign(this, e), this.space = t, this.type !== "custom" && (this.spaceCoords = Object.values(t.coords), this.coords ||= this.spaceCoords.map((e) => {
			let t = ["<number>", "<percentage>"];
			return e.type === "angle" && t.push("<angle>"), t;
		}), this.coords = this.coords.map((e, t) => {
			let n = this.spaceCoords[t];
			return typeof e == "string" && (e = e.trim().split(/\s*\|\s*/)), e.map((e) => C.get(e, n));
		}));
	}
	serializeCoords(e, t, n) {
		return n = e.map((e, t) => C.get(n?.[t] ?? this.coords[t][0], this.spaceCoords[t])), e.map((e, r) => n[r].serialize(e, t));
	}
	coerceCoords(e, t) {
		return Object.entries(this.space.coords).map(([n, r], i) => {
			let a = e[i];
			if (f(a) || isNaN(a)) return a;
			let o = t[i], s = this.coords[i].find((e) => e.type == o);
			if (!s) {
				let e = r.name || n;
				throw TypeError(`${o ?? a?.raw ?? a} not allowed for ${e} in ${this.name}()`);
			}
			return a = s.resolve(a), s.range && (t[i] = s.toString()), a;
		});
	}
	canSerialize() {
		return this.type === "function" || this.serialize;
	}
	parse(e) {
		return null;
	}
	static get(t, ...n) {
		return !t || S(t, this) ? t : t[w] ? t[w] : new e(t, ...n);
	}
}, E = new class {
	add(e, t, n) {
		if (typeof arguments[0] != "string") for (var e in arguments[0]) this.add(e, arguments[0][e], arguments[1]);
		else (Array.isArray(e) ? e : [e]).forEach(function(e) {
			this[e] = this[e] || [], t && this[e][n ? "unshift" : "push"](t);
		}, this);
	}
	run(e, t) {
		this[e] = this[e] || [], this[e].forEach(function(e) {
			e.call(t && t.context ? t.context : t, t);
		});
	}
}(), D = {
	D50: [
		.3457 / .3585,
		1,
		.2958 / .3585
	],
	D65: [
		.3127 / .329,
		1,
		.3583 / .329
	]
};
function O(e) {
	return Array.isArray(e) ? e : D[e];
}
function k(e, t, n, r = {}) {
	if (e = O(e), t = O(t), !e || !t) throw TypeError(`Missing white point to convert ${e ? "" : "from"}${!e && !t ? "/" : ""}${t ? "" : "to"}`);
	if (e === t) return n;
	let i = {
		W1: e,
		W2: t,
		XYZ: n,
		options: r
	};
	if (E.run("chromatic-adaptation-start", i), i.M || (i.W1 === D.D65 && i.W2 === D.D50 ? i.M = [
		[
			1.0479297925449969,
			.022946870601609652,
			-.05019226628920524
		],
		[
			.02962780877005599,
			.9904344267538799,
			-.017073799063418826
		],
		[
			-.009243040646204504,
			.015055191490298152,
			.7518742814281371
		]
	] : i.W1 === D.D50 && i.W2 === D.D65 && (i.M = [
		[
			.955473421488075,
			-.02309845494876471,
			.06325924320057072
		],
		[
			-.0283697093338637,
			1.0099953980813041,
			.021041441191917323
		],
		[
			.012314014864481998,
			-.020507649298898964,
			1.330365926242124
		]
	])), E.run("chromatic-adaptation-end", i), i.M) return c(i.XYZ, i.M);
	throw TypeError("Only Bradford CAT with white points D50 and D65 supported for now.");
}
var A = {
	gamut_mapping: "css",
	precision: 5,
	deltaE: "76",
	verbose: globalThis?.process?.env?.NODE_ENV?.toLowerCase() !== "test",
	warn: function(e) {
		this.verbose && globalThis?.console?.warn?.(e);
	}
};
function ee(e, t) {
	let n = {
		str: String(e)?.trim(),
		options: t
	};
	if (E.run("parse-start", n), n.color) return n.color;
	n.parsed = ne(n.str);
	let r, i = n.options ? n.options.parseMeta ?? n.options.meta : null;
	if (n.parsed) {
		let t = n.parsed.name, a, o, s = n.parsed.args, c = s.map((e, t) => n.parsed.argMeta[t]?.type);
		if (t === "color") {
			let r = s.shift();
			c.shift();
			let i = r.startsWith("--") ? r.substring(2) : `--${r}`, l = [r, i];
			if (a = F.findFormat({
				name: t,
				id: l,
				type: "function"
			}), !a) {
				let t, a = r in F.registry ? r : i;
				if (a in F.registry) {
					let n = F.registry[a].formats?.color?.id;
					n && (t = `Did you mean ${e.replace("color(" + r, "color(" + n)}?`);
				}
				throw TypeError(`Cannot parse ${n.str}. ` + (t ?? "Missing a plugin?"));
			}
			o = a.space, a.id.startsWith("--") && !r.startsWith("--") && A.warn(`${o.name} is a non-standard space and not currently supported in the CSS spec. Use prefixed color(${a.id}) instead of color(${r}).`), r.startsWith("--") && !a.id.startsWith("--") && A.warn(`${o.name} is a standard space and supported in the CSS spec. Use color(${a.id}) instead of prefixed color(${r}).`);
		} else a = F.findFormat({
			name: t,
			type: "function"
		}), o = a.space;
		i && Object.assign(i, {
			format: a,
			formatId: a.name,
			types: c,
			commas: n.parsed.commas
		});
		let l = 1;
		n.parsed.lastAlpha && (l = n.parsed.args.pop(), i && (i.alphaType = c.pop()));
		let u = a.coords.length;
		if (s.length !== u) throw TypeError(`Expected ${u} coordinates for ${o.id} in ${n.str}), got ${s.length}`);
		s = a.coerceCoords(s, c), r = {
			spaceId: o.id,
			coords: s,
			alpha: l
		};
	} else spaceloop: for (let e of F.all) for (let t in e.formats) {
		let a = e.formats[t];
		if (a.type !== "custom" || a.test && !a.test(n.str)) continue;
		let o = e.getFormat(a), s = o.parse(n.str);
		if (s) {
			i && Object.assign(i, {
				format: o,
				formatId: t
			}), r = s;
			break spaceloop;
		}
	}
	if (!r) throw TypeError(`Could not parse ${e} as a color. Missing a plugin?`);
	return r.alpha = f(r.alpha) ? r.alpha : r.alpha === void 0 ? 1 : _(0, r.alpha, 1), r;
}
var j = {
	"%": .01,
	deg: 1,
	grad: .9,
	rad: 180 / Math.PI,
	turn: 360
}, M = {
	function: /^([a-z]+)\(((?:calc\(NaN\)|.)+?)\)$/i,
	number: /^([-+]?(?:[0-9]*\.)?[0-9]+(e[-+]?[0-9]+)?)$/i,
	unitValue: RegExp(`(${Object.keys(j).join("|")})$`),
	singleArgument: /\/?\s*(none|NaN|calc\(NaN\)|[-+\w.]+(?:%|deg|g?rad|turn)?)/g
};
function te(e) {
	let t = {}, n = e.match(M.unitValue)?.[0], r = t.raw = e;
	return n ? (t.type = n === "%" ? "<percentage>" : "<angle>", t.unit = n, t.unitless = Number(r.slice(0, -n.length)), r = t.unitless * j[n]) : M.number.test(r) ? (r = Number(r), t.type = "<number>") : r === "none" ? r = null : r === "NaN" || r === "calc(NaN)" ? (r = NaN, t.type = "<number>") : t.type = "<ident>", {
		value: r,
		meta: t
	};
}
function ne(e) {
	if (!e) return;
	e = e.trim();
	let t = e.match(M.function);
	if (t) {
		let e = [], n = [], r = !1, i = t[1].toLowerCase(), a = t[2].replace(M.singleArgument, (t, a) => {
			let { value: o, meta: s } = te(a);
			return (t.startsWith("/") || i !== "color" && e.length === 3) && (r = !0), e.push(o), n.push(s), "";
		});
		return {
			name: i,
			args: e,
			argMeta: n,
			lastAlpha: r,
			commas: a.includes(","),
			rawName: t[1],
			rawArgs: t[2]
		};
	}
}
function N(e, t) {
	if (Array.isArray(e)) return e.map((e) => N(e, t));
	if (!e) throw TypeError("Empty color reference");
	l(e) && (e = ee(e, t));
	let n = e.space || e.spaceId;
	return typeof n == "string" && (e.space = F.get(n)), e.alpha === void 0 && (e.alpha = 1), e;
}
var P = 75e-6, F = class e {
	constructor(t) {
		this.id = t.id, this.name = t.name, this.base = t.base ? e.get(t.base) : null, this.aliases = t.aliases, this.displaySpaces = t.displaySpaces?.map((t) => e.get(t)), this.bases = [];
		for (let e = this.base; e; e = e.base) this.bases.push(e);
		t.rgbGamut && (this.rgbGamut = t.rgbGamut), t.linearGamut && (this.linearGamut = t.linearGamut), this.base && (t.fromBase && (this.fromBase = t.fromBase), t.toBase && (this.toBase = t.toBase));
		let n = t.coords ?? this.base.coords;
		for (let e in n) "name" in n[e] || (n[e].name = e);
		this.coords = n;
		let r = t.white ?? this.base.white ?? "D65";
		this.white = O(r), this.formats = t.formats ?? {};
		for (let e in this.formats) {
			let t = this.formats[e];
			t.type ||= "function", t.name ||= e;
		}
		this.formats.color?.id || (this.formats.color = {
			...this.formats.color ?? {},
			id: t.cssId || this.id
		}), this.gamutSpace = t.gamutSpace ? t.gamutSpace === "self" ? this : e.get(t.gamutSpace) : this.isPolar ? this.base : this, this.gamutSpace.isUnbounded && (this.inGamut = (e, t) => !0), this.M = t.M ?? {}, this.referred = t.referred, Object.defineProperty(this, "path", {
			value: re(this).reverse(),
			writable: !1,
			enumerable: !0,
			configurable: !0
		}), E.run("colorspace-init-end", this);
	}
	inGamut(e, { epsilon: t = P } = {}) {
		if (!this.equals(this.gamutSpace)) return e = this.to(this.gamutSpace, e), this.gamutSpace.inGamut(e, { epsilon: t });
		let n = Object.values(this.coords);
		return e.every((e, r) => {
			let i = n[r];
			if (i.type !== "angle" && i.range) {
				if (f(e)) return !0;
				let [n, r] = i.range;
				return (n === void 0 || e >= n - t) && (r === void 0 || e <= r + t);
			}
			return !0;
		});
	}
	get isUnbounded() {
		return Object.values(this.coords).every((e) => !("range" in e));
	}
	get cssId() {
		return this.formats?.color?.id || this.id;
	}
	get hueId() {
		for (let e in this.coords) if (this.coords[e].type === "angle") return e;
		return null;
	}
	get hueIndex() {
		return Object.keys(this.coords).findIndex((e) => this.coords[e].type === "angle");
	}
	get isPolar() {
		return this.hueId !== null;
	}
	getFormat(e) {
		if (!e) return null;
		e === "default" ? e = Object.values(this.formats)[0] : typeof e == "string" && (e = this.formats[e]);
		let t = T.get(e, this);
		return t !== e && e.name in this.formats && (this.formats[e.name] = t), t;
	}
	equals(e) {
		return e ? this === e || this.id === e || this.id === e.id : !1;
	}
	to(t, n) {
		if (arguments.length === 1) {
			let e = N(t);
			[t, n] = [e.space, e.coords];
		}
		if (t = e.get(t), this.equals(t)) return n;
		n = n.map((e) => f(e) ? 0 : e);
		let r = this.path, i = t.path, a, o;
		for (let e = 0; e < r.length && r[e].equals(i[e]); e++) a = r[e], o = e;
		if (!a) throw Error(`Cannot convert between color spaces ${this} and ${t}: no connection space was found`);
		for (let e = r.length - 1; e > o; e--) n = r[e].toBase(n);
		for (let e = o + 1; e < i.length; e++) n = i[e].fromBase(n);
		return n;
	}
	from(t, n) {
		if (arguments.length === 1) {
			let e = N(t);
			[t, n] = [e.space, e.coords];
		}
		return t = e.get(t), t.to(this, n);
	}
	toString() {
		return `${this.name} (${this.id})`;
	}
	getMinCoords() {
		let e = [];
		for (let t in this.coords) {
			let n = this.coords[t], r = n.range || n.refRange;
			e.push(r?.min ?? 0);
		}
		return e;
	}
	static registry = {};
	static get all() {
		return [...new Set(Object.values(e.registry))];
	}
	static register(e, t) {
		if (arguments.length === 1 && (t = arguments[0], e = t.id), t = this.get(t), this.registry[e] && this.registry[e] !== t) throw Error(`Duplicate color space registration: '${e}'`);
		if (this.registry[e] = t, arguments.length === 1 && t.aliases) for (let e of t.aliases) this.register(e, t);
		return t;
	}
	static get(t, ...n) {
		if (!t || S(t, this)) return t;
		if (u(t) === "string") {
			let n = e.registry[t.toLowerCase()];
			if (!n) throw TypeError(`No color space found with id = "${t}"`);
			return n;
		}
		if (n.length) return e.get(...n);
		throw TypeError(`${t} is not a valid color space`);
	}
	static findFormat(t, n = e.all) {
		if (!t) return null;
		typeof t == "string" && (t = { name: t });
		for (let e of n) for (let [n, r] of Object.entries(e.formats)) {
			r.name ??= n, r.type ??= "function";
			let i = (!t.name || r.name === t.name) && (!t.type || r.type === t.type);
			if (t.id) {
				let e = r.ids || [r.id], n = Array.isArray(t.id) ? t.id : [t.id];
				i &&= n.some((t) => e.includes(t));
			}
			if (i) {
				let t = T.get(r, e);
				return t !== r && (e.formats[r.name] = t), t;
			}
		}
		return null;
	}
	static resolveCoord(t, n) {
		let r = u(t), i, a;
		if (r === "string" ? t.includes(".") ? [i, a] = t.split(".") : [i, a] = [, t] : Array.isArray(t) ? [i, a] = t : (i = t.space, a = t.coordId), i = e.get(i), i ||= n, !i) throw TypeError(`Cannot resolve coordinate reference ${t}: No color space specified and relative references are not allowed here`);
		if (r = u(a), r === "number" || r === "string" && a >= 0) {
			let e = Object.entries(i.coords)[a];
			if (e) return {
				space: i,
				id: e[0],
				index: a,
				...e[1]
			};
		}
		i = e.get(i);
		let o = a.toLowerCase(), s = 0;
		for (let e in i.coords) {
			let t = i.coords[e];
			if (e.toLowerCase() === o || t.name?.toLowerCase() === o) return {
				space: i,
				id: e,
				index: s,
				...t
			};
			s++;
		}
		throw TypeError(`No "${a}" coordinate found in ${i.name}. Its coordinates are: ${Object.keys(i.coords).join(", ")}`);
	}
	static DEFAULT_FORMAT = {
		type: "functions",
		name: "color"
	};
};
function re(e) {
	let t = [e];
	for (let n = e; n = n.base;) t.push(n);
	return t;
}
var I = new F({
	id: "xyz-d65",
	name: "XYZ D65",
	coords: {
		x: {
			refRange: [0, 1],
			name: "X"
		},
		y: {
			refRange: [0, 1],
			name: "Y"
		},
		z: {
			refRange: [0, 1],
			name: "Z"
		}
	},
	white: "D65",
	formats: { color: { ids: ["xyz-d65", "xyz"] } },
	aliases: ["xyz"]
}), ie = class extends F {
	constructor(e) {
		e.coords ||= {
			r: {
				range: [0, 1],
				name: "Red"
			},
			g: {
				range: [0, 1],
				name: "Green"
			},
			b: {
				range: [0, 1],
				name: "Blue"
			}
		}, e.base ||= I;
		let t = e.toXYZ_M ?? e.M?.toXYZ, n = e.fromXYZ_M ?? e.M?.fromXYZ;
		e.referred ??= "display", super(e), t && n && (this.M.toXYZ = t, this.M.fromXYZ = n);
	}
	toBase(e) {
		let t = c(e, this.M.toXYZ);
		return this.white !== this.base.white && (t = k(this.white, this.base.white, t)), t;
	}
	fromBase(e) {
		return e = k(this.base.white, this.white, e), c(e, this.M.fromXYZ);
	}
}, ae = new F({
	id: "xyz-d50",
	name: "XYZ D50",
	white: "D50",
	base: I,
	fromBase: (e) => k(I.white, "D50", e),
	toBase: (e) => k("D50", I.white, e)
}), oe = 216 / 24389, se = 24 / 116, ce = 24389 / 27, le = D.D50, L = new F({
	id: "lab",
	name: "Lab",
	coords: {
		l: {
			refRange: [0, 100],
			name: "Lightness"
		},
		a: { refRange: [-125, 125] },
		b: { refRange: [-125, 125] }
	},
	white: le,
	base: ae,
	fromBase(e) {
		let t = e.map((e, t) => e / le[t]).map((e) => e > oe ? Math.cbrt(e) : (ce * e + 16) / 116);
		return [
			116 * t[1] - 16,
			500 * (t[0] - t[1]),
			200 * (t[1] - t[2])
		];
	},
	toBase(e) {
		let [t, n, r] = e, i = [];
		return i[1] = (t + 16) / 116, i[0] = n / 500 + i[1], i[2] = i[1] - r / 200, [
			i[0] > se ? i[0] ** 3 : (116 * i[0] - 16) / ce,
			e[0] > 8 ? ((e[0] + 16) / 116) ** 3 : e[0] / ce,
			i[2] > se ? i[2] ** 3 : (116 * i[2] - 16) / ce
		].map((e, t) => e * le[t]);
	},
	formats: { lab: { coords: [
		"<percentage> | <number>",
		"<number> | <percentage>",
		"<number> | <percentage>"
	] } }
});
function R(e) {
	return typeof e == "number" ? (e % 360 + 360) % 360 : e;
}
var z = new F({
	id: "lch",
	name: "LCH",
	coords: {
		l: {
			refRange: [0, 100],
			name: "Lightness"
		},
		c: {
			refRange: [0, 150],
			name: "Chroma"
		},
		h: {
			refRange: [0, 360],
			type: "angle",
			name: "Hue"
		}
	},
	base: L,
	fromBase(e) {
		if (this.ε === void 0) {
			let e = Object.values(this.base.coords)[1].refRange, t = e[1] - e[0];
			this.ε = t / 1e5;
		}
		let [t, n, r] = e, i = Math.abs(n) < this.ε && Math.abs(r) < this.ε, a = i ? null : R(Math.atan2(r, n) * 180 / Math.PI);
		return [
			t,
			i ? 0 : Math.sqrt(n ** 2 + r ** 2),
			a
		];
	},
	toBase(e) {
		let [t, n, r] = e, i = null, a = null;
		return f(r) || (n = n < 0 ? 0 : n, i = n * Math.cos(r * Math.PI / 180), a = n * Math.sin(r * Math.PI / 180)), [
			t,
			i,
			a
		];
	},
	formats: { lch: { coords: [
		"<percentage> | <number>",
		"<number> | <percentage>",
		"<number> | <angle>"
	] } }
}), ue = 25 ** 7, de = Math.PI, fe = 180 / de, pe = de / 180;
function me(e) {
	let t = e * e;
	return t * t * t * e;
}
function he(e, t, { kL: n = 1, kC: r = 1, kH: i = 1 } = {}) {
	[e, t] = N([e, t]);
	let [a, o, s] = L.from(e), c = z.from(L, [
		a,
		o,
		s
	])[1], [l, u, d] = L.from(t), f = z.from(L, [
		l,
		u,
		d
	])[1];
	c < 0 && (c = 0), f < 0 && (f = 0);
	let p = me((c + f) / 2), m = .5 * (1 - Math.sqrt(p / (p + ue))), h = (1 + m) * o, g = (1 + m) * u, _ = Math.sqrt(h ** 2 + s ** 2), v = Math.sqrt(g ** 2 + d ** 2), y = h === 0 && s === 0 ? 0 : Math.atan2(s, h), b = g === 0 && d === 0 ? 0 : Math.atan2(d, g);
	y < 0 && (y += 2 * de), b < 0 && (b += 2 * de), y *= fe, b *= fe;
	let x = l - a, S = v - _, C = b - y, w = y + b, T = Math.abs(C), E;
	_ * v === 0 ? E = 0 : T <= 180 ? E = C : C > 180 ? E = C - 360 : C < -180 ? E = C + 360 : A.warn("the unthinkable has happened");
	let D = 2 * Math.sqrt(v * _) * Math.sin(E * pe / 2), O = (a + l) / 2, k = (_ + v) / 2, ee = me(k), j;
	j = _ * v === 0 ? w : T <= 180 ? w / 2 : w < 360 ? (w + 360) / 2 : (w - 360) / 2;
	let M = (O - 50) ** 2, te = 1 + .015 * M / Math.sqrt(20 + M), ne = 1 + .045 * k, P = 1;
	P -= .17 * Math.cos((j - 30) * pe), P += .24 * Math.cos(2 * j * pe), P += .32 * Math.cos((3 * j + 6) * pe), P -= .2 * Math.cos((4 * j - 63) * pe);
	let F = 1 + .015 * k * P, re = 30 * Math.exp(-1 * ((j - 275) / 25) ** 2), I = 2 * Math.sqrt(ee / (ee + ue)), ie = -1 * Math.sin(2 * re * pe) * I, ae = (x / (n * te)) ** 2;
	return ae += (S / (r * ne)) ** 2, ae += (D / (i * F)) ** 2, ae += ie * (S / (r * ne)) * (D / (i * F)), Math.sqrt(ae);
}
var ge = {
	XYZtoLMS: [
		[
			.819022437996703,
			.3619062600528904,
			-.1288737815209879
		],
		[
			.0329836539323885,
			.9292868615863434,
			.0361446663506424
		],
		[
			.0481771893596242,
			.2642395317527308,
			.6335478284694309
		]
	],
	LMStoXYZ: [
		[
			1.2268798758459243,
			-.5578149944602171,
			.2813910456659647
		],
		[
			-.0405757452148008,
			1.112286803280317,
			-.0717110580655164
		],
		[
			-.0763729366746601,
			-.4214933324022432,
			1.5869240198367816
		]
	],
	LMStoLab: [
		[
			.210454268309314,
			.7936177747023054,
			-.0040720430116193
		],
		[
			1.9779985324311684,
			-2.42859224204858,
			.450593709617411
		],
		[
			.0259040424655478,
			.7827717124575296,
			-.8086757549230774
		]
	],
	LabtoLMS: [
		[
			1,
			.3963377773761749,
			.2158037573099136
		],
		[
			1,
			-.1055613458156586,
			-.0638541728258133
		],
		[
			1,
			-.0894841775298119,
			-1.2914855480194092
		]
	]
}, B = new F({
	id: "oklab",
	name: "Oklab",
	coords: {
		l: {
			refRange: [0, 1],
			name: "Lightness"
		},
		a: { refRange: [-.4, .4] },
		b: { refRange: [-.4, .4] }
	},
	white: "D65",
	base: I,
	M: ge,
	fromBase(e) {
		let t = c(e, ge.XYZtoLMS);
		return t[0] = Math.cbrt(t[0]), t[1] = Math.cbrt(t[1]), t[2] = Math.cbrt(t[2]), c(t, ge.LMStoLab, t);
	},
	toBase(e) {
		let t = c(e, ge.LabtoLMS);
		return t[0] **= 3, t[1] **= 3, t[2] **= 3, c(t, ge.LMStoXYZ, t);
	},
	formats: { oklab: { coords: [
		"<percentage> | <number>",
		"<number> | <percentage>",
		"<number> | <percentage>"
	] } }
});
function _e(e, t) {
	[e, t] = N([e, t]);
	let [n, r, i] = B.from(e), [a, o, s] = B.from(t), c = n - a, l = r - o, u = i - s;
	return Math.sqrt(c ** 2 + l ** 2 + u ** 2);
}
var ve = 75e-6;
function V(e, t, { epsilon: n = ve } = {}) {
	e = N(e), t ||= e.space, t = F.get(t);
	let r = e.coords;
	return t !== e.space && (r = t.from(e)), t.inGamut(r, { epsilon: n });
}
function H(e, t, { inGamut: n } = {}) {
	e = N(e), t = F.get(t);
	let r = t.from(e), i = {
		space: t,
		coords: r,
		alpha: e.alpha
	};
	return n && (i = or(i, n === !0 ? void 0 : n)), i;
}
H.returns = "color";
function ye(e, t) {
	e = N(e);
	let n = F.get(t, t?.space), r = t?.precision, i;
	return i = !n || e.space.equals(n) ? e.coords.slice() : n.from(e), r === void 0 ? i : i.map((e) => p(e, r));
}
function be(e, t) {
	if (e = N(e), t === "alpha") return e.alpha ?? 1;
	let { space: n, index: r } = F.resolveCoord(t, e.space);
	return ye(e, n)[r];
}
var U = new F({
	id: "oklch",
	name: "OkLCh",
	coords: {
		l: {
			refRange: [0, 1],
			name: "Lightness"
		},
		c: {
			refRange: [0, .4],
			name: "Chroma"
		},
		h: {
			refRange: [0, 360],
			type: "angle",
			name: "Hue"
		}
	},
	white: "D65",
	base: B,
	fromBase: z.fromBase,
	toBase: z.toBase,
	formats: { oklch: { coords: [
		"<percentage> | <number>",
		"<number> | <percentage>",
		"<number> | <angle>"
	] } }
});
function xe(e, t, n, r) {
	return e = N(e), Array.isArray(t) && ([t, n, r] = [
		e.space,
		t,
		n
	]), t = F.get(t), e.coords = t === e.space ? n.slice() : t.to(e.space, n), r !== void 0 && (e.alpha = r), e;
}
xe.returns = "color";
function Se(e, t, n) {
	if (e = N(e), arguments.length === 2 && u(arguments[1]) === "object") {
		let t = arguments[1];
		for (let n in t) Se(e, n, t[n]);
	} else if (typeof n == "function" && (n = n(be(e, t))), t === "alpha") e.alpha = n;
	else {
		let { space: r, index: i } = F.resolveCoord(t, e.space), a = ye(e, r);
		a[i] = n, xe(e, r, a);
	}
	return e;
}
Se.returns = "color";
function Ce(e) {
	return {
		space: e.space,
		coords: e.coords.slice(),
		alpha: e.alpha
	};
}
function we(e, t, n = "lab") {
	n = F.get(n);
	let r = n.from(e), i = n.from(t);
	return Math.sqrt(r.reduce((e, t, n) => {
		let r = i[n];
		return f(t) || f(r) ? e : e + (r - t) ** 2;
	}, 0));
}
function Te(e, t) {
	return we(e, t, "lab");
}
var Ee = Math.PI / 180;
function De(e, t, { l: n = 2, c: r = 1 } = {}) {
	[e, t] = N([e, t]);
	let [i, a, o] = L.from(e), [, s, c] = z.from(L, [
		i,
		a,
		o
	]), [l, u, d] = L.from(t), p = z.from(L, [
		l,
		u,
		d
	])[1];
	s < 0 && (s = 0), p < 0 && (p = 0);
	let m = i - l, h = s - p, g = a - u, _ = o - d, v = g ** 2 + _ ** 2 - h ** 2, y = .511;
	i >= 16 && (y = .040975 * i / (1 + .01765 * i));
	let b = .0638 * s / (1 + .0131 * s) + .638, x;
	f(c) && (c = 0), x = c >= 164 && c <= 345 ? .56 + Math.abs(.2 * Math.cos((c + 168) * Ee)) : .36 + Math.abs(.4 * Math.cos((c + 35) * Ee));
	let S = s ** 4, C = Math.sqrt(S / (S + 1900)), w = b * (C * x + 1 - C), T = (m / (n * y)) ** 2;
	return T += (h / (r * b)) ** 2, T += v / w ** 2, Math.sqrt(T);
}
var Oe = 203, ke = new F({
	id: "xyz-abs-d65",
	cssId: "--xyz-abs-d65",
	name: "Absolute XYZ D65",
	coords: {
		x: {
			refRange: [0, 9504.7],
			name: "Xa"
		},
		y: {
			refRange: [0, 1e4],
			name: "Ya"
		},
		z: {
			refRange: [0, 10888.3],
			name: "Za"
		}
	},
	base: I,
	fromBase(e) {
		return e.map((e) => e * Oe);
	},
	toBase(e) {
		return e.map((e) => e / Oe);
	}
}), Ae = 1.15, je = .66, Me = 2610 / 2 ** 14, Ne = 2 ** 14 / 2610, Pe = 3424 / 4096, Fe = 2413 / 128, Ie = 2392 / 128, Le = 1.7 * 2523 / 32, Re = 32 / (1.7 * 2523), ze = -.56, Be = 16295499532821565e-27, Ve = {
	XYZtoCone: [
		[
			.41478972,
			.579999,
			.014648
		],
		[
			-.20151,
			1.120649,
			.0531008
		],
		[
			-.0166008,
			.2648,
			.6684799
		]
	],
	ConetoXYZ: [
		[
			1.9242264357876067,
			-1.0047923125953657,
			.037651404030618
		],
		[
			.35031676209499907,
			.7264811939316552,
			-.06538442294808501
		],
		[
			-.09098281098284752,
			-.3127282905230739,
			1.5227665613052603
		]
	],
	ConetoIab: [
		[
			.5,
			.5,
			0
		],
		[
			3.524,
			-4.066708,
			.542708
		],
		[
			.199076,
			1.096799,
			-1.295875
		]
	],
	IabtoCone: [
		[
			1,
			.13860504327153927,
			.05804731615611883
		],
		[
			1,
			-.1386050432715393,
			-.058047316156118904
		],
		[
			1,
			-.09601924202631895,
			-.811891896056039
		]
	]
}, He = new F({
	id: "jzczhz",
	name: "JzCzHz",
	coords: {
		jz: {
			refRange: [0, 1],
			name: "Jz"
		},
		cz: {
			refRange: [0, .26],
			name: "Chroma"
		},
		hz: {
			refRange: [0, 360],
			type: "angle",
			name: "Hue"
		}
	},
	base: new F({
		id: "jzazbz",
		name: "Jzazbz",
		coords: {
			jz: {
				refRange: [0, 1],
				name: "Jz"
			},
			az: { refRange: [-.21, .21] },
			bz: { refRange: [-.21, .21] }
		},
		base: ke,
		M: Ve,
		fromBase(e) {
			let [t, n, r] = e, [i, a, o] = c(c([
				Ae * t - .1499999999999999 * r,
				je * n - -.33999999999999997 * t,
				r
			], Ve.XYZtoCone).map(function(e) {
				return y((Pe + Fe * y(e / 1e4, Me)) / (1 + Ie * y(e / 1e4, Me)), Le);
			}), Ve.ConetoIab);
			return [
				.43999999999999995 * i / (1 + ze * i) - Be,
				a,
				o
			];
		},
		toBase(e) {
			let [t, n, r] = e, [i, a, o] = c(c([
				(t + Be) / (.43999999999999995 - ze * (t + Be)),
				n,
				r
			], Ve.IabtoCone).map(function(e) {
				return 1e4 * y((Pe - y(e, Re)) / (Ie * y(e, Re) - Fe), Ne);
			}), Ve.ConetoXYZ), s = (i + .1499999999999999 * o) / Ae;
			return [
				s,
				(a + -.33999999999999997 * s) / je,
				o
			];
		},
		formats: { jzazbz: { coords: [
			"<percentage> | <number>",
			"<number> | <percentage>",
			"<number> | <percentage>"
		] } }
	}),
	fromBase: z.fromBase,
	toBase: z.toBase,
	formats: { jzczhz: { coords: [
		"<percentage> | <number>",
		"<number> | <percentage>",
		"<number> | <angle>"
	] } }
});
function Ue(e, t) {
	[e, t] = N([e, t]);
	let [n, r, i] = He.from(e), [a, o, s] = He.from(t), c = n - a, l = r - o;
	f(i) && f(s) ? (i = 0, s = 0) : f(i) ? i = s : f(s) && (s = i);
	let u = i - s, d = 2 * Math.sqrt(r * o) * Math.sin(u / 2 * (Math.PI / 180));
	return Math.sqrt(c ** 2 + l ** 2 + d ** 2);
}
var We = 3424 / 4096, Ge = 2413 / 128, Ke = 2392 / 128, qe = 2610 / 16384, Je = 2523 / 32, Ye = 16384 / 2610, Xe = 32 / 2523, Ze = {
	XYZtoLMS: [
		[
			.3592832590121217,
			.6976051147779502,
			-.035891593232029
		],
		[
			-.1920808463704993,
			1.100476797037432,
			.0753748658519118
		],
		[
			.0070797844607479,
			.0748396662186362,
			.8433265453898765
		]
	],
	LMStoIPT: [
		[
			2048 / 4096,
			2048 / 4096,
			0
		],
		[
			6610 / 4096,
			-13613 / 4096,
			7003 / 4096
		],
		[
			17933 / 4096,
			-17390 / 4096,
			-543 / 4096
		]
	],
	IPTtoLMS: [
		[
			.9999999999999998,
			.0086090370379328,
			.111029625003026
		],
		[
			.9999999999999998,
			-.0086090370379328,
			-.1110296250030259
		],
		[
			.9999999999999998,
			.5600313357106791,
			-.3206271749873188
		]
	],
	LMStoXYZ: [
		[
			2.0701522183894223,
			-1.3263473389671563,
			.2066510476294053
		],
		[
			.3647385209748072,
			.6805660249472273,
			-.0453045459220347
		],
		[
			-.0497472075358123,
			-.0492609666966131,
			1.1880659249923042
		]
	]
}, Qe = new F({
	id: "ictcp",
	name: "ICTCP",
	coords: {
		i: {
			refRange: [0, 1],
			name: "I"
		},
		ct: {
			refRange: [-.5, .5],
			name: "CT"
		},
		cp: {
			refRange: [-.5, .5],
			name: "CP"
		}
	},
	base: ke,
	M: Ze,
	fromBase(e) {
		return $e(c(e, Ze.XYZtoLMS));
	},
	toBase(e) {
		return c(et(e), Ze.LMStoXYZ);
	},
	formats: { ictcp: { coords: [
		"<percentage> | <number>",
		"<number> | <percentage>",
		"<number> | <percentage>"
	] } }
});
function $e(e) {
	return c(e.map(function(e) {
		return ((We + Ge * (e / 1e4) ** qe) / (1 + Ke * (e / 1e4) ** qe)) ** Je;
	}), Ze.LMStoIPT);
}
function et(e) {
	return c(e, Ze.IPTtoLMS).map(function(e) {
		return 1e4 * (Math.max(e ** Xe - We, 0) / (Ge - Ke * e ** Xe)) ** Ye;
	});
}
function tt(e, t) {
	[e, t] = N([e, t]);
	let [n, r, i] = Qe.from(e), [a, o, s] = Qe.from(t);
	return 720 * Math.sqrt((n - a) ** 2 + .25 * (r - o) ** 2 + (i - s) ** 2);
}
function nt(e, t) {
	[e, t] = N([e, t]);
	let [n, r, i] = B.from(e), [a, o, s] = B.from(t), c = n - a, l = 2 * (r - o), u = 2 * (i - s);
	return Math.sqrt(c ** 2 + l ** 2 + u ** 2);
}
var rt = D.D65, it = .42, at = 1 / it, ot = 2 * Math.PI, st = {
	cat16: [
		[
			.401288,
			.650173,
			-.051461
		],
		[
			-.250268,
			1.204414,
			.045854
		],
		[
			-.002079,
			.048952,
			.953127
		]
	],
	cat16Inv: [
		[
			1.8620678550872327,
			-1.0112546305316843,
			.14918677544445175
		],
		[
			.38752654323613717,
			.6214474419314753,
			-.008973985167612518
		],
		[
			-.015841498849333856,
			-.03412293802851557,
			1.0499644368778496
		]
	],
	m1: [
		[
			460,
			451,
			288
		],
		[
			460,
			-891,
			-261
		],
		[
			460,
			-220,
			-6300
		]
	]
}, ct = {
	dark: [
		.8,
		.525,
		.8
	],
	dim: [
		.9,
		.59,
		.9
	],
	average: [
		1,
		.69,
		1
	]
}, W = {
	h: [
		20.14,
		90,
		164.25,
		237.53,
		380.14
	],
	e: [
		.8,
		.7,
		1,
		1.2,
		.8
	],
	H: [
		0,
		100,
		200,
		300,
		400
	]
}, lt = 180 / Math.PI, ut = Math.PI / 180;
function dt(e, t) {
	return e.map((e) => {
		let n = y(t * Math.abs(e) * .01, it);
		return 400 * v(n, e) / (n + 27.13);
	});
}
function ft(e, t) {
	let n = 100 / t * 27.13 ** at;
	return e.map((e) => {
		let t = Math.abs(e);
		return v(n * y(t / (400 - t), at), e);
	});
}
function pt(e) {
	let t = R(e);
	t <= W.h[0] && (t += 360);
	let n = x(W.h, t) - 1, [r, i] = W.h.slice(n, n + 2), [a, o] = W.e.slice(n, n + 2), s = W.H[n], c = (t - r) / a;
	return s + 100 * c / (c + (i - t) / o);
}
function mt(e) {
	let t = (e % 400 + 400) % 400, n = Math.floor(.01 * t);
	t %= 100;
	let [r, i] = W.h.slice(n, n + 2), [a, o] = W.e.slice(n, n + 2);
	return R((t * (o * r - a * i) - 100 * r * o) / (t * (o - a) - 100 * o));
}
function ht(e, t, n, r, i) {
	let a = {};
	a.discounting = i, a.refWhite = e, a.surround = r;
	let o = e.map((e) => e * 100);
	a.la = t, a.yb = n;
	let s = o[1], l = c(o, st.cat16), u = ct[a.surround], d = u[0];
	a.c = u[1], a.nc = u[2];
	let f = (1 / (5 * a.la + 1)) ** 4;
	a.fl = f * a.la + .1 * (1 - f) * (1 - f) * Math.cbrt(5 * a.la), a.flRoot = a.fl ** .25, a.n = a.yb / s, a.z = 1.48 + Math.sqrt(a.n), a.nbb = .725 * a.n ** -.2, a.ncb = a.nbb;
	let p = i ? 1 : Math.max(Math.min(d * (1 - 1 / 3.6 * Math.exp((-a.la - 42) / 92)), 1), 0);
	a.dRgb = l.map((e) => m(1, s / e, p)), a.dRgbInv = a.dRgb.map((e) => 1 / e);
	let h = dt(l.map((e, t) => e * a.dRgb[t]), a.fl);
	return a.aW = a.nbb * (2 * h[0] + h[1] + .05 * h[2]), a;
}
var gt = ht(rt, 64 / Math.PI * .2, 20, "average", !1);
function _t(e, t) {
	if (!(e.J !== void 0 ^ e.Q !== void 0)) throw Error("Conversion requires one and only one: 'J' or 'Q'");
	if (!(e.C !== void 0 ^ e.M !== void 0 ^ e.s !== void 0)) throw Error("Conversion requires one and only one: 'C', 'M' or 's'");
	if (!(e.h !== void 0 ^ e.H !== void 0)) throw Error("Conversion requires one and only one: 'h' or 'H'");
	if (e.J === 0 || e.Q === 0) return [
		0,
		0,
		0
	];
	let n = 0;
	n = e.h === void 0 ? mt(e.H) * ut : R(e.h) * ut;
	let r = Math.cos(n), i = Math.sin(n), a = 0;
	e.J === void 0 ? e.Q !== void 0 && (a = .25 * t.c * e.Q / ((t.aW + 4) * t.flRoot)) : a = y(e.J, 1 / 2) * .1;
	let o = 0;
	e.C === void 0 ? e.M === void 0 ? e.s !== void 0 && (o = 4e-4 * e.s ** 2 * (t.aW + 4) / t.c) : o = e.M / t.flRoot / a : o = e.C / a;
	let s = y(o * (1.64 - .29 ** t.n) ** -.73, 10 / 9), l = .25 * (Math.cos(n + 2) + 3.8), u = t.aW * y(a, 2 / t.c / t.z), d = 5e4 / 13 * t.nc * t.ncb * l, f = u / t.nbb, p = 23 * (f + .305) * b(s, 23 * d + s * (11 * r + 108 * i));
	return c(ft(c([
		f,
		p * r,
		p * i
	], st.m1).map((e) => e * 1 / 1403), t.fl).map((e, n) => e * t.dRgbInv[n]), st.cat16Inv).map((e) => e / 100);
}
function vt(e, t) {
	let n = dt(c(e.map((e) => e * 100), st.cat16).map((e, n) => e * t.dRgb[n]), t.fl), r = n[0] + (-12 * n[1] + n[2]) / 11, i = (n[0] + n[1] - 2 * n[2]) / 9, a = (Math.atan2(i, r) % ot + ot) % ot, o = .25 * (Math.cos(a + 2) + 3.8), s = y(5e4 / 13 * t.nc * t.ncb * b(o * Math.sqrt(r ** 2 + i ** 2), n[0] + n[1] + 1.05 * n[2] + .305), .9) * (1.64 - .29 ** t.n) ** .73, l = y(t.nbb * (2 * n[0] + n[1] + .05 * n[2]) / t.aW, .5 * t.c * t.z), u = 100 * y(l, 2), d = 4 / t.c * l * (t.aW + 4) * t.flRoot, f = s * l, p = f * t.flRoot, m = R(a * lt), h = pt(m);
	return {
		J: u,
		C: f,
		h: m,
		s: 50 * y(t.c * s / (t.aW + 4), 1 / 2),
		Q: d,
		M: p,
		H: h
	};
}
new F({
	id: "cam16-jmh",
	cssId: "--cam16-jmh",
	name: "CAM16-JMh",
	coords: {
		j: {
			refRange: [0, 100],
			name: "J"
		},
		m: {
			refRange: [0, 105],
			name: "Colorfulness"
		},
		h: {
			refRange: [0, 360],
			type: "angle",
			name: "Hue"
		}
	},
	base: I,
	M: st,
	fromBase(e) {
		this.ε === void 0 && (this.ε = Object.values(this.coords)[1].refRange[1] / 1e5);
		let t = vt(e, gt), n = Math.abs(t.M) < this.ε;
		return [
			t.J,
			n ? 0 : t.M,
			n ? null : t.h
		];
	},
	toBase(e) {
		return _t({
			J: e[0],
			M: e[1],
			h: e[2]
		}, gt);
	}
});
var yt = D.D65, bt = 216 / 24389, xt = 24389 / 27;
function St(e) {
	return 116 * (e > bt ? Math.cbrt(e) : (xt * e + 16) / 116) - 16;
}
function Ct(e) {
	return e > 8 ? ((e + 16) / 116) ** 3 : e / xt;
}
function wt(e, t) {
	let [n, r, i] = e, a = [], o = 0;
	if (i === 0) return [
		0,
		0,
		0
	];
	let s = Ct(i);
	o = i > 0 ? .00379058511492914 * i ** 2 + .608983189401032 * i + .9155088574762233 : 9514440756550361e-21 * i ** 2 + .08693057439788597 * i - 21.928975842194614;
	let c = 0, l = Infinity, u = [
		0,
		0,
		0
	];
	for (; c <= 15;) {
		a = _t({
			J: o,
			C: r,
			h: n
		}, t);
		let e = Math.abs(a[1] - s);
		if (e < l) {
			if (e <= 2e-12) return a;
			u = a, l = e;
		}
		o -= (a[1] - s) * o / (2 * a[1]), c += 1;
	}
	return u;
}
function Tt(e, t) {
	let n = St(e[1]);
	if (n === 0) return [
		0,
		0,
		0
	];
	let r = vt(e, Et);
	return [
		R(r.h),
		r.C,
		n
	];
}
var Et = ht(yt, 200 / Math.PI * Ct(50), Ct(50) * 100, "average", !1), Dt = new F({
	id: "hct",
	name: "HCT",
	coords: {
		h: {
			refRange: [0, 360],
			type: "angle",
			name: "Hue"
		},
		c: {
			refRange: [0, 145],
			name: "Colorfulness"
		},
		t: {
			refRange: [0, 100],
			name: "Tone"
		}
	},
	base: I,
	fromBase(e) {
		this.ε === void 0 && (this.ε = Object.values(this.coords)[1].refRange[1] / 1e5);
		let t = Tt(e, Et);
		return t[1] < this.ε && (t[1] = 0, t[0] = null), t;
	},
	toBase(e) {
		return wt(e, Et);
	},
	formats: { color: {
		id: "--hct",
		coords: [
			"<number> | <angle>",
			"<percentage> | <number>",
			"<percentage> | <number>"
		]
	} }
}), Ot = Math.PI / 180, kt = [
	1,
	.007,
	.0228
];
function At(e) {
	e[1] < 0 && (e = Dt.fromBase(Dt.toBase(e)));
	let t = Math.log(Math.max(1 + kt[2] * e[1] * Et.flRoot, 1)) / kt[2], n = e[0] * Ot, r = t * Math.cos(n), i = t * Math.sin(n);
	return [
		e[2],
		r,
		i
	];
}
function jt(e, t) {
	[e, t] = N([e, t]);
	let [n, r, i] = At(Dt.from(e)), [a, o, s] = At(Dt.from(t));
	return Math.sqrt((n - a) ** 2 + (r - o) ** 2 + (i - s) ** 2);
}
var { cos: G, sin: K, sqrt: q, atan2: J, exp: Mt, abs: Nt, pow: Pt, PI: Ft } = Math, It = [
	[
		1.000042977349746,
		20718877053183e-18,
		-4361018085669474e-20
	],
	[
		26946201090235744e-21,
		.9999906145080147,
		-14898828405401079e-21
	],
	[
		-7941753620756204e-21,
		12875204405137254e-21,
		.9997859822609763
	]
], Lt = [
	[
		.9999570254019492,
		-2071874272730964e-20,
		4361733292468361e-20
	],
	[
		-2694517763358666e-20,
		1.000009385946497,
		1490098223546482e-20
	],
	[
		7943459292954202e-21,
		-1287824596735154e-20,
		1.000214063706999
	]
], Rt = [
	[
		.7212986433113499,
		.45344826541531813,
		-.19288975751942616
	],
	[
		-.788211869495579,
		1.795241376757236,
		.0876172451181785
	],
	[
		-.0917700599912156,
		.45765588659459255,
		1.2922045513917677
	]
], zt = [
	[
		1.065107295808859,
		-.3150044075301121,
		.1803492381741039
	],
	[
		.4721107713837796,
		.4271995765962455,
		.04150680489380985
	],
	[
		-.09156391926309541,
		-.1736709363194979,
		.7719790382558294
	]
], Bt = [
	.47229813098762524,
	.5149184096354483,
	.5113233386366979
], Vt = [
	2.1173067060606283,
	1.9420552485353544,
	1.9557096741686448
], Y = {
	CAT_TO_HELM: It,
	CAT_FROM_HELM: Lt,
	M1: Rt,
	M1_INV: zt,
	M2: [
		[
			-.26355622180094096,
			.4168322883703174,
			.4926763141656403
		],
		[
			1.8897570508777322,
			-3.1212232034205774,
			1.0421666921060384
		],
		[
			.3585108617962056,
			1.7694028193790368,
			-1.4120626067695372
		]
	],
	M2_INV: [
		[
			.9183897822815021,
			.5232051237088666,
			.7065804598090856
		],
		[
			1.0899090574433026,
			.07005324849041904,
			.4319776874787044
		],
		[
			1.598895729264209,
			.22061850068770233,
			.012506037355220951
		]
	]
}, Ht = -.02833024015436984, Ut = -.21131429516166544, Wt = .2189784817615645, Gt = -.06871898981942523, Kt = .005506053349515315, qt = -.0641329861299175, Jt = -.053592461436994296, Yt = -.00954137464208059, Xt = .2676231133101982, Zt = .8934892185255707, Qt = .7173169828841472, $t = .6915224124600773, en = .48647127559605596, tn = .9853124591201782, nn = .5385456675962418, rn = .12508858146241716, an = .6768950256217603, on = -.4963251525324449, sn = -.09564696283240552, cn = -.029053748937210654, ln = 1.3346761652952872, un = -.1698908144723919, dn = -.195370576218515, fn = .5330819227283227, pn = .08863325582067766, mn = .9365540137751136, hn = .13789738139719568, gn = .061650260197979936, _n = .0641970862504494, vn = -.027401052793571013, yn = -.09900209889026965, bn = .059635520647228726, xn = -.013586499967803128, Sn = .2253393118474472, Cn = -1.5239477450767043, wn = -1.751157310240011, Tn = -.43576378069144767, En = 1.060094063845983, Dn = .47931193034584496, On = -.2622579649434462, kn = .13610794232685908, An = .1168702235362288, jn = -.01617739641422492, Mn = .038145638815030566, Nn = -28.2 * Ft / 180, Pn = G(Nn), Fn = K(Nn);
function In(e) {
	return Ht * G(e) + Ut * K(e) + Wt * G(2 * e) + Gt * K(2 * e) + Kt * G(3 * e) + qt * K(3 * e) + Jt * G(4 * e) + Yt * K(4 * e);
}
function Ln(e) {
	return .02833024015436984 * K(e) + Ut * G(e) + -2 * Wt * K(2 * e) + 2 * Gt * G(2 * e) + -3 * Kt * K(3 * e) + 3 * qt * G(3 * e) + -4 * Jt * K(4 * e) + 4 * Yt * G(4 * e);
}
function Rn(e) {
	return Mt(dn * G(e) + fn * K(e) + pn * G(2 * e) + mn * K(2 * e) + hn * G(3 * e) + gn * K(3 * e) + _n * G(4 * e) + vn * K(4 * e));
}
function zn(e) {
	let t = e - .5;
	return Mt(_(-30, Cn * t + wn * t * t, 30));
}
function Bn(e, t) {
	let n = Tn * G(e) + En * K(e) + Dn * G(2 * e) + On * K(2 * e);
	return Mt(_(-30, (t - .5) * n, 30));
}
function Vn(e) {
	return Mt(kn * G(e) + An * K(e) + jn * G(2 * e) + Mn * K(2 * e));
}
function Hn(e) {
	return 1 + yn * G(e) + bn * K(e) + xn * G(2 * e) + Sn * K(2 * e);
}
function Un(e, t) {
	let n = e * (1 - e), r = e + nn * n + rn * n * (.5 - e) + an * n * n;
	return r += n * (on * G(t) + sn * K(t)), r;
}
function Wn(e, t) {
	let n = on * G(t) + sn * K(t), r = e;
	for (let t = 0; t < 15; t++) {
		let t = r * (1 - r), i = 1 - 2 * r, a = r + (nn + n) * t + rn * t * (.5 - r) + an * t * t - e, o = 1 + (nn + n) * i + rn * (i * (.5 - r) - t) + an * 2 * t * i;
		Nt(o) < 1e-10 && (o = 1), r -= a / o;
	}
	return r;
}
function Gn(e, t) {
	let n = cn + ln * G(t) + un * K(t), r = e < 1 ? 1 - e : 0;
	return e * Mt(_(-30, n * e * r * r, 30));
}
function Kn(e, t) {
	let n = cn + ln * G(t) + un * K(t), r = e;
	for (let t = 0; t < 12; t++) {
		let t = r < 1 ? 1 - r : 0, i = Mt(_(-30, n * r * t * t, 30)), a = r * i - e, o = n * t * (1 - 3 * r), s = i * (1 + r * o);
		Nt(s) < 1e-10 && (s = 1), r -= a / s;
	}
	return r;
}
var qn = function(e) {
	let [t, n, r] = c(c(e, Y.CAT_TO_HELM), Y.M1), [i, a, o] = c([
		y(t, Bt[0]),
		y(n, Bt[1]),
		y(r, Bt[2])
	], Y.M2), s = J(o, a), l = q(a * a + o * o), u = In(s), d = s + u;
	a = l * G(d), o = l * K(d);
	let f = Xt * Pt(q(a * a + o * o), _(.01, Zt, 10)), p = J(o, a), m = 1 + Qt * G(p) + $t * K(p) + en * G(2 * p) + tn * K(2 * p);
	i += f * m, s = J(o, a), i = Un(i, s), s = J(o, a), i = Gn(i, s), s = J(o, a);
	let h = Rn(s);
	a *= h, o *= h, s = J(o, a), l = q(a * a + o * o);
	let g = Hn(s), v = l > 0 ? Pt(l, g) : 0;
	a = v * G(s), o = v * K(s);
	let b = zn(i);
	a *= b, o *= b, s = J(o, a);
	let x = Bn(s, i);
	a *= x, o *= x, s = J(o, a), i *= Vn(s);
	let S = a * Pn - o * Fn, C = a * Fn + o * Pn;
	return [
		i,
		S,
		C
	];
}, Jn = function(e) {
	let [t, n, r] = e, i = n * Pn + r * Fn, a = -n * Fn + r * Pn;
	n = i, r = a;
	let o = J(r, n);
	t /= Vn(o), o = J(r, n);
	let s = Bn(o, t);
	n /= s, r /= s;
	let l = zn(t);
	n /= l, r /= l, o = J(r, n);
	let u = q(n * n + r * r), d = Hn(o), f = u > 0 ? Pt(u, 1 / d) : 0;
	n = f * G(o), r = f * K(o), o = J(r, n);
	let p = Rn(o);
	n /= p, r /= p, o = J(r, n), t = Kn(t, o), o = J(r, n), t = Wn(t, o);
	let m = Xt * Pt(q(n * n + r * r), _(.01, Zt, 10)), h = J(r, n), g = 1 + Qt * G(h) + $t * K(h) + en * G(2 * h) + tn * K(2 * h);
	t -= m * g;
	let v = J(r, n);
	u = q(n * n + r * r);
	let b = v;
	for (let e = 0; e < 8; e++) {
		let e = b + In(b) - v, t = 1 + Ln(b);
		Nt(t) < 1e-10 && (t = 1), b -= e / t;
	}
	n = u * G(b), r = u * K(b);
	let [x, S, C] = c([
		t,
		n,
		r
	], Y.M2_INV);
	return c(c([
		y(x, Vt[0]),
		y(S, Vt[1]),
		y(C, Vt[2])
	], Y.M1_INV), Y.CAT_FROM_HELM);
}, Yn = new F({
	id: "helmlab-metric",
	name: "Helmlab MetricSpace",
	cssId: "--helmlab-metric",
	coords: {
		l: {
			refRange: [0, 1.6],
			name: "Lightness"
		},
		a: { refRange: [-1.5, 1.5] },
		b: { refRange: [-1.5, 1.5] }
	},
	white: "D65",
	base: I,
	M: Y,
	fromBase(e) {
		return qn(e);
	},
	toBase(e) {
		return Jn(e);
	}
}), Xn = -.9155125151657894, Zn = 2.9268353744941558, Qn = 3.966003089807536, $n = 1.9737081170404969, er = 52.473130649294724, tr = .47897301074925214;
function nr(e, t) {
	[e, t] = N([e, t]);
	let [n, r, i] = Yn.from(e), [a, o, s] = Yn.from(t), c = n - a, l = r - o, u = i - s, d = 1 + Xn * ((n + a) * .5 - .5) ** 2, f = 1 + Zn * ((Math.sqrt(r ** 2 + i ** 2) + Math.sqrt(o ** 2 + s ** 2)) * .5), p = (c ** 2 / d ** 2 + Qn * (l ** 2 + u ** 2) / f ** 2) ** ($n / 2);
	return (p / (1 + er * p)) ** tr;
}
var rr = {
	deltaE76: Te,
	deltaECMC: De,
	deltaE2000: he,
	deltaEJz: Ue,
	deltaEITP: tt,
	deltaEOK: _e,
	deltaEOK2: nt,
	deltaEHCT: jt,
	deltaEHelmlab: nr
};
function ir(e) {
	return Math.max(parseFloat(`1e${(e ? Math.floor(Math.log10(Math.abs(e))) : 0) - 2}`), 1e-6);
}
var ar = {
	hct: {
		method: "hct.c",
		jnd: 2,
		deltaEMethod: "hct",
		blackWhiteClamp: {}
	},
	"hct-tonal": {
		method: "hct.c",
		jnd: 0,
		deltaEMethod: "hct",
		blackWhiteClamp: {
			channel: "hct.t",
			min: 0,
			max: 100
		}
	}
};
function or(e, { method: t = A.gamut_mapping, space: n = void 0, deltaEMethod: r = "", jnd: i = 2, blackWhiteClamp: a = void 0 } = {}) {
	if (e = N(e), l(arguments[1]) ? n = arguments[1] : n ||= e.space, n = F.get(n), V(e, n, { epsilon: 0 })) return e;
	let o;
	if (t === "css") o = cr(e, { space: n });
	else if (t === "raytrace") o = ur(e, { space: n });
	else {
		if (t !== "clip") {
			Object.prototype.hasOwnProperty.call(ar, t) && ({method: t, jnd: i, deltaEMethod: r, blackWhiteClamp: a} = ar[t]);
			let s = he;
			if (r !== "") {
				for (let e in rr) if ("deltae" + r.toLowerCase() === e.toLowerCase()) {
					s = rr[e];
					break;
				}
			}
			i === 0 && (i = 1e-16);
			let c = or(H(e, n), {
				method: "clip",
				space: n
			});
			if (s(e, c) > i) {
				if (a && Object.keys(a).length === 3) {
					let t = F.resolveCoord(a.channel), n = be(H(e, t.space), t.id);
					if (f(n) && (n = 0), n >= a.max) return H({
						space: "xyz-d65",
						coords: D.D65
					}, e.space);
					if (n <= a.min) return H({
						space: "xyz-d65",
						coords: [
							0,
							0,
							0
						]
					}, e.space);
				}
				let r = F.resolveCoord(t), c = r.space, l = r.id, u = H(e, c);
				u.coords.forEach((e, t) => {
					f(e) && (u.coords[t] = 0);
				});
				let d = (r.range || r.refRange)[0], p = ir(i), m = d, h = be(u, l);
				for (; h - m > p;) {
					let e = Ce(u);
					e = or(e, {
						space: n,
						method: "clip"
					}), s(u, e) - i < p ? m = be(u, l) : h = be(u, l), Se(u, l, (m + h) / 2);
				}
				o = H(u, n);
			} else o = c;
		} else o = H(e, n);
		if (t === "clip" || !V(o, n, { epsilon: 0 })) {
			let e = Object.values(n.coords).map((e) => e.range || []);
			o.coords = o.coords.map((t, n) => {
				let [r, i] = e[n];
				return r !== void 0 && (t = Math.max(r, t)), i !== void 0 && (t = Math.min(t, i)), t;
			});
		}
	}
	return n !== e.space && (o = H(o, e.space)), e.coords = o.coords, e;
}
or.returns = "color";
var sr = {
	WHITE: {
		space: B,
		coords: [
			1,
			0,
			0
		],
		alpha: 1
	},
	BLACK: {
		space: B,
		coords: [
			0,
			0,
			0
		],
		alpha: 1
	}
};
function cr(e, { space: t } = {}) {
	let n = .02, r = 1e-4;
	if (e = N(e), t ||= e.space, t = F.get(t), t.isUnbounded) return H(e, t);
	let i = H(e, U), a = i.coords[0];
	if (a >= 1) {
		let n = H(sr.WHITE, t);
		return n.alpha = e.alpha, H(n, t);
	}
	if (a <= 0) {
		let n = H(sr.BLACK, t);
		return n.alpha = e.alpha, H(n, t);
	}
	if (V(i, t, { epsilon: 0 })) return H(i, t);
	function o(e) {
		let n = H(e, t), r = Object.values(t.coords);
		return n.coords = n.coords.map((e, t) => {
			if ("range" in r[t]) {
				let [n, i] = r[t].range;
				return _(n, e, i);
			}
			return e;
		}), n;
	}
	let s = 0, c = i.coords[1], l = !0, u = Ce(i), d = o(u), f = _e(d, u);
	if (f < n) return d;
	for (; c - s > r;) {
		let e = (s + c) / 2;
		if (u.coords[1] = e, l && V(u, t, { epsilon: 0 })) s = e;
		else if (d = o(u), f = _e(d, u), f < n) {
			if (n - f < r) break;
			l = !1, s = e;
		} else c = e;
	}
	return d;
}
function lr(e, t, n = [
	0,
	0,
	0
], r = [
	1,
	1,
	1
]) {
	let i = Infinity, a = -Infinity, o = [];
	for (let s = 0; s < 3; s++) {
		let c = e[s], l = t[s] - c, u = n[s], d = r[s];
		if (o.push(l), Math.abs(l) > 1e-12) {
			let e = 1 / l, t = (u - c) * e, n = (d - c) * e;
			a = Math.max(Math.min(t, n), a), i = Math.min(Math.max(t, n), i);
		} else if (c < u || c > d) return [];
	}
	return a > i || i < 0 || (a < 0 && (a = i), !isFinite(a)) ? [] : [
		e[0] + o[0] * a,
		e[1] + o[1] * a,
		e[2] + o[2] * a
	];
}
function ur(e, { space: t } = {}) {
	if (e = N(e), t ||= e.space, t = F.get(t), t.isUnbounded) return H(e, t);
	let n = H(e, U), [r, i, a] = n.coords;
	if (r >= 1) {
		let n = H(sr.WHITE, t);
		return n.alpha = e.alpha, H(n, t);
	}
	if (r <= 0) {
		let n = H(sr.BLACK, t);
		return n.alpha = e.alpha, H(n, t);
	}
	let o = t, s = t.rgbGamut;
	if (s !== void 0 && (t = s), !S(t, ie)) throw Error("An RGB gamut is required");
	let [c, l] = Object.values(t.coords)[0].range, u = [
		l,
		l,
		l
	], d = t.linearGamut;
	d !== void 0 && (l = H({
		space: t,
		coords: u,
		alpha: e.alpha
	}, d).coords[0], u = [
		l,
		l,
		l
	], t = d, c = Object.values(t.coords)[0].range[0]);
	let f = [
		c,
		c,
		c
	], p = H(n, t);
	if (!p.coords.every((e) => c <= e && e <= l)) {
		let e = H({
			space: U,
			coords: [
				r,
				0,
				a
			]
		}, t).coords, n = c + 1e-12, i = l - 1e-12, o = p.coords;
		for (let s = 0; s < 4; s++) {
			if (s) {
				let e = H(p, U);
				e.coords[0] = r, e.coords[2] = a, p = H(e, t);
			}
			let c = lr(e, p.coords, f, u);
			if (c.length === 0) {
				p.coords = [...o];
				break;
			}
			s && p.coords.every((e) => n < e && e < i) && (e = [...p.coords]), o = c, p.coords = [...c];
		}
	}
	p = H(p, o);
	let m = Object.values(o.coords);
	return p.coords = p.coords.map((e, t) => {
		if ("range" in m[t]) {
			let [n, r] = m[t].range;
			return _(n, e, r);
		}
		return e;
	}), p;
}
function dr(e, t = {}) {
	let { precision: n = A.precision, format: r, inGamut: i = !0, coords: a, alpha: o, commas: s } = t, c, l = N(e), u = r, f = l.parseMeta;
	f && !r && (f.format.canSerialize() && (r = f.format, u = f.formatId), a ??= f.types, o ??= f.alphaType, s ??= f.commas), u && (r = l.space.getFormat(r) ?? F.findFormat(u)), r || (r = l.space.getFormat("default") ?? F.DEFAULT_FORMAT, u = r.name), r && r.space && r.space !== l.space && (l = H(l, r.space));
	let p = l.coords.slice();
	if (i ||= r.toGamut, i && !V(l) && (p = or(Ce(l), i === !0 ? void 0 : i).coords), r.type === "custom") {
		if (r.serialize) c = r.serialize(p, l.alpha, t);
		else throw TypeError(`format ${u} can only be used to parse colors, not for serialization`);
	} else {
		let e = r.name || "color", t = r.serializeCoords(p, n, a);
		if (e === "color") {
			let e = r.id || r.ids?.[0] || l.space.cssId || l.space.id;
			t.unshift(e);
		}
		let i = l.alpha;
		o !== void 0 && typeof o != "object" && (o = typeof o == "string" ? { type: o } : { include: o });
		let u = o?.type ?? "<number>", f = o?.include === !0 || r.alpha === !0 || o?.include !== !1 && r.alpha !== !1 && i < 1, m = "";
		if (s ??= r.commas, f) {
			if (n !== null) {
				let e;
				u === "<percentage>" && (e = "%", i *= 100), i = d(i, {
					precision: n,
					unit: e
				});
			}
			m = `${s ? "," : " /"} ${i}`;
		}
		c = `${e}(${t.join(s ? ", " : " ")}${m})`;
	}
	return c;
}
var fr = new ie({
	id: "srgb-linear",
	name: "Linear sRGB",
	white: "D65",
	M: {
		toXYZ: [
			[
				.41239079926595934,
				.357584339383878,
				.1804807884018343
			],
			[
				.21263900587151027,
				.715168678767756,
				.07219231536073371
			],
			[
				.01933081871559182,
				.11919477979462598,
				.9505321522496607
			]
		],
		fromXYZ: [
			[
				3.2409699419045226,
				-1.537383177570094,
				-.4986107602930034
			],
			[
				-.9692436362808796,
				1.8759675015077202,
				.04155505740717559
			],
			[
				.05563007969699366,
				-.20397695888897652,
				1.0569715142428786
			]
		]
	}
}), pr = {
	aliceblue: [
		240 / 255,
		248 / 255,
		1
	],
	antiquewhite: [
		250 / 255,
		235 / 255,
		215 / 255
	],
	aqua: [
		0,
		1,
		1
	],
	aquamarine: [
		127 / 255,
		1,
		212 / 255
	],
	azure: [
		240 / 255,
		1,
		1
	],
	beige: [
		245 / 255,
		245 / 255,
		220 / 255
	],
	bisque: [
		1,
		228 / 255,
		196 / 255
	],
	black: [
		0,
		0,
		0
	],
	blanchedalmond: [
		1,
		235 / 255,
		205 / 255
	],
	blue: [
		0,
		0,
		1
	],
	blueviolet: [
		138 / 255,
		43 / 255,
		226 / 255
	],
	brown: [
		165 / 255,
		42 / 255,
		42 / 255
	],
	burlywood: [
		222 / 255,
		184 / 255,
		135 / 255
	],
	cadetblue: [
		95 / 255,
		158 / 255,
		160 / 255
	],
	chartreuse: [
		127 / 255,
		1,
		0
	],
	chocolate: [
		210 / 255,
		105 / 255,
		30 / 255
	],
	coral: [
		1,
		127 / 255,
		80 / 255
	],
	cornflowerblue: [
		100 / 255,
		149 / 255,
		237 / 255
	],
	cornsilk: [
		1,
		248 / 255,
		220 / 255
	],
	crimson: [
		220 / 255,
		20 / 255,
		60 / 255
	],
	cyan: [
		0,
		1,
		1
	],
	darkblue: [
		0,
		0,
		139 / 255
	],
	darkcyan: [
		0,
		139 / 255,
		139 / 255
	],
	darkgoldenrod: [
		184 / 255,
		134 / 255,
		11 / 255
	],
	darkgray: [
		169 / 255,
		169 / 255,
		169 / 255
	],
	darkgreen: [
		0,
		100 / 255,
		0
	],
	darkgrey: [
		169 / 255,
		169 / 255,
		169 / 255
	],
	darkkhaki: [
		189 / 255,
		183 / 255,
		107 / 255
	],
	darkmagenta: [
		139 / 255,
		0,
		139 / 255
	],
	darkolivegreen: [
		85 / 255,
		107 / 255,
		47 / 255
	],
	darkorange: [
		1,
		140 / 255,
		0
	],
	darkorchid: [
		153 / 255,
		50 / 255,
		204 / 255
	],
	darkred: [
		139 / 255,
		0,
		0
	],
	darksalmon: [
		233 / 255,
		150 / 255,
		122 / 255
	],
	darkseagreen: [
		143 / 255,
		188 / 255,
		143 / 255
	],
	darkslateblue: [
		72 / 255,
		61 / 255,
		139 / 255
	],
	darkslategray: [
		47 / 255,
		79 / 255,
		79 / 255
	],
	darkslategrey: [
		47 / 255,
		79 / 255,
		79 / 255
	],
	darkturquoise: [
		0,
		206 / 255,
		209 / 255
	],
	darkviolet: [
		148 / 255,
		0,
		211 / 255
	],
	deeppink: [
		1,
		20 / 255,
		147 / 255
	],
	deepskyblue: [
		0,
		191 / 255,
		1
	],
	dimgray: [
		105 / 255,
		105 / 255,
		105 / 255
	],
	dimgrey: [
		105 / 255,
		105 / 255,
		105 / 255
	],
	dodgerblue: [
		30 / 255,
		144 / 255,
		1
	],
	firebrick: [
		178 / 255,
		34 / 255,
		34 / 255
	],
	floralwhite: [
		1,
		250 / 255,
		240 / 255
	],
	forestgreen: [
		34 / 255,
		139 / 255,
		34 / 255
	],
	fuchsia: [
		1,
		0,
		1
	],
	gainsboro: [
		220 / 255,
		220 / 255,
		220 / 255
	],
	ghostwhite: [
		248 / 255,
		248 / 255,
		1
	],
	gold: [
		1,
		215 / 255,
		0
	],
	goldenrod: [
		218 / 255,
		165 / 255,
		32 / 255
	],
	gray: [
		128 / 255,
		128 / 255,
		128 / 255
	],
	green: [
		0,
		128 / 255,
		0
	],
	greenyellow: [
		173 / 255,
		1,
		47 / 255
	],
	grey: [
		128 / 255,
		128 / 255,
		128 / 255
	],
	honeydew: [
		240 / 255,
		1,
		240 / 255
	],
	hotpink: [
		1,
		105 / 255,
		180 / 255
	],
	indianred: [
		205 / 255,
		92 / 255,
		92 / 255
	],
	indigo: [
		75 / 255,
		0,
		130 / 255
	],
	ivory: [
		1,
		1,
		240 / 255
	],
	khaki: [
		240 / 255,
		230 / 255,
		140 / 255
	],
	lavender: [
		230 / 255,
		230 / 255,
		250 / 255
	],
	lavenderblush: [
		1,
		240 / 255,
		245 / 255
	],
	lawngreen: [
		124 / 255,
		252 / 255,
		0
	],
	lemonchiffon: [
		1,
		250 / 255,
		205 / 255
	],
	lightblue: [
		173 / 255,
		216 / 255,
		230 / 255
	],
	lightcoral: [
		240 / 255,
		128 / 255,
		128 / 255
	],
	lightcyan: [
		224 / 255,
		1,
		1
	],
	lightgoldenrodyellow: [
		250 / 255,
		250 / 255,
		210 / 255
	],
	lightgray: [
		211 / 255,
		211 / 255,
		211 / 255
	],
	lightgreen: [
		144 / 255,
		238 / 255,
		144 / 255
	],
	lightgrey: [
		211 / 255,
		211 / 255,
		211 / 255
	],
	lightpink: [
		1,
		182 / 255,
		193 / 255
	],
	lightsalmon: [
		1,
		160 / 255,
		122 / 255
	],
	lightseagreen: [
		32 / 255,
		178 / 255,
		170 / 255
	],
	lightskyblue: [
		135 / 255,
		206 / 255,
		250 / 255
	],
	lightslategray: [
		119 / 255,
		136 / 255,
		153 / 255
	],
	lightslategrey: [
		119 / 255,
		136 / 255,
		153 / 255
	],
	lightsteelblue: [
		176 / 255,
		196 / 255,
		222 / 255
	],
	lightyellow: [
		1,
		1,
		224 / 255
	],
	lime: [
		0,
		1,
		0
	],
	limegreen: [
		50 / 255,
		205 / 255,
		50 / 255
	],
	linen: [
		250 / 255,
		240 / 255,
		230 / 255
	],
	magenta: [
		1,
		0,
		1
	],
	maroon: [
		128 / 255,
		0,
		0
	],
	mediumaquamarine: [
		102 / 255,
		205 / 255,
		170 / 255
	],
	mediumblue: [
		0,
		0,
		205 / 255
	],
	mediumorchid: [
		186 / 255,
		85 / 255,
		211 / 255
	],
	mediumpurple: [
		147 / 255,
		112 / 255,
		219 / 255
	],
	mediumseagreen: [
		60 / 255,
		179 / 255,
		113 / 255
	],
	mediumslateblue: [
		123 / 255,
		104 / 255,
		238 / 255
	],
	mediumspringgreen: [
		0,
		250 / 255,
		154 / 255
	],
	mediumturquoise: [
		72 / 255,
		209 / 255,
		204 / 255
	],
	mediumvioletred: [
		199 / 255,
		21 / 255,
		133 / 255
	],
	midnightblue: [
		25 / 255,
		25 / 255,
		112 / 255
	],
	mintcream: [
		245 / 255,
		1,
		250 / 255
	],
	mistyrose: [
		1,
		228 / 255,
		225 / 255
	],
	moccasin: [
		1,
		228 / 255,
		181 / 255
	],
	navajowhite: [
		1,
		222 / 255,
		173 / 255
	],
	navy: [
		0,
		0,
		128 / 255
	],
	oldlace: [
		253 / 255,
		245 / 255,
		230 / 255
	],
	olive: [
		128 / 255,
		128 / 255,
		0
	],
	olivedrab: [
		107 / 255,
		142 / 255,
		35 / 255
	],
	orange: [
		1,
		165 / 255,
		0
	],
	orangered: [
		1,
		69 / 255,
		0
	],
	orchid: [
		218 / 255,
		112 / 255,
		214 / 255
	],
	palegoldenrod: [
		238 / 255,
		232 / 255,
		170 / 255
	],
	palegreen: [
		152 / 255,
		251 / 255,
		152 / 255
	],
	paleturquoise: [
		175 / 255,
		238 / 255,
		238 / 255
	],
	palevioletred: [
		219 / 255,
		112 / 255,
		147 / 255
	],
	papayawhip: [
		1,
		239 / 255,
		213 / 255
	],
	peachpuff: [
		1,
		218 / 255,
		185 / 255
	],
	peru: [
		205 / 255,
		133 / 255,
		63 / 255
	],
	pink: [
		1,
		192 / 255,
		203 / 255
	],
	plum: [
		221 / 255,
		160 / 255,
		221 / 255
	],
	powderblue: [
		176 / 255,
		224 / 255,
		230 / 255
	],
	purple: [
		128 / 255,
		0,
		128 / 255
	],
	rebeccapurple: [
		102 / 255,
		51 / 255,
		153 / 255
	],
	red: [
		1,
		0,
		0
	],
	rosybrown: [
		188 / 255,
		143 / 255,
		143 / 255
	],
	royalblue: [
		65 / 255,
		105 / 255,
		225 / 255
	],
	saddlebrown: [
		139 / 255,
		69 / 255,
		19 / 255
	],
	salmon: [
		250 / 255,
		128 / 255,
		114 / 255
	],
	sandybrown: [
		244 / 255,
		164 / 255,
		96 / 255
	],
	seagreen: [
		46 / 255,
		139 / 255,
		87 / 255
	],
	seashell: [
		1,
		245 / 255,
		238 / 255
	],
	sienna: [
		160 / 255,
		82 / 255,
		45 / 255
	],
	silver: [
		192 / 255,
		192 / 255,
		192 / 255
	],
	skyblue: [
		135 / 255,
		206 / 255,
		235 / 255
	],
	slateblue: [
		106 / 255,
		90 / 255,
		205 / 255
	],
	slategray: [
		112 / 255,
		128 / 255,
		144 / 255
	],
	slategrey: [
		112 / 255,
		128 / 255,
		144 / 255
	],
	snow: [
		1,
		250 / 255,
		250 / 255
	],
	springgreen: [
		0,
		1,
		127 / 255
	],
	steelblue: [
		70 / 255,
		130 / 255,
		180 / 255
	],
	tan: [
		210 / 255,
		180 / 255,
		140 / 255
	],
	teal: [
		0,
		128 / 255,
		128 / 255
	],
	thistle: [
		216 / 255,
		191 / 255,
		216 / 255
	],
	tomato: [
		1,
		99 / 255,
		71 / 255
	],
	turquoise: [
		64 / 255,
		224 / 255,
		208 / 255
	],
	violet: [
		238 / 255,
		130 / 255,
		238 / 255
	],
	wheat: [
		245 / 255,
		222 / 255,
		179 / 255
	],
	white: [
		1,
		1,
		1
	],
	whitesmoke: [
		245 / 255,
		245 / 255,
		245 / 255
	],
	yellow: [
		1,
		1,
		0
	],
	yellowgreen: [
		154 / 255,
		205 / 255,
		50 / 255
	]
}, mr = [
	,
	,
	,
].fill("<percentage> | <number>[0, 255]"), hr = [
	,
	,
	,
].fill("<number>[0, 255]"), X = new ie({
	id: "srgb",
	name: "sRGB",
	base: fr,
	linearGamut: fr,
	fromBase: (e) => e.map((e) => {
		let t = e < 0 ? -1 : 1, n = e * t;
		return n > .0031308 ? t * (1.055 * n ** (1 / 2.4) - .055) : 12.92 * e;
	}),
	toBase: (e) => e.map((e) => {
		let t = e < 0 ? -1 : 1, n = e * t;
		return n <= .04045 ? e / 12.92 : t * ((n + .055) / 1.055) ** 2.4;
	}),
	formats: {
		rgb: { coords: mr },
		rgb_number: {
			name: "rgb",
			commas: !0,
			coords: hr,
			alpha: !1
		},
		color: {},
		rgba: {
			coords: mr,
			commas: !0,
			alpha: !0
		},
		rgba_number: {
			name: "rgba",
			commas: !0,
			coords: hr
		},
		hex: {
			type: "custom",
			toGamut: !0,
			test: (e) => /^#(([a-f0-9]{2}){3,4}|[a-f0-9]{3,4})$/i.test(e),
			parse(e) {
				e.length <= 5 && (e = e.replace(/[a-f0-9]/gi, "$&$&"));
				let t = [];
				return e.replace(/[a-f0-9]{2}/gi, (e) => {
					t.push(parseInt(e, 16) / 255);
				}), {
					spaceId: "srgb",
					coords: t.slice(0, 3),
					alpha: t.slice(3)[0]
				};
			},
			serialize: (e, t, { collapse: n = !0, alpha: r } = {}) => {
				(r !== !1 && t < 1 || r === !0) && e.push(t), e = e.map((e) => Math.round(e * 255));
				let i = n && e.every((e) => e % 17 == 0);
				return "#" + e.map((e) => i ? (e / 17).toString(16) : e.toString(16).padStart(2, "0")).join("");
			}
		},
		keyword: {
			type: "custom",
			test: (e) => /^[a-z]+$/i.test(e),
			parse(e) {
				e = e.toLowerCase();
				let t = {
					spaceId: "srgb",
					coords: null,
					alpha: 1
				};
				if (e === "transparent" ? (t.coords = pr.black, t.alpha = 0) : t.coords = pr[e], t.coords) return t;
			}
		}
	}
});
function gr(e) {
	return be(e, [I, "y"]);
}
function _r(e, t) {
	e = N(e), t = N(t);
	let n = Math.max(gr(e), 0), r = Math.max(gr(t), 0);
	return r > n && ([n, r] = [r, n]), (n + .05) / (r + .05);
}
var vr = !1;
function yr() {
	vr ||= (F.register(X), F.register(U), !0);
}
function br(e) {
	return yr(), {
		spaceId: "oklch",
		coords: [
			e.l,
			e.c,
			e.h
		],
		alpha: e.alpha ?? 1
	};
}
function xr(e) {
	yr();
	let t = H(ee(e), U), [n, r, i] = t.coords;
	return {
		l: n ?? 0,
		c: r ?? 0,
		h: i ?? 0,
		alpha: t.alpha ?? 1
	};
}
function Sr(e) {
	return yr(), dr(br(e)).replace(/ ([0-9.]+)(\)| \/)/, " $1deg$2").replace(/\/ ([0-9.]+)\)/, (e, t) => `/ ${Number((Number(t) * 100).toFixed(2))}%)`);
}
function Cr(e) {
	return yr(), dr(H(br(e), X), { format: "hex" });
}
function wr(e) {
	return yr(), !!V(br(e), X);
}
function Tr(e) {
	if (wr(e)) return e;
	let t = 0, n = e.c;
	for (let r = 0; r < 24; r++) {
		let r = (t + n) / 2;
		wr({
			...e,
			c: r
		}) ? t = r : n = r;
	}
	return {
		l: Number(e.l.toFixed(4)),
		c: Number((Math.floor(t * 1e4) / 1e4).toFixed(4)),
		h: Number(e.h.toFixed(2)),
		alpha: e.alpha ?? 1
	};
}
var Er = !1;
function Dr() {
	Er ||= (F.register(X), F.register(U), !0);
}
function Or(e) {
	let t = xr(e);
	if (t.alpha !== 1) throw RangeError("Contrast requires opaque colors");
	return t;
}
function kr(e) {
	return {
		hex: Ar(e, "hex"),
		oklch: Ar(e, "oklch"),
		rgb: Ar(e, "rgb"),
		alpha: xr(e).alpha ?? 1
	};
}
function Ar(e, t = "hex") {
	if (t !== "hex" && t !== "oklch" && t !== "rgb") throw RangeError(`Unknown color format: ${String(t)}`);
	let n = xr(e);
	return t === "hex" ? Cr(n) : t === "oklch" ? Sr(n) : dr(H({
		spaceId: "oklch",
		coords: [
			n.l,
			n.c,
			n.h
		],
		alpha: n.alpha ?? 1
	}, X), { format: "rgb" });
}
function jr(e, t) {
	let n = e.toFixed(t);
	return n.includes(".") && (n = n.replace(/0+$/, "").replace(/\.$/, "")), Number(n) === 0 && (n = "0"), n;
}
function Mr(e, t = "hex") {
	if (t !== "hex" && t !== "oklch" && t !== "rgb") throw RangeError(`Unknown color format: ${String(t)}`);
	let n = xr(e), r = n.alpha ?? 1, i = r < 1 ? ` / ${jr(r * 100, 1)}%` : "";
	if (t === "hex") return Cr(n).toUpperCase();
	if (t === "rgb") {
		let [e, t, a] = H({
			spaceId: "oklch",
			coords: [
				n.l,
				n.c,
				n.h
			],
			alpha: r
		}, X).coords, o = (e) => Math.min(255, Math.max(0, Math.round(e * 255)));
		return `${o(e)} ${o(t)} ${o(a)}${i}`;
	}
	let a = jr(n.l * 100, 1), o = jr(n.c, 3), s = n.c < 5e-4 ? 0 : (n.h % 360 + 360) % 360;
	return jr(s, 1) === "360" && (s = 0), `${a}% ${o} ${jr(s, 1)}°${i}`;
}
function Nr(e, t) {
	Dr();
	let n = Or(e), r = Or(t), i = _r({
		spaceId: "oklch",
		coords: [
			n.l,
			n.c,
			n.h
		],
		alpha: 1
	}, {
		spaceId: "oklch",
		coords: [
			r.l,
			r.c,
			r.h
		],
		alpha: 1
	});
	return {
		ratio: i,
		aa: i >= 4.5,
		aaa: i >= 7
	};
}
var Pr = [
	50,
	100,
	200,
	300,
	400,
	500,
	600,
	700,
	800,
	900,
	950
];
function Fr(e) {
	return Dr(), {
		spaceId: "oklch",
		coords: [
			e.l,
			e.c,
			e.h
		],
		alpha: e.alpha ?? 1
	};
}
function Ir(e) {
	return Dr(), !!V(Fr(e), X);
}
function Lr(e, t) {
	let { lightnessMin: n, lightnessMax: r, clampSrgb: i, baseStep: a = 500 } = t, o = (e, t) => {
		if (typeof e != "number" || !Number.isFinite(e)) throw RangeError(`${t} must be a finite number`);
	};
	if (o(e.l, "anchor.l"), o(e.c, "anchor.c"), o(e.h, "anchor.h"), o(e.alpha ?? 1, "anchor.alpha"), e.l < 0 || e.l > 1) throw RangeError("anchor.l must be between 0 and 1");
	if (e.c < 0) throw RangeError("anchor.c must be >= 0");
	let s = e.alpha ?? 1;
	if (s < 0 || s > 1) throw RangeError("anchor.alpha must be between 0 and 1");
	if (o(n, "lightnessMin"), o(r, "lightnessMax"), n < 0 || r > 1) throw RangeError("lightness endpoints must be between 0 and 1");
	if (!(n < e.l && e.l < r)) throw RangeError("lightnessMin must be below anchor.l and lightnessMax above it");
	if (!Pr.includes(a)) throw RangeError(`baseStep must be an interior ramp step, not ${a}`);
	if (a === 50 || a === 950) throw RangeError(`Boundary base step ${a} is unsupported for anchored ramps`);
	let c = (e.h % 360 + 360) % 360, l = Pr.indexOf(a);
	return Pr.map((t, a) => {
		let o;
		o = a <= l ? a === l ? e.l : e.l + (r - e.l) * (l - a) / l : e.l - (e.l - n) * (a - l) / (Pr.length - 1 - l);
		let u = {
			l: o,
			c: e.c,
			h: c,
			alpha: s
		}, d = i ? Tr(u) : { ...u }, f = i ? d : u;
		return {
			step: t,
			source: u,
			effective: d,
			css: Sr(f),
			hex: Cr(f).toUpperCase(),
			clamped: d.c < u.c - 1e-9,
			inSrgb: Ir(f)
		};
	});
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/grid-guides.js
function Rr(e, t, n) {
	if (!Number.isFinite(e) || e <= 0 || !Number.isInteger(t) || t < 1 || !Number.isFinite(n) || n < 0) throw RangeError("Grid geometry requires a positive width, at least one column, and a nonnegative gutter");
	let r = (e - (t - 1) * n) / t;
	if (r <= 0) throw RangeError("Grid columns and gutters exceed the overall width");
	return {
		overallWidth: e,
		columns: t,
		columnWidth: r,
		gutterWidth: n
	};
}
var zr = /* @__PURE__ */ new WeakMap(), Br = /* @__PURE__ */ new WeakMap();
function Vr(e) {
	if (!e || e.getBoundingClientRect().width === 0) return null;
	let t = getComputedStyle(e);
	if (!["grid", "inline-grid"].includes(t.display)) return null;
	let n = t.gridTemplateColumns.replace(/\[[^\]]*\]/g, "").trim().split(/\s+/).filter((e) => /^\d*\.?\d+px$/.test(e)).map(Number.parseFloat);
	if (!n.length) return null;
	let r = e.getBoundingClientRect().width - (Number.parseFloat(t.paddingLeft) || 0) - (Number.parseFloat(t.paddingRight) || 0) - (Number.parseFloat(t.borderLeftWidth) || 0) - (Number.parseFloat(t.borderRightWidth) || 0), i = t.columnGap, a = i.endsWith("%") ? r * Number.parseFloat(i) / 100 : Number.parseFloat(i) || 0;
	try {
		Rr(r, n.length, a);
	} catch {
		return null;
	}
	return {
		width: r,
		gutter: a,
		tracks: n
	};
}
function Hr(e, t) {
	e.replaceChildren();
	let n = 0;
	t.tracks.forEach((r) => {
		let i = document.createElement("span");
		if (i.className = "workbench-grid-guide-column", i.style.left = `${n}px`, i.style.width = `${r}px`, e.append(i), n += r, n < t.width && t.gutter > 0) {
			let r = document.createElement("span");
			r.className = "workbench-grid-guide-gutter", r.style.left = `${n}px`, r.style.width = `${t.gutter}px`, e.append(r), n += t.gutter;
		}
	});
}
function Ur(e, t) {
	t.overlay.remove(), t.position !== null && e.style.position === "relative" && (t.position ? e.style.setProperty("position", t.position, t.priority) : e.style.removeProperty("position"));
}
function Wr(e, t) {
	let n = zr.get(e);
	if (n && (Ur(e, n), zr.delete(e)), !t) return null;
	let r = Vr(e);
	if (!r) return null;
	let i = getComputedStyle(e), a = i.position === "static" ? e.style.getPropertyValue("position") : null, o = e.style.getPropertyPriority("position");
	a !== null && (e.style.position = "relative");
	let s = document.createElement("div");
	return s.className = "workbench-grid-guides", s.dataset.gridGuideOverlay = "", s.setAttribute("aria-hidden", "true"), s.style.insetInlineStart = i.paddingLeft, s.style.top = i.paddingTop, s.style.width = `${r.width}px`, s.style.height = `${Math.max(0, e.clientHeight - (Number.parseFloat(i.paddingTop) || 0) - (Number.parseFloat(i.paddingBottom) || 0))}px`, Hr(s, r), e.append(s), zr.set(e, {
		overlay: s,
		position: a,
		priority: o
	}), r;
}
function Gr(e, t) {
	let n = Br.get(e);
	if (n && (Ur(e, n), Br.delete(e)), !t) return {
		available: !1,
		grids: 0
	};
	let r = [...e.querySelectorAll("[data-page-grid]")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => ({
		region: e,
		geometry: Vr(e)
	})).filter((e) => e.geometry);
	if (!r.length) return {
		available: !1,
		grids: 0,
		reason: "no visible measurable page-grid regions"
	};
	let i = getComputedStyle(e), a = e.getBoundingClientRect(), o = (Number.parseFloat(i.paddingLeft) || 0) + (Number.parseFloat(i.borderLeftWidth) || 0), s = r[0], c = getComputedStyle(s.region), l = s.region.getBoundingClientRect().left - a.left + (Number.parseFloat(c.paddingLeft) || 0) + (Number.parseFloat(c.borderLeftWidth) || 0) - o, u = (e, t) => Math.abs(e - t) <= 1;
	if (!r.every(({ region: e, geometry: t }) => {
		let n = getComputedStyle(e), r = e.getBoundingClientRect().left - a.left + (Number.parseFloat(n.paddingLeft) || 0) + (Number.parseFloat(n.borderLeftWidth) || 0) - o;
		return u(r, l) && u(t.width, s.geometry.width) && u(t.gutter, s.geometry.gutter) && t.tracks.length === s.geometry.tracks.length && t.tracks.every((e, t) => u(e, s.geometry.tracks[t]));
	})) return {
		available: !1,
		grids: r.length,
		reason: "page-grid regions disagree"
	};
	let d = {
		width: s.geometry.width,
		gutter: s.geometry.gutter,
		tracks: s.geometry.tracks
	}, f = i.position === "static" ? e.style.getPropertyValue("position") : null, p = e.style.getPropertyPriority("position");
	f !== null && (e.style.position = "relative");
	let m = document.createElement("div");
	return m.className = "workbench-grid-guides workbench-page-grid-guides", m.dataset.pageGridGuideOverlay = "", m.setAttribute("aria-hidden", "true"), m.style.left = `${l}px`, m.style.top = "0px", m.style.width = `${d.width}px`, m.style.height = `${e.scrollHeight}px`, Hr(m, d), e.append(m), Br.set(e, {
		overlay: m,
		position: f,
		priority: p
	}), {
		available: !0,
		grids: r.length,
		geometry: d
	};
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/icons.js
var Kr = {
	minus: "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M5 12h14\"/>",
	menu: "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M4 5h16M4 12h16M4 19h16\"/>",
	"panel-left-close": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18m7-6l-3-3l3-3\"/></g>",
	"panel-left-open": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18m5-12l3 3l-3 3\"/></g>",
	home: "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/></g>",
	search: "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><path d=\"m21 21l-4.34-4.34\"/><circle cx=\"11\" cy=\"11\" r=\"8\"/></g>",
	user: "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><path d=\"M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2\"/><circle cx=\"12\" cy=\"7\" r=\"4\"/></g>",
	moon: "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401\"/>",
	sun: "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41\"/></g>",
	tag: "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><path d=\"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z\"/><circle cx=\"7.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/></g>",
	"trash-2": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\"/>",
	pencil: "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497zM15 5l4 4\"/>",
	"arrow-right": "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M5 12h14m-7-7l7 7l-7 7\"/>",
	check: "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M20 6L9 17l-5-5\"/>",
	x: "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M18 6L6 18M6 6l12 12\"/>",
	"grid-3x3": "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18M3 15h18M9 3v18m6-18v18\"/></g>",
	maximize: "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3\"/>",
	minimize: "<path fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\" d=\"M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3m8 0v-3a2 2 0 0 1 2-2h3\"/>",
	monitor: "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><path d=\"M8 21h8m-4-4v4\"/></g>",
	tablet: "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/></g>",
	smartphone: "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/></g>",
	copy: "<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/></g>"
};
function Z(e, { label: t } = {}) {
	if (!Object.hasOwn(Kr, e)) throw Error(`Unknown local Lucide icon: ${e}`);
	let n = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	return n.setAttribute("viewBox", "0 0 24 24"), n.setAttribute("width", "24"), n.setAttribute("height", "24"), n.setAttribute("focusable", "false"), n.classList.add("sample-icon"), t ? (n.setAttribute("role", "img"), n.setAttribute("aria-label", t)) : n.setAttribute("aria-hidden", "true"), n.innerHTML = Kr[e], n;
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/inspector.js
var qr = "--sandbox-semantic-color-", Jr = [
	[
		"canvas",
		"Canvas",
		"Page ground"
	],
	[
		"surface",
		"Surface",
		"Cards and surfaces"
	],
	[
		"text",
		"Text",
		"Primary text"
	],
	[
		"muted",
		"Muted",
		"Secondary text"
	],
	[
		"border",
		"Border",
		"Dividers and outlines"
	],
	[
		"action",
		"Action",
		"Actions and highlights"
	],
	[
		"on-action",
		"On action",
		"Action labels"
	],
	[
		"selected",
		"Selected",
		"Selected controls"
	],
	[
		"on-selected",
		"On selected",
		"Selected control labels"
	],
	[
		"focus",
		"Focus",
		"Keyboard focus"
	],
	[
		"success",
		"Success",
		"Success feedback"
	],
	[
		"warning",
		"Warning",
		"Warning feedback"
	],
	[
		"error",
		"Error",
		"Error feedback"
	],
	[
		"info",
		"Info",
		"Informational feedback"
	],
	[
		"help-text",
		"Help text",
		"Help and hint text"
	],
	[
		"feedback-error-text",
		"Error text",
		"Error messages and invalid text"
	],
	[
		"feedback-success-text",
		"Success text",
		"Valid local validation text"
	],
	[
		"feedback-info-text",
		"Info text",
		"Informational text"
	],
	[
		"field-border",
		"Field border",
		"Enabled field boundary"
	],
	[
		"disabled-bg",
		"Disabled bg",
		"Disabled control surface (inactive, exempt)"
	],
	[
		"disabled-border",
		"Disabled border",
		"Disabled control boundary (inactive, exempt)"
	],
	[
		"disabled-text",
		"Disabled text",
		"Disabled control text (inactive, exempt)"
	],
	[
		"readonly-bg",
		"Read-only bg",
		"Read-only control surface"
	],
	[
		"readonly-border",
		"Read-only border",
		"Read-only control boundary"
	],
	[
		"readonly-text",
		"Read-only text",
		"Read-only control text"
	]
].map(([e, t, n]) => ({
	token: qr + e,
	label: t,
	usedFor: n,
	evidence: "Proposed",
	kind: [
		"success",
		"warning",
		"error",
		"info"
	].includes(e) ? "feedback" : "regular"
}));
function Yr({ root: e, model: t, session: n, copy: r } = {}) {
	if (!e) throw Error("mountInspector requires a root element");
	if (!t || typeof t.definitions != "function") throw Error("mountInspector requires a token model");
	if (!n) throw Error("mountInspector requires a trial session");
	let i = e.ownerDocument ?? document, a = [], o = [], s = !1;
	function c(t) {
		return getComputedStyle(e).getPropertyValue(t).trim();
	}
	function l() {
		let e = new Map(t.definitions());
		for (let [t, r] of n.overrides()) e.set(t, r);
		return e;
	}
	function u(e, n = /* @__PURE__ */ new Set()) {
		if (n.has(e)) throw Error(`Cyclic alias: ${e}`);
		n.add(e);
		let r = t.token(e);
		if (!r) throw Error(`Missing declaration: ${e}`);
		if (r.path.startsWith("primitive.")) {
			if (typeof r.$value == "string" && /^\{/.test(r.$value)) throw Error(`Primitive is not a literal: ${e}`);
			return e;
		}
		let i = r.$value;
		if (typeof i != "string") throw Error(`Invalid alias: ${e}`);
		let a = /^\{([^}]+)\}$/.exec(i.trim());
		if (!a) throw Error(`Invalid alias: ${e}`);
		let o = a[1], s = `--sandbox-${o.replaceAll(".", "-")}`;
		if (typeof t.entryForPath == "function") {
			let e = t.entryForPath(o);
			if (!e) throw Error(`Missing declaration: ${o}`);
			s = e.cssName;
		}
		return u(s, n);
	}
	function d(e, t) {
		let n = Ar(e, t);
		return /^#[0-9a-fA-F]{3,8}$/.test(n) ? n.toUpperCase() : n;
	}
	function f(e) {
		let t = i.createElement("code");
		return t.className = "technical-chip", t.textContent = e, t;
	}
	function p(e) {
		let t = i.createElement("td");
		return t.append(f(e)), t;
	}
	function m(t) {
		let n = e?.dataset?.[`rampBase${t.charAt(0).toUpperCase()}${t.slice(1)}`];
		if (n === void 0 || n === "") return {
			base: 500,
			error: ""
		};
		let r = Number(n);
		return !Number.isInteger(r) || ![
			50,
			100,
			200,
			300,
			400,
			500,
			600,
			700,
			800,
			900,
			950
		].includes(r) ? {
			base: null,
			error: `Invalid recorded base step ${n} for family ${t}; no step highlighted`
		} : {
			base: r,
			error: ""
		};
	}
	function h(e) {
		let t = i.createElement("td"), n = i.createElement("span"), r = e == null ? "unavailable" : e ? "pass" : "fail";
		return n.className = `result-badge result-${r}`, n.append(Z(e == null ? "minus" : e ? "check" : "x"), i.createTextNode(r.toUpperCase())), t.append(n), t;
	}
	function g(e) {
		let t = i.createElement("span");
		return t.className = "evidence-badge", t.textContent = e, t;
	}
	function _(e) {
		let t = i.createElement("td");
		return t.textContent = e, t;
	}
	function v(e) {
		let t = i.createElement("span");
		return t.className = e && !e.error ? "palette-swatch" : "palette-unavailable", t.setAttribute("aria-hidden", "true"), e && !e.error && (t.style.background = e.value), t;
	}
	async function y(e, t) {
		if (typeof r == "function") return r(e, t);
		let n = i.querySelector("#copy-status");
		try {
			if (!navigator.clipboard?.writeText) throw Error("Clipboard unavailable");
			await navigator.clipboard.writeText(e), n && (n.textContent = t);
		} catch (e) {
			return n && (n.textContent = `Copy failed: ${e.message}`), !1;
		}
		return !0;
	}
	function b(e) {
		i.querySelector("#color-errors").textContent = e;
	}
	function x() {
		let e = i.querySelector("#color-format")?.value;
		return e === "oklch" || e === "rgb" ? e : "hex";
	}
	function S() {
		let e = i.querySelector("#spacing-scale-rows");
		if (e && !e.dataset.built) {
			e.dataset.built = "true";
			for (let t = 1; t <= 64; t += 1) {
				let n = `--sandbox-semantic-spacing-${t}`, r = i.createElement("tr"), a = i.createElement("td");
				a.append(f(`spacing-${t}`));
				let o = i.createElement("td");
				o.dataset.spaceFor = n, o.textContent = "-";
				let s = i.createElement("td"), c = i.createElement("span");
				c.className = "space-bar", c.dataset.spaceBar = n, s.append(c), r.append(a, o, s), e.append(r);
			}
		}
		for (let e of i.querySelectorAll("[data-space-for]")) {
			let t = c(e.dataset.spaceFor);
			e.replaceChildren(t ? f(t) : i.createTextNode(`Missing token: ${e.dataset.spaceFor}`));
		}
		for (let e of i.querySelectorAll("[data-space-bar]")) {
			let t = c(e.dataset.spaceBar);
			e.style.width = t, e.style.display = t ? "" : "none";
		}
		let t = i.querySelector(".spacing-icon-control");
		t && (i.querySelector("#spacing-micro-readout").textContent = `Icon gap ${getComputedStyle(t).columnGap}; field gap ${c("--sandbox-semantic-micro-field-gap")}; control inset ${c("--sandbox-semantic-micro-control-inset-block")} / ${c("--sandbox-semantic-micro-control-inset-inline")}`);
		let n = i.querySelector("#spacing-macro");
		if (n && n.children.length >= 2) {
			let e = n.children, t = e[1].getBoundingClientRect().top - e[0].getBoundingClientRect().bottom;
			i.querySelector("#spacing-macro-readout").textContent = `Section gap ${O(t)}; container gutter ${getComputedStyle(n).paddingLeft}; declared ${c("--sandbox-semantic-macro-section-gap")} / ${c("--sandbox-semantic-macro-container-gutter")}`;
		}
	}
	function C() {
		for (let e of i.querySelectorAll("[data-type-for]")) {
			let t = getComputedStyle(i.querySelector(e.dataset.typeFor)), n = t.fontFamily.split(",")[0].replaceAll("\"", "").replaceAll("'", "").trim();
			e.replaceChildren(f(n), i.createTextNode(" "), f(t.fontWeight));
		}
		let e = l();
		for (let n of i.querySelectorAll("[data-size-for]")) {
			let r = getComputedStyle(i.querySelector(n.dataset.sizeFor));
			n.replaceChildren(f(r.fontSize), i.createTextNode(" / "), f(r.lineHeight));
			let a = `--sandbox-semantic-size-${i.querySelector(n.dataset.sizeFor).id.replace("sample-", "")}`;
			n.parentElement.firstElementChild.replaceChildren(e.has(a) || t.token(a) ? f(a) : i.createTextNode("Unavailable"));
		}
	}
	function w() {
		b("");
		let t = x(), r = i.querySelector("#colors");
		r && (r.dataset.colorFormat = t);
		let o = getComputedStyle(e), s = "", c;
		try {
			if (c = l(), !c.size) throw Error("Token model contains no active declarations");
		} catch (e) {
			c = /* @__PURE__ */ new Map(), s = e.message;
		}
		let f = new Set(Jr.map((e) => e.token));
		for (let e of c.keys()) e.startsWith(qr) && f.add(e);
		a = [...f].map((e) => {
			let r = Jr.find((t) => t.token === e), i = e.slice(25), a = {
				token: e,
				label: i.replaceAll("-", " "),
				usedFor: "Consumer-defined",
				evidence: "Unknown",
				kind: /^(success|warning|error|danger|info|help)$/.test(i) ? "feedback" : "regular",
				...r,
				value: o.getPropertyValue(e).trim()
			};
			n.overrides().has(e) && (a.evidence = "Session trial — not saved");
			try {
				if (s) throw Error(s);
				if (a.alias = u(e), !a.value || !window.CSS.supports("color", a.value)) throw Error("Missing or invalid color");
				a.formatted = d(a.value, t);
			} catch (t) {
				a.error = `Unavailable: ${e} (${t.message})`;
			}
			return a;
		});
		let m = i.querySelector("#color-role-rows");
		m.replaceChildren();
		for (let e of a) {
			let t = i.createElement("tr"), n = i.createElement("td");
			e.error ? n.textContent = "Unavailable" : n.append(v(e));
			let r = i.createElement("td");
			r.append(g(e.evidence)), t.append(_(e.label), p(e.token), e.error ? _(e.error) : p(e.alias), n, e.error ? _(e.error) : p(e.formatted), _(e.usedFor), r), m.append(t);
		}
		b(a.filter((e) => e.error).map((e) => e.error).join("; ")), T(c), E(), D();
	}
	function T(t = l()) {
		let n = i.querySelector("#color-ramps"), r = i.querySelector("#color-singletons"), a = getComputedStyle(e), s = x(), c = Number(i.querySelector("#ramp-steps").value), f = c === 5 ? [
			100,
			300,
			500,
			700,
			900
		] : c === 9 ? [
			100,
			200,
			300,
			400,
			500,
			600,
			700,
			800,
			900
		] : [
			50,
			100,
			200,
			300,
			400,
			500,
			600,
			700,
			800,
			900,
			950
		];
		if (n.replaceChildren(), s === "rgb" || s === "oklch") {
			let e = i.createElement("p");
			e.className = "ramp-format-caption", e.textContent = s === "rgb" ? "RGB · R G B (0–255)" : "OKLCH · L% C H°", n.append(e);
		}
		r.replaceChildren(), o = [];
		let h = /* @__PURE__ */ new Map();
		for (let e of t.keys()) {
			if (!e.startsWith("--sandbox-primitive-color-")) continue;
			let t = a.getPropertyValue(e).trim(), n = {
				token: e,
				value: t
			};
			try {
				if (u(e), !t || !window.CSS.supports("color", t)) throw Error("Invalid color");
				n.formatted = d(t, s);
			} catch (e) {
				n.error = `Unavailable: ${e.message}`;
			}
			o.push(n);
			let c = /^(.*)-(\d+)$/.exec(e.slice(26));
			if (c && [
				50,
				100,
				200,
				300,
				400,
				500,
				600,
				700,
				800,
				900,
				950
			].includes(Number(c[2]))) n.step = Number(c[2]), h.has(c[1]) || h.set(c[1], []), h.get(c[1]).push(n);
			else {
				let t = i.createElement("tr"), a = i.createElement("td");
				a.append(v(n)), t.append(p(e), a, n.error ? _(n.error) : p(n.formatted)), r.append(t);
			}
		}
		let g = [];
		for (let [e, t] of h) {
			let r = i.createElement("section"), a = i.createElement("h4");
			a.textContent = e;
			let { base: o, error: c } = m(e);
			c && g.push(c);
			let l = i.createElement("div");
			l.className = "ramp-scroll", l.tabIndex = 0, l.setAttribute("role", "region"), l.setAttribute("aria-label", `${e} stored primitive family`);
			let u = i.createElement("div");
			u.className = "ramp-grid";
			let d = t.filter((e) => f.includes(e.step) || e.step === o).sort((e, t) => e.step - t.step);
			u.style.setProperty("--ramp-steps", String(d.length));
			for (let t of d) {
				let n = i.createElement("div");
				n.className = "ramp-stop", o !== null && t.step === o && n.classList.add("ramp-base");
				let r = i.createElement("div");
				r.className = "ramp-chip", t.error || (r.style.background = t.value);
				let a = i.createElement("span");
				a.className = "ramp-step", a.textContent = String(t.step);
				let c = i.createElement("span");
				c.className = "ramp-value";
				let l = t.error || t.formatted, d = l;
				if (!t.error && s !== "hex") try {
					d = Mr(t.value, s);
				} catch {
					d = l;
				}
				c.textContent = d, c.title = l;
				let f = i.createElement("button");
				f.type = "button", f.className = "ramp-copy", f.append(Z("copy"));
				let p = `Copy ${e} ${t.step} ${s}`;
				f.setAttribute("aria-label", p), t.error ? (f.disabled = !0, f.title = `Unavailable: ${t.error}`) : (f.title = p, f.addEventListener("click", () => y(l, `Copied ${e} ${t.step} ${s}`))), n.append(r, a, c, f), u.append(n);
			}
			l.append(u), r.append(a, l), n.append(r);
		}
		if (g.length) {
			let e = i.querySelector("#color-errors").textContent;
			b([e, ...g].filter(Boolean).join("; "));
		}
	}
	function E() {
		let e = i.querySelector("#color-practical");
		e.replaceChildren();
		for (let [t, n, r] of [
			[
				"Text / canvas",
				"text",
				"canvas"
			],
			[
				"Text / surface",
				"text",
				"surface"
			],
			[
				"Action",
				"on-action",
				"action"
			],
			[
				"Success",
				"on-success",
				"success"
			],
			[
				"Warning",
				"on-warning",
				"warning"
			],
			[
				"Error",
				"on-error",
				"error"
			],
			[
				"Info",
				"on-info",
				"info"
			]
		]) {
			let o = a.find((e) => e.token === qr + n), s = a.find((e) => e.token === qr + r);
			if (!s) continue;
			let c = i.createElement("div");
			c.className = "practical-color", c.append(v(s), i.createTextNode(t)), o && !o.error && !s.error ? (c.style.color = o.value, c.style.background = s.value, c.append(i.createTextNode(" · actual foreground / background"))) : c.append(i.createTextNode(" · foreground unspecified; no passing pair assumed")), e.append(c);
		}
	}
	function D() {
		let e = i.querySelector("#contrast-rows");
		e.replaceChildren();
		let t = (e) => a.find((t) => t.token === qr + e), n = [
			[
				"Body text",
				"text",
				"canvas"
			],
			[
				"Surface text",
				"text",
				"surface"
			],
			[
				"Muted text",
				"muted",
				"canvas"
			],
			[
				"Action label",
				"on-action",
				"action"
			],
			[
				"Selected label",
				"on-selected",
				"selected"
			],
			[
				"Help text",
				"help-text",
				"canvas"
			],
			[
				"Error text",
				"feedback-error-text",
				"surface"
			],
			[
				"Success text",
				"feedback-success-text",
				"surface"
			],
			[
				"Info text",
				"feedback-info-text",
				"surface"
			],
			[
				"Read-only text",
				"readonly-text",
				"readonly-bg"
			],
			[
				"Disabled text (inactive, exempt)",
				"disabled-text",
				"disabled-bg"
			]
		];
		t("on-dark") && t("dark") && n.push([
			"Dark surface text",
			"on-dark",
			"dark"
		]);
		let r = [];
		for (let e of [
			"success",
			"warning",
			"error",
			"danger",
			"info",
			"help"
		]) t(e) && (t(`on-${e}`) ? n.push([
			`${e} label`,
			`on-${e}`,
			e
		]) : r.push(e));
		i.querySelector("#contrast-feedback-note").textContent = r.length ? `Feedback text roles unspecified: ${r.join(", ")}. No text contrast pair is assumed.` : "";
		for (let [r, a, o] of n) {
			let n = t(a), s = t(o), c = i.createElement("tr");
			c.append(_(r));
			for (let [e, t] of [[n, a], [s, o]]) {
				let n = i.createElement("td");
				n.append(v(e), i.createTextNode(`${e?.label || t} · `), e?.formatted ? f(e.formatted) : i.createTextNode("Unavailable")), c.append(n);
			}
			let l = _("Unavailable");
			l.className = "contrast-sample";
			try {
				if (!n || !s || n.error || s.error) throw Error("Missing or invalid color token");
				let e = Nr(n.value, s.value);
				l.textContent = "Aa · Sample text", l.style.color = n.value, l.style.background = s.value, c.append(l, _(`${e.ratio.toFixed(2)}:1`), h(e.aa), h(e.aaa));
			} catch (e) {
				c.append(l, _(`Unavailable: ${e.message}`), h(null), h(null));
			}
			e.append(c);
		}
	}
	function O(e) {
		let t = Number.isInteger(e);
		return `${t ? "" : "≈ "}${t ? String(e) : e.toFixed(2)}px`;
	}
	function k() {
		let e = (e) => e.trim().replace(/^['"]|['"]$/g, ""), t = e(c("--sandbox-semantic-page-grid-system")), n = e(c("--sandbox-semantic-page-grid-reference"));
		return t ? `${t}${n ? ` · ${n}` : ""}` : "Grid system unspecified";
	}
	function A() {
		let e = i.querySelector("#grid-identity");
		e && (e.textContent = k());
		let t = i.querySelector("#grid-measurements tbody");
		t.replaceChildren();
		for (let e of i.querySelectorAll("[data-grid-specimen]")) {
			Wr(e, i.querySelector("#grid-guides-toggle").getAttribute("aria-pressed") === "true");
			let n = Vr(e);
			if (!n) continue;
			let { width: r, gutter: a, tracks: o } = n, s = Math.min(...o), c = Math.max(...o), l = i.createElement("tr");
			l.append(_(e.dataset.gridName || "Grid"), p(O(r)), p(String(o.length)), p(s === c ? O(c) : `${O(s)} – ${O(c)}`), p(O(a))), t.append(l);
		}
	}
	function ee() {
		let e = i.querySelector("#system-overview");
		if (!e) return;
		let t = getComputedStyle(i.querySelector("#sample-display")), n = getComputedStyle(i.querySelector("#sample-body"));
		for (let r of e.querySelectorAll("[data-overview-type]")) {
			let e = r.dataset.overviewType === "body" ? n : t;
			r.style.fontFamily = e.fontFamily, r.style.fontWeight = e.fontWeight;
		}
		e.querySelector("[data-overview-font]").replaceChildren(f(t.fontFamily), i.createTextNode(" · "), f(t.fontWeight), i.createTextNode(" / Body "), f(n.fontFamily), i.createTextNode(" · "), f(n.fontWeight));
		let r = e.querySelector("#overview-primitive-palette");
		r.replaceChildren();
		for (let e of [
			"brand",
			"neutral",
			"success"
		]) {
			let t = o.filter((t) => t.token.startsWith(`--sandbox-primitive-color-${e}-`)), n = i.createElement("div");
			n.className = "overview-family";
			let a = i.createElement("p"), { base: s } = m(e);
			a.textContent = `${e} · ${t.find((e) => e.step === s)?.formatted || "Unavailable"}`;
			let c = i.createElement("div");
			c.className = "overview-mini-ramp";
			for (let e of [...t].sort((e, t) => e.step - t.step)) {
				let t = i.createElement("span");
				e.error || (t.style.background = e.value), s !== null && e.step === s && t.classList.add("ramp-base"), t.title = `${e.step}: ${e.formatted || e.error}`, c.append(t);
			}
			n.append(a, c), r.append(n);
		}
		let s = a.find((e) => e.token === qr + "canvas"), c = i.createElement("p");
		c.append(v(s), i.createTextNode("Canvas · "), s?.formatted ? f(s.formatted) : i.createTextNode("Unavailable")), r.append(c);
	}
	let j = () => w(), M = () => {
		w(), ee();
	}, te = (e) => {
		let t = e.currentTarget;
		t.setAttribute("aria-pressed", String(t.getAttribute("aria-pressed") !== "true")), A();
	}, ne, N = () => {
		clearTimeout(ne), ne = setTimeout(P, 100);
	};
	i.querySelector("#ramp-steps")?.addEventListener("change", j), i.querySelector("#color-format")?.addEventListener("change", M), i.querySelector("#grid-guides-toggle")?.addEventListener("click", te), window.addEventListener("resize", N), i.fonts?.ready.then(() => P());
	function P() {
		s || (S(), C(), w(), A(), ee());
	}
	return {
		refresh: P,
		destroy() {
			s = !0, clearTimeout(ne), i.querySelector("#ramp-steps")?.removeEventListener("change", j), i.querySelector("#color-format")?.removeEventListener("change", M), i.querySelector("#grid-guides-toggle")?.removeEventListener("click", te), window.removeEventListener("resize", N);
		}
	};
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/font-trials.js
var Xr = [
	{
		id: "manrope-manrope",
		name: "Manrope / Manrope",
		headline: 700,
		display: "'Manrope', sans-serif",
		body: "'Manrope', sans-serif",
		recommended: !0,
		note: "Geometric sans candidate closest to the current verified site face."
	},
	{
		id: "manrope-fira",
		name: "Manrope / Fira Sans",
		headline: 700,
		display: "'Manrope', sans-serif",
		body: "'Fira Sans', sans-serif",
		recommended: !1,
		note: "Geometric headlines with a more conventional text voice."
	},
	{
		id: "noto-noto",
		name: "Noto Sans / Noto Sans",
		headline: 700,
		display: "'Noto Sans', sans-serif",
		body: "'Noto Sans', sans-serif",
		recommended: !1,
		note: "Humanist sans with broad language coverage."
	}
];
function Zr(e) {
	return Xr.find((t) => t.id === e) ?? null;
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/type-trials.js
var Qr = [
	"display",
	"h1",
	"h2",
	"h3",
	"h4",
	"h5",
	"h6",
	"body",
	"body-lg",
	"body-sm",
	"label",
	"note"
];
function $r(e, t) {
	if (typeof e != "number" || !Number.isFinite(e)) throw RangeError(`${t} must be a finite number`);
}
function ei({ basePx: e = 16, ratio: t = 1.2, headingLeading: n = 1.2, bodyLeading: r = 1.5 } = {}) {
	if ($r(e, "basePx"), $r(t, "ratio"), $r(n, "headingLeading"), $r(r, "bodyLeading"), e < 12 || e > 24) throw RangeError("basePx must be 12..24");
	if (t < 1.067 || t > 1.333) throw RangeError("ratio must be 1.067..1.333");
	if (n < 1.05 || n > 1.6) throw RangeError("headingLeading must be 1.05..1.6");
	if (r < 1.3 || r > 2) throw RangeError("bodyLeading must be 1.3..2.0");
	let i = e, a = (e) => Math.round(e * 10) / 10, o = {
		body: i,
		"body-lg": i * t,
		h6: i,
		h5: i * t,
		h4: i * t ** 2,
		h3: i * t ** 3,
		h2: i * t ** 4,
		h1: i * t ** 5,
		display: i * t ** 6
	}, s = Math.max(12, i / t);
	o["body-sm"] = s, o.label = s, o.note = s;
	let c = {};
	for (let e of Qr) {
		let t = a(o[e]), i = [
			"display",
			"h1",
			"h2",
			"h3",
			"h4",
			"h5",
			"h6"
		].includes(e) ? n : r;
		c[e] = {
			sizePx: t,
			leadingPx: Math.ceil(t * i / 4) * 4
		};
	}
	return c;
}
function ti(e) {
	let t = [];
	for (let [n, { sizePx: r, leadingPx: i }] of Object.entries(e)) t.push({
		path: `primitive.type.size.${n}`,
		$type: "dimension",
		$value: {
			value: r,
			unit: "px"
		}
	}), t.push({
		path: `primitive.type.leading.${n}`,
		$type: "dimension",
		$value: {
			value: i,
			unit: "px"
		}
	});
	return t;
}
function ni(e) {
	return Array.isArray(e) ? [...e] : String(e).split(",").map((e) => e.trim().replace(/^'|'$/g, "").replace(/^"|"$/g, "")).filter(Boolean);
}
function ri(e) {
	return [
		{
			path: "primitive.type.font.display",
			$type: "fontFamily",
			$value: ni(e.display)
		},
		{
			path: "primitive.type.font.body",
			$type: "fontFamily",
			$value: ni(e.body)
		},
		{
			path: "primitive.type.weight.semibold",
			$type: "fontWeight",
			$value: Number(e.headline)
		}
	];
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/trials.js
function ii({ root: e, dialog: t, model: n, session: r } = {}) {
	if (!e) throw Error("mountTrials requires a root element");
	if (!t) throw Error("mountTrials requires a dialog element");
	if (!n || typeof n.definitions != "function") throw Error("mountTrials requires a token model");
	if (!r) throw Error("mountTrials requires a trial session");
	let i = e.ownerDocument ?? document, a = null, o = !1, s = null, c = [], l = (e, t, n, r) => {
		e?.addEventListener(t, n, r), c.push(() => e?.removeEventListener(t, n, r));
	};
	function u(e) {
		let t = i.createElement("td");
		return t.textContent = e, t;
	}
	function d(e) {
		let t = i.createElement("td"), n = i.createElement("code");
		return n.className = "technical-chip", n.textContent = e, t.append(n), t;
	}
	async function f(e, t) {
		let n = i.querySelector("#copy-status");
		try {
			if (!navigator.clipboard?.writeText) throw Error("Clipboard unavailable");
			await navigator.clipboard.writeText(e), n && (n.textContent = t);
		} catch (e) {
			return n && (n.textContent = `Copy failed: ${e.message}`), !1;
		}
		return !0;
	}
	function p() {
		let e = i.querySelector("#font-comparison-grid");
		e.replaceChildren();
		for (let t of Xr) {
			let n = i.createElement("div");
			n.className = "font-card";
			let r = i.createElement("p");
			r.className = "evidence-badge", r.textContent = t.recommended ? "Recommended candidate" : "Candidate";
			let a = i.createElement("h4");
			a.textContent = t.name, a.style.fontFamily = t.display, a.style.fontWeight = String(t.headline);
			let o = i.createElement("p");
			o.className = "sample-headline", o.style.fontFamily = t.display, o.style.fontWeight = String(t.headline), o.textContent = "Перфоратор для дому та будівництва";
			let s = i.createElement("p");
			s.className = "sample-copy", s.style.fontFamily = t.body, s.textContent = "Точна потужність, надійна гарантія та швидка доставка по Україні.";
			let c = i.createElement("p");
			c.className = "sample-meta", c.textContent = t.note;
			let l = i.createElement("button");
			l.type = "button", l.className = "trial-button", l.textContent = "Try pairing", l.addEventListener("click", () => m(t.id)), n.append(r, a, o, s, c, l), e.append(n);
		}
	}
	function m(e) {
		let t = Zr(e);
		t && r.set("typography", ri(t), { pairing: e });
	}
	function h() {
		r.clear("typography");
	}
	function g(e, n) {
		a = n, i.querySelector("#trial-panel-select").value = e, _(), typeof t.showModal == "function" ? t.showModal() : t.setAttribute("open", ""), i.querySelector("#trial-close").focus();
	}
	function _() {
		let e = i.querySelector("#trial-panel-select").value;
		i.querySelector("#trial-panel-typography").hidden = e !== "typography", i.querySelector("#trial-panel-color").hidden = e !== "color", e === "color" && S(), e === "typography" && v();
	}
	function v() {
		let e = i.querySelector("#type-pairing");
		if (!e.options.length) {
			e.append(new Option("No pairing (recorded fonts)", ""));
			for (let t of Xr) e.append(new Option(t.name, t.id));
		}
		let t;
		try {
			t = ei({
				basePx: Number(i.querySelector("#type-base").value),
				ratio: Number(i.querySelector("#type-ratio").value),
				headingLeading: Number(i.querySelector("#type-heading-leading").value),
				bodyLeading: Number(i.querySelector("#type-body-leading").value)
			}), i.querySelector("#type-trial-error").textContent = "";
		} catch (e) {
			i.querySelector("#type-trial-error").textContent = e.message, i.querySelector("#type-apply").disabled = !0;
			return;
		}
		i.querySelector("#type-apply").disabled = !1;
		let n = i.querySelector("#type-trial-table tbody");
		n.replaceChildren();
		for (let [e, { sizePx: r, leadingPx: a }] of Object.entries(t)) {
			let t = i.createElement("tr");
			t.append(u(e), d(`${r}px`), d(`${a}px`)), n.append(t);
		}
		let r = i.querySelector("#type-trial-preview"), a = e.value ? Zr(e.value) : null;
		r.replaceChildren(Object.assign(i.createElement("p"), {
			className: "sample-display",
			textContent: "Display",
			style: `font-size:${t.display.sizePx}px;line-height:${t.display.leadingPx}px;${a ? `font-family:${a.display}` : ""}`
		}), Object.assign(i.createElement("p"), {
			className: "sample-h1",
			textContent: "Heading 1",
			style: `font-size:${t.h1.sizePx}px;line-height:${t.h1.leadingPx}px`
		}), Object.assign(i.createElement("p"), {
			className: "sample-body",
			textContent: "Body copy",
			style: `font-size:${t.body.sizePx}px;line-height:${t.body.leadingPx}px;${a ? `font-family:${a.body}` : ""}`
		}), Object.assign(i.createElement("p"), {
			className: "sample-body-sm",
			textContent: "Small text",
			style: `font-size:${t["body-sm"].sizePx}px;line-height:${t["body-sm"].leadingPx}px`
		}));
	}
	function y(e) {
		let t = /oklch\(\s*([\d.]+)%\s+([\d.]+)\s+([\d.]+)deg(?:\s*\/\s*([\d.]+)%?)?\s*\)/i.exec(e);
		if (!t) throw Error(`Cannot parse anchor: ${e}`);
		return {
			l: Number(t[1]) / 100,
			c: Number(t[2]),
			h: Number(t[3]),
			alpha: t[4] ? Number(t[4]) / 100 : 1
		};
	}
	function b() {
		let e = /* @__PURE__ */ new Map();
		for (let t of n.definitions().keys()) {
			let n = /^--sandbox-primitive-color-(.+)-(\d+)$/.exec(t);
			n && (e.has(n[1]) || e.set(n[1], []), e.get(n[1]).push(t));
		}
		return [...e.keys()];
	}
	function x(t) {
		let n = e?.dataset?.[`rampBase${t.charAt(0).toUpperCase()}${t.slice(1)}`];
		if (n === void 0 || n === "") return {
			base: 500,
			error: ""
		};
		let r = Number(n);
		return !Number.isInteger(r) || ![
			50,
			100,
			200,
			300,
			400,
			500,
			600,
			700,
			800,
			900,
			950
		].includes(r) ? {
			base: null,
			error: `Invalid recorded base step ${n} for family ${t}; no step highlighted`
		} : {
			base: r,
			error: ""
		};
	}
	function S() {
		let t = i.querySelector("#color-family"), r = b();
		if (!t.options.length) for (let e of r) t.append(new Option(e, e));
		let a = t.value || r[0];
		if (!a) {
			i.querySelector("#color-trial-error").textContent = "No stored families";
			return;
		}
		let { base: o } = x(a), c = `--sandbox-primitive-color-${a}-${o}`, l = n.token(c)?.$value, u = !l || typeof l != "object" || l.colorSpace !== "oklch" && l.colorSpace !== "srgb" || !Array.isArray(l.components) || l.components.length !== 3 ? getComputedStyle(e).getPropertyValue(c).trim() : l.colorSpace === "oklch" ? `oklch(${l.components[0] * 100}% ${l.components[1]} ${l.components[2]}deg${l.alpha === void 0 ? "" : ` / ${l.alpha * 100}%`})` : `rgb(${l.components.map((e) => Math.round(e * 255)).join(" ")})`;
		try {
			let e = y(kr(u).oklch);
			i.querySelector("#color-anchor-l").value = String(Math.round(e.l * 1e3) / 10), i.querySelector("#color-anchor-c").value = String(e.c), i.querySelector("#color-anchor-h").value = String(e.h);
		} catch (e) {
			s = null, i.querySelector("#color-trial-error").textContent = `${e.message}; no fake default palette`, i.querySelector("#color-apply").disabled = !0;
			return;
		}
		w();
	}
	function C() {
		let e = {
			l: Number(i.querySelector("#color-anchor-l").value) / 100,
			c: Number(i.querySelector("#color-anchor-c").value),
			h: Number(i.querySelector("#color-anchor-h").value),
			alpha: 1
		};
		return {
			anchor: e,
			ramp: Lr(e, {
				lightnessMin: Number(i.querySelector("#color-dark-min").value) / 100,
				lightnessMax: Number(i.querySelector("#color-light-max").value) / 100,
				clampSrgb: i.querySelector("#color-guard").checked,
				baseStep: s?.base ?? 500
			})
		};
	}
	function w() {
		let e = i.querySelector("#color-trial-preview"), t = i.querySelector("#color-trial-status"), n = i.querySelector("#color-trial-error");
		try {
			let { ramp: r } = C(), a = r.filter((e) => e.clamped), o = r.filter((e) => !e.inSrgb);
			t.textContent = `Clamped ${a.length} of ${r.length} stops${o.length ? `; out-of-sRGB (HEX is sRGB fallback): ${o.map((e) => e.step).join(", ")}` : ""}`, n.textContent = "", i.querySelector("#color-apply").disabled = !1, e.replaceChildren(...r.map((e) => {
				let t = i.createElement("span");
				return t.className = "swatch", t.style.background = e.hex, t.title = `${e.step}: ${e.css} ${e.hex}${e.clamped ? " (clamped)" : ""}`, t;
			}));
		} catch (r) {
			e.replaceChildren(), n.textContent = r.message, i.querySelector("#color-apply").disabled = !0, t.textContent = "";
		}
	}
	function T() {
		if (o) return;
		let e = r.overrides().size, t = i.querySelector("#trial-status");
		t && (t.textContent = e ? `${r.groupCount()} trial group(s) applied — not saved` : "No applied trials — not saved");
		let n = i.querySelector("#trial-copy-brief");
		n && (n.disabled = !e, n.textContent = e ? "Copy revision brief" : "No applied trial changes");
		let a = i.querySelector("#trial-reset");
		a && (a.disabled = !e);
	}
	l(i.querySelector("#trial-open-typography"), "click", (e) => g("typography", e.currentTarget)), l(i.querySelector("#trial-open-color"), "click", (e) => g("color", e.currentTarget)), l(i.querySelector("#trial-panel-select"), "change", _), l(i.querySelector("#trial-close"), "click", () => {
		t.close?.(), t.open || t.removeAttribute("open"), a?.focus();
	}), l(t, "close", () => a?.focus());
	for (let e of [
		"#type-base",
		"#type-ratio",
		"#type-heading-leading",
		"#type-body-leading",
		"#type-pairing"
	]) l(i.querySelector(e), "input", v);
	l(i.querySelector("#type-apply"), "click", () => {
		try {
			let e = ti(ei({
				basePx: Number(i.querySelector("#type-base").value),
				ratio: Number(i.querySelector("#type-ratio").value),
				headingLeading: Number(i.querySelector("#type-heading-leading").value),
				bodyLeading: Number(i.querySelector("#type-body-leading").value)
			})), t = i.querySelector("#type-pairing").value;
			t && e.push(...ri(Zr(t))), r.set("typography", e, {
				basePx: i.querySelector("#type-base").value,
				ratio: i.querySelector("#type-ratio").value,
				headingLeading: i.querySelector("#type-heading-leading").value,
				bodyLeading: i.querySelector("#type-body-leading").value,
				pairing: t || "none"
			});
		} catch (e) {
			i.querySelector("#type-trial-error").textContent = e.message;
		}
	}), l(i.querySelector("#type-reset"), "click", h);
	for (let e of [
		"#color-family",
		"#color-anchor-l",
		"#color-anchor-c",
		"#color-anchor-h",
		"#color-light-max",
		"#color-dark-min",
		"#color-guard"
	]) l(i.querySelector(e), "input", () => {
		e === "#color-family" ? S() : w();
	});
	return l(i.querySelector("#color-apply"), "click", () => {
		try {
			let { anchor: e, ramp: t } = C(), n = i.querySelector("#color-family").value, a = s?.base ?? 500, o = i.querySelector("#color-guard").checked, c = s && Math.abs(e.l - s.anchor.l) < 1e-6 && Math.abs(e.c - s.anchor.c) < 1e-6 && Math.abs(e.h - s.anchor.h) < 1e-6, l = [];
			for (let e of t) {
				if (e.step === a && c && !e.clamped) continue;
				let t = y(e.css);
				l.push({
					path: `primitive.color.${n}.${e.step}`,
					$type: "color",
					$value: {
						colorSpace: "oklch",
						components: [
							t.l,
							t.c,
							t.h
						],
						...t.alpha === 1 ? {} : { alpha: t.alpha }
					}
				});
			}
			r.set(`color:${n}`, l, {
				anchor: {
					l: e.l,
					c: e.c,
					h: e.h
				},
				lightnessMin: Number(i.querySelector("#color-dark-min").value) / 100,
				lightnessMax: Number(i.querySelector("#color-light-max").value) / 100,
				clampSrgb: o,
				baseStep: a,
				clamped: t.filter((e) => e.clamped).map((e) => e.step)
			});
		} catch (e) {
			i.querySelector("#color-trial-error").textContent = e.message;
		}
	}), l(i.querySelector("#color-reset-family"), "click", () => r.clear(`color:${i.querySelector("#color-family").value}`)), l(i.querySelector("#trial-copy-brief"), "click", async () => {
		let e = r.revisionBrief();
		e && (await f(e, "Revision brief copied — not saved") || (i.querySelector("#trial-brief-fallback").hidden = !1, i.querySelector("#trial-brief-text").value = e, t.open || g("typography", i.querySelector("#trial-copy-brief"))));
	}), l(i.querySelector("#trial-reset"), "click", () => r.clearAll()), p(), v(), {
		copy: f,
		refreshStatus: T,
		destroy() {
			o = !0;
			for (let e of c.splice(0)) e();
		}
	};
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/preview-controls.js
var ai = {
	desktop: [1440, 900],
	tablet: [768, 1024],
	phone: [390, 844]
};
function oi({ frame: e, model: t, session: n } = {}) {
	if (!e) throw Error("mountPreviewControls requires a preview frame element");
	if (!t) throw Error("mountPreviewControls requires a token model");
	if (!n) throw Error("mountPreviewControls requires a trial session");
	let r = e.ownerDocument ?? document, i = !1, a = !1, o = [], s = (e, t, n, r) => {
		e?.addEventListener(t, n, r), o.push(() => e?.removeEventListener(t, n, r));
	};
	function c() {
		let e = (e) => String(e ?? "").trim().replace(/^['"]|['"]$/g, ""), n = t.token("--sandbox-semantic-page-grid-system"), r = t.token("--sandbox-semantic-page-grid-reference"), i = e(n?.cssValue), a = e(r?.cssValue);
		return i ? `${i}${a ? ` · ${a}` : ""}` : "Grid system unspecified";
	}
	function l(e) {
		let t = Number.isInteger(e);
		return `${t ? "" : "≈ "}${t ? String(e) : e.toFixed(2)}px`;
	}
	function u(e) {
		if (!i) return c();
		if (e?.available === !1) return `Page grid unavailable${e.reason ? ": " + e.reason : ""}`;
		let t = e?.geometry;
		return t ? `${c()} · ${t.tracks.length} columns · ${l(t.gutter)} gutter · ${l(t.width)} content` : `${c()} · ${e?.grids ?? 0} regions`;
	}
	function d() {
		let t = r.querySelector("#preview-grid-status");
		try {
			if (typeof e.contentWindow?.setWorkbenchGridGuides != "function") throw Error("Page grid unavailable");
			let n = e.contentWindow.setWorkbenchGridGuides(i);
			t && (t.textContent = i && n?.available === !1 && !n.reason ? "Page grid unavailable" : u(n));
		} catch {
			t && (t.textContent = "Page grid unavailable");
		}
	}
	function f() {
		let t = r.fullscreenElement === e, n = r.querySelector("[data-preview-mode=\"fullscreen\"]");
		if (!n) return;
		n.setAttribute("aria-pressed", String(t));
		let i = t ? "Exit fullscreen" : "Enter fullscreen";
		n.setAttribute("aria-label", i), n.title = i, n.replaceChildren(Z(t ? "minimize" : "maximize"));
		let o = r.querySelector("#preview-dimensions");
		o && (o.textContent = t ? "Fullscreen" : `${e.width} × ${e.height}`), a && !t && n.focus(), a = t, e.contentWindow?.setWorkbenchGridGuides && d();
	}
	function p() {
		let e = r.querySelector("#preview-grid-toggle");
		if (!e) return;
		e.setAttribute("aria-pressed", String(i));
		let t = i ? "Hide page grid" : "Show page grid";
		e.setAttribute("aria-label", t), e.title = t, e.replaceChildren(Z("grid-3x3"));
	}
	function m() {
		r.querySelector("[data-preview-mode=\"desktop\"]")?.replaceChildren(Z("monitor")), r.querySelector("[data-preview-mode=\"tablet\"]")?.replaceChildren(Z("tablet")), r.querySelector("[data-preview-mode=\"phone\"]")?.replaceChildren(Z("smartphone")), f(), p();
	}
	function h(t) {
		let i = ai[t];
		if (!i) throw Error(`Unknown preview preset: ${t}`);
		let [a, o] = i;
		e.width = String(a), e.height = String(o), e.style.width = `${a}px`, e.style.height = `${o}px`;
		let s = r.querySelector("#preview-dimensions");
		s && (s.textContent = `${a} × ${o}`);
		for (let e of r.querySelectorAll("[data-preview-mode]")) e.setAttribute("aria-pressed", String(e.dataset.previewMode === t));
		n.syncPreview(), d();
	}
	s(e, "workbench:gridchange", (e) => {
		let t = r.querySelector("#preview-grid-status");
		t && (t.textContent = u(e.detail));
	}), s(r.querySelector("#preview-grid-toggle"), "click", () => {
		i = !i, p(), d();
	}), s(e, "load", () => {
		n.syncPreview(), d();
	});
	for (let t of r.querySelectorAll("[data-preview-mode]")) s(t, "click", async () => {
		let n = t.dataset.previewMode;
		if (n === "fullscreen") {
			if (r.fullscreenElement === e) {
				await r.exitFullscreen();
				return;
			}
			try {
				await e.requestFullscreen();
			} catch {
				let e = r.querySelector("#preview-dimensions");
				e && (e.textContent = "Fullscreen unavailable — use direct Preview");
			}
		} else r.fullscreenElement && await r.exitFullscreen(), h(n);
	});
	return s(r, "fullscreenchange", f), m(), h("desktop"), { destroy() {
		for (let e of o.splice(0)) e();
	} };
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/navigation.js
function si({ document: e } = {}) {
	if (!e) throw Error("mountNavigation requires a document");
	let t = e.querySelector("#sidebar"), n = e.querySelector("#menu-button"), r = e.querySelector("#design-nav"), i = e.querySelector("#preview-nav"), a = e.querySelector("#design-system"), o = e.querySelector("#preview-panel"), s = e.querySelector("#mode-design"), c = e.querySelector("#mode-preview");
	if (!t || !n || !r || !i || !a || !o || !s || !c) throw Error("mountNavigation: missing required navigation roots");
	let l = [...e.querySelectorAll("[data-catalog-section]")].map((e) => e.id), u = l.filter((e) => e !== "typography-helpers"), d = "typography", f = !1, p = !0, m = [], h = (e, t, n, r) => {
		e?.addEventListener(t, n, r), m.push(() => e?.removeEventListener(t, n, r));
	};
	function g(e) {
		typeof t.open == "function" && typeof t.close == "function" && (e ? t.open() : t.close()), _();
	}
	function _() {
		let r = t.getAttribute("aria-hidden") !== "true";
		n.setAttribute("aria-expanded", String(r)), n.setAttribute("aria-label", r ? "Collapse sidebar" : "Expand sidebar"), n.querySelector("[data-sidebar-label]").textContent = r ? "Collapse sidebar" : "Expand sidebar", e.body.dataset.sidebarExpanded = String(r);
		let i = n.querySelector("[data-sidebar-icon]");
		i && i.dataset.open !== String(r) && (i.replaceChildren(Z(r ? "panel-left-close" : "panel-left-open")), i.dataset.open = String(r));
	}
	function v(t) {
		for (let n of e.querySelectorAll("[data-section-link]")) n.dataset.sectionLink === t ? (n.setAttribute("aria-current", "location"), n.dataset.active = "true") : (n.removeAttribute("aria-current"), delete n.dataset.active);
		u.includes(t) && (d = t, s.href = "#" + t, s.textContent = "Design System");
	}
	function y(t) {
		let n = e.querySelector("[data-section-link=\"" + t + "\"]")?.closest("details");
		n && (n.open = !0);
	}
	function b(t, n) {
		t !== f && g(!t && e.defaultView.innerWidth >= 768 && p), f = t, r.hidden = t, i.hidden = !t, a.hidden = t, o.hidden = !t, s.removeAttribute("aria-current"), c.removeAttribute("aria-current"), (t ? c : s).setAttribute("aria-current", "page"), v(t ? "preview" : n || d);
	}
	function x() {
		let t = e.location.hash.replace("#", "");
		t === "preview" ? b(!0) : l.includes(t) ? (b(!1, t), y(t)) : b(!1, "typography");
	}
	function S() {
		if (f) return;
		let t = e.querySelector(".workbench-header").getBoundingClientRect().height + 32, n = e.defaultView.scrollY + e.defaultView.innerHeight >= e.documentElement.scrollHeight - 4 ? Math.max(t, e.defaultView.innerHeight / 2) : t, r = l[0];
		for (let t of l) e.querySelector("#" + t).getBoundingClientRect().top <= n && (r = t);
		v(r);
	}
	h(e.defaultView, "hashchange", x), x(), h(e.defaultView, "scroll", S, { passive: !0 }), h(e.defaultView, "resize", S), h(n, "click", () => {
		let n = t.getAttribute("aria-hidden") !== "true";
		!f && e.defaultView.innerWidth >= 768 && (p = !n), g(!n), _();
	}), h(e, "keydown", (r) => {
		r.key === "Escape" && !e.fullscreenElement && t.getAttribute("aria-hidden") !== "true" && (typeof t.close == "function" && t.close(), _(), n.focus());
	}), h(t, "click", (n) => {
		let r = n.target.closest("[data-section-link]");
		if (!r) return;
		let i = r.dataset.sectionLink;
		e.defaultView.innerWidth < 768 && typeof t.close == "function" && t.close(), _();
		let a = e.querySelector("#" + i + "-heading") || e.querySelector("#" + i);
		a instanceof e.defaultView.HTMLElement && (i === "preview" || l.includes(i)) && e.defaultView.setTimeout(() => a.focus({ preventScroll: !0 }), 0);
	});
	let C = e.defaultView.matchMedia("(min-width: 768px)");
	h(C, "change", () => {
		g(C.matches && !f && p), _();
	});
	let w = new MutationObserver(_);
	w.observe(t, {
		attributes: !0,
		attributeFilter: ["aria-hidden"]
	}), m.push(() => w.disconnect()), h(e.defaultView, "resize", _), _();
	let T = !1;
	h(e, "basecoat:initialized", () => {
		T = !0, g(e.defaultView.innerWidth >= 768 && !f && p);
	}), (t.dataset.sidebarInitialized || e.readyState === "complete") && (T = !0, g(e.defaultView.innerWidth >= 768 && !f && p));
	let E = null;
	return h(e.defaultView, "load", () => {
		g(e.defaultView.innerWidth >= 768 && !f && p), E = e.defaultView.setTimeout(() => {
			!T && !t.dataset.sidebarInitialized && e.querySelector("#cdn-warning")?.classList.add("visible");
		}, 3e3);
	}), m.push(() => {
		E && e.defaultView.clearTimeout(E);
	}), { destroy() {
		for (let e of m.splice(0)) e();
	} };
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/workbench.js
function ci({ document: e, project: t, inspector: n, trials: r, previewControls: i, navigation: a } = {}) {
	if (!e) throw Error("mountWorkbench requires a document");
	if (!e.querySelector("#design-system")) throw Error("mountWorkbench: missing required root #design-system");
	if (!t || typeof t.mountCatalog != "function") throw Error("mountWorkbench requires a project adapter with mountCatalog");
	return t.mountCatalog(e), n?.refresh(), r?.refreshStatus(), { destroy() {
		a?.destroy(), i?.destroy(), r?.destroy(), n?.destroy();
	} };
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/preview.js
function li({ document: e, project: t } = {}) {
	if (!e) throw Error("mountPreview requires a document");
	let n = e.querySelector("#preview-root");
	if (!n) throw Error("mountPreview: missing required root #preview-root");
	if (!t || typeof t.renderPreview != "function") throw Error("mountPreview requires a project adapter with renderPreview");
	t.renderPreview(n);
	let r = !1, i = null, a = !1, o = /* @__PURE__ */ new Set(), s = [], c = (e, t, n, r) => {
		e?.addEventListener(t, n, r), s.push(() => e?.removeEventListener(t, n, r));
	};
	function l(t) {
		try {
			e.defaultView.frameElement?.dispatchEvent(new CustomEvent("workbench:gridchange", { detail: t }));
		} catch {}
	}
	function u(e = !1) {
		let t = [...n.querySelectorAll("[data-page-grid]")];
		for (let e of o) t.includes(e) || (f.unobserve(e), o.delete(e));
		if (r) for (let e of t) o.has(e) || (o.add(e), f.observe(e));
		else f.disconnect(), o.clear();
		let i = Gr(n, r);
		return e && l(i), i;
	}
	function d() {
		!a && r && i === null && (i = e.defaultView.requestAnimationFrame(() => {
			i = null, u(!0);
		}));
	}
	let f = new ResizeObserver(d);
	e.defaultView.setWorkbenchGridGuides = (t) => (r = !!t, i !== null && (e.defaultView.cancelAnimationFrame(i), i = null), u()), c(e.defaultView, "resize", d), c(e.defaultView, "load", d), e.fonts?.ready.then(d);
	for (let e of n.querySelectorAll("img")) c(e, "load", d);
	return { destroy() {
		a = !0, f.disconnect();
		for (let e of s.splice(0)) e();
		i !== null && e.defaultView.cancelAnimationFrame(i);
	} };
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/demo.js
function Q(e, t, n) {
	let r = document.createElement(e);
	return t && (r.className = t), n !== void 0 && (r.textContent = n), r;
}
var ui = 0, di = (e) => `workbench-${e}-${++ui}`, fi = [
	"primary",
	"secondary",
	"inverted",
	"outlined"
];
function pi(e, t = "primary") {
	if (!fi.includes(t)) throw Error(`Unknown button variant: ${t}`);
	let n = Q("button", `sample-button sample-button-${t}`, "Save");
	n.type = "button", n.setAttribute("aria-pressed", "false"), n.addEventListener("click", () => {
		let e = n.getAttribute("aria-pressed") !== "true";
		n.setAttribute("aria-pressed", String(e)), n.textContent = e ? "Saved" : "Save";
	}), e.replaceChildren(n);
}
function $({ id: e, label: t, type: n = "text", help: r = "", required: i = !1, disabled: a = !1, readOnly: o = !1, options: s = [] }) {
	if (![
		"text",
		"email",
		"password",
		"textarea",
		"select",
		"checkbox",
		"radio"
	].includes(n)) throw Error(`Unsupported form control type: ${n}`);
	if (!e || !t) throw Error("Form controls require a caller-supplied id and visible label");
	let c = n === "radio", l = Q(c ? "fieldset" : "div", `sample-field sample-field-${n}`), u = Q(c ? "legend" : "label", "sample-field-label", `${t}${i ? " (required)" : ""}`);
	c || (u.htmlFor = e);
	let d = `${r ? `${e}-help ` : ""}${e}-error`;
	l.append(u);
	let f = (e) => (e.className = "sample-control", e.required = i, e.disabled = a, e.setAttribute("aria-describedby", d), [
		"text",
		"email",
		"password",
		"textarea"
	].includes(n) && (e.readOnly = o), e);
	if (c) l.id = e, l.disabled = a, s.forEach((t, n) => {
		let r = typeof t == "string" ? t : t.value, i = typeof t == "string" ? t : t.label, a = Q("div", "sample-choice"), o = f(Q("input"));
		o.type = "radio", o.id = `${e}-${n}`, o.name = e, o.value = r;
		let s = Q("label", "", i);
		s.htmlFor = o.id, a.append(o, s), l.append(a);
	});
	else {
		let t = f(Q(n === "textarea" || n === "select" ? n : "input"));
		if (t.id = e, t.name = e, t.tagName === "INPUT" && (t.type = n), n === "select") for (let e of s) {
			let n = Q("option", "", typeof e == "string" ? e : e.label);
			n.value = typeof e == "string" ? e : e.value, t.append(n);
		}
		l.append(t);
	}
	if (r) {
		let t = Q("p", "sample-field-help", r);
		t.id = `${e}-help`, l.append(t);
	}
	let p = Q("p", "sample-field-error");
	return p.id = `${e}-error`, p.hidden = !0, p.setAttribute("aria-live", "polite"), l.append(p), l;
}
function mi(e) {
	let t = di("forms"), n = Q("section", "sample-form-atoms");
	n.append(Q("h3", "sample-h3", "Field atoms"));
	let r = Q("div", "sample-form-fields");
	r.append($({
		id: `${t}-text`,
		label: "Name",
		help: "Use your preferred name."
	}), $({
		id: `${t}-email`,
		label: "Email",
		type: "email",
		required: !0,
		help: "Required; example@example.com"
	}), $({
		id: `${t}-password`,
		label: "Password",
		type: "password",
		help: "Prototype: do not enter a real password."
	}), $({
		id: `${t}-message`,
		label: "Message",
		type: "textarea"
	}), $({
		id: `${t}-select`,
		label: "Topic",
		type: "select",
		options: [
			"General",
			"Design",
			"Accessibility"
		]
	}), $({
		id: `${t}-checkbox`,
		label: "Include updates",
		type: "checkbox"
	}), $({
		id: `${t}-radio`,
		label: "Contact preference",
		type: "radio",
		options: ["Email", "No contact"]
	}), $({
		id: `${t}-disabled`,
		label: "Disabled field",
		disabled: !0,
		help: "Unavailable in this example."
	}), $({
		id: `${t}-readonly`,
		label: "Read-only field",
		readOnly: !0,
		help: "This value can be selected, not edited."
	})), r.querySelector(`#${t}-readonly`).value = "Read-only value", n.append(r);
	let i = Q("section", "sample-form-molecule");
	i.append(Q("h3", "sample-h3", "Form molecule · local validation"));
	let a = Q("form", "sample-validation-form");
	a.noValidate = !0;
	let o = $({
		id: `${t}-validate`,
		label: "Email for local validation",
		type: "email",
		required: !0,
		help: "Nothing is sent or stored."
	}), s = o.querySelector("input");
	s.autocomplete = "email";
	let c = o.querySelector(".sample-field-error"), l = Q("button", "sample-button sample-button-primary", "Validate email");
	l.type = "submit";
	let u = Q("p", "sample-form-status");
	u.setAttribute("role", "status"), a.append(o, l, u), a.addEventListener("submit", (e) => {
		e.preventDefault();
		let t = s.validity.valid;
		s.setAttribute("aria-invalid", String(!t)), c.hidden = t, c.textContent = t ? "" : "Error: enter a valid email address (required).", u.textContent = t ? "Valid — prototype only: no data was sent" : "", t ? u.dataset.status = "success" : delete u.dataset.status, t || s.focus();
	}), s.addEventListener("input", () => {
		u.textContent = "", s.getAttribute("aria-invalid") === "true" && s.validity.valid && (s.removeAttribute("aria-invalid"), c.hidden = !0, c.textContent = "");
	}), i.append(a), e.replaceChildren(n, i);
}
function hi(e) {
	let t = di("overview"), n = (e) => {
		let t = Q("section", "overview-tile overview-control-specimen");
		return t.append(Q("h3", "sample-label", e)), t;
	}, r = n("Button variants"), i = Q("div", "sample-button-variants");
	for (let e of fi) {
		let t = Q("div", "sample-button-variant");
		t.append(Q("span", "sample-caption", e));
		let n = Q("div");
		pi(n, e), t.append(n), i.append(t);
	}
	let a = Q("button", "sample-button", "Disabled");
	a.type = "button", a.disabled = !0, i.append(a), r.append(i);
	let o = n("Local Lucide icons"), s = $({
		id: `${t}-search`,
		label: "Search icons",
		help: "Filters the local icon names below."
	}), c = s.querySelector("input");
	c.type = "search";
	let l = Q("div", "sample-icon-gallery"), u = Q("p", "sample-field-help");
	u.setAttribute("role", "status");
	let d = [
		"menu",
		"panel-left-close",
		"panel-left-open",
		"home",
		"search",
		"user",
		"moon",
		"sun",
		"tag",
		"trash-2",
		"pencil",
		"arrow-right",
		"check",
		"x",
		"grid-3x3"
	], f = d.map((e) => {
		let t = Q("span", "sample-icon-specimen");
		return t.append(Z(e), Q("span", "", e)), l.append(t), t;
	});
	c.addEventListener("input", () => {
		let e = c.value.trim().toLowerCase(), t = 0;
		f.forEach((n, r) => {
			n.hidden = !d[r].includes(e), n.hidden || t++;
		}), u.textContent = t ? `${t} icons shown` : "No matching icons. Clear search to show all icons.";
	}), o.append(s, l, u);
	let p = n("Example navigation"), m = Q("div", "sample-icon-navigation");
	m.setAttribute("role", "group"), m.setAttribute("aria-label", "Select an example item");
	let h = Q("p", "sample-field-help", "Home selected · local example only");
	h.setAttribute("role", "status");
	for (let [e, t] of [
		["home", "Home"],
		["user", "Profile"],
		["grid-3x3", "Collection"]
	]) {
		let n = Q("button", "sample-button sample-button-outlined");
		n.type = "button", n.setAttribute("aria-label", `Select ${t}`), n.setAttribute("aria-pressed", String(e === "home")), n.append(Z(e)), n.addEventListener("click", () => {
			m.querySelectorAll("button").forEach((e) => e.setAttribute("aria-pressed", String(e === n))), h.textContent = `${t} selected · local example only`;
		}), m.append(n);
	}
	p.append(m, h);
	let g = n("Micro-spacing · icon + label"), _ = Q("button", "sample-button sample-button-secondary sample-icon-label");
	_.type = "button", _.setAttribute("aria-pressed", "false"), _.append(Z("tag"), Q("span", "", "Save label")), _.addEventListener("click", () => {
		let e = _.getAttribute("aria-pressed") !== "true";
		_.setAttribute("aria-pressed", String(e)), _.querySelector("span").textContent = e ? "Label saved" : "Save label";
	}), g.append(_, $({
		id: `${t}-note`,
		label: "Label and help rhythm",
		help: "Shared field spacing aliases."
	})), e.replaceChildren(r, o, p, g);
}
function gi(e, t = "h3") {
	let n = Q("article", "sample-card"), r = Q(t, "sample-h3", "Layout study"), i = Q("p", "sample-body sample-measure", "Template sample card. Replace this neutral copy with the consumer reference content."), a = Q("div");
	pi(a), n.append(r, i, a), e.replaceChildren(n);
}
function _i(e, t = "h2") {
	let n = Q("div", "page-grid-layout sample-collection"), r = Q("div", "sample-collection-item"), i = Q("div", "sample-collection-item");
	gi(r, t), gi(i, t), n.append(r, i), e.replaceChildren(n);
}
function vi(e, t, n) {
	let r = Q(t, "page-grid");
	r.dataset.pageGrid = "";
	let i = Q("div");
	return i.append(...n), r.append(i), e.append(r), r;
}
function yi(e) {
	let t = [Q("p", "sample-body", "Sample library header")], n = Q("h1", "sample-h1", "Sample library"), r = Q("div");
	_i(r, "h2");
	let i = Q("section", "sample-preview-forms");
	i.append(Q("h2", "sample-h2", "Forms"));
	let a = Q("div");
	mi(a), i.append(a), vi(e, "header", t);
	let o = Q("main");
	o.className = "page-grid", o.dataset.pageGrid = "";
	let s = Q("div");
	s.append(n, r), o.append(s), e.append(o), vi(e, "section", [i]), vi(e, "footer", [Q("p", "sample-body", "Sample library footer")]);
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/project.js
var bi = /* @__PURE__ */ t({
	mountCatalog: () => Si,
	renderPreview: () => Ci,
	typeAliases: () => xi
}), xi = {
	small: "body-sm",
	lead: "body-lg",
	title: "h2",
	heading: "h3",
	price: "body-lg",
	"card-title": "body"
};
function Si(e) {
	let t = e?.ownerDocument ?? e, n = (n) => {
		let r = typeof e?.querySelector == "function" ? e.querySelector(n) : t?.querySelector(n);
		if (!r) throw Error(`mountCatalog: missing required mount point ${n}`);
		return r;
	};
	pi(n("#button-specimen")), gi(n("#card-specimen")), _i(n("#collection-specimen"), "h3");
	for (let e of [
		"secondary",
		"inverted",
		"outlined"
	]) pi(n(`#button-${e}`), e);
	mi(n("#forms-specimen"));
	let r = n("#overview-controls"), i = r.querySelector(".overview-type");
	hi(r), i && r.prepend(i);
	let a = n("#spacing-micro"), o = t.createElement("button");
	return a.append(o, $({
		id: "spacing-field",
		label: "Field group",
		help: "Label and help share micro-spacing."
	})), { destroy() {} };
}
function Ci(e) {
	if (!e) throw Error("renderPreview requires a root element");
	yi(e);
}
//#endregion
//#region ../../../../AppData/Local/Temp/token-engine-build-0b8ZsG/prototype-workbench/assets/templates/components/main.js
var wi = document.documentElement.dataset.workbenchView;
if (wi !== "catalog" && wi !== "preview") throw Error(`Workbench initialization failed: html requires data-workbench-view="catalog" or "preview" (found ${wi ?? "none"})`);
var Ti = a(n.namespaces.sandbox, {
	matches: (e) => window.matchMedia(e).matches,
	query: "(width <= 767px)"
});
if (wi === "catalog") {
	let e = document.querySelector("#design-system"), t = document.querySelector("#preview-frame"), n = document.querySelector("#trial-dialog");
	if (!e || !t || !n) throw Error("Workbench initialization failed: catalog requires #design-system, #preview-frame and #trial-dialog");
	let r, i, a = o({
		root: e,
		frame: t,
		model: Ti,
		onChange: () => {
			r?.refresh(), i?.refreshStatus();
		}
	}), s = si({ document }), c = oi({
		frame: t,
		model: Ti,
		session: a
	});
	i = ii({
		root: e,
		dialog: n,
		model: Ti,
		session: a
	}), r = Yr({
		root: e,
		model: Ti,
		session: a,
		copy: i.copy
	}), ci({
		document,
		project: bi,
		inspector: r,
		trials: i,
		previewControls: c,
		navigation: s
	});
} else li({
	document,
	project: bi
});
//#endregion
