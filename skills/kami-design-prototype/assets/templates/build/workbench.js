//#region \0rolldown/runtime.js
var e = Object.defineProperty, t = (t, n) => {
	let r = {};
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n || e(r, Symbol.toStringTag, { value: "Module" }), r;
};
//#endregion
//#region ui/vendor/basecoat-1.1.0/sidebar.min.js
(() => {
	let e = {}, t = null, n = (t, n) => {
		let r = e[n];
		if (r) try {
			r.init(t), t.hasAttribute(`data-${n}-initialized`) && (t.dataset.basecoatComponent = n);
		} catch (e) {
			if (console.error(`Failed to initialize ${n}:`, e), typeof t._destroy == "function") try {
				t._destroy();
			} catch (e) {
				console.error(`Failed to clean up ${n} after initialization error:`, e);
			}
			delete t._destroy, t.removeAttribute(`data-${n}-initialized`), delete t.dataset.basecoatComponent;
		}
	}, r = (e) => {
		if (!e || e.nodeType !== Node.ELEMENT_NODE) return;
		let t = e.dataset?.basecoatComponent;
		if (typeof e._destroy == "function") try {
			e._destroy();
		} catch (e) {
			console.error("Failed to destroy Basecoat component:", e);
		}
		delete e._destroy, t && e.removeAttribute(`data-${t}-initialized`), delete e.dataset.basecoatComponent;
	}, i = (e) => {
		e.nodeType === Node.ELEMENT_NODE && (e.isConnected || (e.dataset?.basecoatComponent && r(e), e.querySelectorAll("[data-basecoat-component]").forEach(r)));
	}, a = (e, t, n = !1) => {
		let r = Array.from(document.querySelectorAll(t));
		return n && r.push(...document.querySelectorAll(`[data-basecoat-component="${e}"]`)), ((e) => Array.from(new Set(e)))(r);
	}, o = (t = {}) => {
		let i = !0 === t.force;
		Object.entries(e).forEach(([e, { selector: t }]) => {
			a(e, t, i).forEach((a) => {
				let o = a.dataset?.basecoatComponent === e;
				i && r(a), (o || a.matches(t)) && n(a, e);
			});
		});
	}, s = (t) => {
		t.nodeType === Node.ELEMENT_NODE && Object.entries(e).forEach(([e, { selector: r }]) => {
			t.matches(r) && n(t, e), t.querySelectorAll(r).forEach((t) => n(t, e));
		});
	}, c = () => {
		t || (t = new MutationObserver((e) => {
			e.forEach((e) => {
				e.addedNodes.forEach(s), e.removedNodes.forEach(i);
			});
		}), t.observe(document.body, {
			childList: !0,
			subtree: !0
		}));
	}, l = (e) => {
		let t = e === "dark";
		document.documentElement.classList.toggle("dark", t);
		try {
			localStorage.setItem("themeMode", t ? "dark" : "light");
		} catch {}
		document.dispatchEvent(new CustomEvent("basecoat:themechange", { detail: { mode: t ? "dark" : "light" } }));
	}, u = () => document.documentElement.classList.contains("dark") ? "dark" : "light";
	window.basecoat = {
		register: (t, n, r) => {
			let i = typeof n == "object" ? n : {
				selector: n,
				init: r
			};
			e[t] = {
				selector: i.selector,
				init: i.init,
				refresh: i.refresh
			};
		},
		init: (t, i = {}) => {
			let o = e[t];
			if (!o) return void console.warn(`Component '${t}' not found in registry`);
			let s = !0 === i.force;
			a(t, o.selector, s).forEach((e) => {
				let i = e.dataset?.basecoatComponent === t;
				s && r(e), (i || e.matches(o.selector)) && n(e, t);
			});
		},
		initAll: (e = {}) => {
			o(e);
		},
		refresh: (t) => {
			if (!t) return;
			if (typeof t.refresh == "function") return void t.refresh();
			let n = t.dataset?.basecoatComponent, r = n ? e[n] : null;
			r?.refresh && r.refresh(t);
		},
		start: c,
		stop: () => {
			t &&= (t.disconnect(), null);
		},
		theme: {
			get: u,
			set: l,
			toggle: () => l(u() === "dark" ? "light" : "dark")
		}
	}, document.addEventListener("DOMContentLoaded", () => {
		o(), c();
	});
})(), window.basecoat && window.basecoat.register("sidebar", ".sidebar", (e) => {
	if (e.dataset.sidebarInitialized && typeof e.toggle == "function") return;
	let t = e.dataset.initialOpen !== "false", n = e.dataset.initialMobileOpen === "true", r = parseInt(e.dataset.breakpoint) || 768, i = r > 0 ? window.innerWidth >= r ? t : n : t, a = () => {
		e.setAttribute("aria-hidden", String(!i)), i ? e.removeAttribute("inert") : e.setAttribute("inert", "");
	}, o = (e) => {
		i = !!e, a();
	};
	e.open = () => o(!0), e.close = () => o(!1), e.toggle = () => o(!i);
	let s = (t) => {
		let n = t.target, i = e.querySelector(":scope > nav");
		if (window.innerWidth < r && n.closest("a, button") && !n.closest("[data-keep-mobile-sidebar-open]")) return document.activeElement && document.activeElement.blur(), void e.close();
		(n === e || i && !i.contains(n)) && (document.activeElement && document.activeElement.blur(), e.close());
	};
	e.addEventListener("click", s), e._destroy = () => {
		e.removeEventListener("click", s), delete e.open, delete e.close, delete e.toggle;
	}, a(), e.dataset.sidebarInitialized = "true", e.dispatchEvent(new CustomEvent("basecoat:initialized"));
});
//#endregion
//#region \0virtual:workbench-tokens
var n = { namespaces: {
	sandbox: {
		sources: [
			"src/tokens/sandbox/primitive.tokens.json",
			"src/tokens/sandbox/semantic.tokens.json",
			"src/tokens/sandbox/component.tokens.json"
		],
		entries: [
			{
				path: "component.bar.bg",
				cssName: "--sandbox-component-bar-bg",
				$type: "color",
				$value: "{semantic.color.action}",
				cssValue: "var(--sandbox-semantic-color-action)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.bar.gap",
				cssName: "--sandbox-component-bar-gap",
				$type: "dimension",
				$value: "{semantic.spacing.2}",
				cssValue: "var(--sandbox-semantic-spacing-2)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.bar.height",
				cssName: "--sandbox-component-bar-height",
				$type: "dimension",
				$value: "{semantic.bar.height}",
				cssValue: "var(--sandbox-semantic-bar-height)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.bg",
				cssName: "--sandbox-component-button-bg",
				$type: "color",
				$value: "{semantic.color.action}",
				cssValue: "var(--sandbox-semantic-color-action)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.border",
				cssName: "--sandbox-component-button-border",
				$type: "color",
				$value: "{semantic.color.text}",
				cssValue: "var(--sandbox-semantic-color-text)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.disabled.bg",
				cssName: "--sandbox-component-button-disabled-bg",
				$type: "color",
				$value: "{semantic.color.disabled.bg}",
				cssValue: "var(--sandbox-semantic-color-disabled-bg)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.disabled.border",
				cssName: "--sandbox-component-button-disabled-border",
				$type: "color",
				$value: "{semantic.color.disabled.border}",
				cssValue: "var(--sandbox-semantic-color-disabled-border)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.disabled.text",
				cssName: "--sandbox-component-button-disabled-text",
				$type: "color",
				$value: "{semantic.color.disabled.text}",
				cssValue: "var(--sandbox-semantic-color-disabled-text)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.height",
				cssName: "--sandbox-component-button-height",
				$type: "dimension",
				$value: "{semantic.control.height}",
				cssValue: "var(--sandbox-semantic-control-height)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.icon.gap",
				cssName: "--sandbox-component-button-icon-gap",
				$type: "dimension",
				$value: "{semantic.micro.icon.gap}",
				cssValue: "var(--sandbox-semantic-micro-icon-gap)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.inverted.bg",
				cssName: "--sandbox-component-button-inverted-bg",
				$type: "color",
				$value: "{semantic.color.text}",
				cssValue: "var(--sandbox-semantic-color-text)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.inverted.text",
				cssName: "--sandbox-component-button-inverted-text",
				$type: "color",
				$value: "{semantic.color.surface}",
				cssValue: "var(--sandbox-semantic-color-surface)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.outlined.bg",
				cssName: "--sandbox-component-button-outlined-bg",
				$type: "color",
				$value: "{semantic.color.canvas}",
				cssValue: "var(--sandbox-semantic-color-canvas)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.outlined.text",
				cssName: "--sandbox-component-button-outlined-text",
				$type: "color",
				$value: "{semantic.color.text}",
				cssValue: "var(--sandbox-semantic-color-text)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.padding.block",
				cssName: "--sandbox-component-button-padding-block",
				$type: "dimension",
				$value: "{semantic.micro.control.inset.block}",
				cssValue: "var(--sandbox-semantic-micro-control-inset-block)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.padding.inline",
				cssName: "--sandbox-component-button-padding-inline",
				$type: "dimension",
				$value: "{semantic.micro.control.inset.inline}",
				cssValue: "var(--sandbox-semantic-micro-control-inset-inline)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.radius",
				cssName: "--sandbox-component-button-radius",
				$type: "dimension",
				$value: "{semantic.radius.md}",
				cssValue: "var(--sandbox-semantic-radius-md)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.secondary.bg",
				cssName: "--sandbox-component-button-secondary-bg",
				$type: "color",
				$value: "{semantic.color.surface}",
				cssValue: "var(--sandbox-semantic-color-surface)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.secondary.text",
				cssName: "--sandbox-component-button-secondary-text",
				$type: "color",
				$value: "{semantic.color.text}",
				cssValue: "var(--sandbox-semantic-color-text)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.selected.bg",
				cssName: "--sandbox-component-button-selected-bg",
				$type: "color",
				$value: "{semantic.color.selected}",
				cssValue: "var(--sandbox-semantic-color-selected)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.selected.text",
				cssName: "--sandbox-component-button-selected-text",
				$type: "color",
				$value: "{semantic.color.on.selected}",
				cssValue: "var(--sandbox-semantic-color-on-selected)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.text",
				cssName: "--sandbox-component-button-text",
				$type: "color",
				$value: "{semantic.color.on.action}",
				cssValue: "var(--sandbox-semantic-color-on-action)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.button.weight",
				cssName: "--sandbox-component-button-weight",
				$type: "fontWeight",
				$value: "{semantic.weight.medium}",
				cssValue: "var(--sandbox-semantic-weight-medium)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.card.bg",
				cssName: "--sandbox-component-card-bg",
				$type: "color",
				$value: "{semantic.color.surface}",
				cssValue: "var(--sandbox-semantic-color-surface)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.card.border",
				cssName: "--sandbox-component-card-border",
				$type: "color",
				$value: "{semantic.color.border}",
				cssValue: "var(--sandbox-semantic-color-border)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.card.gap",
				cssName: "--sandbox-component-card-gap",
				$type: "dimension",
				$value: "{semantic.micro.card.gap}",
				cssValue: "var(--sandbox-semantic-micro-card-gap)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.card.padding",
				cssName: "--sandbox-component-card-padding",
				$type: "dimension",
				$value: "{semantic.spacing.6}",
				cssValue: "var(--sandbox-semantic-spacing-6)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.card.radius",
				cssName: "--sandbox-component-card-radius",
				$type: "dimension",
				$value: "{semantic.radius.lg}",
				cssValue: "var(--sandbox-semantic-radius-lg)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.catalog.padding",
				cssName: "--sandbox-component-catalog-padding",
				$type: "dimension",
				$value: "{semantic.spacing.6}",
				cssValue: "var(--sandbox-semantic-spacing-6)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.code.font",
				cssName: "--sandbox-component-code-font",
				$type: "fontFamily",
				$value: "{semantic.font.mono}",
				cssValue: "var(--sandbox-semantic-font-mono)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.bg",
				cssName: "--sandbox-component-field-bg",
				$type: "color",
				$value: "{semantic.color.surface}",
				cssValue: "var(--sandbox-semantic-color-surface)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.border",
				cssName: "--sandbox-component-field-border",
				$type: "color",
				$value: "{semantic.color.field.border}",
				cssValue: "var(--sandbox-semantic-color-field-border)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.disabled.bg",
				cssName: "--sandbox-component-field-disabled-bg",
				$type: "color",
				$value: "{semantic.color.disabled.bg}",
				cssValue: "var(--sandbox-semantic-color-disabled-bg)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.disabled.border",
				cssName: "--sandbox-component-field-disabled-border",
				$type: "color",
				$value: "{semantic.color.disabled.border}",
				cssValue: "var(--sandbox-semantic-color-disabled-border)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.disabled.text",
				cssName: "--sandbox-component-field-disabled-text",
				$type: "color",
				$value: "{semantic.color.disabled.text}",
				cssValue: "var(--sandbox-semantic-color-disabled-text)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.error.text",
				cssName: "--sandbox-component-field-error-text",
				$type: "color",
				$value: "{semantic.color.feedback.error.text}",
				cssValue: "var(--sandbox-semantic-color-feedback-error-text)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.gap",
				cssName: "--sandbox-component-field-gap",
				$type: "dimension",
				$value: "{semantic.micro.field.gap}",
				cssValue: "var(--sandbox-semantic-micro-field-gap)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.height",
				cssName: "--sandbox-component-field-height",
				$type: "dimension",
				$value: "{semantic.control.height}",
				cssValue: "var(--sandbox-semantic-control-height)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.help.text",
				cssName: "--sandbox-component-field-help-text",
				$type: "color",
				$value: "{semantic.color.help.text}",
				cssValue: "var(--sandbox-semantic-color-help-text)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.padding.block",
				cssName: "--sandbox-component-field-padding-block",
				$type: "dimension",
				$value: "{semantic.micro.control.inset.block}",
				cssValue: "var(--sandbox-semantic-micro-control-inset-block)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.padding.inline",
				cssName: "--sandbox-component-field-padding-inline",
				$type: "dimension",
				$value: "{semantic.micro.control.inset.inline}",
				cssValue: "var(--sandbox-semantic-micro-control-inset-inline)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.radius",
				cssName: "--sandbox-component-field-radius",
				$type: "dimension",
				$value: "{semantic.radius.md}",
				cssValue: "var(--sandbox-semantic-radius-md)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.readonly.bg",
				cssName: "--sandbox-component-field-readonly-bg",
				$type: "color",
				$value: "{semantic.color.readonly.bg}",
				cssValue: "var(--sandbox-semantic-color-readonly-bg)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.readonly.border",
				cssName: "--sandbox-component-field-readonly-border",
				$type: "color",
				$value: "{semantic.color.readonly.border}",
				cssValue: "var(--sandbox-semantic-color-readonly-border)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.readonly.text",
				cssName: "--sandbox-component-field-readonly-text",
				$type: "color",
				$value: "{semantic.color.readonly.text}",
				cssValue: "var(--sandbox-semantic-color-readonly-text)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.success.text",
				cssName: "--sandbox-component-field-success-text",
				$type: "color",
				$value: "{semantic.color.feedback.success.text}",
				cssValue: "var(--sandbox-semantic-color-feedback-success-text)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.field.text",
				cssName: "--sandbox-component-field-text",
				$type: "color",
				$value: "{semantic.color.text}",
				cssValue: "var(--sandbox-semantic-color-text)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.focus.color",
				cssName: "--sandbox-component-focus-color",
				$type: "color",
				$value: "{semantic.color.focus}",
				cssValue: "var(--sandbox-semantic-color-focus)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.focus.offset",
				cssName: "--sandbox-component-focus-offset",
				$type: "dimension",
				$value: "{semantic.focus.offset}",
				cssValue: "var(--sandbox-semantic-focus-offset)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.focus.width",
				cssName: "--sandbox-component-focus-width",
				$type: "dimension",
				$value: "{semantic.focus.width}",
				cssValue: "var(--sandbox-semantic-focus-width)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.grid.gap",
				cssName: "--sandbox-component-grid-gap",
				$type: "dimension",
				$value: "{semantic.spacing.4}",
				cssValue: "var(--sandbox-semantic-spacing-4)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.grid.min",
				cssName: "--sandbox-component-grid-min",
				$type: "dimension",
				$value: "{semantic.measure.grid}",
				cssValue: "var(--sandbox-semantic-measure-grid)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.motion.duration",
				cssName: "--sandbox-component-motion-duration",
				$type: "duration",
				$value: "{semantic.duration.fast}",
				cssValue: "var(--sandbox-semantic-duration-fast)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.motion.easing",
				cssName: "--sandbox-component-motion-easing",
				$type: "string",
				$value: "{semantic.easing}",
				cssValue: "var(--sandbox-semantic-easing)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.columns",
				cssName: "--sandbox-component-page-grid-columns",
				$type: "number",
				$value: "{semantic.page.grid.columns}",
				cssValue: "var(--sandbox-semantic-page-grid-columns)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.gap",
				cssName: "--sandbox-component-page-grid-gap",
				$type: "dimension",
				$value: "{semantic.page.grid.gap}",
				cssValue: "var(--sandbox-semantic-page-grid-gap)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.max.lg",
				cssName: "--sandbox-component-page-grid-max-lg",
				$type: "dimension",
				$value: "{semantic.page.grid.max.lg}",
				cssValue: "var(--sandbox-semantic-page-grid-max-lg)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.max.md",
				cssName: "--sandbox-component-page-grid-max-md",
				$type: "dimension",
				$value: "{semantic.page.grid.max.md}",
				cssValue: "var(--sandbox-semantic-page-grid-max-md)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.max.sm",
				cssName: "--sandbox-component-page-grid-max-sm",
				$type: "dimension",
				$value: "{semantic.page.grid.max.sm}",
				cssValue: "var(--sandbox-semantic-page-grid-max-sm)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.max.xl",
				cssName: "--sandbox-component-page-grid-max-xl",
				$type: "dimension",
				$value: "{semantic.page.grid.max.xl}",
				cssValue: "var(--sandbox-semantic-page-grid-max-xl)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.max.xxl",
				cssName: "--sandbox-component-page-grid-max-xxl",
				$type: "dimension",
				$value: "{semantic.page.grid.max.xxl}",
				cssValue: "var(--sandbox-semantic-page-grid-max-xxl)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.page.grid.padding",
				cssName: "--sandbox-component-page-grid-padding",
				$type: "dimension",
				$value: "{semantic.page.grid.padding}",
				cssValue: "var(--sandbox-semantic-page-grid-padding)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.preview.bottom.padding",
				cssName: "--sandbox-component-preview-bottom-padding",
				$type: "dimension",
				$value: "{semantic.spacing.12}",
				cssValue: "var(--sandbox-semantic-spacing-12)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.preview.inline.padding",
				cssName: "--sandbox-component-preview-inline-padding",
				$type: "dimension",
				$value: "{semantic.spacing.6}",
				cssValue: "var(--sandbox-semantic-spacing-6)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.preview.max",
				cssName: "--sandbox-component-preview-max",
				$type: "dimension",
				$value: "{semantic.measure.page}",
				cssValue: "var(--sandbox-semantic-measure-page)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.preview.top.padding",
				cssName: "--sandbox-component-preview-top-padding",
				$type: "dimension",
				$value: "{semantic.spacing.8}",
				cssValue: "var(--sandbox-semantic-spacing-8)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.swatch.border",
				cssName: "--sandbox-component-swatch-border",
				$type: "color",
				$value: "{semantic.color.border}",
				cssValue: "var(--sandbox-semantic-color-border)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.swatch.gap",
				cssName: "--sandbox-component-swatch-gap",
				$type: "dimension",
				$value: "{semantic.spacing.2}",
				cssValue: "var(--sandbox-semantic-spacing-2)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.swatch.height",
				cssName: "--sandbox-component-swatch-height",
				$type: "dimension",
				$value: "{semantic.swatch.height}",
				cssValue: "var(--sandbox-semantic-swatch-height)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.swatch.radius",
				cssName: "--sandbox-component-swatch-radius",
				$type: "dimension",
				$value: "{semantic.radius.sm}",
				cssValue: "var(--sandbox-semantic-radius-sm)",
				source: "src/tokens/sandbox/component.tokens.json"
			},
			{
				path: "component.swatch.width",
				cssName: "--sandbox-component-swatch-width",
				$type: "dimension",
				$value: "{semantic.swatch.width}",
				cssValue: "var(--sandbox-semantic-swatch-width)",
				source: "src/tokens/sandbox/component.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.100",
				cssName: "--sandbox-primitive-color-brand-100",
				$type: "color",
				$value: {
					alpha: 1,
					colorSpace: "oklch",
					components: [
						.9588,
						.0391,
						81.43
					]
				},
				cssValue: "oklch(95.88% 0.0391 81.43deg)",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.200",
				cssName: "--sandbox-primitive-color-brand-200",
				$type: "color",
				$value: {
					alpha: 1,
					colorSpace: "oklch",
					components: [
						.9375,
						.0598,
						81.43
					]
				},
				cssValue: "oklch(93.75% 0.0598 81.43deg)",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.300",
				cssName: "--sandbox-primitive-color-brand-300",
				$type: "color",
				$value: {
					alpha: 1,
					colorSpace: "oklch",
					components: [
						.9163,
						.081,
						81.43
					]
				},
				cssValue: "oklch(91.63% 0.081 81.43deg)",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.400",
				cssName: "--sandbox-primitive-color-brand-400",
				$type: "color",
				$value: {
					alpha: 1,
					colorSpace: "oklch",
					components: [
						.895,
						.1026,
						81.43
					]
				},
				cssValue: "oklch(89.5% 0.1026 81.43deg)",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.50",
				cssName: "--sandbox-primitive-color-brand-50",
				$type: "color",
				$value: {
					alpha: 1,
					colorSpace: "oklch",
					components: [
						.98,
						.0188,
						81.43
					]
				},
				cssValue: "oklch(98% 0.0188 81.43deg)",
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.600",
				cssName: "--sandbox-primitive-color-brand-600",
				$type: "color",
				$value: {
					alpha: 1,
					colorSpace: "oklch",
					components: [
						.7090282133133382,
						.12465223472809585,
						81.43132706493094
					]
				},
				cssValue: "oklch(70.903% 0.12465 81.431deg)",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.700",
				cssName: "--sandbox-primitive-color-brand-700",
				$type: "color",
				$value: {
					alpha: 1,
					colorSpace: "oklch",
					components: [
						.5443,
						.1123,
						81.43
					]
				},
				cssValue: "oklch(54.43% 0.1123 81.43deg)",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.800",
				cssName: "--sandbox-primitive-color-brand-800",
				$type: "color",
				$value: {
					alpha: 1,
					colorSpace: "oklch",
					components: [
						.3795,
						.0783,
						81.43
					]
				},
				cssValue: "oklch(37.95% 0.0783 81.43deg)",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.900",
				cssName: "--sandbox-primitive-color-brand-900",
				$type: "color",
				$value: {
					alpha: 1,
					colorSpace: "oklch",
					components: [
						.2148,
						.0443,
						81.43
					]
				},
				cssValue: "oklch(21.48% 0.0443 81.43deg)",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.color.brand.950",
				cssName: "--sandbox-primitive-color-brand-950",
				$type: "color",
				$value: {
					alpha: 1,
					colorSpace: "oklch",
					components: [
						.05,
						.011,
						81.43
					]
				},
				cssValue: "oklch(5% 0.011 81.43deg)",
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.easing",
				cssName: "--sandbox-primitive-easing",
				$type: "string",
				$value: "ease-out",
				cssValue: "ease-out",
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.columns",
				cssName: "--sandbox-primitive-page-grid-columns",
				$type: "number",
				$value: 12,
				cssValue: "12",
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.reference",
				cssName: "--sandbox-primitive-page-grid-reference",
				$type: "string",
				$value: "Bootstrap 5.3-compatible",
				cssValue: "Bootstrap 5.3-compatible",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.page.grid.system",
				cssName: "--sandbox-primitive-page-grid-system",
				$type: "string",
				$value: "Custom Grid System",
				cssValue: "Custom Grid System",
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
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
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.type.weight.semibold",
				cssName: "--sandbox-primitive-type-weight-semibold",
				$type: "fontWeight",
				$value: 600,
				cssValue: "600",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.weight.medium",
				cssName: "--sandbox-primitive-weight-medium",
				$type: "fontWeight",
				$value: 500,
				cssValue: "500",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.weight.regular",
				cssName: "--sandbox-primitive-weight-regular",
				$type: "fontWeight",
				$value: 400,
				cssValue: "400",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "primitive.weight.semibold",
				cssName: "--sandbox-primitive-weight-semibold",
				$type: "fontWeight",
				$value: 600,
				cssValue: "600",
				source: "src/tokens/sandbox/primitive.tokens.json"
			},
			{
				path: "semantic.bar.height",
				cssName: "--sandbox-semantic-bar-height",
				$type: "dimension",
				$value: "{primitive.size.16}",
				cssValue: "var(--sandbox-primitive-size-16)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.border.width",
				cssName: "--sandbox-semantic-border-width",
				$type: "dimension",
				$value: "{primitive.size.1}",
				cssValue: "var(--sandbox-primitive-size-1)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.action",
				cssName: "--sandbox-semantic-color-action",
				$type: "color",
				$value: "{primitive.color.brand.500}",
				cssValue: "var(--sandbox-primitive-color-brand-500)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.border",
				cssName: "--sandbox-semantic-color-border",
				$type: "color",
				$value: "{primitive.color.border}",
				cssValue: "var(--sandbox-primitive-color-border)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.canvas",
				cssName: "--sandbox-semantic-color-canvas",
				$type: "color",
				$value: "{primitive.color.white}",
				cssValue: "var(--sandbox-primitive-color-white)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.disabled.bg",
				cssName: "--sandbox-semantic-color-disabled-bg",
				$type: "color",
				$value: "{primitive.color.control.disabled.tint}",
				cssValue: "var(--sandbox-primitive-color-control-disabled-tint)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.disabled.border",
				cssName: "--sandbox-semantic-color-disabled-border",
				$type: "color",
				$value: "{primitive.color.control.border}",
				cssValue: "var(--sandbox-primitive-color-control-border)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.disabled.text",
				cssName: "--sandbox-semantic-color-disabled-text",
				$type: "color",
				$value: "{primitive.color.control.disabled.ink}",
				cssValue: "var(--sandbox-primitive-color-control-disabled-ink)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.error",
				cssName: "--sandbox-semantic-color-error",
				$type: "color",
				$value: "{primitive.color.error.500}",
				cssValue: "var(--sandbox-primitive-color-error-500)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.feedback.error.text",
				cssName: "--sandbox-semantic-color-feedback-error-text",
				$type: "color",
				$value: "{primitive.color.error.600}",
				cssValue: "var(--sandbox-primitive-color-error-600)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.feedback.info.text",
				cssName: "--sandbox-semantic-color-feedback-info-text",
				$type: "color",
				$value: "{primitive.color.info.600}",
				cssValue: "var(--sandbox-primitive-color-info-600)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.feedback.success.text",
				cssName: "--sandbox-semantic-color-feedback-success-text",
				$type: "color",
				$value: "{primitive.color.success.600}",
				cssValue: "var(--sandbox-primitive-color-success-600)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.field.border",
				cssName: "--sandbox-semantic-color-field-border",
				$type: "color",
				$value: "{primitive.color.control.border}",
				cssValue: "var(--sandbox-primitive-color-control-border)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.focus",
				cssName: "--sandbox-semantic-color-focus",
				$type: "color",
				$value: "{primitive.color.neutral.500}",
				cssValue: "var(--sandbox-primitive-color-neutral-500)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.help.text",
				cssName: "--sandbox-semantic-color-help-text",
				$type: "color",
				$value: "{primitive.color.muted}",
				cssValue: "var(--sandbox-primitive-color-muted)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.info",
				cssName: "--sandbox-semantic-color-info",
				$type: "color",
				$value: "{primitive.color.info.500}",
				cssValue: "var(--sandbox-primitive-color-info-500)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.muted",
				cssName: "--sandbox-semantic-color-muted",
				$type: "color",
				$value: "{primitive.color.muted}",
				cssValue: "var(--sandbox-primitive-color-muted)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.on.action",
				cssName: "--sandbox-semantic-color-on-action",
				$type: "color",
				$value: "{primitive.color.neutral.500}",
				cssValue: "var(--sandbox-primitive-color-neutral-500)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.on.selected",
				cssName: "--sandbox-semantic-color-on-selected",
				$type: "color",
				$value: "{primitive.color.white}",
				cssValue: "var(--sandbox-primitive-color-white)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.readonly.bg",
				cssName: "--sandbox-semantic-color-readonly-bg",
				$type: "color",
				$value: "{primitive.color.control.tint}",
				cssValue: "var(--sandbox-primitive-color-control-tint)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.readonly.border",
				cssName: "--sandbox-semantic-color-readonly-border",
				$type: "color",
				$value: "{primitive.color.control.border}",
				cssValue: "var(--sandbox-primitive-color-control-border)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.readonly.text",
				cssName: "--sandbox-semantic-color-readonly-text",
				$type: "color",
				$value: "{primitive.color.control.readonly.ink}",
				cssValue: "var(--sandbox-primitive-color-control-readonly-ink)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.selected",
				cssName: "--sandbox-semantic-color-selected",
				$type: "color",
				$value: "{primitive.color.neutral.500}",
				cssValue: "var(--sandbox-primitive-color-neutral-500)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.success",
				cssName: "--sandbox-semantic-color-success",
				$type: "color",
				$value: "{primitive.color.success.500}",
				cssValue: "var(--sandbox-primitive-color-success-500)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.surface",
				cssName: "--sandbox-semantic-color-surface",
				$type: "color",
				$value: "{primitive.color.white}",
				cssValue: "var(--sandbox-primitive-color-white)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.text",
				cssName: "--sandbox-semantic-color-text",
				$type: "color",
				$value: "{primitive.color.neutral.500}",
				cssValue: "var(--sandbox-primitive-color-neutral-500)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.color.warning",
				cssName: "--sandbox-semantic-color-warning",
				$type: "color",
				$value: "{primitive.color.warning.500}",
				cssValue: "var(--sandbox-primitive-color-warning-500)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.control.height",
				cssName: "--sandbox-semantic-control-height",
				$type: "dimension",
				$value: "{primitive.size.44}",
				cssValue: "var(--sandbox-primitive-size-44)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.duration.fast",
				cssName: "--sandbox-semantic-duration-fast",
				$type: "duration",
				$value: "{primitive.duration.fast}",
				cssValue: "var(--sandbox-primitive-duration-fast)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.easing",
				cssName: "--sandbox-semantic-easing",
				$type: "string",
				$value: "{primitive.easing}",
				cssValue: "var(--sandbox-primitive-easing)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.focus.offset",
				cssName: "--sandbox-semantic-focus-offset",
				$type: "dimension",
				$value: "{primitive.size.2}",
				cssValue: "var(--sandbox-primitive-size-2)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.focus.width",
				cssName: "--sandbox-semantic-focus-width",
				$type: "dimension",
				$value: "{primitive.size.2}",
				cssValue: "var(--sandbox-primitive-size-2)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.font.body",
				cssName: "--sandbox-semantic-font-body",
				$type: "fontFamily",
				$value: "{primitive.type.font.body}",
				cssValue: "var(--sandbox-primitive-type-font-body)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.font.display",
				cssName: "--sandbox-semantic-font-display",
				$type: "fontFamily",
				$value: "{primitive.type.font.display}",
				cssValue: "var(--sandbox-primitive-type-font-display)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.font.mono",
				cssName: "--sandbox-semantic-font-mono",
				$type: "fontFamily",
				$value: "{primitive.font.mono}",
				cssValue: "var(--sandbox-primitive-font-mono)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.body",
				cssName: "--sandbox-semantic-leading-body",
				$type: "dimension",
				$value: "{primitive.type.leading.body}",
				cssValue: "var(--sandbox-primitive-type-leading-body)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.body-lg",
				cssName: "--sandbox-semantic-leading-body-lg",
				$type: "dimension",
				$value: "{primitive.type.leading.body-lg}",
				cssValue: "var(--sandbox-primitive-type-leading-body-lg)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.body-sm",
				cssName: "--sandbox-semantic-leading-body-sm",
				$type: "dimension",
				$value: "{primitive.type.leading.body-sm}",
				cssValue: "var(--sandbox-primitive-type-leading-body-sm)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.display",
				cssName: "--sandbox-semantic-leading-display",
				$type: "dimension",
				$value: "{primitive.type.leading.display}",
				cssValue: "var(--sandbox-primitive-type-leading-display)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h1",
				cssName: "--sandbox-semantic-leading-h1",
				$type: "dimension",
				$value: "{primitive.type.leading.h1}",
				cssValue: "var(--sandbox-primitive-type-leading-h1)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h2",
				cssName: "--sandbox-semantic-leading-h2",
				$type: "dimension",
				$value: "{primitive.type.leading.h2}",
				cssValue: "var(--sandbox-primitive-type-leading-h2)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h3",
				cssName: "--sandbox-semantic-leading-h3",
				$type: "dimension",
				$value: "{primitive.type.leading.h3}",
				cssValue: "var(--sandbox-primitive-type-leading-h3)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h4",
				cssName: "--sandbox-semantic-leading-h4",
				$type: "dimension",
				$value: "{primitive.type.leading.h4}",
				cssValue: "var(--sandbox-primitive-type-leading-h4)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h5",
				cssName: "--sandbox-semantic-leading-h5",
				$type: "dimension",
				$value: "{primitive.type.leading.h5}",
				cssValue: "var(--sandbox-primitive-type-leading-h5)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.h6",
				cssName: "--sandbox-semantic-leading-h6",
				$type: "dimension",
				$value: "{primitive.type.leading.h6}",
				cssValue: "var(--sandbox-primitive-type-leading-h6)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.label",
				cssName: "--sandbox-semantic-leading-label",
				$type: "dimension",
				$value: "{primitive.type.leading.label}",
				cssValue: "var(--sandbox-primitive-type-leading-label)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.leading.note",
				cssName: "--sandbox-semantic-leading-note",
				$type: "dimension",
				$value: "{primitive.type.leading.note}",
				cssValue: "var(--sandbox-primitive-type-leading-note)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.macro.container.gutter",
				cssName: "--sandbox-semantic-macro-container-gutter",
				$type: "dimension",
				$value: "{primitive.spacing.6}",
				cssValue: "var(--sandbox-primitive-spacing-6)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.macro.footer.gap",
				cssName: "--sandbox-semantic-macro-footer-gap",
				$type: "dimension",
				$value: "{primitive.spacing.12}",
				cssValue: "var(--sandbox-primitive-spacing-12)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.macro.section.gap",
				cssName: "--sandbox-semantic-macro-section-gap",
				$type: "dimension",
				$value: "{primitive.spacing.8}",
				cssValue: "var(--sandbox-primitive-spacing-8)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.measure.body",
				cssName: "--sandbox-semantic-measure-body",
				$type: "dimension",
				$value: "{primitive.measure.body}",
				cssValue: "var(--sandbox-primitive-measure-body)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.measure.grid",
				cssName: "--sandbox-semantic-measure-grid",
				$type: "dimension",
				$value: "{primitive.measure.grid}",
				cssValue: "var(--sandbox-primitive-measure-grid)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.measure.page",
				cssName: "--sandbox-semantic-measure-page",
				$type: "dimension",
				$value: "{primitive.measure.page}",
				cssValue: "var(--sandbox-primitive-measure-page)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.micro.card.gap",
				cssName: "--sandbox-semantic-micro-card-gap",
				$type: "dimension",
				$value: "{primitive.spacing.4}",
				cssValue: "var(--sandbox-primitive-spacing-4)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.micro.control.inset.block",
				cssName: "--sandbox-semantic-micro-control-inset-block",
				$type: "dimension",
				$value: "{primitive.spacing.2}",
				cssValue: "var(--sandbox-primitive-spacing-2)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.micro.control.inset.inline",
				cssName: "--sandbox-semantic-micro-control-inset-inline",
				$type: "dimension",
				$value: "{primitive.spacing.4}",
				cssValue: "var(--sandbox-primitive-spacing-4)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.micro.field.gap",
				cssName: "--sandbox-semantic-micro-field-gap",
				$type: "dimension",
				$value: "{primitive.spacing.1}",
				cssValue: "var(--sandbox-primitive-spacing-1)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.micro.icon.gap",
				cssName: "--sandbox-semantic-micro-icon-gap",
				$type: "dimension",
				$value: "{primitive.spacing.2}",
				cssValue: "var(--sandbox-primitive-spacing-2)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.columns",
				cssName: "--sandbox-semantic-page-grid-columns",
				$type: "number",
				$value: "{primitive.page.grid.columns}",
				cssValue: "var(--sandbox-primitive-page-grid-columns)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.gap",
				cssName: "--sandbox-semantic-page-grid-gap",
				$type: "dimension",
				$value: "{primitive.spacing.6}",
				cssValue: "var(--sandbox-primitive-spacing-6)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.max.lg",
				cssName: "--sandbox-semantic-page-grid-max-lg",
				$type: "dimension",
				$value: "{primitive.page.grid.max.lg}",
				cssValue: "var(--sandbox-primitive-page-grid-max-lg)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.max.md",
				cssName: "--sandbox-semantic-page-grid-max-md",
				$type: "dimension",
				$value: "{primitive.page.grid.max.md}",
				cssValue: "var(--sandbox-primitive-page-grid-max-md)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.max.sm",
				cssName: "--sandbox-semantic-page-grid-max-sm",
				$type: "dimension",
				$value: "{primitive.page.grid.max.sm}",
				cssValue: "var(--sandbox-primitive-page-grid-max-sm)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.max.xl",
				cssName: "--sandbox-semantic-page-grid-max-xl",
				$type: "dimension",
				$value: "{primitive.page.grid.max.xl}",
				cssValue: "var(--sandbox-primitive-page-grid-max-xl)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.max.xxl",
				cssName: "--sandbox-semantic-page-grid-max-xxl",
				$type: "dimension",
				$value: "{primitive.page.grid.max.xxl}",
				cssValue: "var(--sandbox-primitive-page-grid-max-xxl)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.padding",
				cssName: "--sandbox-semantic-page-grid-padding",
				$type: "dimension",
				$value: "{primitive.spacing.3}",
				cssValue: "var(--sandbox-primitive-spacing-3)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.reference",
				cssName: "--sandbox-semantic-page-grid-reference",
				$type: "string",
				$value: "{primitive.page.grid.reference}",
				cssValue: "var(--sandbox-primitive-page-grid-reference)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.page.grid.system",
				cssName: "--sandbox-semantic-page-grid-system",
				$type: "string",
				$value: "{primitive.page.grid.system}",
				cssValue: "var(--sandbox-primitive-page-grid-system)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.radius.lg",
				cssName: "--sandbox-semantic-radius-lg",
				$type: "dimension",
				$value: "{primitive.size.8}",
				cssValue: "var(--sandbox-primitive-size-8)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.radius.md",
				cssName: "--sandbox-semantic-radius-md",
				$type: "dimension",
				$value: "{primitive.size.6}",
				cssValue: "var(--sandbox-primitive-size-6)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.radius.sm",
				cssName: "--sandbox-semantic-radius-sm",
				$type: "dimension",
				$value: "{primitive.size.4}",
				cssValue: "var(--sandbox-primitive-size-4)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.body",
				cssName: "--sandbox-semantic-size-body",
				$type: "dimension",
				$value: "{primitive.type.size.body}",
				cssValue: "var(--sandbox-primitive-type-size-body)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.body-lg",
				cssName: "--sandbox-semantic-size-body-lg",
				$type: "dimension",
				$value: "{primitive.type.size.body-lg}",
				cssValue: "var(--sandbox-primitive-type-size-body-lg)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.body-sm",
				cssName: "--sandbox-semantic-size-body-sm",
				$type: "dimension",
				$value: "{primitive.type.size.body-sm}",
				cssValue: "var(--sandbox-primitive-type-size-body-sm)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.display",
				cssName: "--sandbox-semantic-size-display",
				$type: "dimension",
				$value: "{primitive.type.size.display}",
				cssValue: "var(--sandbox-primitive-type-size-display)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h1",
				cssName: "--sandbox-semantic-size-h1",
				$type: "dimension",
				$value: "{primitive.type.size.h1}",
				cssValue: "var(--sandbox-primitive-type-size-h1)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h2",
				cssName: "--sandbox-semantic-size-h2",
				$type: "dimension",
				$value: "{primitive.type.size.h2}",
				cssValue: "var(--sandbox-primitive-type-size-h2)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h3",
				cssName: "--sandbox-semantic-size-h3",
				$type: "dimension",
				$value: "{primitive.type.size.h3}",
				cssValue: "var(--sandbox-primitive-type-size-h3)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h4",
				cssName: "--sandbox-semantic-size-h4",
				$type: "dimension",
				$value: "{primitive.type.size.h4}",
				cssValue: "var(--sandbox-primitive-type-size-h4)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h5",
				cssName: "--sandbox-semantic-size-h5",
				$type: "dimension",
				$value: "{primitive.type.size.h5}",
				cssValue: "var(--sandbox-primitive-type-size-h5)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.h6",
				cssName: "--sandbox-semantic-size-h6",
				$type: "dimension",
				$value: "{primitive.type.size.h6}",
				cssValue: "var(--sandbox-primitive-type-size-h6)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.label",
				cssName: "--sandbox-semantic-size-label",
				$type: "dimension",
				$value: "{primitive.type.size.label}",
				cssValue: "var(--sandbox-primitive-type-size-label)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.size.note",
				cssName: "--sandbox-semantic-size-note",
				$type: "dimension",
				$value: "{primitive.type.size.note}",
				cssValue: "var(--sandbox-primitive-type-size-note)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.1",
				cssName: "--sandbox-semantic-spacing-1",
				$type: "dimension",
				$value: "{primitive.spacing.1}",
				cssValue: "var(--sandbox-primitive-spacing-1)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.10",
				cssName: "--sandbox-semantic-spacing-10",
				$type: "dimension",
				$value: "{primitive.spacing.10}",
				cssValue: "var(--sandbox-primitive-spacing-10)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.11",
				cssName: "--sandbox-semantic-spacing-11",
				$type: "dimension",
				$value: "{primitive.spacing.11}",
				cssValue: "var(--sandbox-primitive-spacing-11)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.12",
				cssName: "--sandbox-semantic-spacing-12",
				$type: "dimension",
				$value: "{primitive.spacing.12}",
				cssValue: "var(--sandbox-primitive-spacing-12)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.13",
				cssName: "--sandbox-semantic-spacing-13",
				$type: "dimension",
				$value: "{primitive.spacing.13}",
				cssValue: "var(--sandbox-primitive-spacing-13)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.14",
				cssName: "--sandbox-semantic-spacing-14",
				$type: "dimension",
				$value: "{primitive.spacing.14}",
				cssValue: "var(--sandbox-primitive-spacing-14)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.15",
				cssName: "--sandbox-semantic-spacing-15",
				$type: "dimension",
				$value: "{primitive.spacing.15}",
				cssValue: "var(--sandbox-primitive-spacing-15)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.16",
				cssName: "--sandbox-semantic-spacing-16",
				$type: "dimension",
				$value: "{primitive.spacing.16}",
				cssValue: "var(--sandbox-primitive-spacing-16)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.17",
				cssName: "--sandbox-semantic-spacing-17",
				$type: "dimension",
				$value: "{primitive.spacing.17}",
				cssValue: "var(--sandbox-primitive-spacing-17)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.18",
				cssName: "--sandbox-semantic-spacing-18",
				$type: "dimension",
				$value: "{primitive.spacing.18}",
				cssValue: "var(--sandbox-primitive-spacing-18)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.19",
				cssName: "--sandbox-semantic-spacing-19",
				$type: "dimension",
				$value: "{primitive.spacing.19}",
				cssValue: "var(--sandbox-primitive-spacing-19)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.2",
				cssName: "--sandbox-semantic-spacing-2",
				$type: "dimension",
				$value: "{primitive.spacing.2}",
				cssValue: "var(--sandbox-primitive-spacing-2)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.20",
				cssName: "--sandbox-semantic-spacing-20",
				$type: "dimension",
				$value: "{primitive.spacing.20}",
				cssValue: "var(--sandbox-primitive-spacing-20)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.21",
				cssName: "--sandbox-semantic-spacing-21",
				$type: "dimension",
				$value: "{primitive.spacing.21}",
				cssValue: "var(--sandbox-primitive-spacing-21)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.22",
				cssName: "--sandbox-semantic-spacing-22",
				$type: "dimension",
				$value: "{primitive.spacing.22}",
				cssValue: "var(--sandbox-primitive-spacing-22)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.23",
				cssName: "--sandbox-semantic-spacing-23",
				$type: "dimension",
				$value: "{primitive.spacing.23}",
				cssValue: "var(--sandbox-primitive-spacing-23)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.24",
				cssName: "--sandbox-semantic-spacing-24",
				$type: "dimension",
				$value: "{primitive.spacing.24}",
				cssValue: "var(--sandbox-primitive-spacing-24)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.25",
				cssName: "--sandbox-semantic-spacing-25",
				$type: "dimension",
				$value: "{primitive.spacing.25}",
				cssValue: "var(--sandbox-primitive-spacing-25)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.26",
				cssName: "--sandbox-semantic-spacing-26",
				$type: "dimension",
				$value: "{primitive.spacing.26}",
				cssValue: "var(--sandbox-primitive-spacing-26)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.27",
				cssName: "--sandbox-semantic-spacing-27",
				$type: "dimension",
				$value: "{primitive.spacing.27}",
				cssValue: "var(--sandbox-primitive-spacing-27)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.28",
				cssName: "--sandbox-semantic-spacing-28",
				$type: "dimension",
				$value: "{primitive.spacing.28}",
				cssValue: "var(--sandbox-primitive-spacing-28)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.29",
				cssName: "--sandbox-semantic-spacing-29",
				$type: "dimension",
				$value: "{primitive.spacing.29}",
				cssValue: "var(--sandbox-primitive-spacing-29)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.3",
				cssName: "--sandbox-semantic-spacing-3",
				$type: "dimension",
				$value: "{primitive.spacing.3}",
				cssValue: "var(--sandbox-primitive-spacing-3)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.30",
				cssName: "--sandbox-semantic-spacing-30",
				$type: "dimension",
				$value: "{primitive.spacing.30}",
				cssValue: "var(--sandbox-primitive-spacing-30)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.31",
				cssName: "--sandbox-semantic-spacing-31",
				$type: "dimension",
				$value: "{primitive.spacing.31}",
				cssValue: "var(--sandbox-primitive-spacing-31)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.32",
				cssName: "--sandbox-semantic-spacing-32",
				$type: "dimension",
				$value: "{primitive.spacing.32}",
				cssValue: "var(--sandbox-primitive-spacing-32)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.33",
				cssName: "--sandbox-semantic-spacing-33",
				$type: "dimension",
				$value: "{primitive.spacing.33}",
				cssValue: "var(--sandbox-primitive-spacing-33)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.34",
				cssName: "--sandbox-semantic-spacing-34",
				$type: "dimension",
				$value: "{primitive.spacing.34}",
				cssValue: "var(--sandbox-primitive-spacing-34)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.35",
				cssName: "--sandbox-semantic-spacing-35",
				$type: "dimension",
				$value: "{primitive.spacing.35}",
				cssValue: "var(--sandbox-primitive-spacing-35)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.36",
				cssName: "--sandbox-semantic-spacing-36",
				$type: "dimension",
				$value: "{primitive.spacing.36}",
				cssValue: "var(--sandbox-primitive-spacing-36)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.37",
				cssName: "--sandbox-semantic-spacing-37",
				$type: "dimension",
				$value: "{primitive.spacing.37}",
				cssValue: "var(--sandbox-primitive-spacing-37)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.38",
				cssName: "--sandbox-semantic-spacing-38",
				$type: "dimension",
				$value: "{primitive.spacing.38}",
				cssValue: "var(--sandbox-primitive-spacing-38)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.39",
				cssName: "--sandbox-semantic-spacing-39",
				$type: "dimension",
				$value: "{primitive.spacing.39}",
				cssValue: "var(--sandbox-primitive-spacing-39)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.4",
				cssName: "--sandbox-semantic-spacing-4",
				$type: "dimension",
				$value: "{primitive.spacing.4}",
				cssValue: "var(--sandbox-primitive-spacing-4)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.40",
				cssName: "--sandbox-semantic-spacing-40",
				$type: "dimension",
				$value: "{primitive.spacing.40}",
				cssValue: "var(--sandbox-primitive-spacing-40)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.41",
				cssName: "--sandbox-semantic-spacing-41",
				$type: "dimension",
				$value: "{primitive.spacing.41}",
				cssValue: "var(--sandbox-primitive-spacing-41)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.42",
				cssName: "--sandbox-semantic-spacing-42",
				$type: "dimension",
				$value: "{primitive.spacing.42}",
				cssValue: "var(--sandbox-primitive-spacing-42)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.43",
				cssName: "--sandbox-semantic-spacing-43",
				$type: "dimension",
				$value: "{primitive.spacing.43}",
				cssValue: "var(--sandbox-primitive-spacing-43)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.44",
				cssName: "--sandbox-semantic-spacing-44",
				$type: "dimension",
				$value: "{primitive.spacing.44}",
				cssValue: "var(--sandbox-primitive-spacing-44)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.45",
				cssName: "--sandbox-semantic-spacing-45",
				$type: "dimension",
				$value: "{primitive.spacing.45}",
				cssValue: "var(--sandbox-primitive-spacing-45)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.46",
				cssName: "--sandbox-semantic-spacing-46",
				$type: "dimension",
				$value: "{primitive.spacing.46}",
				cssValue: "var(--sandbox-primitive-spacing-46)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.47",
				cssName: "--sandbox-semantic-spacing-47",
				$type: "dimension",
				$value: "{primitive.spacing.47}",
				cssValue: "var(--sandbox-primitive-spacing-47)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.48",
				cssName: "--sandbox-semantic-spacing-48",
				$type: "dimension",
				$value: "{primitive.spacing.48}",
				cssValue: "var(--sandbox-primitive-spacing-48)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.49",
				cssName: "--sandbox-semantic-spacing-49",
				$type: "dimension",
				$value: "{primitive.spacing.49}",
				cssValue: "var(--sandbox-primitive-spacing-49)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.5",
				cssName: "--sandbox-semantic-spacing-5",
				$type: "dimension",
				$value: "{primitive.spacing.5}",
				cssValue: "var(--sandbox-primitive-spacing-5)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.50",
				cssName: "--sandbox-semantic-spacing-50",
				$type: "dimension",
				$value: "{primitive.spacing.50}",
				cssValue: "var(--sandbox-primitive-spacing-50)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.51",
				cssName: "--sandbox-semantic-spacing-51",
				$type: "dimension",
				$value: "{primitive.spacing.51}",
				cssValue: "var(--sandbox-primitive-spacing-51)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.52",
				cssName: "--sandbox-semantic-spacing-52",
				$type: "dimension",
				$value: "{primitive.spacing.52}",
				cssValue: "var(--sandbox-primitive-spacing-52)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.53",
				cssName: "--sandbox-semantic-spacing-53",
				$type: "dimension",
				$value: "{primitive.spacing.53}",
				cssValue: "var(--sandbox-primitive-spacing-53)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.54",
				cssName: "--sandbox-semantic-spacing-54",
				$type: "dimension",
				$value: "{primitive.spacing.54}",
				cssValue: "var(--sandbox-primitive-spacing-54)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.55",
				cssName: "--sandbox-semantic-spacing-55",
				$type: "dimension",
				$value: "{primitive.spacing.55}",
				cssValue: "var(--sandbox-primitive-spacing-55)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.56",
				cssName: "--sandbox-semantic-spacing-56",
				$type: "dimension",
				$value: "{primitive.spacing.56}",
				cssValue: "var(--sandbox-primitive-spacing-56)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.57",
				cssName: "--sandbox-semantic-spacing-57",
				$type: "dimension",
				$value: "{primitive.spacing.57}",
				cssValue: "var(--sandbox-primitive-spacing-57)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.58",
				cssName: "--sandbox-semantic-spacing-58",
				$type: "dimension",
				$value: "{primitive.spacing.58}",
				cssValue: "var(--sandbox-primitive-spacing-58)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.59",
				cssName: "--sandbox-semantic-spacing-59",
				$type: "dimension",
				$value: "{primitive.spacing.59}",
				cssValue: "var(--sandbox-primitive-spacing-59)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.6",
				cssName: "--sandbox-semantic-spacing-6",
				$type: "dimension",
				$value: "{primitive.spacing.6}",
				cssValue: "var(--sandbox-primitive-spacing-6)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.60",
				cssName: "--sandbox-semantic-spacing-60",
				$type: "dimension",
				$value: "{primitive.spacing.60}",
				cssValue: "var(--sandbox-primitive-spacing-60)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.61",
				cssName: "--sandbox-semantic-spacing-61",
				$type: "dimension",
				$value: "{primitive.spacing.61}",
				cssValue: "var(--sandbox-primitive-spacing-61)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.62",
				cssName: "--sandbox-semantic-spacing-62",
				$type: "dimension",
				$value: "{primitive.spacing.62}",
				cssValue: "var(--sandbox-primitive-spacing-62)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.63",
				cssName: "--sandbox-semantic-spacing-63",
				$type: "dimension",
				$value: "{primitive.spacing.63}",
				cssValue: "var(--sandbox-primitive-spacing-63)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.64",
				cssName: "--sandbox-semantic-spacing-64",
				$type: "dimension",
				$value: "{primitive.spacing.64}",
				cssValue: "var(--sandbox-primitive-spacing-64)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.7",
				cssName: "--sandbox-semantic-spacing-7",
				$type: "dimension",
				$value: "{primitive.spacing.7}",
				cssValue: "var(--sandbox-primitive-spacing-7)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.8",
				cssName: "--sandbox-semantic-spacing-8",
				$type: "dimension",
				$value: "{primitive.spacing.8}",
				cssValue: "var(--sandbox-primitive-spacing-8)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.spacing.9",
				cssName: "--sandbox-semantic-spacing-9",
				$type: "dimension",
				$value: "{primitive.spacing.9}",
				cssValue: "var(--sandbox-primitive-spacing-9)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.swatch.height",
				cssName: "--sandbox-semantic-swatch-height",
				$type: "dimension",
				$value: "{primitive.size.32}",
				cssValue: "var(--sandbox-primitive-size-32)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.swatch.width",
				cssName: "--sandbox-semantic-swatch-width",
				$type: "dimension",
				$value: "{primitive.size.48}",
				cssValue: "var(--sandbox-primitive-size-48)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.weight.medium",
				cssName: "--sandbox-semantic-weight-medium",
				$type: "fontWeight",
				$value: "{primitive.weight.medium}",
				cssValue: "var(--sandbox-primitive-weight-medium)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.weight.regular",
				cssName: "--sandbox-semantic-weight-regular",
				$type: "fontWeight",
				$value: "{primitive.weight.regular}",
				cssValue: "var(--sandbox-primitive-weight-regular)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			},
			{
				path: "semantic.weight.semibold",
				cssName: "--sandbox-semantic-weight-semibold",
				$type: "fontWeight",
				$value: "{primitive.type.weight.semibold}",
				cssValue: "var(--sandbox-primitive-type-weight-semibold)",
				source: "src/tokens/sandbox/semantic.tokens.json"
			}
		],
		overrides: [{
			path: "component.catalog.padding",
			cssName: "--sandbox-component-catalog-padding",
			$type: "dimension",
			$value: "{semantic.spacing.4}",
			cssValue: "var(--sandbox-semantic-spacing-4)",
			source: "src/tokens/sandbox/overrides/mobile.tokens.json"
		}]
	},
	shell: {
		sources: [
			"src/tokens/shell/primitive.tokens.json",
			"src/tokens/shell/semantic.tokens.json",
			"src/tokens/shell/component.tokens.json"
		],
		entries: [
			{
				path: "component.content.max",
				cssName: "--shell-component-content-max",
				$type: "dimension",
				$value: "{semantic.content.max}",
				cssValue: "var(--shell-content-max)",
				source: "src/tokens/shell/component.tokens.json"
			},
			{
				path: "component.control.height",
				cssName: "--shell-component-control-height",
				$type: "dimension",
				$value: "{semantic.measure.36}",
				cssValue: "var(--shell-measure-36)",
				source: "src/tokens/shell/component.tokens.json"
			},
			{
				path: "component.header.height",
				cssName: "--shell-component-header-height",
				$type: "dimension",
				$value: "{semantic.header.height}",
				cssValue: "var(--shell-header-height)",
				source: "src/tokens/shell/component.tokens.json"
			},
			{
				path: "component.overview.inset",
				cssName: "--shell-component-overview-inset",
				$type: "dimension",
				$value: "{semantic.space.5}",
				cssValue: "var(--shell-space-5)",
				source: "src/tokens/shell/component.tokens.json"
			},
			{
				path: "component.overview.mobile.inset",
				cssName: "--shell-component-overview-mobile-inset",
				$type: "dimension",
				$value: "{semantic.space.4}",
				cssValue: "var(--shell-space-4)",
				source: "src/tokens/shell/component.tokens.json"
			},
			{
				path: "component.sidebar.external.mobile.width",
				cssName: "--sidebar-mobile-width",
				$type: "dimension",
				$value: "{semantic.sidebar.mobile.width}",
				cssValue: "var(--shell-sidebar-mobile-width)",
				source: "src/tokens/shell/component.tokens.json"
			},
			{
				path: "component.sidebar.external.width",
				cssName: "--sidebar-width",
				$type: "dimension",
				$value: "{semantic.sidebar.width}",
				cssValue: "var(--shell-sidebar-width)",
				source: "src/tokens/shell/component.tokens.json"
			},
			{
				path: "component.sidebar.width",
				cssName: "--shell-component-sidebar-width",
				$type: "dimension",
				$value: "{semantic.sidebar.width}",
				cssValue: "var(--shell-sidebar-width)",
				source: "src/tokens/shell/component.tokens.json"
			},
			{
				path: "component.table.inset",
				cssName: "--shell-component-table-inset",
				$type: "dimension",
				$value: "{semantic.space.3}",
				cssValue: "var(--shell-space-3)",
				source: "src/tokens/shell/component.tokens.json"
			},
			{
				path: "component.table.mobile.inset",
				cssName: "--shell-component-table-mobile-inset",
				$type: "dimension",
				$value: "{semantic.space.2}",
				cssValue: "var(--shell-space-2)",
				source: "src/tokens/shell/component.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.leading.1.1",
				cssName: "--shell-primitive-leading-1-1",
				$type: "number",
				$value: 1.1,
				cssValue: "1.1",
				source: "src/tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.leading.1.25",
				cssName: "--shell-primitive-leading-1-25",
				$type: "number",
				$value: 1.25,
				cssValue: "1.25",
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.measure.41",
				cssName: "--shell-primitive-measure-41",
				$type: "string",
				$value: "62ch",
				cssValue: "62ch",
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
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
				source: "src/tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.weight.400",
				cssName: "--shell-primitive-weight-400",
				$type: "fontWeight",
				$value: 400,
				cssValue: "400",
				source: "src/tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.weight.500",
				cssName: "--shell-primitive-weight-500",
				$type: "fontWeight",
				$value: 500,
				cssValue: "500",
				source: "src/tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.weight.600",
				cssName: "--shell-primitive-weight-600",
				$type: "fontWeight",
				$value: 600,
				cssValue: "600",
				source: "src/tokens/shell/primitive.tokens.json"
			},
			{
				path: "primitive.weight.700",
				cssName: "--shell-primitive-weight-700",
				$type: "fontWeight",
				$value: 700,
				cssValue: "700",
				source: "src/tokens/shell/primitive.tokens.json"
			},
			{
				path: "semantic.accent",
				cssName: "--shell-accent",
				$type: "color",
				$value: "{primitive.accent}",
				cssValue: "var(--shell-primitive-accent)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.amber.border",
				cssName: "--shell-atomic-amber-border",
				$type: "color",
				$value: "{primitive.atomic.amber.border}",
				cssValue: "var(--shell-primitive-atomic-amber-border)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.amber.ink",
				cssName: "--shell-atomic-amber-ink",
				$type: "color",
				$value: "{primitive.atomic.amber.ink}",
				cssValue: "var(--shell-primitive-atomic-amber-ink)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.amber.surface",
				cssName: "--shell-atomic-amber-surface",
				$type: "color",
				$value: "{primitive.atomic.amber.surface}",
				cssValue: "var(--shell-primitive-atomic-amber-surface)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.blue.border",
				cssName: "--shell-atomic-blue-border",
				$type: "color",
				$value: "{primitive.atomic.blue.border}",
				cssValue: "var(--shell-primitive-atomic-blue-border)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.blue.ink",
				cssName: "--shell-atomic-blue-ink",
				$type: "color",
				$value: "{primitive.atomic.blue.ink}",
				cssValue: "var(--shell-primitive-atomic-blue-ink)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.blue.surface",
				cssName: "--shell-atomic-blue-surface",
				$type: "color",
				$value: "{primitive.atomic.blue.surface}",
				cssValue: "var(--shell-primitive-atomic-blue-surface)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.inset.block",
				cssName: "--shell-atomic-inset-block",
				$type: "dimension",
				$value: "{primitive.atomic.inset.block}",
				cssValue: "var(--shell-primitive-atomic-inset-block)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.inset.inline",
				cssName: "--shell-atomic-inset-inline",
				$type: "dimension",
				$value: "{primitive.atomic.inset.inline}",
				cssValue: "var(--shell-primitive-atomic-inset-inline)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.leading",
				cssName: "--shell-atomic-leading",
				$type: "dimension",
				$value: "{primitive.atomic.leading}",
				cssValue: "var(--shell-primitive-atomic-leading)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.neutral.border",
				cssName: "--shell-atomic-neutral-border",
				$type: "color",
				$value: "{primitive.atomic.neutral.border}",
				cssValue: "var(--shell-primitive-atomic-neutral-border)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.neutral.ink",
				cssName: "--shell-atomic-neutral-ink",
				$type: "color",
				$value: "{primitive.atomic.neutral.ink}",
				cssValue: "var(--shell-primitive-atomic-neutral-ink)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.neutral.surface",
				cssName: "--shell-atomic-neutral-surface",
				$type: "color",
				$value: "{primitive.atomic.neutral.surface}",
				cssValue: "var(--shell-primitive-atomic-neutral-surface)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.radius",
				cssName: "--shell-atomic-radius",
				$type: "dimension",
				$value: "{primitive.atomic.radius}",
				cssValue: "var(--shell-primitive-atomic-radius)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.size",
				cssName: "--shell-atomic-size",
				$type: "dimension",
				$value: "{primitive.atomic.size}",
				cssValue: "var(--shell-primitive-atomic-size)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.teal.border",
				cssName: "--shell-atomic-teal-border",
				$type: "color",
				$value: "{primitive.atomic.teal.border}",
				cssValue: "var(--shell-primitive-atomic-teal-border)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.teal.ink",
				cssName: "--shell-atomic-teal-ink",
				$type: "color",
				$value: "{primitive.atomic.teal.ink}",
				cssValue: "var(--shell-primitive-atomic-teal-ink)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.teal.surface",
				cssName: "--shell-atomic-teal-surface",
				$type: "color",
				$value: "{primitive.atomic.teal.surface}",
				cssValue: "var(--shell-primitive-atomic-teal-surface)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.violet.border",
				cssName: "--shell-atomic-violet-border",
				$type: "color",
				$value: "{primitive.atomic.violet.border}",
				cssValue: "var(--shell-primitive-atomic-violet-border)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.violet.ink",
				cssName: "--shell-atomic-violet-ink",
				$type: "color",
				$value: "{primitive.atomic.violet.ink}",
				cssValue: "var(--shell-primitive-atomic-violet-ink)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.atomic.violet.surface",
				cssName: "--shell-atomic-violet-surface",
				$type: "color",
				$value: "{primitive.atomic.violet.surface}",
				cssValue: "var(--shell-primitive-atomic-violet-surface)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.bg",
				cssName: "--shell-bg",
				$type: "color",
				$value: "{primitive.bg}",
				cssValue: "var(--shell-primitive-bg)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.border",
				cssName: "--shell-border",
				$type: "color",
				$value: "{primitive.border}",
				cssValue: "var(--shell-primitive-border)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.border-width",
				cssName: "--shell-border-width",
				$type: "dimension",
				$value: "{primitive.border-width}",
				cssValue: "var(--shell-primitive-border-width)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.content.max",
				cssName: "--shell-content-max",
				$type: "dimension",
				$value: "{primitive.content.max}",
				cssValue: "var(--shell-primitive-content-max)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.focus",
				cssName: "--shell-focus",
				$type: "color",
				$value: "{primitive.ink}",
				cssValue: "var(--shell-primitive-ink)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.font.body",
				cssName: "--shell-font-body",
				$type: "fontFamily",
				$value: "{primitive.font.body}",
				cssValue: "var(--shell-primitive-font-body)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.font.display",
				cssName: "--shell-font-display",
				$type: "fontFamily",
				$value: "{primitive.font.display}",
				cssValue: "var(--shell-primitive-font-display)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.font.mono",
				cssName: "--shell-font-mono",
				$type: "fontFamily",
				$value: "{primitive.font.mono}",
				cssValue: "var(--shell-primitive-font-mono)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.header.height",
				cssName: "--shell-header-height",
				$type: "dimension",
				$value: "{primitive.header.height}",
				cssValue: "var(--shell-primitive-header-height)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.icon.size",
				cssName: "--shell-icon-size",
				$type: "dimension",
				$value: "{primitive.icon.size}",
				cssValue: "var(--shell-primitive-icon-size)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.ink",
				cssName: "--shell-ink",
				$type: "color",
				$value: "{primitive.ink}",
				cssValue: "var(--shell-primitive-ink)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.leading.1.1",
				cssName: "--shell-leading-1-1",
				$type: "number",
				$value: "{primitive.leading.1.1}",
				cssValue: "var(--shell-primitive-leading-1-1)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.leading.1.25",
				cssName: "--shell-leading-1-25",
				$type: "number",
				$value: "{primitive.leading.1.25}",
				cssValue: "var(--shell-primitive-leading-1-25)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.34",
				cssName: "--shell-measure-34",
				$type: "dimension",
				$value: "{primitive.measure.34}",
				cssValue: "var(--shell-primitive-measure-34)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.35",
				cssName: "--shell-measure-35",
				$type: "dimension",
				$value: "{primitive.measure.35}",
				cssValue: "var(--shell-primitive-measure-35)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.36",
				cssName: "--shell-measure-36",
				$type: "dimension",
				$value: "{primitive.measure.36}",
				cssValue: "var(--shell-primitive-measure-36)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.38",
				cssName: "--shell-measure-38",
				$type: "dimension",
				$value: "{primitive.measure.38}",
				cssValue: "var(--shell-primitive-measure-38)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.39",
				cssName: "--shell-measure-39",
				$type: "dimension",
				$value: "{primitive.measure.39}",
				cssValue: "var(--shell-primitive-measure-39)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.40",
				cssName: "--shell-measure-40",
				$type: "dimension",
				$value: "{primitive.measure.40}",
				cssValue: "var(--shell-primitive-measure-40)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.41",
				cssName: "--shell-measure-41",
				$type: "string",
				$value: "{primitive.measure.41}",
				cssValue: "var(--shell-primitive-measure-41)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.42",
				cssName: "--shell-measure-42",
				$type: "dimension",
				$value: "{primitive.measure.42}",
				cssValue: "var(--shell-primitive-measure-42)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.43",
				cssName: "--shell-measure-43",
				$type: "dimension",
				$value: "{primitive.measure.43}",
				cssValue: "var(--shell-primitive-measure-43)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.44",
				cssName: "--shell-measure-44",
				$type: "dimension",
				$value: "{primitive.measure.44}",
				cssValue: "var(--shell-primitive-measure-44)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.46",
				cssName: "--shell-measure-46",
				$type: "dimension",
				$value: "{primitive.measure.46}",
				cssValue: "var(--shell-primitive-measure-46)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.47",
				cssName: "--shell-measure-47",
				$type: "dimension",
				$value: "{primitive.measure.47}",
				cssValue: "var(--shell-primitive-measure-47)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.48",
				cssName: "--shell-measure-48",
				$type: "dimension",
				$value: "{primitive.measure.48}",
				cssValue: "var(--shell-primitive-measure-48)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.51",
				cssName: "--shell-measure-51",
				$type: "dimension",
				$value: "{primitive.measure.51}",
				cssValue: "var(--shell-primitive-measure-51)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.measure.52",
				cssName: "--shell-measure-52",
				$type: "dimension",
				$value: "{primitive.measure.52}",
				cssValue: "var(--shell-primitive-measure-52)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.muted",
				cssName: "--shell-muted",
				$type: "color",
				$value: "{primitive.muted}",
				cssValue: "var(--shell-primitive-muted)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.radius.lg",
				cssName: "--shell-radius-lg",
				$type: "dimension",
				$value: "{primitive.radius.lg}",
				cssValue: "var(--shell-primitive-radius-lg)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.radius.md",
				cssName: "--shell-radius-md",
				$type: "dimension",
				$value: "{primitive.radius.md}",
				cssValue: "var(--shell-primitive-radius-md)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.radius.sm",
				cssName: "--shell-radius-sm",
				$type: "dimension",
				$value: "{primitive.radius.sm}",
				cssValue: "var(--shell-primitive-radius-sm)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.fail.border",
				cssName: "--shell-result-fail-border",
				$type: "color",
				$value: "{primitive.result.fail.border}",
				cssValue: "var(--shell-primitive-result-fail-border)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.fail.ink",
				cssName: "--shell-result-fail-ink",
				$type: "color",
				$value: "{primitive.result.fail.ink}",
				cssValue: "var(--shell-primitive-result-fail-ink)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.fail.surface",
				cssName: "--shell-result-fail-surface",
				$type: "color",
				$value: "{primitive.result.fail.surface}",
				cssValue: "var(--shell-primitive-result-fail-surface)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.icon.size",
				cssName: "--shell-result-icon-size",
				$type: "dimension",
				$value: "{primitive.result.icon.size}",
				cssValue: "var(--shell-primitive-result-icon-size)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.inset.block",
				cssName: "--shell-result-inset-block",
				$type: "dimension",
				$value: "{primitive.result.inset.block}",
				cssValue: "var(--shell-primitive-result-inset-block)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.inset.inline",
				cssName: "--shell-result-inset-inline",
				$type: "dimension",
				$value: "{primitive.result.inset.inline}",
				cssValue: "var(--shell-primitive-result-inset-inline)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.pass.border",
				cssName: "--shell-result-pass-border",
				$type: "color",
				$value: "{primitive.result.pass.border}",
				cssValue: "var(--shell-primitive-result-pass-border)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.pass.ink",
				cssName: "--shell-result-pass-ink",
				$type: "color",
				$value: "{primitive.result.pass.ink}",
				cssValue: "var(--shell-primitive-result-pass-ink)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.pass.surface",
				cssName: "--shell-result-pass-surface",
				$type: "color",
				$value: "{primitive.result.pass.surface}",
				cssValue: "var(--shell-primitive-result-pass-surface)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.unavailable.border",
				cssName: "--shell-result-unavailable-border",
				$type: "color",
				$value: "{primitive.result.unavailable.border}",
				cssValue: "var(--shell-primitive-result-unavailable-border)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.unavailable.ink",
				cssName: "--shell-result-unavailable-ink",
				$type: "color",
				$value: "{primitive.result.unavailable.ink}",
				cssValue: "var(--shell-primitive-result-unavailable-ink)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.result.unavailable.surface",
				cssName: "--shell-result-unavailable-surface",
				$type: "color",
				$value: "{primitive.result.unavailable.surface}",
				cssValue: "var(--shell-primitive-result-unavailable-surface)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.rhythm.chapter",
				cssName: "--shell-rhythm-chapter",
				$type: "dimension",
				$value: "{primitive.space.8}",
				cssValue: "var(--shell-primitive-space-8)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.rhythm.content",
				cssName: "--shell-rhythm-content",
				$type: "dimension",
				$value: "{primitive.space.4}",
				cssValue: "var(--shell-primitive-space-4)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.rhythm.related",
				cssName: "--shell-rhythm-related",
				$type: "dimension",
				$value: "{primitive.space.2}",
				cssValue: "var(--shell-primitive-space-2)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.rhythm.subsection",
				cssName: "--shell-rhythm-subsection",
				$type: "dimension",
				$value: "{primitive.space.6}",
				cssValue: "var(--shell-primitive-space-6)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.sidebar.mobile.width",
				cssName: "--shell-sidebar-mobile-width",
				$type: "dimension",
				$value: "{primitive.sidebar.mobile.width}",
				cssValue: "var(--shell-primitive-sidebar-mobile-width)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.sidebar.width",
				cssName: "--shell-sidebar-width",
				$type: "dimension",
				$value: "{primitive.sidebar.width}",
				cssValue: "var(--shell-primitive-sidebar-width)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.1",
				cssName: "--shell-space-1",
				$type: "dimension",
				$value: "{primitive.space.1}",
				cssValue: "var(--shell-primitive-space-1)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.2",
				cssName: "--shell-space-2",
				$type: "dimension",
				$value: "{primitive.space.2}",
				cssValue: "var(--shell-primitive-space-2)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.3",
				cssName: "--shell-space-3",
				$type: "dimension",
				$value: "{primitive.space.3}",
				cssValue: "var(--shell-primitive-space-3)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.4",
				cssName: "--shell-space-4",
				$type: "dimension",
				$value: "{primitive.space.4}",
				cssValue: "var(--shell-primitive-space-4)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.5",
				cssName: "--shell-space-5",
				$type: "dimension",
				$value: "{primitive.space.5}",
				cssValue: "var(--shell-primitive-space-5)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.6",
				cssName: "--shell-space-6",
				$type: "dimension",
				$value: "{primitive.space.6}",
				cssValue: "var(--shell-primitive-space-6)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.7",
				cssName: "--shell-space-7",
				$type: "dimension",
				$value: "{primitive.space.7}",
				cssValue: "var(--shell-primitive-space-7)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.space.8",
				cssName: "--shell-space-8",
				$type: "dimension",
				$value: "{primitive.space.8}",
				cssValue: "var(--shell-primitive-space-8)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.surface",
				cssName: "--shell-surface",
				$type: "color",
				$value: "{primitive.surface}",
				cssValue: "var(--shell-primitive-surface)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.technical.inset.block",
				cssName: "--shell-technical-inset-block",
				$type: "dimension",
				$value: "{primitive.technical.inset.block}",
				cssValue: "var(--shell-primitive-technical-inset-block)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.technical.inset.inline",
				cssName: "--shell-technical-inset-inline",
				$type: "dimension",
				$value: "{primitive.technical.inset.inline}",
				cssValue: "var(--shell-primitive-technical-inset-inline)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.technical.leading",
				cssName: "--shell-technical-leading",
				$type: "dimension",
				$value: "{primitive.technical.leading}",
				cssValue: "var(--shell-primitive-technical-leading)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.technical.radius",
				cssName: "--shell-technical-radius",
				$type: "dimension",
				$value: "{primitive.technical.radius}",
				cssValue: "var(--shell-primitive-technical-radius)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.technical.size",
				cssName: "--shell-technical-size",
				$type: "dimension",
				$value: "{primitive.technical.size}",
				cssValue: "var(--shell-primitive-technical-size)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.weight.400",
				cssName: "--shell-weight-400",
				$type: "fontWeight",
				$value: "{primitive.weight.400}",
				cssValue: "var(--shell-primitive-weight-400)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.weight.500",
				cssName: "--shell-weight-500",
				$type: "fontWeight",
				$value: "{primitive.weight.500}",
				cssValue: "var(--shell-primitive-weight-500)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.weight.600",
				cssName: "--shell-weight-600",
				$type: "fontWeight",
				$value: "{primitive.weight.600}",
				cssValue: "var(--shell-primitive-weight-600)",
				source: "src/tokens/shell/semantic.tokens.json"
			},
			{
				path: "semantic.weight.700",
				cssName: "--shell-weight-700",
				$type: "fontWeight",
				$value: "{primitive.weight.700}",
				cssValue: "var(--shell-primitive-weight-700)",
				source: "src/tokens/shell/semantic.tokens.json"
			}
		],
		overrides: [
			{
				path: "semantic.header.height",
				cssName: "--shell-header-height",
				$type: "dimension",
				$value: "{primitive.header.mobile}",
				cssValue: "var(--shell-primitive-header-mobile)",
				source: "src/tokens/shell/overrides/mobile.tokens.json"
			},
			{
				path: "semantic.rhythm.chapter",
				cssName: "--shell-rhythm-chapter",
				$type: "dimension",
				$value: "{primitive.measure.38}",
				cssValue: "var(--shell-primitive-measure-38)",
				source: "src/tokens/shell/overrides/mobile.tokens.json"
			},
			{
				path: "semantic.rhythm.content",
				cssName: "--shell-rhythm-content",
				$type: "dimension",
				$value: "{primitive.space.3}",
				cssValue: "var(--shell-primitive-space-3)",
				source: "src/tokens/shell/overrides/mobile.tokens.json"
			},
			{
				path: "semantic.rhythm.related",
				cssName: "--shell-rhythm-related",
				$type: "dimension",
				$value: "{primitive.space.2}",
				cssValue: "var(--shell-primitive-space-2)",
				source: "src/tokens/shell/overrides/mobile.tokens.json"
			},
			{
				path: "semantic.rhythm.subsection",
				cssName: "--shell-rhythm-subsection",
				$type: "dimension",
				$value: "{primitive.space.5}",
				cssValue: "var(--shell-primitive-space-5)",
				source: "src/tokens/shell/overrides/mobile.tokens.json"
			}
		]
	}
} };
//#endregion
//#region components/grid-guides.js
function r(e, t, n) {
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
var i = /* @__PURE__ */ new WeakMap(), a = /* @__PURE__ */ new WeakMap();
function o(e) {
	if (!e || e.getBoundingClientRect().width === 0) return null;
	let t = getComputedStyle(e);
	if (!["grid", "inline-grid"].includes(t.display)) return null;
	let n = t.gridTemplateColumns.replace(/\[[^\]]*\]/g, "").trim().split(/\s+/).filter((e) => /^\d*\.?\d+px$/.test(e)).map(Number.parseFloat);
	if (!n.length) return null;
	let i = e.getBoundingClientRect().width - (Number.parseFloat(t.paddingLeft) || 0) - (Number.parseFloat(t.paddingRight) || 0) - (Number.parseFloat(t.borderLeftWidth) || 0) - (Number.parseFloat(t.borderRightWidth) || 0), a = t.columnGap, o = a.endsWith("%") ? i * Number.parseFloat(a) / 100 : Number.parseFloat(a) || 0;
	try {
		r(i, n.length, o);
	} catch {
		return null;
	}
	return {
		width: i,
		gutter: o,
		tracks: n
	};
}
function s(e, t) {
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
function c(e, t) {
	t.overlay.remove(), t.position !== null && e.style.position === "relative" && (t.position ? e.style.setProperty("position", t.position, t.priority) : e.style.removeProperty("position"));
}
function l(e, t) {
	let n = i.get(e);
	if (n && (c(e, n), i.delete(e)), !t) return null;
	let r = o(e);
	if (!r) return null;
	let a = getComputedStyle(e), l = a.position === "static" ? e.style.getPropertyValue("position") : null, u = e.style.getPropertyPriority("position");
	l !== null && (e.style.position = "relative");
	let d = document.createElement("div");
	return d.className = "workbench-grid-guides", d.dataset.gridGuideOverlay = "", d.setAttribute("aria-hidden", "true"), d.style.insetInlineStart = a.paddingLeft, d.style.top = a.paddingTop, d.style.width = `${r.width}px`, d.style.height = `${Math.max(0, e.clientHeight - (Number.parseFloat(a.paddingTop) || 0) - (Number.parseFloat(a.paddingBottom) || 0))}px`, s(d, r), e.append(d), i.set(e, {
		overlay: d,
		position: l,
		priority: u
	}), r;
}
function u(e, t) {
	let n = a.get(e);
	if (n && (c(e, n), a.delete(e)), !t) return {
		available: !1,
		grids: 0
	};
	let r = [...e.querySelectorAll("[data-page-grid]")].filter((e) => e.getBoundingClientRect().width > 0).map((e) => ({
		region: e,
		geometry: o(e)
	})).filter((e) => e.geometry);
	if (!r.length) return {
		available: !1,
		grids: 0,
		reason: "no visible measurable page-grid regions"
	};
	let i = getComputedStyle(e), l = e.getBoundingClientRect(), u = (Number.parseFloat(i.paddingLeft) || 0) + (Number.parseFloat(i.borderLeftWidth) || 0), d = r[0], f = getComputedStyle(d.region), p = d.region.getBoundingClientRect().left - l.left + (Number.parseFloat(f.paddingLeft) || 0) + (Number.parseFloat(f.borderLeftWidth) || 0) - u, m = (e, t) => Math.abs(e - t) <= 1;
	if (!r.every(({ region: e, geometry: t }) => {
		let n = getComputedStyle(e), r = e.getBoundingClientRect().left - l.left + (Number.parseFloat(n.paddingLeft) || 0) + (Number.parseFloat(n.borderLeftWidth) || 0) - u;
		return m(r, p) && m(t.width, d.geometry.width) && m(t.gutter, d.geometry.gutter) && t.tracks.length === d.geometry.tracks.length && t.tracks.every((e, t) => m(e, d.geometry.tracks[t]));
	})) return {
		available: !1,
		grids: r.length,
		reason: "page-grid regions disagree"
	};
	let h = {
		width: d.geometry.width,
		gutter: d.geometry.gutter,
		tracks: d.geometry.tracks
	}, g = i.position === "static" ? e.style.getPropertyValue("position") : null, _ = e.style.getPropertyPriority("position");
	g !== null && (e.style.position = "relative");
	let v = document.createElement("div");
	return v.className = "workbench-grid-guides workbench-page-grid-guides", v.dataset.pageGridGuideOverlay = "", v.setAttribute("aria-hidden", "true"), v.style.left = `${p}px`, v.style.top = "0px", v.style.width = `${h.width}px`, v.style.height = `${e.scrollHeight}px`, s(v, h), e.append(v), a.set(e, {
		overlay: v,
		position: g,
		priority: _
	}), {
		available: !0,
		grids: r.length,
		geometry: h
	};
}
//#endregion
//#region components/website.js
function d(e) {
	return e.render ? "available" : e.external === void 0 ? "planned" : "external";
}
function f(e) {
	let t = String(e ?? "").replace(/^#/, "");
	if (t === "" || t === "/") return {
		id: null,
		params: new URLSearchParams()
	};
	if (!t.startsWith("/")) return {
		id: null,
		params: new URLSearchParams(),
		malformed: t
	};
	let n = t.slice(1), r = n.indexOf("?"), i = r === -1 ? n : n.slice(0, r), a = r === -1 ? "" : n.slice(r + 1), o;
	try {
		o = decodeURIComponent(i);
	} catch {
		return {
			id: null,
			params: new URLSearchParams(),
			malformed: t
		};
	}
	return {
		id: o,
		params: new URLSearchParams(a)
	};
}
function p(e, t, n, r) {
	let i = e.createElement("section");
	i.className = "site-page site-page-message", i.dataset.sitePageStatus = "message";
	let a = e.createElement("h1");
	a.className = "sample-h1", a.textContent = t, a.tabIndex = -1, i.append(a);
	let o = e.createElement("p");
	return o.className = "sample-body", o.textContent = n, i.append(o), r && i.append(r), i;
}
function m({ root: e, website: t, onPageChange: n } = {}) {
	if (!e || typeof e.replaceChildren != "function") throw Error("mountWebsitePreview requires an element root");
	let r = e.ownerDocument ?? document, i = r.defaultView;
	if (!t || !Array.isArray(t.pages)) throw Error("mountWebsitePreview requires a bound website descriptor");
	let a = new Map(t.pages.map((e) => [e.id, e])), o = typeof t.createState == "function" ? t.createState() : {}, s = null, c = !1, l = !0;
	function u() {
		s?.destroy?.(), s = null, e.replaceChildren();
	}
	function d() {
		return a.get(t.entry) ?? null;
	}
	function m(e, t = {}) {
		let n = new URLSearchParams();
		for (let [e, r] of Object.entries(t ?? {})) r != null && n.set(e, String(r));
		let r = n.toString(), a = `#/${e}${r ? `?${r}` : ""}`;
		i.location.hash !== a && (i.location.hash = a);
	}
	function h(t, n, i) {
		let a = r.createElement("a");
		a.href = `#/${i}`, a.textContent = "Go to the entry page";
		let o = p(r, t, n, a);
		return e.replaceChildren(o), o;
	}
	function g() {
		if (c) return;
		let { id: p, params: g, malformed: _ } = f(i.location.hash);
		u();
		let v = null, y = "available", b = null;
		if (_ !== void 0) y = "invalid", v = h("Page not found", `This preview cannot open "${_}". Choose an available destination below.`, t.entry);
		else if (b = p === null ? d() : a.get(p) ?? null, p !== null && !b) y = "invalid", v = h("Page not found", `No destination "${p}" is part of this prototype. Choose an available destination below.`, t.entry);
		else if (!b) y = "invalid", v = h("No entry page", "This prototype has no entry page to open.", t.entry);
		else if (b.external !== void 0) y = "external", v = h(`${b.label} happens outside this prototype`, b.external, t.entry);
		else if (!b.render) y = "planned", v = h(`${b.label} is not built yet`, "This destination is part of the website plan but has no prototype page yet.", t.entry);
		else {
			let n = r.createElement("div");
			n.className = "site-page", n.dataset.sitePage = b.id, e.append(n);
			try {
				s = b.render(n, {
					state: o,
					params: g,
					navigate: m
				}) ?? null;
			} catch (n) {
				s = null, e.replaceChildren(), y = "error", v = h(`${b.label} failed to render`, n instanceof Error ? n.message : String(n), t.entry), n instanceof Error && (v.dataset.siteRenderError = n.message);
			}
			y === "available" && (v = n);
		}
		if (r.title = b ? `${b.label} · ${t.title}` : t.title, e.dataset.siteRoute = b ? b.id : y, !l && v) {
			let e = v.querySelector?.("h1");
			e ? (e.tabIndex = -1, e.focus()) : (v.tabIndex = -1, v.focus());
		}
		l = !1, n?.({
			id: b?.id ?? p ?? null,
			page: b,
			status: y
		});
	}
	let _ = () => g();
	return i.addEventListener("hashchange", _), g(), {
		get state() {
			return o;
		},
		navigate: m,
		destroy() {
			c = !0, i.removeEventListener("hashchange", _), u();
		}
	};
}
function h(e) {
	return e === "available" ? "Available" : e === "external" ? "External boundary" : "Planned";
}
function g({ root: e, website: t, openPage: n } = {}) {
	if (!e || typeof e.replaceChildren != "function") throw Error("mountWebsiteOverview requires an element root");
	if (!t || !Array.isArray(t.pages)) throw Error("mountWebsiteOverview requires a bound website descriptor");
	let r = e.ownerDocument ?? document, i = new Map(t.pages.map((e) => [e.id, e])), a = r.createElement("section");
	a.id = "website-overview", a.className = "chapter", a.dataset.catalogSection = "", a.setAttribute("aria-labelledby", "website-overview-heading");
	let o = r.createElement("h2");
	o.id = "website-overview-heading", o.className = "section-heading", o.tabIndex = -1, o.textContent = "Website overview";
	let s = r.createElement("p");
	s.className = "section-note", s.textContent = t.stage === "style-trial" ? "Representative style trial. Destinations marked Planned are part of the website plan but have no prototype page yet." : "Every required internal destination in the website plan is available.", a.append(o, s);
	let c = i.get(t.entry), l = t.pages.filter((e) => e.required && e.external === void 0), u = l.filter((e) => e.render), f = new Set(l.map((e) => e.type)), p = r.createElement("p");
	p.className = "section-note", p.dataset.siteStage = t.stage, p.textContent = `Entry ${c?.label ?? t.entry} · ${u.length} of ${l.length} required internal destinations available · ${f.size} required page type${f.size === 1 ? "" : "s"} · ${t.flows.length} journey${t.flows.length === 1 ? "" : "s"}`, a.append(p);
	function m(e) {
		let t = e.params ?? {}, i = new URLSearchParams(t).toString(), a = r.createElement("a");
		return a.href = `preview.html#/${e.id}${i ? `?${i}` : ""}`, a.dataset.sitePageLink = e.id, a.textContent = e.label, a.addEventListener("click", (r) => {
			r.metaKey || r.ctrlKey || r.shiftKey || r.altKey || r.button !== 0 || typeof n == "function" && (r.preventDefault(), n({
				id: e.id,
				params: t
			}));
		}), a;
	}
	let g = r.createElement("div");
	g.className = "site-overview-block";
	let _ = r.createElement("h3");
	_.className = "subsection-heading", _.textContent = "Sitemap";
	let v = r.createElement("ul");
	v.className = "site-overview-tree";
	let y = (e) => t.pages.filter((t) => e === void 0 ? t.parentId === void 0 : t.parentId === e), b = (e, t) => {
		for (let n of y(e)) {
			let e = r.createElement("li"), i = d(n), a = r.createElement("span");
			a.className = "site-overview-label", i === "available" ? a.append(m(n)) : a.textContent = n.label;
			let o = r.createElement("code");
			o.className = "technical-chip", o.textContent = n.type;
			let s = r.createElement("span");
			if (s.className = "evidence-badge", s.dataset.siteStatus = i, s.textContent = h(i), e.append(a, r.createTextNode(" "), o, r.createTextNode(" "), s), i !== "available") {
				let t = r.createElement("a");
				t.href = `preview.html#/${n.id}`, t.className = "site-overview-direct", t.textContent = "direct", t.title = "Open this destination directly in Preview", e.append(r.createTextNode(" "), t);
			}
			if (t.append(e), y(n.id).length > 0) {
				let t = r.createElement("ul");
				e.append(t), b(n.id, t);
			}
		}
	}, x = r.createElement("ul");
	x.className = "site-overview-tree", b(void 0, x), g.append(_, x), a.append(g);
	let S = r.createElement("div");
	S.className = "site-overview-block";
	let C = r.createElement("h3");
	C.className = "subsection-heading", C.textContent = "Page inventory";
	let w = r.createElement("table");
	w.className = "spec-table";
	let T = r.createElement("thead"), E = r.createElement("tr");
	for (let e of [
		"Destination",
		"Type",
		"Required",
		"Reason",
		"Status"
	]) {
		let t = r.createElement("th");
		t.scope = "col", t.textContent = e, E.append(t);
	}
	T.append(E);
	let D = r.createElement("tbody");
	for (let e of t.pages) {
		let t = d(e), n = r.createElement("tr"), i = r.createElement("td");
		i.append(t === "available" ? m(e) : r.createTextNode(e.label));
		let a = r.createElement("td"), o = r.createElement("code");
		o.className = "technical-chip", o.textContent = e.type, a.append(o);
		let s = r.createElement("td");
		s.textContent = e.required ? "Yes" : "No";
		let c = r.createElement("td");
		c.textContent = e.reason ?? (e.external === void 0 ? "—" : e.external);
		let l = r.createElement("td"), u = r.createElement("span");
		u.className = "evidence-badge", u.dataset.siteStatus = t, u.textContent = h(t), l.append(u), n.append(i, a, s, c, l), D.append(n);
	}
	if (w.append(T, D), S.append(C, w), a.append(S), t.flows.length > 0) {
		let e = r.createElement("div");
		e.className = "site-overview-block";
		let n = r.createElement("h3");
		n.className = "subsection-heading", n.textContent = "Journeys";
		let o = r.createElement("dl");
		o.className = "site-overview-journeys";
		for (let e of t.flows) {
			let t = r.createElement("dt");
			t.textContent = e.label;
			let n = r.createElement("dd"), a = e.pageIds.map((e) => i.get(e)?.label ?? e).join(" → "), s = Array.isArray(e.requiredStates) && e.requiredStates.length > 0 ? ` · required states: ${e.requiredStates.join(", ")}` : "", c = e.boundary === void 0 ? "" : ` · outside this prototype: ${e.boundary}`;
			n.textContent = `${a} · success: ${e.success}${s}${c}`, o.append(t, n);
		}
		e.append(n, o), a.append(e);
	}
	return e.append(a), {
		section: a,
		destroy() {
			a.remove();
		}
	};
}
//#endregion
//#region components/preview.js
function _({ document: e, project: t } = {}) {
	if (!e) throw Error("mountPreview requires a document");
	let n = e.querySelector("#preview-root");
	if (!n) throw Error("mountPreview: missing required root #preview-root");
	let r = !!(t && t.website);
	if (!r && (!t || typeof t.renderPreview != "function")) throw Error("mountPreview requires a project adapter with renderPreview");
	let i = null, a = !1, o = null, s = !1, c = /* @__PURE__ */ new Set(), l = [], d = (e, t, n, r) => {
		e?.addEventListener(t, n, r), l.push(() => e?.removeEventListener(t, n, r));
	};
	function f(t) {
		try {
			e.defaultView.frameElement?.dispatchEvent(new CustomEvent("workbench:gridchange", { detail: t }));
		} catch {}
	}
	function p(e = !1) {
		let t = [...n.querySelectorAll("[data-page-grid]")];
		for (let e of c) t.includes(e) || (g.unobserve(e), c.delete(e));
		if (a) for (let e of t) c.has(e) || (c.add(e), g.observe(e));
		else g.disconnect(), c.clear();
		let r = u(n, a);
		return e && f(r), r;
	}
	function h() {
		!s && a && o === null && (o = e.defaultView.requestAnimationFrame(() => {
			o = null, p(!0);
		}));
	}
	let g = new ResizeObserver(h);
	e.defaultView.setWorkbenchGridGuides = (t) => (a = !!t, o !== null && (e.defaultView.cancelAnimationFrame(o), o = null), p());
	let _ = [];
	function v() {
		for (let e of _.splice(0)) e();
		for (let e of n.querySelectorAll("img")) {
			let t = () => h();
			e.addEventListener("load", t), _.push(() => e.removeEventListener("load", t));
		}
	}
	return d(e.defaultView, "resize", h), d(e.defaultView, "load", h), e.fonts?.ready.then(h), i = r ? m({
		root: n,
		website: t.website,
		onPageChange: () => {
			v(), p(!0), h();
		}
	}) : t.renderPreview(n), v(), { destroy() {
		s = !0, g.disconnect();
		for (let e of _.splice(0)) e();
		i?.destroy?.();
		for (let e of l.splice(0)) e();
		o !== null && e.defaultView.cancelAnimationFrame(o);
	} };
}
//#endregion
//#region ui/components.html?raw
var v = "<!doctype html>\n<!--\n  Shared Kami presentation templates. Inert native <template> elements only:\n  no Save/booking/cart business behavior, no sample brand, no automatic side\n  effects. Consumed via src/shared/ui.ts (Node) and ui/dom.js (browser).\n-->\n<template id=\"kami-ui-button\">\n  <button type=\"button\" class=\"btn kami-button\" data-kami-variant=\"primary\">\n    <span data-ui-part=\"label\"></span>\n  </button>\n</template>\n\n<template id=\"kami-ui-field-text\">\n  <div class=\"field kami-field\" data-ui-kind=\"text\">\n    <label data-ui-part=\"label\"></label>\n    <input type=\"text\" data-ui-part=\"control\" />\n    <p data-ui-part=\"help\" hidden></p>\n    <p data-ui-part=\"error\" role=\"alert\" hidden></p>\n  </div>\n</template>\n\n<template id=\"kami-ui-field-email\">\n  <div class=\"field kami-field\" data-ui-kind=\"email\">\n    <label data-ui-part=\"label\"></label>\n    <input type=\"email\" data-ui-part=\"control\" />\n    <p data-ui-part=\"help\" hidden></p>\n    <p data-ui-part=\"error\" role=\"alert\" hidden></p>\n  </div>\n</template>\n\n<template id=\"kami-ui-field-password\">\n  <div class=\"field kami-field\" data-ui-kind=\"password\">\n    <label data-ui-part=\"label\"></label>\n    <input type=\"password\" data-ui-part=\"control\" />\n    <p data-ui-part=\"help\" hidden></p>\n    <p data-ui-part=\"error\" role=\"alert\" hidden></p>\n  </div>\n</template>\n\n<template id=\"kami-ui-field-number\">\n  <div class=\"field kami-field\" data-ui-kind=\"number\">\n    <label data-ui-part=\"label\"></label>\n    <input type=\"number\" data-ui-part=\"control\" />\n    <p data-ui-part=\"help\" hidden></p>\n    <p data-ui-part=\"error\" role=\"alert\" hidden></p>\n  </div>\n</template>\n\n<template id=\"kami-ui-field-file\">\n  <div class=\"field kami-field\" data-ui-kind=\"file\">\n    <label data-ui-part=\"label\"></label>\n    <input type=\"file\" data-ui-part=\"control\" />\n    <p data-ui-part=\"help\" hidden></p>\n    <p data-ui-part=\"error\" role=\"alert\" hidden></p>\n  </div>\n</template>\n\n<template id=\"kami-ui-field-textarea\">\n  <div class=\"field kami-field\" data-ui-kind=\"textarea\">\n    <label data-ui-part=\"label\"></label>\n    <textarea data-ui-part=\"control\"></textarea>\n    <p data-ui-part=\"help\" hidden></p>\n    <p data-ui-part=\"error\" role=\"alert\" hidden></p>\n  </div>\n</template>\n\n<template id=\"kami-ui-field-select\">\n  <div class=\"field kami-field\" data-ui-kind=\"select\">\n    <label data-ui-part=\"label\"></label>\n    <select data-ui-part=\"control\"></select>\n    <p data-ui-part=\"help\" hidden></p>\n    <p data-ui-part=\"error\" role=\"alert\" hidden></p>\n  </div>\n</template>\n\n<template id=\"kami-ui-field-checkbox\">\n  <div class=\"field kami-field\" data-ui-kind=\"checkbox\">\n    <input type=\"checkbox\" data-ui-part=\"control\" />\n    <label data-ui-part=\"label\"></label>\n    <p data-ui-part=\"help\" hidden></p>\n    <p data-ui-part=\"error\" role=\"alert\" hidden></p>\n  </div>\n</template>\n\n<template id=\"kami-ui-field-radio\">\n  <fieldset class=\"field kami-field\" data-ui-kind=\"radio\">\n    <legend data-ui-part=\"label\"></legend>\n    <div data-ui-part=\"choices\"></div>\n    <p data-ui-part=\"help\" hidden></p>\n    <p data-ui-part=\"error\" role=\"alert\" hidden></p>\n  </fieldset>\n</template>\n\n<template id=\"kami-ui-choice\">\n  <div data-ui-part=\"choice\">\n    <input type=\"radio\" data-ui-part=\"control\" />\n    <label data-ui-part=\"label\"></label>\n  </div>\n</template>\n\n<template id=\"kami-ui-card\">\n  <div class=\"card kami-card\">\n    <header>\n      <h3 data-ui-part=\"title\"></h3>\n    </header>\n    <section data-ui-part=\"body\"></section>\n    <footer data-ui-part=\"actions\"></footer>\n  </div>\n</template>\n\n<template id=\"kami-ui-panel\">\n  <section class=\"kami-panel\">\n    <h2 data-ui-part=\"title\"></h2>\n    <div data-ui-part=\"body\"></div>\n    <div data-ui-part=\"actions\"></div>\n  </section>\n</template>\n\n<template id=\"kami-ui-table-row\">\n  <tr>\n    <th scope=\"row\" data-ui-part=\"label\"></th>\n    <td data-ui-part=\"body\"></td>\n  </tr>\n</template>\n\n<template id=\"kami-ui-status\">\n  <p class=\"kami-status\" role=\"status\" data-ui-part=\"message\"></p>\n</template>\n\n<template id=\"kami-ui-empty\">\n  <div class=\"kami-empty\" data-ui-part=\"message\"></div>\n</template>\n\n<template id=\"kami-ui-tab\">\n  <button type=\"button\" role=\"tab\" data-ui-part=\"tab\"></button>\n</template>\n\n<template id=\"kami-ui-tab-panel\">\n  <section role=\"tabpanel\" tabindex=\"-1\" data-ui-part=\"panel\"></section>\n</template>\n", y = [
	"primary",
	"secondary",
	"inverted",
	"outlined",
	"ghost",
	"danger"
], b = [
	"text",
	"email",
	"password",
	"number",
	"file",
	"textarea",
	"select",
	"checkbox",
	"radio"
], x = /* @__PURE__ */ new WeakMap();
function S(e) {
	let t = x.get(e);
	if (t) return t;
	let n = e.createElement("div");
	n.innerHTML = v;
	let r = /* @__PURE__ */ new Map();
	for (let e of n.querySelectorAll("template[id]")) r.set(e.id, e);
	return t = { byId: r }, x.set(e, t), t;
}
function C(e, t) {
	let n = S(e).byId.get(t);
	if (!n) throw Error(`shared UI template missing: ${t}`);
	return n;
}
function w(e, t) {
	let n = e.querySelector(`[data-ui-part="${t}"]`);
	if (!n) throw Error(`shared UI hook missing: [data-ui-part="${t}"]`);
	return n;
}
function T(e, { label: t, variant: n = "primary", type: r = "button" } = {}) {
	if (!y.includes(n)) throw Error(`unknown button variant: ${n}`);
	if (typeof t != "string" || t === "") throw Error("createUiButton requires a non-empty label");
	let i = C(e, "kami-ui-button").content.cloneNode(!0).firstElementChild;
	return i.type = r, i.dataset.kamiVariant = n, w(i, "label").textContent = t, i;
}
function E(e, t, n) {
	let r = `${n ? `${t}-help ` : ""}${t}-error`;
	e.setAttribute("aria-describedby", r);
}
function D(e, { id: t, label: n, type: r = "text", help: i = "", required: a = !1, disabled: o = !1, readOnly: s = !1, options: c = [], value: l, min: u, max: d, step: f, accept: p } = {}) {
	if (!b.includes(r)) throw Error(`unsupported field kind: ${r}`);
	if (!t || !n) throw Error("fields require a caller-supplied id and visible label");
	let m = C(e, `kami-ui-field-${r}`).content.cloneNode(!0).firstElementChild;
	m.id = `${t}-field`;
	let h = w(m, "label");
	h.textContent = `${n}${a ? " (required)" : ""}`, h.tagName !== "LEGEND" && (h.htmlFor = t);
	let g = w(m, "help");
	i && (g.id = `${t}-help`, g.textContent = i, g.hidden = !1);
	let _ = w(m, "error");
	if (_.id = `${t}-error`, r === "radio") {
		let n = w(m, "choices"), r = t;
		return c.forEach((s, c) => {
			let l = typeof s == "string" ? s : s.value, u = typeof s == "string" ? s : s.label, d = C(e, "kami-ui-choice").content.cloneNode(!0).firstElementChild, f = w(d, "control");
			f.type = "radio", f.name = r, f.id = `${t}-${c}`, f.value = l, f.required = a, f.disabled = o, E(f, t, i);
			let p = w(d, "label");
			p.htmlFor = f.id, p.textContent = u, n.append(d);
		}), {
			element: m,
			control: m,
			help: g,
			error: _
		};
	}
	let v = w(m, "control");
	if (v.id = t, v.name = t, v.required = a, v.disabled = o, E(v, t, i), [
		"text",
		"email",
		"password",
		"textarea"
	].includes(r) && (v.readOnly = s), l !== void 0 && (v.value = l), u !== void 0 && (v.min = String(u)), d !== void 0 && (v.max = String(d)), f !== void 0 && (v.step = String(f)), p !== void 0 && r === "file" && (v.accept = p), r === "select") for (let t of c) {
		let n = e.createElement("option");
		n.value = typeof t == "string" ? t : t.value, n.textContent = typeof t == "string" ? t : t.label, v.append(n);
	}
	return {
		element: m,
		control: v,
		help: g,
		error: _
	};
}
//#endregion
//#region project/pages/foundation.html?raw
var ee = "<!-- Neutral foundation project: working Catalog/Preview examples with no\n  sample brand. The agent replaces this file's content after the user's\n  direction is confirmed; scaffolding alone is not a completed design. -->\n<template id=\"foundation-catalog\">\n  <section class=\"chapter\" data-catalog-section aria-labelledby=\"\">\n    <h2 class=\"section-heading\" tabindex=\"-1\"></h2>\n    <p class=\"section-note\">Shared foundation controls in a project-owned specimen.</p>\n    <div data-foundation=\"button\"></div>\n    <div data-foundation=\"field\"></div>\n  </section>\n</template>\n\n<template id=\"foundation-preview\">\n  <main class=\"page-grid\" data-page-grid>\n    <h1 class=\"sample-h1\"></h1>\n    <p class=\"sample-body\">Shared foundation controls. This is not a completed consumer design.</p>\n    <div data-foundation=\"button\"></div>\n    <div data-foundation=\"field\"></div>\n  </main>\n</template>\n", O = 0;
function k(e, t) {
	let n = e.querySelector(t);
	if (!n) throw Error(`foundation project is missing ${t}`);
	return n;
}
function A(e, t) {
	let n = e.createElement("div");
	n.innerHTML = ee;
	let r = n.querySelector(`template#${t}`);
	if (!(r instanceof HTMLTemplateElement)) throw Error(`foundation project is missing template #${t}`);
	let i = r.content.cloneNode(!0).firstElementChild;
	if (!(i instanceof HTMLElement)) throw Error(`${t} has no element`);
	return i;
}
function j(e, t) {
	let n = A(e, t === "catalog" ? "foundation-catalog" : "foundation-preview"), r = `${t === "catalog" ? "foundations-demo" : "preview-foundation"}-${++O}`;
	n.id = `${r}-section`;
	let i = k(n, "h2, h1");
	i.id = `${r}-heading`, i.textContent = i.tagName === "H1" ? "Foundations preview" : "Foundations demo", n.tagName === "SECTION" && n.setAttribute("aria-labelledby", `${r}-heading`);
	let a = { value: !1 }, o = T(e, {
		label: "Save",
		variant: "primary"
	});
	return o.setAttribute("aria-pressed", "false"), o.addEventListener("click", () => {
		a.value = !a.value, o.setAttribute("aria-pressed", String(a.value));
		let e = k(o, "[data-ui-part=\"label\"]");
		e.textContent = a.value ? "Saved" : "Save";
	}), k(n, "[data-foundation=\"button\"]").replaceWith(o), k(n, "[data-foundation=\"field\"]").replaceWith(D(e, {
		id: `${r}-field`,
		label: "Foundation field",
		help: "A shared control with local state only."
	}).element), n;
}
//#endregion
//#region project/components/foundation-demo/foundation-demo.specimens.ts
function M(e) {
	let t = j(e, "catalog");
	return t.dataset.projectSource = "src/project/components/foundation-demo/foundation-demo.ts", [t];
}
//#endregion
//#region project/catalog/catalog.ts
function te(e) {
	if (!e || typeof e.replaceChildren != "function") throw Error("mountCatalog requires an HTMLElement root (#project-catalog)");
	let t = [...M(e.ownerDocument ?? document)];
	return e.replaceChildren(...t), { destroy() {
		for (let e of t) e.remove();
	} };
}
//#endregion
//#region project/index.ts
var N = /* @__PURE__ */ t({
	mountCatalog: () => te,
	renderPreview: () => ne
});
function ne(e) {
	if (!e || typeof e.replaceChildren != "function") throw Error("renderPreview requires an HTMLElement root (#preview-root)");
	let t = j(e.ownerDocument ?? document, "preview");
	return e.replaceChildren(t), { destroy() {
		t.remove();
	} };
}
//#endregion
//#region components/token-model.js
function re(e, t = null) {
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
function ie(e, t, n) {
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
function ae(e, { matches: t = () => !1, query: n = null } = {}) {
	if (!e || !Array.isArray(e.entries)) throw Error("createTokenModel requires namespace metadata with an entries array");
	let r = [...e.entries], i = re(e.overrides, n), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
	for (let e of r) a.set(e.cssName, e), o.set(e.path, e);
	function s() {
		let e = new Map(r.map((e) => [e.cssName, e]));
		for (let n of i) if (!n.query || t(n.query)) for (let t of n.entries ?? []) e.set(t.cssName, t);
		return e;
	}
	function c(e) {
		let t = o.get(e);
		if (!t) throw Error(`Unknown token path: ${e}`);
		return t.cssName;
	}
	return {
		definitions() {
			let e = /* @__PURE__ */ new Map();
			for (let t of s().values()) e.set(t.cssName, t.cssValue);
			return e;
		},
		token(e) {
			return s().get(e) ?? a.get(e) ?? null;
		},
		entryForPath(e) {
			return o.get(e) ?? null;
		},
		toCss(e) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e ?? []) {
				let e = c(n.path);
				t.set(e, ie(n.$value, n.$type, c));
			}
			return t;
		}
	};
}
//#endregion
//#region \0virtual:workbench-project
var oe = {}, se = {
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
for (let e of Object.keys(oe)) if (Object.hasOwn(se, e)) throw Error(`Project icon "${e}" collides with a shell icon; rename it in src/project/icons.ts`);
var ce = {
	...se,
	...oe
};
function P(e, { label: t } = {}) {
	if (!Object.hasOwn(ce, e)) throw Error(`Unknown icon: ${e}`);
	let n = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	return n.setAttribute("viewBox", "0 0 24 24"), n.setAttribute("width", "24"), n.setAttribute("height", "24"), n.setAttribute("focusable", "false"), n.classList.add("sample-icon"), t ? (n.setAttribute("role", "img"), n.setAttribute("aria-label", t)) : n.setAttribute("aria-hidden", "true"), n.innerHTML = ce[e], n;
}
//#endregion
//#region components/foundations.js
function F(e, t, n) {
	let r = document.createElement(e);
	return t && (r.className = t), n !== void 0 && (r.textContent = n), r;
}
var le = 0, ue = (e) => `workbench-${e}-${++le}`, de = [
	"primary",
	"secondary",
	"inverted",
	"outlined"
];
function fe(e, t = "primary") {
	if (!de.includes(t)) throw Error(`Unknown button variant: ${t}`);
	let n = e.ownerDocument ?? document, r = { value: !1 }, i = T(n, {
		label: "Save",
		variant: t
	});
	i.setAttribute("aria-pressed", "false"), i.addEventListener("click", () => {
		r.value = !r.value, i.setAttribute("aria-pressed", String(r.value)), i.querySelector("[data-ui-part=\"label\"]").textContent = r.value ? "Saved" : "Save";
	}), e.replaceChildren(i);
}
function pe(e) {
	let t = e.ownerDocument ?? document, n = ue("overview"), r = (e) => {
		let t = F("section", "overview-tile overview-control-specimen");
		return t.append(F("h3", "sample-label", e)), t;
	}, i = r("Button variants"), a = F("div", "sample-button-variants");
	for (let e of de) {
		let t = F("div", "sample-button-variant");
		t.append(F("span", "sample-caption", e));
		let n = F("div");
		fe(n, e), t.append(n), a.append(t);
	}
	let o = F("button", "sample-button", "Disabled");
	o.type = "button", o.disabled = !0, a.append(o), i.append(a);
	let s = r("Local Lucide icons"), c = D(t, {
		id: `${n}-search`,
		label: "Search icons",
		help: "Filters the local icon names below."
	}), l = c.element, u = c.control;
	u.type = "search";
	let d = F("div", "sample-icon-gallery"), f = F("p", "sample-field-help");
	f.setAttribute("role", "status");
	let p = [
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
	], m = p.map((e) => {
		let t = F("span", "sample-icon-specimen");
		return t.append(P(e), F("span", "", e)), d.append(t), t;
	});
	u.addEventListener("input", () => {
		let e = u.value.trim().toLowerCase(), t = 0;
		m.forEach((n, r) => {
			n.hidden = !p[r].includes(e), n.hidden || t++;
		}), f.textContent = t ? `${t} icons shown` : "No matching icons. Clear search to show all icons.";
	}), s.append(l, d, f);
	let h = r("Example navigation"), g = F("div", "sample-icon-navigation");
	g.setAttribute("role", "group"), g.setAttribute("aria-label", "Select an example item");
	let _ = F("p", "sample-field-help", "Home selected · local example only");
	_.setAttribute("role", "status");
	for (let [e, t] of [
		["home", "Home"],
		["user", "Profile"],
		["grid-3x3", "Collection"]
	]) {
		let n = F("button", "sample-button sample-button-outlined");
		n.type = "button", n.setAttribute("aria-label", `Select ${t}`), n.setAttribute("aria-pressed", String(e === "home")), n.append(P(e)), n.addEventListener("click", () => {
			g.querySelectorAll("button").forEach((e) => e.setAttribute("aria-pressed", String(e === n))), _.textContent = `${t} selected · local example only`;
		}), g.append(n);
	}
	h.append(g, _);
	let v = r("Micro-spacing · icon + label"), y = F("button", "sample-button sample-button-secondary sample-icon-label");
	y.type = "button", y.setAttribute("aria-pressed", "false"), y.append(P("tag"), F("span", "", "Save label")), y.addEventListener("click", () => {
		let e = y.getAttribute("aria-pressed") !== "true";
		y.setAttribute("aria-pressed", String(e)), y.querySelector("span").textContent = e ? "Label saved" : "Save label";
	}), v.append(y, D(t, {
		id: `${n}-note`,
		label: "Label and help rhythm",
		help: "Shared field spacing aliases."
	}).element), e.replaceChildren(i, s, h, v);
}
function me(e) {
	if (!e) throw Error("mountFoundations requires a document");
	let t = e.querySelector("#overview-controls");
	if (!t) throw Error("mountFoundations: missing required root #overview-controls");
	let n = e.querySelector("#spacing-micro");
	if (!n) throw Error("mountFoundations: missing required root #spacing-micro");
	let r = t.querySelector(".overview-type");
	pe(t), r && t.prepend(r);
	let i = [...t.children].filter((e) => e !== r), a = F("button", "sample-button sample-button-secondary spacing-icon-control");
	a.type = "button", a.append(P("check"), F("span", "", "Save"));
	let o = D(e, {
		id: "spacing-field",
		label: "Field group",
		help: "Label and help share micro-spacing."
	}).element;
	return n.append(a, o), { destroy() {
		for (let e of i) e.remove();
		a.remove(), o.remove();
	} };
}
//#endregion
//#region components/color-tools.mjs
function he(e, t) {
	return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function I(e, t, n = [
	0,
	0,
	0
]) {
	let r = he(e, t[0]), i = he(e, t[1]), a = he(e, t[2]);
	return n[0] = r, n[1] = i, n[2] = a, n;
}
function ge(e) {
	return _e(e) === "string";
}
function _e(e) {
	return (Object.prototype.toString.call(e).match(/^\[object\s+(.*?)\]$/)[1] || "").toLowerCase();
}
function ve(e, { precision: t = 16, unit: n }) {
	return L(e) ? "none" : (e = +ye(e, t), e + (n ?? ""));
}
function L(e) {
	return e === null;
}
function ye(e, t) {
	if (e === 0) return 0;
	let n = ~~e, r = 0;
	n && t && (r = ~~Math.log10(Math.abs(n)) + 1);
	let i = 10 ** (t - r);
	return Math.floor(e * i + .5) / i;
}
function be(e, t, n) {
	return L(e) || isNaN(e) ? t : L(t) || isNaN(t) ? e : e + (t - e) * n;
}
function xe(e, t, n) {
	return (n - e) / (t - e);
}
function Se(e, t, n) {
	return !e || !t || e === t || e[0] === t[0] && e[1] === t[1] || isNaN(n) || n === null ? n : be(t[0], t[1], xe(e[0], e[1], n));
}
function R(e, t, n) {
	return Math.max(Math.min(n, t), e);
}
function Ce(e, t) {
	return Math.sign(e) === Math.sign(t) ? e : -e;
}
function z(e, t) {
	return Ce(Math.abs(e) ** t, e);
}
function we(e, t) {
	return t === 0 ? 0 : e / t;
}
function Te(e, t, n = 0, r = e.length) {
	for (; n < r;) {
		let i = n + r >> 1;
		e[i] < t ? n = i + 1 : r = i;
	}
	return n;
}
function Ee(e, t) {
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
var De = class {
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
		return this.type === "<percentage>" && (n ??= this.percentageRange()), Se(t, n, e);
	}
	serialize(e, t) {
		let n = this.type === "<percentage>" ? this.percentageRange(100) : this.computedRange, r = this.unit;
		return e = Se(this.coordRange, n, e), ve(e, {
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
		return Ee(e, this) ? e : new this(e, t);
	}
}, Oe = Symbol("instance"), ke = class e {
	type;
	name;
	spaceCoords;
	coords;
	id;
	alpha;
	constructor(e, t = e.space) {
		e[Oe] = this, this.type = "function", this.name = "color", Object.assign(this, e), this.space = t, this.type !== "custom" && (this.spaceCoords = Object.values(t.coords), this.coords ||= this.spaceCoords.map((e) => {
			let t = ["<number>", "<percentage>"];
			return e.type === "angle" && t.push("<angle>"), t;
		}), this.coords = this.coords.map((e, t) => {
			let n = this.spaceCoords[t];
			return typeof e == "string" && (e = e.trim().split(/\s*\|\s*/)), e.map((e) => De.get(e, n));
		}));
	}
	serializeCoords(e, t, n) {
		return n = e.map((e, t) => De.get(n?.[t] ?? this.coords[t][0], this.spaceCoords[t])), e.map((e, r) => n[r].serialize(e, t));
	}
	coerceCoords(e, t) {
		return Object.entries(this.space.coords).map(([n, r], i) => {
			let a = e[i];
			if (L(a) || isNaN(a)) return a;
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
		return !t || Ee(t, this) ? t : t[Oe] ? t[Oe] : new e(t, ...n);
	}
}, Ae = new class {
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
}(), B = {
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
function je(e) {
	return Array.isArray(e) ? e : B[e];
}
function Me(e, t, n, r = {}) {
	if (e = je(e), t = je(t), !e || !t) throw TypeError(`Missing white point to convert ${e ? "" : "from"}${!e && !t ? "/" : ""}${t ? "" : "to"}`);
	if (e === t) return n;
	let i = {
		W1: e,
		W2: t,
		XYZ: n,
		options: r
	};
	if (Ae.run("chromatic-adaptation-start", i), i.M || (i.W1 === B.D65 && i.W2 === B.D50 ? i.M = [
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
	] : i.W1 === B.D50 && i.W2 === B.D65 && (i.M = [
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
	])), Ae.run("chromatic-adaptation-end", i), i.M) return I(i.XYZ, i.M);
	throw TypeError("Only Bradford CAT with white points D50 and D65 supported for now.");
}
var Ne = {
	gamut_mapping: "css",
	precision: 5,
	deltaE: "76",
	verbose: globalThis?.process?.env?.NODE_ENV?.toLowerCase() !== "test",
	warn: function(e) {
		this.verbose && globalThis?.console?.warn?.(e);
	}
};
function Pe(e, t) {
	let n = {
		str: String(e)?.trim(),
		options: t
	};
	if (Ae.run("parse-start", n), n.color) return n.color;
	n.parsed = Re(n.str);
	let r, i = n.options ? n.options.parseMeta ?? n.options.meta : null;
	if (n.parsed) {
		let t = n.parsed.name, a, o, s = n.parsed.args, c = s.map((e, t) => n.parsed.argMeta[t]?.type);
		if (t === "color") {
			let r = s.shift();
			c.shift();
			let i = r.startsWith("--") ? r.substring(2) : `--${r}`, l = [r, i];
			if (a = H.findFormat({
				name: t,
				id: l,
				type: "function"
			}), !a) {
				let t, a = r in H.registry ? r : i;
				if (a in H.registry) {
					let n = H.registry[a].formats?.color?.id;
					n && (t = `Did you mean ${e.replace("color(" + r, "color(" + n)}?`);
				}
				throw TypeError(`Cannot parse ${n.str}. ` + (t ?? "Missing a plugin?"));
			}
			o = a.space, a.id.startsWith("--") && !r.startsWith("--") && Ne.warn(`${o.name} is a non-standard space and not currently supported in the CSS spec. Use prefixed color(${a.id}) instead of color(${r}).`), r.startsWith("--") && !a.id.startsWith("--") && Ne.warn(`${o.name} is a standard space and supported in the CSS spec. Use color(${a.id}) instead of prefixed color(${r}).`);
		} else a = H.findFormat({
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
	} else spaceloop: for (let e of H.all) for (let t in e.formats) {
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
	return r.alpha = L(r.alpha) ? r.alpha : r.alpha === void 0 ? 1 : R(0, r.alpha, 1), r;
}
var Fe = {
	"%": .01,
	deg: 1,
	grad: .9,
	rad: 180 / Math.PI,
	turn: 360
}, Ie = {
	function: /^([a-z]+)\(((?:calc\(NaN\)|.)+?)\)$/i,
	number: /^([-+]?(?:[0-9]*\.)?[0-9]+(e[-+]?[0-9]+)?)$/i,
	unitValue: RegExp(`(${Object.keys(Fe).join("|")})$`),
	singleArgument: /\/?\s*(none|NaN|calc\(NaN\)|[-+\w.]+(?:%|deg|g?rad|turn)?)/g
};
function Le(e) {
	let t = {}, n = e.match(Ie.unitValue)?.[0], r = t.raw = e;
	return n ? (t.type = n === "%" ? "<percentage>" : "<angle>", t.unit = n, t.unitless = Number(r.slice(0, -n.length)), r = t.unitless * Fe[n]) : Ie.number.test(r) ? (r = Number(r), t.type = "<number>") : r === "none" ? r = null : r === "NaN" || r === "calc(NaN)" ? (r = NaN, t.type = "<number>") : t.type = "<ident>", {
		value: r,
		meta: t
	};
}
function Re(e) {
	if (!e) return;
	e = e.trim();
	let t = e.match(Ie.function);
	if (t) {
		let e = [], n = [], r = !1, i = t[1].toLowerCase(), a = t[2].replace(Ie.singleArgument, (t, a) => {
			let { value: o, meta: s } = Le(a);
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
function V(e, t) {
	if (Array.isArray(e)) return e.map((e) => V(e, t));
	if (!e) throw TypeError("Empty color reference");
	ge(e) && (e = Pe(e, t));
	let n = e.space || e.spaceId;
	return typeof n == "string" && (e.space = H.get(n)), e.alpha === void 0 && (e.alpha = 1), e;
}
var ze = 75e-6, H = class e {
	constructor(t) {
		this.id = t.id, this.name = t.name, this.base = t.base ? e.get(t.base) : null, this.aliases = t.aliases, this.displaySpaces = t.displaySpaces?.map((t) => e.get(t)), this.bases = [];
		for (let e = this.base; e; e = e.base) this.bases.push(e);
		t.rgbGamut && (this.rgbGamut = t.rgbGamut), t.linearGamut && (this.linearGamut = t.linearGamut), this.base && (t.fromBase && (this.fromBase = t.fromBase), t.toBase && (this.toBase = t.toBase));
		let n = t.coords ?? this.base.coords;
		for (let e in n) "name" in n[e] || (n[e].name = e);
		this.coords = n;
		let r = t.white ?? this.base.white ?? "D65";
		this.white = je(r), this.formats = t.formats ?? {};
		for (let e in this.formats) {
			let t = this.formats[e];
			t.type ||= "function", t.name ||= e;
		}
		this.formats.color?.id || (this.formats.color = {
			...this.formats.color ?? {},
			id: t.cssId || this.id
		}), this.gamutSpace = t.gamutSpace ? t.gamutSpace === "self" ? this : e.get(t.gamutSpace) : this.isPolar ? this.base : this, this.gamutSpace.isUnbounded && (this.inGamut = (e, t) => !0), this.M = t.M ?? {}, this.referred = t.referred, Object.defineProperty(this, "path", {
			value: Be(this).reverse(),
			writable: !1,
			enumerable: !0,
			configurable: !0
		}), Ae.run("colorspace-init-end", this);
	}
	inGamut(e, { epsilon: t = ze } = {}) {
		if (!this.equals(this.gamutSpace)) return e = this.to(this.gamutSpace, e), this.gamutSpace.inGamut(e, { epsilon: t });
		let n = Object.values(this.coords);
		return e.every((e, r) => {
			let i = n[r];
			if (i.type !== "angle" && i.range) {
				if (L(e)) return !0;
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
		let t = ke.get(e, this);
		return t !== e && e.name in this.formats && (this.formats[e.name] = t), t;
	}
	equals(e) {
		return e ? this === e || this.id === e || this.id === e.id : !1;
	}
	to(t, n) {
		if (arguments.length === 1) {
			let e = V(t);
			[t, n] = [e.space, e.coords];
		}
		if (t = e.get(t), this.equals(t)) return n;
		n = n.map((e) => L(e) ? 0 : e);
		let r = this.path, i = t.path, a, o;
		for (let e = 0; e < r.length && r[e].equals(i[e]); e++) a = r[e], o = e;
		if (!a) throw Error(`Cannot convert between color spaces ${this} and ${t}: no connection space was found`);
		for (let e = r.length - 1; e > o; e--) n = r[e].toBase(n);
		for (let e = o + 1; e < i.length; e++) n = i[e].fromBase(n);
		return n;
	}
	from(t, n) {
		if (arguments.length === 1) {
			let e = V(t);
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
		if (!t || Ee(t, this)) return t;
		if (_e(t) === "string") {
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
				let t = ke.get(r, e);
				return t !== r && (e.formats[r.name] = t), t;
			}
		}
		return null;
	}
	static resolveCoord(t, n) {
		let r = _e(t), i, a;
		if (r === "string" ? t.includes(".") ? [i, a] = t.split(".") : [i, a] = [, t] : Array.isArray(t) ? [i, a] = t : (i = t.space, a = t.coordId), i = e.get(i), i ||= n, !i) throw TypeError(`Cannot resolve coordinate reference ${t}: No color space specified and relative references are not allowed here`);
		if (r = _e(a), r === "number" || r === "string" && a >= 0) {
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
function Be(e) {
	let t = [e];
	for (let n = e; n = n.base;) t.push(n);
	return t;
}
var U = new H({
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
}), Ve = class extends H {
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
		}, e.base ||= U;
		let t = e.toXYZ_M ?? e.M?.toXYZ, n = e.fromXYZ_M ?? e.M?.fromXYZ;
		e.referred ??= "display", super(e), t && n && (this.M.toXYZ = t, this.M.fromXYZ = n);
	}
	toBase(e) {
		let t = I(e, this.M.toXYZ);
		return this.white !== this.base.white && (t = Me(this.white, this.base.white, t)), t;
	}
	fromBase(e) {
		return e = Me(this.base.white, this.white, e), I(e, this.M.fromXYZ);
	}
}, He = new H({
	id: "xyz-d50",
	name: "XYZ D50",
	white: "D50",
	base: U,
	fromBase: (e) => Me(U.white, "D50", e),
	toBase: (e) => Me("D50", U.white, e)
}), Ue = 216 / 24389, We = 24 / 116, Ge = 24389 / 27, Ke = B.D50, W = new H({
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
	white: Ke,
	base: He,
	fromBase(e) {
		let t = e.map((e, t) => e / Ke[t]).map((e) => e > Ue ? Math.cbrt(e) : (Ge * e + 16) / 116);
		return [
			116 * t[1] - 16,
			500 * (t[0] - t[1]),
			200 * (t[1] - t[2])
		];
	},
	toBase(e) {
		let [t, n, r] = e, i = [];
		return i[1] = (t + 16) / 116, i[0] = n / 500 + i[1], i[2] = i[1] - r / 200, [
			i[0] > We ? i[0] ** 3 : (116 * i[0] - 16) / Ge,
			e[0] > 8 ? ((e[0] + 16) / 116) ** 3 : e[0] / Ge,
			i[2] > We ? i[2] ** 3 : (116 * i[2] - 16) / Ge
		].map((e, t) => e * Ke[t]);
	},
	formats: { lab: { coords: [
		"<percentage> | <number>",
		"<number> | <percentage>",
		"<number> | <percentage>"
	] } }
});
function qe(e) {
	return typeof e == "number" ? (e % 360 + 360) % 360 : e;
}
var G = new H({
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
	base: W,
	fromBase(e) {
		if (this.ε === void 0) {
			let e = Object.values(this.base.coords)[1].refRange, t = e[1] - e[0];
			this.ε = t / 1e5;
		}
		let [t, n, r] = e, i = Math.abs(n) < this.ε && Math.abs(r) < this.ε, a = i ? null : qe(Math.atan2(r, n) * 180 / Math.PI);
		return [
			t,
			i ? 0 : Math.sqrt(n ** 2 + r ** 2),
			a
		];
	},
	toBase(e) {
		let [t, n, r] = e, i = null, a = null;
		return L(r) || (n = n < 0 ? 0 : n, i = n * Math.cos(r * Math.PI / 180), a = n * Math.sin(r * Math.PI / 180)), [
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
}), Je = 25 ** 7, Ye = Math.PI, Xe = 180 / Ye, Ze = Ye / 180;
function Qe(e) {
	let t = e * e;
	return t * t * t * e;
}
function $e(e, t, { kL: n = 1, kC: r = 1, kH: i = 1 } = {}) {
	[e, t] = V([e, t]);
	let [a, o, s] = W.from(e), c = G.from(W, [
		a,
		o,
		s
	])[1], [l, u, d] = W.from(t), f = G.from(W, [
		l,
		u,
		d
	])[1];
	c < 0 && (c = 0), f < 0 && (f = 0);
	let p = Qe((c + f) / 2), m = .5 * (1 - Math.sqrt(p / (p + Je))), h = (1 + m) * o, g = (1 + m) * u, _ = Math.sqrt(h ** 2 + s ** 2), v = Math.sqrt(g ** 2 + d ** 2), y = h === 0 && s === 0 ? 0 : Math.atan2(s, h), b = g === 0 && d === 0 ? 0 : Math.atan2(d, g);
	y < 0 && (y += 2 * Ye), b < 0 && (b += 2 * Ye), y *= Xe, b *= Xe;
	let x = l - a, S = v - _, C = b - y, w = y + b, T = Math.abs(C), E;
	_ * v === 0 ? E = 0 : T <= 180 ? E = C : C > 180 ? E = C - 360 : C < -180 ? E = C + 360 : Ne.warn("the unthinkable has happened");
	let D = 2 * Math.sqrt(v * _) * Math.sin(E * Ze / 2), ee = (a + l) / 2, O = (_ + v) / 2, k = Qe(O), A;
	A = _ * v === 0 ? w : T <= 180 ? w / 2 : w < 360 ? (w + 360) / 2 : (w - 360) / 2;
	let j = (ee - 50) ** 2, M = 1 + .015 * j / Math.sqrt(20 + j), te = 1 + .045 * O, N = 1;
	N -= .17 * Math.cos((A - 30) * Ze), N += .24 * Math.cos(2 * A * Ze), N += .32 * Math.cos((3 * A + 6) * Ze), N -= .2 * Math.cos((4 * A - 63) * Ze);
	let ne = 1 + .015 * O * N, re = 30 * Math.exp(-1 * ((A - 275) / 25) ** 2), ie = 2 * Math.sqrt(k / (k + Je)), ae = -1 * Math.sin(2 * re * Ze) * ie, oe = (x / (n * M)) ** 2;
	return oe += (S / (r * te)) ** 2, oe += (D / (i * ne)) ** 2, oe += ae * (S / (r * te)) * (D / (i * ne)), Math.sqrt(oe);
}
var et = {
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
}, K = new H({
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
	base: U,
	M: et,
	fromBase(e) {
		let t = I(e, et.XYZtoLMS);
		return t[0] = Math.cbrt(t[0]), t[1] = Math.cbrt(t[1]), t[2] = Math.cbrt(t[2]), I(t, et.LMStoLab, t);
	},
	toBase(e) {
		let t = I(e, et.LabtoLMS);
		return t[0] **= 3, t[1] **= 3, t[2] **= 3, I(t, et.LMStoXYZ, t);
	},
	formats: { oklab: { coords: [
		"<percentage> | <number>",
		"<number> | <percentage>",
		"<number> | <percentage>"
	] } }
});
function tt(e, t) {
	[e, t] = V([e, t]);
	let [n, r, i] = K.from(e), [a, o, s] = K.from(t), c = n - a, l = r - o, u = i - s;
	return Math.sqrt(c ** 2 + l ** 2 + u ** 2);
}
var nt = 75e-6;
function rt(e, t, { epsilon: n = nt } = {}) {
	e = V(e), t ||= e.space, t = H.get(t);
	let r = e.coords;
	return t !== e.space && (r = t.from(e)), t.inGamut(r, { epsilon: n });
}
function q(e, t, { inGamut: n } = {}) {
	e = V(e), t = H.get(t);
	let r = t.from(e), i = {
		space: t,
		coords: r,
		alpha: e.alpha
	};
	return n && (i = Kr(i, n === !0 ? void 0 : n)), i;
}
q.returns = "color";
function it(e, t) {
	e = V(e);
	let n = H.get(t, t?.space), r = t?.precision, i;
	return i = !n || e.space.equals(n) ? e.coords.slice() : n.from(e), r === void 0 ? i : i.map((e) => ye(e, r));
}
function at(e, t) {
	if (e = V(e), t === "alpha") return e.alpha ?? 1;
	let { space: n, index: r } = H.resolveCoord(t, e.space);
	return it(e, n)[r];
}
var J = new H({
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
	base: K,
	fromBase: G.fromBase,
	toBase: G.toBase,
	formats: { oklch: { coords: [
		"<percentage> | <number>",
		"<number> | <percentage>",
		"<number> | <angle>"
	] } }
});
function ot(e, t, n, r) {
	return e = V(e), Array.isArray(t) && ([t, n, r] = [
		e.space,
		t,
		n
	]), t = H.get(t), e.coords = t === e.space ? n.slice() : t.to(e.space, n), r !== void 0 && (e.alpha = r), e;
}
ot.returns = "color";
function st(e, t, n) {
	if (e = V(e), arguments.length === 2 && _e(arguments[1]) === "object") {
		let t = arguments[1];
		for (let n in t) st(e, n, t[n]);
	} else if (typeof n == "function" && (n = n(at(e, t))), t === "alpha") e.alpha = n;
	else {
		let { space: r, index: i } = H.resolveCoord(t, e.space), a = it(e, r);
		a[i] = n, ot(e, r, a);
	}
	return e;
}
st.returns = "color";
function ct(e) {
	return {
		space: e.space,
		coords: e.coords.slice(),
		alpha: e.alpha
	};
}
function lt(e, t, n = "lab") {
	n = H.get(n);
	let r = n.from(e), i = n.from(t);
	return Math.sqrt(r.reduce((e, t, n) => {
		let r = i[n];
		return L(t) || L(r) ? e : e + (r - t) ** 2;
	}, 0));
}
function ut(e, t) {
	return lt(e, t, "lab");
}
var dt = Math.PI / 180;
function ft(e, t, { l: n = 2, c: r = 1 } = {}) {
	[e, t] = V([e, t]);
	let [i, a, o] = W.from(e), [, s, c] = G.from(W, [
		i,
		a,
		o
	]), [l, u, d] = W.from(t), f = G.from(W, [
		l,
		u,
		d
	])[1];
	s < 0 && (s = 0), f < 0 && (f = 0);
	let p = i - l, m = s - f, h = a - u, g = o - d, _ = h ** 2 + g ** 2 - m ** 2, v = .511;
	i >= 16 && (v = .040975 * i / (1 + .01765 * i));
	let y = .0638 * s / (1 + .0131 * s) + .638, b;
	L(c) && (c = 0), b = c >= 164 && c <= 345 ? .56 + Math.abs(.2 * Math.cos((c + 168) * dt)) : .36 + Math.abs(.4 * Math.cos((c + 35) * dt));
	let x = s ** 4, S = Math.sqrt(x / (x + 1900)), C = y * (S * b + 1 - S), w = (p / (n * v)) ** 2;
	return w += (m / (r * y)) ** 2, w += _ / C ** 2, Math.sqrt(w);
}
var pt = 203, mt = new H({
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
	base: U,
	fromBase(e) {
		return e.map((e) => e * pt);
	},
	toBase(e) {
		return e.map((e) => e / pt);
	}
}), ht = 1.15, gt = .66, _t = 2610 / 2 ** 14, vt = 2 ** 14 / 2610, yt = 3424 / 4096, bt = 2413 / 128, xt = 2392 / 128, St = 1.7 * 2523 / 32, Ct = 32 / (1.7 * 2523), wt = -.56, Tt = 16295499532821565e-27, Et = {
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
}, Dt = new H({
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
	base: new H({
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
		base: mt,
		M: Et,
		fromBase(e) {
			let [t, n, r] = e, [i, a, o] = I(I([
				ht * t - .1499999999999999 * r,
				gt * n - -.33999999999999997 * t,
				r
			], Et.XYZtoCone).map(function(e) {
				return z((yt + bt * z(e / 1e4, _t)) / (1 + xt * z(e / 1e4, _t)), St);
			}), Et.ConetoIab);
			return [
				.43999999999999995 * i / (1 + wt * i) - Tt,
				a,
				o
			];
		},
		toBase(e) {
			let [t, n, r] = e, [i, a, o] = I(I([
				(t + Tt) / (.43999999999999995 - wt * (t + Tt)),
				n,
				r
			], Et.IabtoCone).map(function(e) {
				return 1e4 * z((yt - z(e, Ct)) / (xt * z(e, Ct) - bt), vt);
			}), Et.ConetoXYZ), s = (i + .1499999999999999 * o) / ht;
			return [
				s,
				(a + -.33999999999999997 * s) / gt,
				o
			];
		},
		formats: { jzazbz: { coords: [
			"<percentage> | <number>",
			"<number> | <percentage>",
			"<number> | <percentage>"
		] } }
	}),
	fromBase: G.fromBase,
	toBase: G.toBase,
	formats: { jzczhz: { coords: [
		"<percentage> | <number>",
		"<number> | <percentage>",
		"<number> | <angle>"
	] } }
});
function Ot(e, t) {
	[e, t] = V([e, t]);
	let [n, r, i] = Dt.from(e), [a, o, s] = Dt.from(t), c = n - a, l = r - o;
	L(i) && L(s) ? (i = 0, s = 0) : L(i) ? i = s : L(s) && (s = i);
	let u = i - s, d = 2 * Math.sqrt(r * o) * Math.sin(u / 2 * (Math.PI / 180));
	return Math.sqrt(c ** 2 + l ** 2 + d ** 2);
}
var kt = 3424 / 4096, At = 2413 / 128, jt = 2392 / 128, Mt = 2610 / 16384, Nt = 2523 / 32, Pt = 16384 / 2610, Ft = 32 / 2523, It = {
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
}, Lt = new H({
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
	base: mt,
	M: It,
	fromBase(e) {
		return Rt(I(e, It.XYZtoLMS));
	},
	toBase(e) {
		return I(zt(e), It.LMStoXYZ);
	},
	formats: { ictcp: { coords: [
		"<percentage> | <number>",
		"<number> | <percentage>",
		"<number> | <percentage>"
	] } }
});
function Rt(e) {
	return I(e.map(function(e) {
		return ((kt + At * (e / 1e4) ** Mt) / (1 + jt * (e / 1e4) ** Mt)) ** Nt;
	}), It.LMStoIPT);
}
function zt(e) {
	return I(e, It.IPTtoLMS).map(function(e) {
		return 1e4 * (Math.max(e ** Ft - kt, 0) / (At - jt * e ** Ft)) ** Pt;
	});
}
function Bt(e, t) {
	[e, t] = V([e, t]);
	let [n, r, i] = Lt.from(e), [a, o, s] = Lt.from(t);
	return 720 * Math.sqrt((n - a) ** 2 + .25 * (r - o) ** 2 + (i - s) ** 2);
}
function Vt(e, t) {
	[e, t] = V([e, t]);
	let [n, r, i] = K.from(e), [a, o, s] = K.from(t), c = n - a, l = 2 * (r - o), u = 2 * (i - s);
	return Math.sqrt(c ** 2 + l ** 2 + u ** 2);
}
var Ht = B.D65, Ut = .42, Wt = 1 / Ut, Gt = 2 * Math.PI, Kt = {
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
}, qt = {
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
}, Y = {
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
}, Jt = 180 / Math.PI, Yt = Math.PI / 180;
function Xt(e, t) {
	return e.map((e) => {
		let n = z(t * Math.abs(e) * .01, Ut);
		return 400 * Ce(n, e) / (n + 27.13);
	});
}
function Zt(e, t) {
	let n = 100 / t * 27.13 ** Wt;
	return e.map((e) => {
		let t = Math.abs(e);
		return Ce(n * z(t / (400 - t), Wt), e);
	});
}
function Qt(e) {
	let t = qe(e);
	t <= Y.h[0] && (t += 360);
	let n = Te(Y.h, t) - 1, [r, i] = Y.h.slice(n, n + 2), [a, o] = Y.e.slice(n, n + 2), s = Y.H[n], c = (t - r) / a;
	return s + 100 * c / (c + (i - t) / o);
}
function $t(e) {
	let t = (e % 400 + 400) % 400, n = Math.floor(.01 * t);
	t %= 100;
	let [r, i] = Y.h.slice(n, n + 2), [a, o] = Y.e.slice(n, n + 2);
	return qe((t * (o * r - a * i) - 100 * r * o) / (t * (o - a) - 100 * o));
}
function en(e, t, n, r, i) {
	let a = {};
	a.discounting = i, a.refWhite = e, a.surround = r;
	let o = e.map((e) => e * 100);
	a.la = t, a.yb = n;
	let s = o[1], c = I(o, Kt.cat16), l = qt[a.surround], u = l[0];
	a.c = l[1], a.nc = l[2];
	let d = (1 / (5 * a.la + 1)) ** 4;
	a.fl = d * a.la + .1 * (1 - d) * (1 - d) * Math.cbrt(5 * a.la), a.flRoot = a.fl ** .25, a.n = a.yb / s, a.z = 1.48 + Math.sqrt(a.n), a.nbb = .725 * a.n ** -.2, a.ncb = a.nbb;
	let f = i ? 1 : Math.max(Math.min(u * (1 - 1 / 3.6 * Math.exp((-a.la - 42) / 92)), 1), 0);
	a.dRgb = c.map((e) => be(1, s / e, f)), a.dRgbInv = a.dRgb.map((e) => 1 / e);
	let p = Xt(c.map((e, t) => e * a.dRgb[t]), a.fl);
	return a.aW = a.nbb * (2 * p[0] + p[1] + .05 * p[2]), a;
}
var tn = en(Ht, 64 / Math.PI * .2, 20, "average", !1);
function nn(e, t) {
	if (!(e.J !== void 0 ^ e.Q !== void 0)) throw Error("Conversion requires one and only one: 'J' or 'Q'");
	if (!(e.C !== void 0 ^ e.M !== void 0 ^ e.s !== void 0)) throw Error("Conversion requires one and only one: 'C', 'M' or 's'");
	if (!(e.h !== void 0 ^ e.H !== void 0)) throw Error("Conversion requires one and only one: 'h' or 'H'");
	if (e.J === 0 || e.Q === 0) return [
		0,
		0,
		0
	];
	let n = 0;
	n = e.h === void 0 ? $t(e.H) * Yt : qe(e.h) * Yt;
	let r = Math.cos(n), i = Math.sin(n), a = 0;
	e.J === void 0 ? e.Q !== void 0 && (a = .25 * t.c * e.Q / ((t.aW + 4) * t.flRoot)) : a = z(e.J, 1 / 2) * .1;
	let o = 0;
	e.C === void 0 ? e.M === void 0 ? e.s !== void 0 && (o = 4e-4 * e.s ** 2 * (t.aW + 4) / t.c) : o = e.M / t.flRoot / a : o = e.C / a;
	let s = z(o * (1.64 - .29 ** t.n) ** -.73, 10 / 9), c = .25 * (Math.cos(n + 2) + 3.8), l = t.aW * z(a, 2 / t.c / t.z), u = 5e4 / 13 * t.nc * t.ncb * c, d = l / t.nbb, f = 23 * (d + .305) * we(s, 23 * u + s * (11 * r + 108 * i));
	return I(Zt(I([
		d,
		f * r,
		f * i
	], Kt.m1).map((e) => e * 1 / 1403), t.fl).map((e, n) => e * t.dRgbInv[n]), Kt.cat16Inv).map((e) => e / 100);
}
function rn(e, t) {
	let n = Xt(I(e.map((e) => e * 100), Kt.cat16).map((e, n) => e * t.dRgb[n]), t.fl), r = n[0] + (-12 * n[1] + n[2]) / 11, i = (n[0] + n[1] - 2 * n[2]) / 9, a = (Math.atan2(i, r) % Gt + Gt) % Gt, o = .25 * (Math.cos(a + 2) + 3.8), s = z(5e4 / 13 * t.nc * t.ncb * we(o * Math.sqrt(r ** 2 + i ** 2), n[0] + n[1] + 1.05 * n[2] + .305), .9) * (1.64 - .29 ** t.n) ** .73, c = z(t.nbb * (2 * n[0] + n[1] + .05 * n[2]) / t.aW, .5 * t.c * t.z), l = 100 * z(c, 2), u = 4 / t.c * c * (t.aW + 4) * t.flRoot, d = s * c, f = d * t.flRoot, p = qe(a * Jt), m = Qt(p);
	return {
		J: l,
		C: d,
		h: p,
		s: 50 * z(t.c * s / (t.aW + 4), 1 / 2),
		Q: u,
		M: f,
		H: m
	};
}
new H({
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
	base: U,
	M: Kt,
	fromBase(e) {
		this.ε === void 0 && (this.ε = Object.values(this.coords)[1].refRange[1] / 1e5);
		let t = rn(e, tn), n = Math.abs(t.M) < this.ε;
		return [
			t.J,
			n ? 0 : t.M,
			n ? null : t.h
		];
	},
	toBase(e) {
		return nn({
			J: e[0],
			M: e[1],
			h: e[2]
		}, tn);
	}
});
var an = B.D65, on = 216 / 24389, sn = 24389 / 27;
function cn(e) {
	return 116 * (e > on ? Math.cbrt(e) : (sn * e + 16) / 116) - 16;
}
function ln(e) {
	return e > 8 ? ((e + 16) / 116) ** 3 : e / sn;
}
function un(e, t) {
	let [n, r, i] = e, a = [], o = 0;
	if (i === 0) return [
		0,
		0,
		0
	];
	let s = ln(i);
	o = i > 0 ? .00379058511492914 * i ** 2 + .608983189401032 * i + .9155088574762233 : 9514440756550361e-21 * i ** 2 + .08693057439788597 * i - 21.928975842194614;
	let c = 0, l = Infinity, u = [
		0,
		0,
		0
	];
	for (; c <= 15;) {
		a = nn({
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
function dn(e, t) {
	let n = cn(e[1]);
	if (n === 0) return [
		0,
		0,
		0
	];
	let r = rn(e, fn);
	return [
		qe(r.h),
		r.C,
		n
	];
}
var fn = en(an, 200 / Math.PI * ln(50), ln(50) * 100, "average", !1), pn = new H({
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
	base: U,
	fromBase(e) {
		this.ε === void 0 && (this.ε = Object.values(this.coords)[1].refRange[1] / 1e5);
		let t = dn(e, fn);
		return t[1] < this.ε && (t[1] = 0, t[0] = null), t;
	},
	toBase(e) {
		return un(e, fn);
	},
	formats: { color: {
		id: "--hct",
		coords: [
			"<number> | <angle>",
			"<percentage> | <number>",
			"<percentage> | <number>"
		]
	} }
}), mn = Math.PI / 180, hn = [
	1,
	.007,
	.0228
];
function gn(e) {
	e[1] < 0 && (e = pn.fromBase(pn.toBase(e)));
	let t = Math.log(Math.max(1 + hn[2] * e[1] * fn.flRoot, 1)) / hn[2], n = e[0] * mn, r = t * Math.cos(n), i = t * Math.sin(n);
	return [
		e[2],
		r,
		i
	];
}
function _n(e, t) {
	[e, t] = V([e, t]);
	let [n, r, i] = gn(pn.from(e)), [a, o, s] = gn(pn.from(t));
	return Math.sqrt((n - a) ** 2 + (r - o) ** 2 + (i - s) ** 2);
}
var { cos: X, sin: Z, sqrt: vn, atan2: Q, exp: yn, abs: bn, pow: xn, PI: Sn } = Math, Cn = [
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
], wn = [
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
], Tn = [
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
], En = [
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
], Dn = [
	.47229813098762524,
	.5149184096354483,
	.5113233386366979
], On = [
	2.1173067060606283,
	1.9420552485353544,
	1.9557096741686448
], $ = {
	CAT_TO_HELM: Cn,
	CAT_FROM_HELM: wn,
	M1: Tn,
	M1_INV: En,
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
}, kn = -.02833024015436984, An = -.21131429516166544, jn = .2189784817615645, Mn = -.06871898981942523, Nn = .005506053349515315, Pn = -.0641329861299175, Fn = -.053592461436994296, In = -.00954137464208059, Ln = .2676231133101982, Rn = .8934892185255707, zn = .7173169828841472, Bn = .6915224124600773, Vn = .48647127559605596, Hn = .9853124591201782, Un = .5385456675962418, Wn = .12508858146241716, Gn = .6768950256217603, Kn = -.4963251525324449, qn = -.09564696283240552, Jn = -.029053748937210654, Yn = 1.3346761652952872, Xn = -.1698908144723919, Zn = -.195370576218515, Qn = .5330819227283227, $n = .08863325582067766, er = .9365540137751136, tr = .13789738139719568, nr = .061650260197979936, rr = .0641970862504494, ir = -.027401052793571013, ar = -.09900209889026965, or = .059635520647228726, sr = -.013586499967803128, cr = .2253393118474472, lr = -1.5239477450767043, ur = -1.751157310240011, dr = -.43576378069144767, fr = 1.060094063845983, pr = .47931193034584496, mr = -.2622579649434462, hr = .13610794232685908, gr = .1168702235362288, _r = -.01617739641422492, vr = .038145638815030566, yr = -28.2 * Sn / 180, br = X(yr), xr = Z(yr);
function Sr(e) {
	return kn * X(e) + An * Z(e) + jn * X(2 * e) + Mn * Z(2 * e) + Nn * X(3 * e) + Pn * Z(3 * e) + Fn * X(4 * e) + In * Z(4 * e);
}
function Cr(e) {
	return .02833024015436984 * Z(e) + An * X(e) + -2 * jn * Z(2 * e) + 2 * Mn * X(2 * e) + -3 * Nn * Z(3 * e) + 3 * Pn * X(3 * e) + -4 * Fn * Z(4 * e) + 4 * In * X(4 * e);
}
function wr(e) {
	return yn(Zn * X(e) + Qn * Z(e) + $n * X(2 * e) + er * Z(2 * e) + tr * X(3 * e) + nr * Z(3 * e) + rr * X(4 * e) + ir * Z(4 * e));
}
function Tr(e) {
	let t = e - .5;
	return yn(R(-30, lr * t + ur * t * t, 30));
}
function Er(e, t) {
	let n = dr * X(e) + fr * Z(e) + pr * X(2 * e) + mr * Z(2 * e);
	return yn(R(-30, (t - .5) * n, 30));
}
function Dr(e) {
	return yn(hr * X(e) + gr * Z(e) + _r * X(2 * e) + vr * Z(2 * e));
}
function Or(e) {
	return 1 + ar * X(e) + or * Z(e) + sr * X(2 * e) + cr * Z(2 * e);
}
function kr(e, t) {
	let n = e * (1 - e), r = e + Un * n + Wn * n * (.5 - e) + Gn * n * n;
	return r += n * (Kn * X(t) + qn * Z(t)), r;
}
function Ar(e, t) {
	let n = Kn * X(t) + qn * Z(t), r = e;
	for (let t = 0; t < 15; t++) {
		let t = r * (1 - r), i = 1 - 2 * r, a = r + (Un + n) * t + Wn * t * (.5 - r) + Gn * t * t - e, o = 1 + (Un + n) * i + Wn * (i * (.5 - r) - t) + Gn * 2 * t * i;
		bn(o) < 1e-10 && (o = 1), r -= a / o;
	}
	return r;
}
function jr(e, t) {
	let n = Jn + Yn * X(t) + Xn * Z(t), r = e < 1 ? 1 - e : 0;
	return e * yn(R(-30, n * e * r * r, 30));
}
function Mr(e, t) {
	let n = Jn + Yn * X(t) + Xn * Z(t), r = e;
	for (let t = 0; t < 12; t++) {
		let t = r < 1 ? 1 - r : 0, i = yn(R(-30, n * r * t * t, 30)), a = r * i - e, o = n * t * (1 - 3 * r), s = i * (1 + r * o);
		bn(s) < 1e-10 && (s = 1), r -= a / s;
	}
	return r;
}
var Nr = function(e) {
	let [t, n, r] = I(I(e, $.CAT_TO_HELM), $.M1), [i, a, o] = I([
		z(t, Dn[0]),
		z(n, Dn[1]),
		z(r, Dn[2])
	], $.M2), s = Q(o, a), c = vn(a * a + o * o), l = Sr(s), u = s + l;
	a = c * X(u), o = c * Z(u);
	let d = Ln * xn(vn(a * a + o * o), R(.01, Rn, 10)), f = Q(o, a), p = 1 + zn * X(f) + Bn * Z(f) + Vn * X(2 * f) + Hn * Z(2 * f);
	i += d * p, s = Q(o, a), i = kr(i, s), s = Q(o, a), i = jr(i, s), s = Q(o, a);
	let m = wr(s);
	a *= m, o *= m, s = Q(o, a), c = vn(a * a + o * o);
	let h = Or(s), g = c > 0 ? xn(c, h) : 0;
	a = g * X(s), o = g * Z(s);
	let _ = Tr(i);
	a *= _, o *= _, s = Q(o, a);
	let v = Er(s, i);
	a *= v, o *= v, s = Q(o, a), i *= Dr(s);
	let y = a * br - o * xr, b = a * xr + o * br;
	return [
		i,
		y,
		b
	];
}, Pr = function(e) {
	let [t, n, r] = e, i = n * br + r * xr, a = -n * xr + r * br;
	n = i, r = a;
	let o = Q(r, n);
	t /= Dr(o), o = Q(r, n);
	let s = Er(o, t);
	n /= s, r /= s;
	let c = Tr(t);
	n /= c, r /= c, o = Q(r, n);
	let l = vn(n * n + r * r), u = Or(o), d = l > 0 ? xn(l, 1 / u) : 0;
	n = d * X(o), r = d * Z(o), o = Q(r, n);
	let f = wr(o);
	n /= f, r /= f, o = Q(r, n), t = Mr(t, o), o = Q(r, n), t = Ar(t, o);
	let p = Ln * xn(vn(n * n + r * r), R(.01, Rn, 10)), m = Q(r, n), h = 1 + zn * X(m) + Bn * Z(m) + Vn * X(2 * m) + Hn * Z(2 * m);
	t -= p * h;
	let g = Q(r, n);
	l = vn(n * n + r * r);
	let _ = g;
	for (let e = 0; e < 8; e++) {
		let e = _ + Sr(_) - g, t = 1 + Cr(_);
		bn(t) < 1e-10 && (t = 1), _ -= e / t;
	}
	n = l * X(_), r = l * Z(_);
	let [v, y, b] = I([
		t,
		n,
		r
	], $.M2_INV);
	return I(I([
		z(v, On[0]),
		z(y, On[1]),
		z(b, On[2])
	], $.M1_INV), $.CAT_FROM_HELM);
}, Fr = new H({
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
	base: U,
	M: $,
	fromBase(e) {
		return Nr(e);
	},
	toBase(e) {
		return Pr(e);
	}
}), Ir = -.9155125151657894, Lr = 2.9268353744941558, Rr = 3.966003089807536, zr = 1.9737081170404969, Br = 52.473130649294724, Vr = .47897301074925214;
function Hr(e, t) {
	[e, t] = V([e, t]);
	let [n, r, i] = Fr.from(e), [a, o, s] = Fr.from(t), c = n - a, l = r - o, u = i - s, d = 1 + Ir * ((n + a) * .5 - .5) ** 2, f = 1 + Lr * ((Math.sqrt(r ** 2 + i ** 2) + Math.sqrt(o ** 2 + s ** 2)) * .5), p = (c ** 2 / d ** 2 + Rr * (l ** 2 + u ** 2) / f ** 2) ** (zr / 2);
	return (p / (1 + Br * p)) ** Vr;
}
var Ur = {
	deltaE76: ut,
	deltaECMC: ft,
	deltaE2000: $e,
	deltaEJz: Ot,
	deltaEITP: Bt,
	deltaEOK: tt,
	deltaEOK2: Vt,
	deltaEHCT: _n,
	deltaEHelmlab: Hr
};
function Wr(e) {
	return Math.max(parseFloat(`1e${(e ? Math.floor(Math.log10(Math.abs(e))) : 0) - 2}`), 1e-6);
}
var Gr = {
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
function Kr(e, { method: t = Ne.gamut_mapping, space: n = void 0, deltaEMethod: r = "", jnd: i = 2, blackWhiteClamp: a = void 0 } = {}) {
	if (e = V(e), ge(arguments[1]) ? n = arguments[1] : n ||= e.space, n = H.get(n), rt(e, n, { epsilon: 0 })) return e;
	let o;
	if (t === "css") o = Jr(e, { space: n });
	else if (t === "raytrace") o = Xr(e, { space: n });
	else {
		if (t !== "clip") {
			Object.prototype.hasOwnProperty.call(Gr, t) && ({method: t, jnd: i, deltaEMethod: r, blackWhiteClamp: a} = Gr[t]);
			let s = $e;
			if (r !== "") {
				for (let e in Ur) if ("deltae" + r.toLowerCase() === e.toLowerCase()) {
					s = Ur[e];
					break;
				}
			}
			i === 0 && (i = 1e-16);
			let c = Kr(q(e, n), {
				method: "clip",
				space: n
			});
			if (s(e, c) > i) {
				if (a && Object.keys(a).length === 3) {
					let t = H.resolveCoord(a.channel), n = at(q(e, t.space), t.id);
					if (L(n) && (n = 0), n >= a.max) return q({
						space: "xyz-d65",
						coords: B.D65
					}, e.space);
					if (n <= a.min) return q({
						space: "xyz-d65",
						coords: [
							0,
							0,
							0
						]
					}, e.space);
				}
				let r = H.resolveCoord(t), c = r.space, l = r.id, u = q(e, c);
				u.coords.forEach((e, t) => {
					L(e) && (u.coords[t] = 0);
				});
				let d = (r.range || r.refRange)[0], f = Wr(i), p = d, m = at(u, l);
				for (; m - p > f;) {
					let e = ct(u);
					e = Kr(e, {
						space: n,
						method: "clip"
					}), s(u, e) - i < f ? p = at(u, l) : m = at(u, l), st(u, l, (p + m) / 2);
				}
				o = q(u, n);
			} else o = c;
		} else o = q(e, n);
		if (t === "clip" || !rt(o, n, { epsilon: 0 })) {
			let e = Object.values(n.coords).map((e) => e.range || []);
			o.coords = o.coords.map((t, n) => {
				let [r, i] = e[n];
				return r !== void 0 && (t = Math.max(r, t)), i !== void 0 && (t = Math.min(t, i)), t;
			});
		}
	}
	return n !== e.space && (o = q(o, e.space)), e.coords = o.coords, e;
}
Kr.returns = "color";
var qr = {
	WHITE: {
		space: K,
		coords: [
			1,
			0,
			0
		],
		alpha: 1
	},
	BLACK: {
		space: K,
		coords: [
			0,
			0,
			0
		],
		alpha: 1
	}
};
function Jr(e, { space: t } = {}) {
	let n = .02, r = 1e-4;
	if (e = V(e), t ||= e.space, t = H.get(t), t.isUnbounded) return q(e, t);
	let i = q(e, J), a = i.coords[0];
	if (a >= 1) {
		let n = q(qr.WHITE, t);
		return n.alpha = e.alpha, q(n, t);
	}
	if (a <= 0) {
		let n = q(qr.BLACK, t);
		return n.alpha = e.alpha, q(n, t);
	}
	if (rt(i, t, { epsilon: 0 })) return q(i, t);
	function o(e) {
		let n = q(e, t), r = Object.values(t.coords);
		return n.coords = n.coords.map((e, t) => {
			if ("range" in r[t]) {
				let [n, i] = r[t].range;
				return R(n, e, i);
			}
			return e;
		}), n;
	}
	let s = 0, c = i.coords[1], l = !0, u = ct(i), d = o(u), f = tt(d, u);
	if (f < n) return d;
	for (; c - s > r;) {
		let e = (s + c) / 2;
		if (u.coords[1] = e, l && rt(u, t, { epsilon: 0 })) s = e;
		else if (d = o(u), f = tt(d, u), f < n) {
			if (n - f < r) break;
			l = !1, s = e;
		} else c = e;
	}
	return d;
}
function Yr(e, t, n = [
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
function Xr(e, { space: t } = {}) {
	if (e = V(e), t ||= e.space, t = H.get(t), t.isUnbounded) return q(e, t);
	let n = q(e, J), [r, i, a] = n.coords;
	if (r >= 1) {
		let n = q(qr.WHITE, t);
		return n.alpha = e.alpha, q(n, t);
	}
	if (r <= 0) {
		let n = q(qr.BLACK, t);
		return n.alpha = e.alpha, q(n, t);
	}
	let o = t, s = t.rgbGamut;
	if (s !== void 0 && (t = s), !Ee(t, Ve)) throw Error("An RGB gamut is required");
	let [c, l] = Object.values(t.coords)[0].range, u = [
		l,
		l,
		l
	], d = t.linearGamut;
	d !== void 0 && (l = q({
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
	], p = q(n, t);
	if (!p.coords.every((e) => c <= e && e <= l)) {
		let e = q({
			space: J,
			coords: [
				r,
				0,
				a
			]
		}, t).coords, n = c + 1e-12, i = l - 1e-12, o = p.coords;
		for (let s = 0; s < 4; s++) {
			if (s) {
				let e = q(p, J);
				e.coords[0] = r, e.coords[2] = a, p = q(e, t);
			}
			let c = Yr(e, p.coords, f, u);
			if (c.length === 0) {
				p.coords = [...o];
				break;
			}
			s && p.coords.every((e) => n < e && e < i) && (e = [...p.coords]), o = c, p.coords = [...c];
		}
	}
	p = q(p, o);
	let m = Object.values(o.coords);
	return p.coords = p.coords.map((e, t) => {
		if ("range" in m[t]) {
			let [n, r] = m[t].range;
			return R(n, e, r);
		}
		return e;
	}), p;
}
function Zr(e, t = {}) {
	let { precision: n = Ne.precision, format: r, inGamut: i = !0, coords: a, alpha: o, commas: s } = t, c, l = V(e), u = r, d = l.parseMeta;
	d && !r && (d.format.canSerialize() && (r = d.format, u = d.formatId), a ??= d.types, o ??= d.alphaType, s ??= d.commas), u && (r = l.space.getFormat(r) ?? H.findFormat(u)), r || (r = l.space.getFormat("default") ?? H.DEFAULT_FORMAT, u = r.name), r && r.space && r.space !== l.space && (l = q(l, r.space));
	let f = l.coords.slice();
	if (i ||= r.toGamut, i && !rt(l) && (f = Kr(ct(l), i === !0 ? void 0 : i).coords), r.type === "custom") {
		if (r.serialize) c = r.serialize(f, l.alpha, t);
		else throw TypeError(`format ${u} can only be used to parse colors, not for serialization`);
	} else {
		let e = r.name || "color", t = r.serializeCoords(f, n, a);
		if (e === "color") {
			let e = r.id || r.ids?.[0] || l.space.cssId || l.space.id;
			t.unshift(e);
		}
		let i = l.alpha;
		o !== void 0 && typeof o != "object" && (o = typeof o == "string" ? { type: o } : { include: o });
		let u = o?.type ?? "<number>", d = o?.include === !0 || r.alpha === !0 || o?.include !== !1 && r.alpha !== !1 && i < 1, p = "";
		if (s ??= r.commas, d) {
			if (n !== null) {
				let e;
				u === "<percentage>" && (e = "%", i *= 100), i = ve(i, {
					precision: n,
					unit: e
				});
			}
			p = `${s ? "," : " /"} ${i}`;
		}
		c = `${e}(${t.join(s ? ", " : " ")}${p})`;
	}
	return c;
}
var Qr = new Ve({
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
}), $r = {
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
}, ei = [
	,
	,
	,
].fill("<percentage> | <number>[0, 255]"), ti = [
	,
	,
	,
].fill("<number>[0, 255]"), ni = new Ve({
	id: "srgb",
	name: "sRGB",
	base: Qr,
	linearGamut: Qr,
	fromBase: (e) => e.map((e) => {
		let t = e < 0 ? -1 : 1, n = e * t;
		return n > .0031308 ? t * (1.055 * n ** (1 / 2.4) - .055) : 12.92 * e;
	}),
	toBase: (e) => e.map((e) => {
		let t = e < 0 ? -1 : 1, n = e * t;
		return n <= .04045 ? e / 12.92 : t * ((n + .055) / 1.055) ** 2.4;
	}),
	formats: {
		rgb: { coords: ei },
		rgb_number: {
			name: "rgb",
			commas: !0,
			coords: ti,
			alpha: !1
		},
		color: {},
		rgba: {
			coords: ei,
			commas: !0,
			alpha: !0
		},
		rgba_number: {
			name: "rgba",
			commas: !0,
			coords: ti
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
				if (e === "transparent" ? (t.coords = $r.black, t.alpha = 0) : t.coords = $r[e], t.coords) return t;
			}
		}
	}
});
function ri(e) {
	return at(e, [U, "y"]);
}
function ii(e, t) {
	e = V(e), t = V(t);
	let n = Math.max(ri(e), 0), r = Math.max(ri(t), 0);
	return r > n && ([n, r] = [r, n]), (n + .05) / (r + .05);
}
var ai = !1;
function oi() {
	ai ||= (H.register(ni), H.register(J), !0);
}
function si(e) {
	return oi(), {
		spaceId: "oklch",
		coords: [
			e.l,
			e.c,
			e.h
		],
		alpha: e.alpha ?? 1
	};
}
function ci(e) {
	oi();
	let t = q(Pe(e), J), [n, r, i] = t.coords;
	return {
		l: n ?? 0,
		c: r ?? 0,
		h: i ?? 0,
		alpha: t.alpha ?? 1
	};
}
function li(e) {
	if (typeof e == "string") return ci(e);
	let [t, n, r] = e.components;
	if (e.colorSpace === "oklch") return {
		l: t,
		c: n,
		h: r,
		alpha: e.alpha ?? 1
	};
	oi();
	let i = q({
		spaceId: "srgb",
		coords: [
			t,
			n,
			r
		],
		alpha: e.alpha ?? 1
	}, J);
	return {
		l: i.coords[0] ?? 0,
		c: i.coords[1] ?? 0,
		h: i.coords[2] ?? 0,
		alpha: i.alpha ?? 1
	};
}
function ui(e) {
	return oi(), Zr(si(e)).replace(/ ([0-9.]+)(\)| \/)/, " $1deg$2").replace(/\/ ([0-9.]+)\)/, (e, t) => `/ ${Number((Number(t) * 100).toFixed(2))}%)`);
}
function di(e) {
	return oi(), Zr(q(si(e), ni), { format: "hex" });
}
var fi = [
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
function pi(e) {
	return oi(), !!rt(si(e), ni);
}
function mi(e) {
	if (pi(e)) return e;
	let t = 0, n = e.c;
	for (let r = 0; r < 24; r++) {
		let r = (t + n) / 2;
		pi({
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
function hi(e) {
	let t = ci(e);
	if (t.alpha !== 1) throw RangeError("Contrast requires opaque colors");
	return t;
}
function gi(e, t = "hex") {
	if (t !== "hex" && t !== "oklch" && t !== "rgb") throw RangeError(`Unknown color format: ${String(t)}`);
	let n = ci(e);
	return t === "hex" ? di(n) : t === "oklch" ? ui(n) : Zr(q({
		spaceId: "oklch",
		coords: [
			n.l,
			n.c,
			n.h
		],
		alpha: n.alpha ?? 1
	}, ni), { format: "rgb" });
}
function _i(e, t) {
	let n = e.toFixed(t);
	return n.includes(".") && (n = n.replace(/0+$/, "").replace(/\.$/, "")), Number(n) === 0 && (n = "0"), n;
}
function vi(e, t = "hex") {
	if (t !== "hex" && t !== "oklch" && t !== "rgb") throw RangeError(`Unknown color format: ${String(t)}`);
	let n = ci(e), r = n.alpha ?? 1, i = r < 1 ? ` / ${_i(r * 100, 1)}%` : "";
	if (t === "hex") return di(n).toUpperCase();
	if (t === "rgb") {
		let [e, t, a] = q({
			spaceId: "oklch",
			coords: [
				n.l,
				n.c,
				n.h
			],
			alpha: r
		}, ni).coords, o = (e) => Math.min(255, Math.max(0, Math.round(e * 255)));
		return `${o(e)} ${o(t)} ${o(a)}${i}`;
	}
	let a = _i(n.l * 100, 1), o = _i(n.c, 3), s = n.c < 5e-4 ? 0 : (n.h % 360 + 360) % 360;
	return _i(s, 1) === "360" && (s = 0), `${a}% ${o} ${_i(s, 1)}°${i}`;
}
function yi(e, t) {
	let n = hi(e), r = hi(t), i = ii({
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
function bi(e, t) {
	let n = e?.[`rampBase${t.charAt(0).toUpperCase()}${t.slice(1)}`];
	if (n === void 0 || n === "") return {
		base: 500,
		error: ""
	};
	let r = Number(n);
	return !Number.isInteger(r) || !fi.includes(r) ? {
		base: null,
		error: `Invalid recorded base step ${n} for family ${t}; no step highlighted`
	} : {
		base: r,
		error: ""
	};
}
function xi(e, t) {
	let { lightnessMin: n, lightnessMax: r, clampSrgb: i, baseStep: a = 500 } = t, o = (e, t) => {
		if (typeof e != "number" || !Number.isFinite(e)) throw RangeError(`${t} must be a finite number`);
	};
	if (o(e.l, "anchor.l"), o(e.c, "anchor.c"), o(e.h, "anchor.h"), o(e.alpha ?? 1, "anchor.alpha"), e.l < 0 || e.l > 1) throw RangeError("anchor.l must be between 0 and 1");
	if (e.c < 0) throw RangeError("anchor.c must be >= 0");
	let s = e.alpha ?? 1;
	if (s < 0 || s > 1) throw RangeError("anchor.alpha must be between 0 and 1");
	if (o(n, "lightnessMin"), o(r, "lightnessMax"), n < 0 || r > 1) throw RangeError("lightness endpoints must be between 0 and 1");
	if (!(n < e.l && e.l < r)) throw RangeError("lightnessMin must be below anchor.l and lightnessMax above it");
	if (!fi.includes(a)) throw RangeError(`baseStep must be an interior ramp step, not ${a}`);
	if (a === 50 || a === 950) throw RangeError(`Boundary base step ${a} is unsupported for anchored ramps`);
	let c = (e.h % 360 + 360) % 360, l = fi.indexOf(a);
	return fi.map((t, a) => {
		let o;
		o = a <= l ? a === l ? e.l : e.l + (r - e.l) * (l - a) / l : e.l - (e.l - n) * (a - l) / (fi.length - 1 - l);
		let u = {
			l: o,
			c: e.c,
			h: c,
			alpha: s
		}, d = i ? mi(u) : { ...u }, f = i ? d : u;
		return {
			step: t,
			source: u,
			effective: d,
			css: ui(f),
			hex: di(f).toUpperCase(),
			clamped: d.c < u.c - 1e-9,
			inSrgb: pi(f)
		};
	});
}
//#endregion
//#region components/spacing-evidence.js
var Si = /* @__PURE__ */ new WeakMap();
function Ci(e, t) {
	let n = String(e ?? "").trim();
	if (n === "0") return 0;
	if (n.endsWith("px")) {
		let e = Number.parseFloat(n);
		return Number.isFinite(e) ? e : null;
	}
	if (n.endsWith("rem")) {
		let e = Number.parseFloat(n);
		return Number.isFinite(e) && Number.isFinite(t) ? e * t : null;
	}
	return null;
}
function wi(e) {
	return `${Math.round(e * 100) / 100}px`;
}
function Ti(e, t) {
	try {
		return e.matches?.(t) ? e : e.querySelector(t);
	} catch {
		return null;
	}
}
function Ei(e, t) {
	let n = t.ownerDocument ?? document;
	if (e.kind === "property") {
		let r = Ti(t, e.target);
		if (!r) return { status: `Unavailable: no element matches ${e.target}` };
		let i = n.defaultView?.getComputedStyle(r);
		if (!i) return { status: "Unavailable: no computed style" };
		let a = n.defaultView?.getComputedStyle(n.documentElement)?.fontSize, o = e.token ? Ci(i.getPropertyValue(e.token), Number.parseFloat(a ?? "") || null) : null, s = Ci(i.getPropertyValue(e.property), Number.parseFloat(a ?? "") || null);
		return s === null ? { status: `Unavailable: cannot measure ${e.property}` } : e.token ? o === null ? {
			status: `Unavailable: token ${e.token} is not a length`,
			measured: s
		} : {
			status: Math.abs(s - o) <= .5 ? "Matches declared value" : "Differs from declared value",
			measured: s,
			declared: o
		} : {
			status: "Unmapped",
			measured: s
		};
	}
	let r = Ti(t, e.from), i = Ti(t, e.to);
	if (!r || !i) return { status: `Unavailable: missing ${r ? e.to : e.from}` };
	if (r.parentElement !== i.parentElement) return { status: "Unavailable: relationship elements are not siblings" };
	let a = r.getBoundingClientRect(), o = i.getBoundingClientRect();
	if (!a.height && !o.height) return { status: "Unavailable: elements are hidden" };
	let s = o.top - a.bottom;
	if (!e.token) return {
		status: "Unmapped",
		measured: s
	};
	let c = r.parentElement, l = n.defaultView?.getComputedStyle(c), u = Ci(l?.getPropertyValue(e.token), Number.parseFloat(n.defaultView?.getComputedStyle(n.documentElement)?.fontSize ?? "") || null);
	return u === null ? {
		status: `Unavailable: token ${e.token} is not a length on the parent`,
		measured: s
	} : {
		status: Math.abs(s - u) <= .5 ? "Matches declared value" : "Differs from declared value",
		measured: s,
		declared: u
	};
}
function Di(e) {
	if (e && typeof e.querySelectorAll == "function") for (let t of e.querySelectorAll(".specimen-spacing-values")) {
		let e = Si.get(t);
		if (!e) continue;
		let n = Ei(e.binding, e.specimen);
		e.measuredChip.textContent = n.measured === void 0 ? "measured n/a" : wi(n.measured), e.declaredChip.textContent = n.declared === void 0 ? (e.binding.token, "declared n/a") : wi(n.declared), e.status.textContent = n.status;
	}
}
//#endregion
//#region components/inspector.js
var Oi = "--sandbox-semantic-color-", ki = [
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
	token: Oi + e,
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
function Ai({ root: e, model: t, session: n, copy: r } = {}) {
	if (!e) throw Error("mountInspector requires a root element");
	if (!t || typeof t.definitions != "function") throw Error("mountInspector requires a token model");
	if (!n) throw Error("mountInspector requires a trial session");
	let i = e.ownerDocument ?? document, a = [], s = [], c = !1;
	function u(t) {
		return getComputedStyle(e).getPropertyValue(t).trim();
	}
	function d() {
		let e = new Map(t.definitions());
		for (let [t, r] of n.overrides()) e.set(t, r);
		return e;
	}
	function f(e, n = /* @__PURE__ */ new Set()) {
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
		return f(s, n);
	}
	function p(e, t) {
		let n = gi(e, t);
		return /^#[0-9a-fA-F]{3,8}$/.test(n) ? n.toUpperCase() : n;
	}
	function m(e) {
		let t = i.createElement("code");
		return t.className = "technical-chip", t.textContent = e, t;
	}
	function h(e) {
		let t = i.createElement("td");
		return t.append(m(e)), t;
	}
	function g(e) {
		let t = i.createElement("td"), n = i.createElement("span"), r = e == null ? "unavailable" : e ? "pass" : "fail";
		return n.className = `result-badge result-${r}`, n.append(P(e == null ? "minus" : e ? "check" : "x"), i.createTextNode(r.toUpperCase())), t.append(n), t;
	}
	function _(e) {
		let t = i.createElement("span");
		return t.className = "evidence-badge", t.textContent = e, t;
	}
	function v(e) {
		let t = i.createElement("td");
		return t.textContent = e, t;
	}
	function y(e) {
		let t = i.createElement("span");
		return t.className = e && !e.error ? "palette-swatch" : "palette-unavailable", t.setAttribute("aria-hidden", "true"), e && !e.error && (t.style.background = e.value), t;
	}
	async function b(e, t) {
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
	function x(e) {
		i.querySelector("#color-errors").textContent = e;
	}
	function S() {
		let e = i.querySelector("#color-format")?.value;
		return e === "oklch" || e === "rgb" ? e : "hex";
	}
	function C() {
		let t = i.querySelector("#spacing-scale-rows");
		if (t && !t.dataset.built) {
			t.dataset.built = "true";
			for (let e = 1; e <= 64; e += 1) {
				let n = `--sandbox-semantic-spacing-${e}`, r = i.createElement("tr"), a = i.createElement("td");
				a.append(m(`spacing-${e}`));
				let o = i.createElement("td");
				o.dataset.spaceFor = n, o.textContent = "-";
				let s = i.createElement("td"), c = i.createElement("span");
				c.className = "space-bar", c.dataset.spaceBar = n, s.append(c), r.append(a, o, s), t.append(r);
			}
		}
		for (let e of i.querySelectorAll("[data-space-for]")) {
			let t = u(e.dataset.spaceFor);
			e.replaceChildren(t ? m(t) : i.createTextNode(`Missing token: ${e.dataset.spaceFor}`));
		}
		for (let e of i.querySelectorAll("[data-space-bar]")) {
			let t = u(e.dataset.spaceBar);
			e.style.width = t, e.style.display = t ? "" : "none";
		}
		let n = i.querySelector(".spacing-icon-control");
		Di(e), n && (i.querySelector("#spacing-micro-readout").textContent = `Icon gap ${getComputedStyle(n).columnGap}; field gap ${u("--sandbox-semantic-micro-field-gap")}; control inset ${u("--sandbox-semantic-micro-control-inset-block")} / ${u("--sandbox-semantic-micro-control-inset-inline")}`);
		let r = i.querySelector("#spacing-macro");
		if (r && r.children.length >= 2) {
			let e = r.children, t = e[1].getBoundingClientRect().top - e[0].getBoundingClientRect().bottom;
			i.querySelector("#spacing-macro-readout").textContent = `Section gap ${O(t)}; container gutter ${getComputedStyle(r).paddingLeft}; declared ${u("--sandbox-semantic-macro-section-gap")} / ${u("--sandbox-semantic-macro-container-gutter")}`;
		}
	}
	function w() {
		for (let e of i.querySelectorAll("[data-type-for]")) {
			let t = getComputedStyle(i.querySelector(e.dataset.typeFor)), n = t.fontFamily.split(",")[0].replaceAll("\"", "").replaceAll("'", "").trim();
			e.replaceChildren(m(n), i.createTextNode(" "), m(t.fontWeight));
		}
		let e = d();
		for (let n of i.querySelectorAll("[data-size-for]")) {
			let r = getComputedStyle(i.querySelector(n.dataset.sizeFor));
			n.replaceChildren(m(r.fontSize), i.createTextNode(" / "), m(r.lineHeight));
			let a = `--sandbox-semantic-size-${i.querySelector(n.dataset.sizeFor).id.replace("sample-", "")}`;
			n.parentElement.firstElementChild.replaceChildren(e.has(a) || t.token(a) ? m(a) : i.createTextNode("Unavailable"));
		}
	}
	function T() {
		x("");
		let t = S(), r = i.querySelector("#colors");
		r && (r.dataset.colorFormat = t);
		let o = getComputedStyle(e), s = "", c;
		try {
			if (c = d(), !c.size) throw Error("Token model contains no active declarations");
		} catch (e) {
			c = /* @__PURE__ */ new Map(), s = e.message;
		}
		let l = new Set(ki.map((e) => e.token));
		for (let e of c.keys()) e.startsWith(Oi) && l.add(e);
		a = [...l].map((e) => {
			let r = ki.find((t) => t.token === e), i = e.slice(25), a = {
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
				if (a.alias = f(e), !a.value || !window.CSS.supports("color", a.value)) throw Error("Missing or invalid color");
				a.formatValue = c.get(a.alias) ?? c.get(e) ?? a.value, a.formatted = p(a.formatValue, t);
			} catch (t) {
				a.error = `Unavailable: ${e} (${t.message})`;
			}
			return a;
		});
		let u = i.querySelector("#color-role-rows");
		u.replaceChildren();
		for (let e of a) {
			let t = i.createElement("tr"), n = i.createElement("td");
			e.error ? n.textContent = "Unavailable" : n.append(y(e));
			let r = i.createElement("td");
			r.append(_(e.evidence)), t.append(v(e.label), h(e.token), e.error ? v(e.error) : h(e.alias), n, e.error ? v(e.error) : h(e.formatted), v(e.usedFor), r), u.append(t);
		}
		x(a.filter((e) => e.error).map((e) => e.error).join("; ")), E(c), D(), ee();
	}
	function E(t = d()) {
		let n = i.querySelector("#color-ramps"), r = i.querySelector("#color-singletons"), a = getComputedStyle(e), o = S(), c = Number(i.querySelector("#ramp-steps").value), l = c === 5 ? [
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
		] : fi;
		if (n.replaceChildren(), o === "rgb" || o === "oklch") {
			let e = i.createElement("p");
			e.className = "ramp-format-caption", e.textContent = o === "rgb" ? "RGB · R G B (0–255)" : "OKLCH · L% C H°", n.append(e);
		}
		r.replaceChildren(), s = [];
		let u = /* @__PURE__ */ new Map();
		for (let e of t.keys()) {
			if (!e.startsWith("--sandbox-primitive-color-")) continue;
			let n = a.getPropertyValue(e).trim(), c = {
				token: e,
				value: n,
				formatValue: t.get(e) ?? n
			};
			try {
				if (f(e), !n || !window.CSS.supports("color", n)) throw Error("Invalid color");
				c.formatted = p(c.formatValue, o);
			} catch (e) {
				c.error = `Unavailable: ${e.message}`;
			}
			s.push(c);
			let l = /^(.*)-(\d+)$/.exec(e.slice(26));
			if (l && fi.includes(Number(l[2]))) c.step = Number(l[2]), u.has(l[1]) || u.set(l[1], []), u.get(l[1]).push(c);
			else {
				let t = i.createElement("tr"), n = i.createElement("td");
				n.append(y(c)), t.append(h(e), n, c.error ? v(c.error) : h(c.formatted)), r.append(t);
			}
		}
		let m = [];
		for (let [t, r] of u) {
			let a = i.createElement("section"), s = i.createElement("h4");
			s.textContent = t;
			let { base: c, error: u } = bi(e?.dataset, t);
			u && m.push(u);
			let d = i.createElement("div");
			d.className = "ramp-scroll", d.tabIndex = 0, d.setAttribute("role", "region"), d.setAttribute("aria-label", `${t} stored primitive family`);
			let f = i.createElement("div");
			f.className = "ramp-grid";
			let p = r.filter((e) => l.includes(e.step) || e.step === c).sort((e, t) => e.step - t.step);
			f.style.setProperty("--ramp-steps", String(p.length));
			for (let e of p) {
				let n = i.createElement("div");
				n.className = "ramp-stop", c !== null && e.step === c && n.classList.add("ramp-base");
				let r = i.createElement("div");
				r.className = "ramp-chip", e.error || (r.style.background = e.value);
				let a = i.createElement("span");
				a.className = "ramp-step", a.textContent = String(e.step);
				let s = i.createElement("span");
				s.className = "ramp-value";
				let l = e.error || e.formatted, u = l;
				if (!e.error && o !== "hex") try {
					u = vi(e.formatValue ?? e.value, o);
				} catch {
					u = l;
				}
				s.textContent = u, s.title = l;
				let d = i.createElement("button");
				d.type = "button", d.className = "ramp-copy", d.append(P("copy"));
				let p = `Copy ${t} ${e.step} ${o}`;
				d.setAttribute("aria-label", p), e.error ? (d.disabled = !0, d.title = `Unavailable: ${e.error}`) : (d.title = p, d.addEventListener("click", () => b(l, `Copied ${t} ${e.step} ${o}`))), n.append(r, a, s, d), f.append(n);
			}
			d.append(f), a.append(s, d), n.append(a);
		}
		if (m.length) {
			let e = i.querySelector("#color-errors").textContent;
			x([e, ...m].filter(Boolean).join("; "));
		}
	}
	function D() {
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
			let o = a.find((e) => e.token === Oi + n), s = a.find((e) => e.token === Oi + r);
			if (!s) continue;
			let c = i.createElement("div");
			c.className = "practical-color", c.append(y(s), i.createTextNode(t)), o && !o.error && !s.error ? (c.style.color = o.value, c.style.background = s.value, c.append(i.createTextNode(" · actual foreground / background"))) : c.append(i.createTextNode(" · foreground unspecified; no passing pair assumed")), e.append(c);
		}
	}
	function ee() {
		let e = i.querySelector("#contrast-rows");
		e.replaceChildren();
		let t = (e) => a.find((t) => t.token === Oi + e), n = [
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
			c.append(v(r));
			for (let [e, t] of [[n, a], [s, o]]) {
				let n = i.createElement("td");
				n.append(y(e), i.createTextNode(`${e?.label || t} · `), e?.formatted ? m(e.formatted) : i.createTextNode("Unavailable")), c.append(n);
			}
			let l = v("Unavailable");
			l.className = "contrast-sample";
			try {
				if (!n || !s || n.error || s.error) throw Error("Missing or invalid color token");
				let e = yi(n.formatValue ?? n.value, s.formatValue ?? s.value);
				l.textContent = "Aa · Sample text", l.style.color = n.value, l.style.background = s.value, c.append(l, v(`${e.ratio.toFixed(2)}:1`), g(e.aa), g(e.aaa));
			} catch (e) {
				c.append(l, v(`Unavailable: ${e.message}`), g(null), g(null));
			}
			e.append(c);
		}
	}
	function O(e) {
		let t = Number.isInteger(e);
		return `${t ? "" : "≈ "}${t ? String(e) : e.toFixed(2)}px`;
	}
	function k() {
		let e = (e) => e.trim().replace(/^['"]|['"]$/g, ""), t = e(u("--sandbox-semantic-page-grid-system")), n = e(u("--sandbox-semantic-page-grid-reference"));
		return t ? `${t}${n ? ` · ${n}` : ""}` : "Grid system unspecified";
	}
	function A() {
		let e = i.querySelector("#grid-identity");
		e && (e.textContent = k());
		let t = i.querySelector("#grid-edge-padding"), n = i.querySelector(".page-grid[data-grid-specimen]");
		if (t && n) {
			let e = Number.parseFloat(getComputedStyle(n).paddingLeft);
			t.textContent = Number.isFinite(e) ? O(e) : "unmeasured";
		}
		let r = i.querySelector("#grid-measurements tbody");
		r.replaceChildren();
		for (let e of i.querySelectorAll("[data-grid-specimen]")) {
			l(e, i.querySelector("#grid-guides-toggle").getAttribute("aria-pressed") === "true");
			let t = o(e);
			if (!t) continue;
			let { width: n, gutter: a, tracks: s } = t, c = Math.min(...s), u = Math.max(...s), d = i.createElement("tr");
			d.append(v(e.dataset.gridName || "Grid"), h(O(n)), h(String(s.length)), h(c === u ? O(u) : `${O(c)} – ${O(u)}`), h(O(a))), r.append(d);
		}
	}
	function j() {
		let t = i.querySelector("#system-overview");
		if (!t) return;
		let n = getComputedStyle(i.querySelector("#sample-display")), r = getComputedStyle(i.querySelector("#sample-body"));
		for (let e of t.querySelectorAll("[data-overview-type]")) {
			let t = e.dataset.overviewType === "body" ? r : n;
			e.style.fontFamily = t.fontFamily, e.style.fontWeight = t.fontWeight;
		}
		t.querySelector("[data-overview-font]").replaceChildren(m(n.fontFamily), i.createTextNode(" · "), m(n.fontWeight), i.createTextNode(" / Body "), m(r.fontFamily), i.createTextNode(" · "), m(r.fontWeight));
		let o = t.querySelector("#overview-primitive-palette");
		o.replaceChildren();
		for (let t of [
			"brand",
			"neutral",
			"success"
		]) {
			let n = s.filter((e) => e.token.startsWith(`--sandbox-primitive-color-${t}-`)), r = i.createElement("div");
			r.className = "overview-family";
			let a = i.createElement("p"), { base: c } = bi(e?.dataset, t);
			a.textContent = `${t} · ${n.find((e) => e.step === c)?.formatted || "Unavailable"}`;
			let l = i.createElement("div");
			l.className = "overview-mini-ramp";
			for (let e of [...n].sort((e, t) => e.step - t.step)) {
				let t = i.createElement("span");
				e.error || (t.style.background = e.value), c !== null && e.step === c && t.classList.add("ramp-base"), t.title = `${e.step}: ${e.formatted || e.error}`, l.append(t);
			}
			r.append(a, l), o.append(r);
		}
		let c = a.find((e) => e.token === Oi + "canvas"), l = i.createElement("p");
		l.append(y(c), i.createTextNode("Canvas · "), c?.formatted ? m(c.formatted) : i.createTextNode("Unavailable")), o.append(l);
	}
	let M = () => T(), te = () => {
		T(), j();
	}, N = (e) => {
		let t = e.currentTarget;
		t.setAttribute("aria-pressed", String(t.getAttribute("aria-pressed") !== "true")), A();
	}, ne = () => ae(), re, ie = () => {
		clearTimeout(re), re = setTimeout(ae, 100);
	};
	i.querySelector("#ramp-steps")?.addEventListener("change", M), i.querySelector("#color-refresh")?.addEventListener("click", ne), i.querySelector("#color-format")?.addEventListener("change", te), i.querySelector("#grid-guides-toggle")?.addEventListener("click", N), window.addEventListener("resize", ie), i.fonts?.ready.then(() => ae());
	function ae() {
		c || (C(), w(), T(), A(), j());
	}
	return {
		refresh: ae,
		destroy() {
			c = !0, clearTimeout(re), i.querySelector("#ramp-steps")?.removeEventListener("change", M), i.querySelector("#color-format")?.removeEventListener("change", te), i.querySelector("#grid-guides-toggle")?.removeEventListener("click", N), i.querySelector("#color-refresh")?.removeEventListener("click", ne), window.removeEventListener("resize", ie);
		}
	};
}
//#endregion
//#region components/navigation.js
function ji({ document: e, onDesignVisible: t } = {}) {
	if (!e) throw Error("mountNavigation requires a document");
	let n = e.querySelector("#sidebar"), r = e.querySelector("#menu-button"), i = e.querySelector("#design-nav"), a = e.querySelector("#preview-nav"), o = e.querySelector("#design-system"), s = e.querySelector("#preview-panel"), c = e.querySelector("#mode-design"), l = e.querySelector("#mode-preview");
	if (!n || !r || !i || !a || !o || !s || !c || !l) throw Error("mountNavigation: missing required navigation roots");
	let u = e.querySelector("#project-catalog"), d = e.querySelector("#project-nav");
	if (u) {
		if (!d) throw Error("mountNavigation: missing required root #project-nav for #project-catalog");
		let t = /* @__PURE__ */ new Map();
		for (let n of e.querySelectorAll("[id]")) t.set(n.id, (t.get(n.id) ?? 0) + 1);
		let n = [...u.children].filter((e) => e.tagName?.toLowerCase() === "section" && e.hasAttribute("data-catalog-section"));
		for (let r of n) {
			let n = r.id;
			if (!n) throw Error("mountNavigation: project section in #project-catalog is missing an id");
			if (t.get(n) > 1) throw Error(`mountNavigation: project section #${n} reuses a duplicate id`);
			let i = r.getAttribute("aria-labelledby");
			if (!i) throw Error(`mountNavigation: project section #${n} is missing aria-labelledby heading`);
			let a = e.getElementById(i);
			if (!a || !r.contains(a)) throw Error(`mountNavigation: project section #${n} heading #${i} is missing inside its section`);
			if (t.get(i) > 1) throw Error(`mountNavigation: project section #${n} heading #${i} reuses a duplicate id`);
			let o = a.cloneNode(!0);
			for (let e of o.querySelectorAll(".atomic-chip")) e.remove();
			let s = o.textContent.trim();
			if (!s) throw Error(`mountNavigation: project section #${n} heading #${i} has no text`);
			let c = e.createElement("li"), l = e.createElement("a");
			l.href = `#${n}`, l.dataset.sectionLink = n, l.append(e.createTextNode(s));
			for (let e of a.querySelectorAll(".atomic-chip")) l.append(e.cloneNode(!0));
			c.append(l), d.append(c);
		}
	}
	let f = [...e.querySelectorAll("[data-catalog-section]")].map((e) => e.id), p = f.filter((e) => e !== "typography-helpers"), m = "typography", h = !1, g = !0, _ = [], v = (e, t, n, r) => {
		e?.addEventListener(t, n, r), _.push(() => e?.removeEventListener(t, n, r));
	};
	function y(e) {
		typeof n.open == "function" && typeof n.close == "function" && (e ? n.open() : n.close()), b();
	}
	function b() {
		let t = n.getAttribute("aria-hidden") !== "true";
		r.setAttribute("aria-expanded", String(t)), r.setAttribute("aria-label", t ? "Collapse sidebar" : "Expand sidebar"), r.querySelector("[data-sidebar-label]").textContent = t ? "Collapse sidebar" : "Expand sidebar", e.body.dataset.sidebarExpanded = String(t);
		let i = r.querySelector("[data-sidebar-icon]");
		i && i.dataset.open !== String(t) && (i.replaceChildren(P(t ? "panel-left-close" : "panel-left-open")), i.dataset.open = String(t));
	}
	function x(t) {
		for (let n of e.querySelectorAll("[data-section-link]")) n.dataset.sectionLink === t ? (n.setAttribute("aria-current", "location"), n.dataset.active = "true") : (n.removeAttribute("aria-current"), delete n.dataset.active);
		p.includes(t) && (m = t, c.href = "#" + t, c.textContent = "Design System");
	}
	function S(t) {
		let n = e.querySelector("[data-section-link=\"" + t + "\"]")?.closest("details");
		n && (n.open = !0);
	}
	function C(n, r) {
		n !== h && y(!n && e.defaultView.innerWidth >= 768 && g), h = n, i.hidden = n, a.hidden = !n, o.hidden = n, s.hidden = !n, c.removeAttribute("aria-current"), l.removeAttribute("aria-current"), (n ? l : c).setAttribute("aria-current", "page"), n || x(r || m), n ? x("preview") : t?.();
	}
	function w() {
		let t = e.location.hash.replace("#", "");
		t === "preview" ? C(!0) : f.includes(t) ? (C(!1, t), S(t)) : C(!1, "typography");
	}
	function T() {
		if (h) return;
		let t = e.querySelector(".workbench-header").getBoundingClientRect().height + 32, n = e.defaultView.scrollY + e.defaultView.innerHeight >= e.documentElement.scrollHeight - 4 ? Math.max(t, e.defaultView.innerHeight / 2) : t, r = f[0];
		for (let t of f) e.querySelector("#" + t).getBoundingClientRect().top <= n && (r = t);
		x(r);
	}
	v(e.defaultView, "hashchange", w), w(), v(e.defaultView, "scroll", T, { passive: !0 }), v(e.defaultView, "resize", T), v(r, "click", () => {
		let t = n.getAttribute("aria-hidden") !== "true";
		!h && e.defaultView.innerWidth >= 768 && (g = !t), y(!t), b();
	}), v(e, "keydown", (t) => {
		t.key === "Escape" && !e.fullscreenElement && n.getAttribute("aria-hidden") !== "true" && (typeof n.close == "function" && n.close(), b(), r.focus());
	}), v(n, "click", (t) => {
		let r = t.target.closest("[data-section-link]");
		if (!r) return;
		let i = r.dataset.sectionLink;
		e.defaultView.innerWidth < 768 && typeof n.close == "function" && n.close(), b();
		let a = e.getElementById(i), o = null, s = a?.getAttribute("aria-labelledby");
		a && s && (o = a.querySelector(`[id="${s}"]`) ?? e.getElementById(s)), o ||= e.querySelector("#" + i + "-heading") || a, o instanceof e.defaultView.HTMLElement && (i === "preview" || f.includes(i)) && (o.tabIndex = -1, e.defaultView.setTimeout(() => o.focus({ preventScroll: !0 }), 0));
	});
	let E = e.defaultView.matchMedia("(min-width: 768px)");
	v(E, "change", () => {
		y(E.matches && !h && g), b();
	});
	let D = new MutationObserver(b);
	return D.observe(n, {
		attributes: !0,
		attributeFilter: ["aria-hidden"]
	}), _.push(() => D.disconnect()), v(e.defaultView, "resize", b), b(), y(e.defaultView.innerWidth >= 768 && !h && g), v(e.defaultView, "load", () => {
		y(e.defaultView.innerWidth >= 768 && !h && g);
	}), { destroy() {
		for (let e of _.splice(0)) e();
	} };
}
//#endregion
//#region components/preview-controls.js
var Mi = {
	desktop: [1440, 900],
	tablet: [768, 1024],
	phone: [390, 844]
};
function Ni({ frame: e, model: t, session: n } = {}) {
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
		n.setAttribute("aria-label", i), n.title = i, n.replaceChildren(P(t ? "minimize" : "maximize"));
		let o = r.querySelector("#preview-dimensions");
		o && (o.textContent = t ? "Fullscreen" : `${e.width} × ${e.height}`), a && !t && n.focus(), a = t, e.contentWindow?.setWorkbenchGridGuides && d();
	}
	function p() {
		let e = r.querySelector("#preview-grid-toggle");
		if (!e) return;
		e.setAttribute("aria-pressed", String(i));
		let t = i ? "Hide page grid" : "Show page grid";
		e.setAttribute("aria-label", t), e.title = t, e.replaceChildren(P("grid-3x3"));
	}
	function m() {
		r.querySelector("[data-preview-mode=\"desktop\"]")?.replaceChildren(P("monitor")), r.querySelector("[data-preview-mode=\"tablet\"]")?.replaceChildren(P("tablet")), r.querySelector("[data-preview-mode=\"phone\"]")?.replaceChildren(P("smartphone")), f(), p();
	}
	function h(t) {
		let i = Mi[t];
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
//#region components/trial-session.js
function Pi({ root: e, frame: t = null, model: n, onChange: r = () => {} } = {}) {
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
var Fi = [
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
function Ii(e) {
	return Fi.find((t) => t.id === e) ?? null;
}
//#endregion
//#region components/type-trials.js
var Li = [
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
function Ri(e, t) {
	if (typeof e != "number" || !Number.isFinite(e)) throw RangeError(`${t} must be a finite number`);
}
function zi({ basePx: e = 16, ratio: t = 1.2, headingLeading: n = 1.2, bodyLeading: r = 1.5 } = {}) {
	if (Ri(e, "basePx"), Ri(t, "ratio"), Ri(n, "headingLeading"), Ri(r, "bodyLeading"), e < 12 || e > 24) throw RangeError("basePx must be 12..24");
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
	for (let e of Li) {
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
function Bi(e) {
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
function Vi(e) {
	return Array.isArray(e) ? [...e] : String(e).split(",").map((e) => e.trim().replace(/^'|'$/g, "").replace(/^"|"$/g, "")).filter(Boolean);
}
function Hi(e) {
	return [
		{
			path: "primitive.type.font.display",
			$type: "fontFamily",
			$value: Vi(e.display)
		},
		{
			path: "primitive.type.font.body",
			$type: "fontFamily",
			$value: Vi(e.body)
		},
		{
			path: "primitive.type.weight.semibold",
			$type: "fontWeight",
			$value: Number(e.headline)
		}
	];
}
//#endregion
//#region components/trials.js
function Ui({ root: e, dialog: t, model: n, session: r } = {}) {
	if (!e) throw Error("mountTrials requires a root element");
	if (!t) throw Error("mountTrials requires a dialog element");
	if (!n || typeof n.definitions != "function") throw Error("mountTrials requires a token model");
	if (!r) throw Error("mountTrials requires a trial session");
	let i = e.ownerDocument ?? document, a = null, o = !1, s = null, c = null, l = /* @__PURE__ */ new Set(), u = [], d = (e, t, n, r) => {
		e?.addEventListener(t, n, r), u.push(() => e?.removeEventListener(t, n, r));
	};
	function f(e) {
		let t = i.createElement("td");
		return t.textContent = e, t;
	}
	function p(e) {
		let t = i.createElement("td"), n = i.createElement("code");
		return n.className = "technical-chip", n.textContent = e, t.append(n), t;
	}
	async function m(e, t) {
		let n = i.querySelector("#copy-status");
		try {
			if (!navigator.clipboard?.writeText) throw Error("Clipboard unavailable");
			await navigator.clipboard.writeText(e), n && (n.textContent = t);
		} catch (e) {
			return n && (n.textContent = `Copy failed: ${e.message}`), !1;
		}
		return !0;
	}
	function h() {
		let e = i.querySelector("#font-comparison-grid");
		e.replaceChildren();
		for (let t of Fi) {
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
			l.type = "button", l.className = "trial-button", l.textContent = "Try pairing", l.addEventListener("click", () => g(t.id)), n.append(r, a, o, s, c, l), e.append(n);
		}
	}
	function g(e) {
		let t = Ii(e);
		t && r.set("typography", Hi(t), { pairing: e });
	}
	function _() {
		r.clear("typography");
	}
	function v(e, n) {
		a = n, i.querySelector("#trial-panel-select").value = e, y(), typeof t.showModal == "function" ? t.showModal() : t.setAttribute("open", ""), i.querySelector("#trial-close").focus();
	}
	function y() {
		let e = i.querySelector("#trial-panel-select").value;
		i.querySelector("#trial-panel-typography").hidden = e !== "typography", i.querySelector("#trial-panel-color").hidden = e !== "color", e === "color" && A(), e === "typography" && b();
	}
	function b() {
		let e = i.querySelector("#type-pairing");
		if (!e.options.length) {
			e.append(new Option("No pairing (recorded fonts)", ""));
			for (let t of Fi) e.append(new Option(t.name, t.id));
		}
		let t;
		try {
			t = zi({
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
			t.append(f(e), p(`${r}px`), p(`${a}px`)), n.append(t);
		}
		let r = i.querySelector("#type-trial-preview"), a = e.value ? Ii(e.value) : null;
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
	let x = [
		{
			key: "l",
			input: "#color-anchor-l",
			range: "#color-anchor-l-range",
			label: "Anchor L%",
			min: 0,
			max: 100,
			delta: .1,
			toDraft: (e) => e / 100,
			fromDraft: (e) => e.l * 100
		},
		{
			key: "c",
			input: "#color-anchor-c",
			range: "#color-anchor-c-range",
			label: "Anchor C",
			min: 0,
			max: .4,
			delta: .001,
			toDraft: (e) => e,
			fromDraft: (e) => e.c
		},
		{
			key: "h",
			input: "#color-anchor-h",
			range: "#color-anchor-h-range",
			label: "Anchor H°",
			min: 0,
			max: 360,
			delta: 1,
			toDraft: (e) => e,
			fromDraft: (e) => e.h
		}
	];
	function S(e) {
		return `oklch(${e.l * 100}% ${e.c} ${e.h}deg${(e.alpha ?? 1) === 1 ? "" : ` / ${(e.alpha ?? 1) * 100}%`})`;
	}
	function C(e) {
		for (let t of x) i.querySelector(t.input).disabled = !e, i.querySelector(t.range).disabled = !e;
		i.querySelector("#color-anchor-picker").disabled = !e;
	}
	function w() {
		if (!c) return;
		let e = i.querySelector("#color-anchor-readout"), t = (c.alpha ?? 1) === 1 ? "" : `, opacity ${((c.alpha ?? 1) * 100).toFixed(2)}%`;
		e.textContent = `${S(c)}${pi(c) ? "" : " (sRGB fallback)"}${t}`;
		let n = gi(S({
			...c,
			alpha: 1
		}), "hex");
		/^#[0-9a-fA-F]{6}$/.test(n) && (i.querySelector("#color-anchor-picker").value = n);
	}
	function T() {
		if (c) {
			for (let e of x) i.querySelector(e.input).value = String(e.fromDraft(c)), i.querySelector(e.range).value = String(e.fromDraft(c)), i.querySelector(e.input).removeAttribute("aria-invalid");
			l.clear(), w();
		}
	}
	function E() {
		let e = {};
		for (let t of x) e[t.key] = i.querySelector(t.input).value.trim();
		let t = [];
		l.clear();
		for (let n of x) {
			let r = i.querySelector(n.input), a = e[n.key], o = a === "" ? NaN : Number(a);
			a === "" || !Number.isFinite(o) || o < n.min || o > n.max ? (l.add(n.key), r.setAttribute("aria-invalid", "true"), t.push(`${n.label} must be a number between ${n.min} and ${n.max}`)) : r.removeAttribute("aria-invalid");
		}
		return t;
	}
	function D() {
		let e = E();
		if (e.length) return i.querySelector("#color-trial-error").textContent = `${e[0]}; the last valid draft is kept`, i.querySelector("#color-apply").disabled = !0, !1;
		i.querySelector("#color-trial-error").textContent = "";
		let t = c?.alpha ?? s?.anchor.alpha ?? 1, n = (e) => Number(i.querySelector(x.find((t) => t.key === e).input).value);
		c = {
			l: n("l") / 100,
			c: n("c"),
			h: n("h"),
			alpha: t
		};
		for (let e of x) i.querySelector(e.range).value = i.querySelector(e.input).value;
		return w(), M(), !0;
	}
	function ee(e, t) {
		if (!c) return;
		let n = Math.min(e.max, Math.max(e.min, t));
		c = {
			...c,
			[e.key]: e.toDraft(n)
		}, i.querySelector(e.input).value = String(n), i.querySelector(e.range).value = String(n), i.querySelector(e.input).removeAttribute("aria-invalid"), w(), M();
	}
	function O() {
		let e = /* @__PURE__ */ new Map();
		for (let t of n.definitions().keys()) {
			let n = /^--sandbox-primitive-color-(.+)-(\d+)$/.exec(t);
			n && (e.has(n[1]) || e.set(n[1], []), e.get(n[1]).push(t));
		}
		return [...e.keys()];
	}
	function k(e, t, i) {
		let a = r.patches().find((n) => n.path === `primitive.color.${e}.${t}`), o = a ? a.$value : n.token(i)?.$value;
		if (o == null) throw Error(`No stored value for ${i}; cannot load anchor`);
		let s = li(o);
		if (![
			s.l,
			s.c,
			s.h,
			s.alpha ?? 1
		].every(Number.isFinite)) throw Error(`Stored value for ${i} is not a valid color`);
		return {
			anchor: s,
			baseValue: o
		};
	}
	function A() {
		s = null, c = null, l.clear(), i.querySelector("#color-trial-preview").replaceChildren(), i.querySelector("#color-trial-status").textContent = "", i.querySelector("#color-anchor-readout").textContent = "";
		let t = i.querySelector("#color-family"), n = O();
		if (!t.options.length) for (let e of n) t.append(new Option(e, e));
		let r = t.value || n[0], a = i.querySelector("#color-trial-error");
		if (!r) {
			a.textContent = "No stored families", i.querySelector("#color-apply").disabled = !0, C(!1);
			return;
		}
		let { base: o, error: u } = bi(e?.dataset, r);
		if (u || o === null || o === 50 || o === 950) {
			a.textContent = u || `Base step ${o} is a boundary step and cannot anchor a ramp`, i.querySelector("#color-apply").disabled = !0, C(!1);
			return;
		}
		let d = `--sandbox-primitive-color-${r}-${o}`;
		try {
			let { anchor: e, baseValue: t } = k(r, o, d);
			s = {
				family: r,
				base: o,
				baseToken: d,
				anchor: e,
				baseValue: t
			}, c = { ...e }, C(!0), T(), M();
		} catch (e) {
			s = null, c = null, a.textContent = `${e.message}; no fake default palette`, i.querySelector("#color-apply").disabled = !0, C(!1);
		}
	}
	function j() {
		if (!s || !c) throw Error("No color anchor loaded; select a family first");
		let e = { ...c };
		return {
			anchor: e,
			ramp: xi(e, {
				lightnessMin: Number(i.querySelector("#color-dark-min").value) / 100,
				lightnessMax: Number(i.querySelector("#color-light-max").value) / 100,
				clampSrgb: i.querySelector("#color-guard").checked,
				baseStep: s.base
			})
		};
	}
	function M() {
		let e = i.querySelector("#color-trial-preview"), t = i.querySelector("#color-trial-status"), n = i.querySelector("#color-trial-error");
		if (!s || !c || l.size) i.querySelector("#color-apply").disabled = !0;
		else try {
			let { ramp: r } = j(), a = r.filter((e) => e.clamped), o = r.filter((e) => !e.inSrgb);
			t.textContent = `Clamped ${a.length} of ${r.length} stops${o.length ? `; out-of-sRGB (HEX is sRGB fallback): ${o.map((e) => e.step).join(", ")}` : ""}`, n.textContent = "", i.querySelector("#color-apply").disabled = !1, e.replaceChildren(...r.map((e) => {
				let t = i.createElement("span");
				return t.className = "swatch", t.style.background = e.hex, t.title = `${e.step}: ${e.css} ${e.hex}${e.clamped ? " (clamped)" : ""}`, t;
			}));
		} catch (r) {
			e.replaceChildren(), n.textContent = r.message, i.querySelector("#color-apply").disabled = !0, t.textContent = "";
		}
	}
	function te() {
		if (o) return;
		let e = r.overrides().size, t = i.querySelector("#trial-status");
		t && (t.textContent = e ? `${r.groupCount()} trial group(s) applied — not saved` : "No applied trials — not saved");
		let n = i.querySelector("#trial-copy-brief");
		n && (n.disabled = !e, n.textContent = e ? "Copy revision brief" : "No applied trial changes");
		let a = i.querySelector("#trial-reset");
		a && (a.disabled = !e);
	}
	d(i.querySelector("#trial-open-typography"), "click", (e) => v("typography", e.currentTarget)), d(i.querySelector("#trial-open-color"), "click", (e) => v("color", e.currentTarget)), d(i.querySelector("#trial-panel-select"), "change", y), d(i.querySelector("#trial-close"), "click", () => {
		t.close?.(), t.open || t.removeAttribute("open"), a?.focus();
	}), d(t, "close", () => a?.focus());
	for (let e of [
		"#type-base",
		"#type-ratio",
		"#type-heading-leading",
		"#type-body-leading",
		"#type-pairing"
	]) d(i.querySelector(e), "input", b);
	d(i.querySelector("#type-apply"), "click", () => {
		try {
			let e = Bi(zi({
				basePx: Number(i.querySelector("#type-base").value),
				ratio: Number(i.querySelector("#type-ratio").value),
				headingLeading: Number(i.querySelector("#type-heading-leading").value),
				bodyLeading: Number(i.querySelector("#type-body-leading").value)
			})), t = i.querySelector("#type-pairing").value;
			t && e.push(...Hi(Ii(t))), r.set("typography", e, {
				basePx: i.querySelector("#type-base").value,
				ratio: i.querySelector("#type-ratio").value,
				headingLeading: i.querySelector("#type-heading-leading").value,
				bodyLeading: i.querySelector("#type-body-leading").value,
				pairing: t || "none"
			});
		} catch (e) {
			i.querySelector("#type-trial-error").textContent = e.message;
		}
	}), d(i.querySelector("#type-reset"), "click", _), d(i.querySelector("#color-family"), "input", A);
	for (let e of x) d(i.querySelector(e.input), "input", D), d(i.querySelector(e.range), "input", (t) => ee(e, Number(t.currentTarget.value))), d(i.querySelector(e.range), "keydown", (t) => {
		let n = t.key === "ArrowRight" || t.key === "ArrowUp" ? e.delta : t.key === "ArrowLeft" || t.key === "ArrowDown" ? -e.delta : null;
		n !== null && (t.preventDefault(), ee(e, Number(t.currentTarget.value) + n));
	});
	d(i.querySelector("#color-anchor-picker"), "input", (e) => {
		if (!c) return;
		let t = li(e.currentTarget.value);
		c = {
			l: t.l,
			c: t.c,
			h: t.h,
			alpha: c.alpha ?? 1
		}, T(), M();
	});
	for (let e of [
		"#color-light-max",
		"#color-dark-min",
		"#color-guard"
	]) d(i.querySelector(e), "input", M);
	return d(i.querySelector("#color-apply"), "click", () => {
		if (s && c && !l.size) try {
			let { anchor: e, ramp: t } = j(), n = s.family, a = s.base, o = i.querySelector("#color-guard").checked, c = Math.abs(e.l - s.anchor.l) < 1e-6 && Math.abs(e.c - s.anchor.c) < 1e-6 && Math.abs(e.h - s.anchor.h) < 1e-6 && Math.abs((e.alpha ?? 1) - (s.anchor.alpha ?? 1)) < 1e-6, l = (e) => ({
				colorSpace: "oklch",
				components: [
					e.effective.l,
					e.effective.c,
					e.effective.h
				],
				...Math.abs((e.effective.alpha ?? 1) - 1) > 1e-12 ? { alpha: e.effective.alpha } : {}
			}), u = [];
			for (let e of t) {
				let t = `primitive.color.${n}.${e.step}`;
				if (e.step === a && c && !e.clamped) {
					let n = r.patches().find((e) => e.path === t);
					if (n) {
						u.push({
							path: n.path,
							$type: n.$type,
							$value: n.$value
						});
						continue;
					}
					if (JSON.stringify(l(e)) === JSON.stringify(s.baseValue)) continue;
					u.push({
						path: t,
						$type: "color",
						$value: l(e)
					});
				} else u.push({
					path: t,
					$type: "color",
					$value: l(e)
				});
			}
			r.set(`color:${n}`, u, {
				anchor: {
					l: e.l,
					c: e.c,
					h: e.h,
					alpha: e.alpha ?? 1
				},
				lightnessMin: Number(i.querySelector("#color-dark-min").value) / 100,
				lightnessMax: Number(i.querySelector("#color-light-max").value) / 100,
				clampSrgb: o,
				baseStep: a,
				clamped: t.filter((e) => e.clamped).map((e) => e.step)
			}), A();
		} catch (e) {
			i.querySelector("#color-trial-error").textContent = e.message;
		}
	}), d(i.querySelector("#color-reset-family"), "click", () => {
		r.clear(`color:${i.querySelector("#color-family").value}`), A();
	}), d(i.querySelector("#trial-copy-brief"), "click", async () => {
		let e = r.revisionBrief();
		e && (await m(e, "Revision brief copied — not saved") || (i.querySelector("#trial-brief-fallback").hidden = !1, i.querySelector("#trial-brief-text").value = e, t.open || v("typography", i.querySelector("#trial-copy-brief"))));
	}), d(i.querySelector("#trial-reset"), "click", () => {
		r.clearAll(), A();
	}), h(), b(), {
		copy: m,
		refreshStatus: te,
		destroy() {
			o = !0;
			for (let e of u.splice(0)) e();
		}
	};
}
//#endregion
//#region components/workbench.js
var Wi = "src/project/";
function Gi(e) {
	if (typeof e != "string") return null;
	let t = e.trim();
	if (!t.startsWith(Wi)) return null;
	for (let e of t) {
		let t = e.charCodeAt(0);
		if (t < 32 || t === 127 || "\\:?#".includes(e)) return null;
	}
	return t.slice(12).split("/").some((e) => e === "" || e === "." || e === "..") ? null : t;
}
function Ki(e) {
	let t = e.ownerDocument;
	for (let n of e.children) {
		if (n.tagName !== "SECTION" || !n.hasAttribute("data-catalog-section")) continue;
		let e = Gi(n.getAttribute("data-project-source"));
		if (!e) continue;
		let r = n.getAttribute("aria-labelledby"), i = r ? t.getElementById(r) : null;
		if (!i || !n.contains(i)) continue;
		let a = t.createElement("details");
		a.className = "project-source";
		let o = t.createElement("summary");
		o.textContent = "Project source";
		let s = t.createElement("code");
		s.className = "technical-chip", s.textContent = e, a.append(o, s), i.after(a);
	}
}
function qi({ document: e, project: t, model: n } = {}) {
	if (!e) throw Error("mountWorkbench requires a document");
	if (!t || typeof t.mountCatalog != "function") throw Error("mountWorkbench requires a project adapter with mountCatalog");
	if (!n) throw Error("mountWorkbench requires a token model");
	let r = e.querySelector("#design-system");
	if (!r) throw Error("mountWorkbench: missing required root #design-system");
	let i = e.querySelector("#project-catalog");
	if (!i) throw Error("mountWorkbench: missing required root #project-catalog");
	let a = e.querySelector("#preview-frame");
	if (!a) throw Error("mountWorkbench: missing required root #preview-frame");
	let o = e.querySelector("#trial-dialog");
	if (!o) throw Error("mountWorkbench: missing required root #trial-dialog");
	let s = me(e), c = t.mountCatalog(i);
	Ki(i);
	let l = null;
	if (t.website) {
		let n = () => {
			try {
				return !!a.contentDocument?.querySelector("#preview-root");
			} catch {
				return !1;
			}
		};
		l = g({
			root: i,
			website: t.website,
			openPage: ({ id: t, params: r }) => {
				let i = r ? new URLSearchParams(r).toString() : "", o = (a.getAttribute("src") ?? "./preview.html").split("#")[0], s = `#/${t}${i ? `?${i}` : ""}`;
				n() ? a.contentDocument.defaultView.location.hash = s : a.src = `${o}${s}`, e.location.hash !== "#preview" && (e.location.hash = "preview");
			}
		}), i.prepend(l.section);
	}
	let u, d, f = Pi({
		root: r,
		frame: a,
		model: n,
		onChange: () => {
			u?.refresh(), d?.refreshStatus();
		}
	}), p = ji({
		document: e,
		onDesignVisible: () => u?.refresh()
	}), m = Ni({
		frame: a,
		model: n,
		session: f
	});
	return d = Ui({
		root: r,
		dialog: o,
		model: n,
		session: f
	}), u = Ai({
		root: r,
		model: n,
		session: f,
		copy: d.copy
	}), u.refresh(), d.refreshStatus(), { destroy() {
		p.destroy(), m.destroy(), d.destroy(), u.destroy(), l?.destroy(), c?.destroy?.(), s.destroy();
	} };
}
//#endregion
//#region components/main.js
window.basecoat && typeof window.basecoat.initAll == "function" && (document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => window.basecoat.initAll()) : window.basecoat.initAll());
var Ji = document.documentElement.dataset.workbenchView;
if (Ji !== "catalog" && Ji !== "preview") throw Error(`Workbench initialization failed: html requires data-workbench-view="catalog" or "preview" (found ${Ji ?? "none"})`);
var Yi = ae(n.namespaces.sandbox, {
	matches: (e) => window.matchMedia(e).matches,
	query: "(width <= 767px)"
});
Ji === "catalog" ? qi({
	document,
	project: N,
	model: Yi
}) : _({
	document,
	project: N
});
//#endregion
