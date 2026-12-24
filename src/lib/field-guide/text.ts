/** Markdown and TeX reduced to readable plain text, for lists and search results. */
export function plainText(s: string): string {
  return s
    .replace(/\$([^$]+)\$/g, (_, t: string) => t
      .replace(/\\d?frac\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, '($1)/($2)')
      .replace(/\\Delta\s*/g, 'Δ').replace(/\\sqrt\{([^{}]*)\}/g, '√$1').replace(/\\approx/g, '≈').replace(/\\gg/g, '≫')
      .replace(/_\{([^{}]*)\}/g, '_$1').replace(/\\[,;! ]/g, ' ').replace(/\\[a-zA-Z]+/g, '').replace(/[{}]/g, ''))
    .replace(/\*\*(.+?)\*\*/g, '$1').replace(/(^|\s)\*([^*\n]+)\*/g, '$1$2')
    .replace(/`(.+?)`/g, '$1').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/(^|\s)- /g, '$1').replace(/\s+/g, ' ').trim();
}
