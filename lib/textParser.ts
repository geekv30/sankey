import { SankeyLink } from "./types";

export interface ParseError {
  line: number;
  raw: string;
  reason: string;
}

export interface ParseResult {
  links: SankeyLink[];
  errors: ParseError[];
}

/**
 * Parse text input where each line describes a link. Supports several formats
 * so users can paste from different sources without preprocessing:
 *
 *   Source [value] Target           // Sankeymatic-style
 *   Source -> Target [value]
 *   Source -> Target : value
 *   Source , Target , value         // CSV / TSV
 *   Source \t Target \t value
 *
 * Empty lines and `#` / `//` comments are skipped silently.
 */
export function parseLinks(text: string): ParseResult {
  const links: SankeyLink[] = [];
  const errors: ParseError[] = [];

  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("#") || line.startsWith("//")) continue;

    const parsed = parseLine(line);
    if (parsed) {
      links.push(parsed);
    } else {
      errors.push({
        line: i + 1,
        raw,
        reason: "Use: Source [value] Target",
      });
    }
  }

  return { links, errors };
}

function parseLine(line: string): SankeyLink | null {
  // 1. Sankeymatic format: A [123] B   (whitespace around brackets is fine)
  const matchBracket = line.match(/^(.+?)\s*\[\s*([0-9]+(?:\.[0-9]+)?)\s*\]\s*(.+)$/);
  if (matchBracket) {
    return makeLink(matchBracket[1], matchBracket[3], Number(matchBracket[2]));
  }

  // 2. Arrow format: A -> B [123] or A → B 123 or A -> B : 123
  const matchArrow = line.match(/^(.+?)\s*(?:->|→|=>)\s*(.+?)\s*(?:\[\s*([0-9]+(?:\.[0-9]+)?)\s*\]|[:=]\s*([0-9]+(?:\.[0-9]+)?)|\s+([0-9]+(?:\.[0-9]+)?))\s*$/);
  if (matchArrow) {
    const value = matchArrow[3] || matchArrow[4] || matchArrow[5];
    return makeLink(matchArrow[1], matchArrow[2], Number(value));
  }

  // 3. CSV / TSV: A,B,123 or A\tB\t123
  const csvParts = line.split(/\s*[,\t]\s*/);
  if (csvParts.length >= 3) {
    const value = Number(csvParts[csvParts.length - 1]);
    if (Number.isFinite(value) && value > 0) {
      const source = csvParts[0];
      const target = csvParts.slice(1, -1).join(", ");
      return makeLink(source, target, value);
    }
  }

  return null;
}

function makeLink(source: string, target: string, value: number): SankeyLink | null {
  const s = source.trim();
  const t = target.trim();
  if (!s || !t || !Number.isFinite(value) || value <= 0 || s === t) return null;
  return { source: s, target: t, value };
}

/** Round-trip: turn the current link list back into the canonical text format. */
export function serializeLinks(links: SankeyLink[]): string {
  return links
    .map((l) => `${l.source} [${l.value}] ${l.target}`)
    .join("\n");
}
