/** About how many characters a reader sees: a command like \omega is one sign, braces are none */
const seenLength = (word: string): number =>
  word.replace(/\$+([^$]+)\$+/g, (_, tex: string) => tex.replace(/\\[a-zA-Z]+/g, 'x').replace(/[{}^_\s]/g, '')).length;

/** The start of a definition, up to `max` seen characters. Stops between words and never inside a $formula$. */
export function shortenDefinition(text: string, max: number): string {
  const words = text.match(/(?:\$\$[^$]+\$\$|\$[^$]+\$|\S)+/g) ?? [];
  let length = -1;
  const kept: string[] = [];
  for (const word of words) {
    length += 1 + seenLength(word);
    if (length > max) return `${kept.join(' ').replace(/[,;:(]+$/, '')}…`;
    kept.push(word);
  }
  return kept.join(' ');
}
