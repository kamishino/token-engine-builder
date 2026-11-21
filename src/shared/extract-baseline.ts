/**
 * extract-baseline — Pre-audit contrast baseline: foreground/background pair
 * extraction from scanned CSS and the markdown report render.
 */
import { DEFAULT_MIN_APCA, DEFAULT_MIN_RATIO } from './audit-policy.js';
import type { PreAuditBaseline, RawColorPair } from './audit-report.js';
import { checkContrast, clampToSrgb, oklchToHex, parseToOklch } from './colors.js';
import type { OklchColor } from './types.js';

export function extractColorPairs(files: Array<{ text: string; file: string }>): PreAuditBaseline {
  const pairs: RawColorPair[] = [];
  const standaloneFg: Array<{
    selector: string;
    file: string;
    color: OklchColor;
    roleTag: string;
  }> = [];
  const detectedBg: OklchColor[] = [];

  const ruleRegex = /([^{}]+)\{([^{}]+)\}/g;
  const fgColorRegex = /(?:^|[^-])color\s*:\s*([^;!]+)/i;
  const bgColorRegex = /(?:background-color|background)\s*:\s*([^;!]+)/i;

  function determineRoleTag(selector: string): string {
    const s = selector.toLowerCase();
    if (s.includes('button') || s.includes('btn')) return 'button';
    if (s.includes('card')) return 'card';
    if (s.includes('input') || s.includes('field') || s.includes('textbox')) return 'input';
    if (s.includes('dialog') || s.includes('modal')) return 'dialog';
    if (s.includes('badge') || s.includes('pill') || s.includes('tag')) return 'badge';
    if (s.includes('table') || s.includes('th') || s.includes('td')) return 'table';
    if (s.includes('alert') || s.includes('warning') || s.includes('error')) return 'alert';
    if (s.includes('muted') || s.includes('secondary') || s.includes('subdued'))
      return 'text.secondary';
    return 'text.primary';
  }

  for (const { text, file } of files) {
    for (const match of text.matchAll(ruleRegex)) {
      const selector = match[1]?.trim() ?? '';
      const body = match[2] ?? '';
      const fgMatch = body.match(fgColorRegex);
      const bgMatch = body.match(bgColorRegex);

      let fgColor: OklchColor | null = null;
      let bgColor: OklchColor | null = null;
      if (fgMatch?.[1]) {
        try {
          fgColor = parseToOklch(fgMatch[1].trim());
        } catch {
          // unparseable color string
        }
      }
      if (bgMatch?.[1]) {
        try {
          bgColor = parseToOklch(bgMatch[1].trim());
        } catch {
          // unparseable color string
        }
      }
      if (bgColor) {
        detectedBg.push(bgColor);
      }

      const roleTag = determineRoleTag(selector);

      if (fgColor && bgColor) {
        const fgHex = oklchToHex(clampToSrgb(fgColor));
        const bgHex = oklchToHex(clampToSrgb(bgColor));
        const check = checkContrast(
          selector,
          fgColor,
          selector,
          bgColor,
          DEFAULT_MIN_RATIO,
          DEFAULT_MIN_APCA,
        );
        pairs.push({
          id: `${file}::${selector}`,
          selector,
          file,
          fgHex,
          bgHex,
          wcagRatio: check.ratio,
          apcaLc: check.apcaLc,
          passWcag: check.ratio >= DEFAULT_MIN_RATIO,
          passApca: check.apcaLc >= DEFAULT_MIN_APCA,
          roleTag,
        });
      } else if (fgColor) {
        standaloneFg.push({ selector, file, color: fgColor, roleTag });
      }
    }
  }

  const dominantBg: OklchColor =
    detectedBg.length > 0 ? detectedBg[0]! : (parseToOklch('#ffffff') as OklchColor);

  for (const item of standaloneFg) {
    const fgHex = oklchToHex(clampToSrgb(item.color));
    const bgHex = oklchToHex(clampToSrgb(dominantBg));
    const check = checkContrast(
      item.selector,
      item.color,
      'canvas',
      dominantBg,
      DEFAULT_MIN_RATIO,
      DEFAULT_MIN_APCA,
    );
    pairs.push({
      id: `${item.file}::${item.selector}`,
      selector: item.selector,
      file: item.file,
      fgHex,
      bgHex,
      wcagRatio: check.ratio,
      apcaLc: check.apcaLc,
      passWcag: check.ratio >= DEFAULT_MIN_RATIO,
      passApca: check.apcaLc >= DEFAULT_MIN_APCA,
      roleTag: item.roleTag,
    });
  }

  const total = pairs.length;
  const passWcag = pairs.filter((p) => p.passWcag).length;
  const failWcag = total - passWcag;
  const passApca = pairs.filter((p) => p.passApca).length;
  const failApca = total - passApca;
  const avgRatio =
    total > 0 ? Number((pairs.reduce((sum, p) => sum + p.wcagRatio, 0) / total).toFixed(2)) : 0;

  return {
    timestamp: new Date().toISOString(),
    pairs,
    summary: { total, passWcag, failWcag, passApca, failApca, avgRatio },
  };
}

export function renderPreAuditMarkdown(baseline: PreAuditBaseline): string {
  const lines = [
    '# Pre-Audit Baseline Report (Production Contrast Debt)',
    '',
    '## Executive Summary',
    `- Evaluated Production Pairs: ${baseline.summary.total}`,
    `- WCAG 2.1 AA (≥ ${DEFAULT_MIN_RATIO}:1): ${baseline.summary.passWcag} PASS, ${baseline.summary.failWcag} FAIL`,
    `- APCA (|Lc| ≥ ${DEFAULT_MIN_APCA}): ${baseline.summary.passApca} PASS, ${baseline.summary.failApca} FAIL`,
    `- Average Contrast Ratio: ${baseline.summary.avgRatio}:1`,
    '',
    '## Evaluated Production Pairs',
    '| Selector | File | Foreground | Background | WCAG Ratio | APCA | Status |',
    '| :--- | :--- | :--- | :--- | :--- | :--- | :--- |',
  ];
  for (const p of baseline.pairs) {
    const status = p.passWcag ? 'PASS' : '**FAIL**';
    lines.push(
      `| \`${p.selector}\` | \`${p.file}\` | \`${p.fgHex}\` | \`${p.bgHex}\` | ${p.wcagRatio}:1 | ${p.apcaLc} | ${status} |`,
    );
  }
  lines.push('');
  return lines.join('\n');
}
