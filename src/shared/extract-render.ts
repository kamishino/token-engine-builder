/**
 * extract-render — Rendered-page capture (headless Chromium via the optional
 * playwright package) and its fallback scan into ScanState.
 */
import { recordCandidate, scanTextColors, type ScanState } from './extract-scan.js';

export interface RenderedCapture {
  colors: Array<[string, number]>;
  fonts: Array<[string, number]>;
  radii: Array<[string, number]>;
}

export type CapturePage = (target: { url?: string; html?: string }) => Promise<RenderedCapture>;

export interface RenderedTarget {
  url?: string;
  /** File contents when `--html` is used; also the fallback text source. */
  html?: string;
  sourceName?: string;
}

interface PlaywrightPage {
  goto: (url: string, options: { waitUntil: string; timeout: number }) => Promise<void>;
  setContent: (html: string, options: { waitUntil: string }) => Promise<void>;
  evaluate: <T>(fn: () => T) => Promise<T>;
}

interface PlaywrightChromium {
  launch: (options: { headless: boolean }) => Promise<{
    newPage: () => Promise<PlaywrightPage>;
    close: () => Promise<void>;
  }>;
}

/** Production capture: headless Chromium via the externally-bundled playwright package. */
export async function captureWithPlaywright(target: {
  url?: string;
  html?: string;
}): Promise<RenderedCapture> {
  // Dynamic import string interpolation avoids compile-time module resolution while allowing runtime import
  const playwrightModule = 'playwright';
  let chromium: PlaywrightChromium;
  try {
    const mod = (await import(playwrightModule)) as { chromium: PlaywrightChromium };
    chromium = mod.chromium;
  } catch (error) {
    const msg = (error as Error).message;
    if (
      msg.includes('Cannot find module') ||
      (error as { code?: string }).code === 'ERR_MODULE_NOT_FOUND'
    ) {
      throw new Error(
        'URL extraction requires Playwright in the target project: npm i -D playwright (then re-run), or pass local files instead of --url',
        { cause: error },
      );
    }
    throw error;
  }
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    if (target.url !== undefined) {
      await page.goto(target.url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    } else {
      await page.setContent(target.html ?? '', { waitUntil: 'domcontentloaded' });
    }
    return await page.evaluate(() => {
      const colorCounts = new Map<string, number>();
      const fontCounts = new Map<string, number>();
      const radiusCountsMap = new Map<string, number>();
      const elements = Array.from(document.querySelectorAll('*'));
      for (const el of elements) {
        const cs = window.getComputedStyle(el);
        for (const prop of ['color', 'background-color', 'border-color']) {
          const val = cs.getPropertyValue(prop);
          if (val && val !== 'rgba(0, 0, 0, 0)' && val !== 'transparent') {
            colorCounts.set(val, (colorCounts.get(val) || 0) + 1);
          }
        }
        const ff = cs.getPropertyValue('font-family');
        if (ff) fontCounts.set(ff, (fontCounts.get(ff) || 0) + 1);
        const br = cs.getPropertyValue('border-radius');
        if (br && br.endsWith('px')) {
          const px = parseFloat(br);
          if (px > 0) radiusCountsMap.set(String(px), (radiusCountsMap.get(String(px)) || 0) + 1);
        }
      }
      return {
        colors: Array.from(colorCounts.entries()),
        fonts: Array.from(fontCounts.entries()).sort((a, b) => b[1] - a[1]),
        radii: Array.from(radiusCountsMap.entries()).sort((a, b) => b[1] - a[1]),
      };
    });
  } finally {
    await browser.close();
  }
}

/**
 * Capture a rendered page into the scan state. A capture failure falls back to
 * scanning the supplied HTML text; with no HTML it reports the failure.
 */
export async function scanRenderedTarget(
  target: RenderedTarget,
  state: ScanState,
  capture: CapturePage = captureWithPlaywright,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const sourceName = target.sourceName ?? target.url ?? 'rendered';
  try {
    const captured = await capture({
      ...(target.url === undefined ? {} : { url: target.url }),
      ...(target.html === undefined ? {} : { html: target.html }),
    });
    for (const [color] of captured.colors) {
      recordCandidate(state, color, 'rendered', sourceName);
    }
    const topFont = captured.fonts[0];
    if (topFont !== undefined) {
      state.fontFamily = topFont[0].replaceAll(/["']/g, '').trim();
    }
    for (const [radius, count] of captured.radii) {
      const value = Number.parseFloat(radius);
      state.radiusCounts.set(value, (state.radiusCounts.get(value) ?? 0) + count);
    }
    return { ok: true };
  } catch (error) {
    if (target.html !== undefined && target.html.length > 0) {
      scanTextColors(target.html, sourceName, state);
      return { ok: true };
    }
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}
