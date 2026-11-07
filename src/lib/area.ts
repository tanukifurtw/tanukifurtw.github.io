// Food areas can have levels, written broad to narrow with commas: "台北, 公館" (Taipei, then Gongguan).
// The area filter on /food/ then lists 台北 with 公館 under it. Picking 台北 shows everything in Taipei, including
// Gongguan; picking 公館 shows only Gongguan. A plain "台北" is a single level and works as before.

/** "台北, 公館" -> ["台北", "公館"]. Accepts , ， 、 and / as separators; blanks are dropped. */
export const areaParts = (text: string | undefined) =>
  (text ?? '')
    .split(/[,，、/]/)
    .map((s) => s.trim())
    .filter(Boolean);

/**
 * Every level of an area as a filter key, broad to narrow: ["台北", "公館"] -> ["台北", "台北/公館"].
 * Keys include the parent, so a 公館 under another city never mixes with this one. Lower-cased for matching.
 */
export const areaKeys = (parts: string[]) => parts.map((_, i) => parts.slice(0, i + 1).join('/').toLowerCase());

/** One option in the area filter. depth 0 is the broadest level. */
export interface AreaOption {
  key: string;
  label: string;
  depth: number;
}

/**
 * The area filter's options for a set of entries: each level once, children right under their parent, siblings in
 * alphabetical order for the page language. The label is the name as first written.
 */
export function areaOptions(areas: string[][], locale: string): AreaOption[] {
  interface Node {
    label: string;
    children: Map<string, Node>;
  }
  const root = new Map<string, Node>();
  for (const parts of areas) {
    let level = root;
    for (const part of parts) {
      const id = part.toLowerCase();
      if (!level.has(id)) level.set(id, { label: part, children: new Map() });
      level = level.get(id)!.children;
    }
  }
  const out: AreaOption[] = [];
  const walk = (level: Map<string, Node>, path: string[]) => {
    const sorted = [...level].sort((a, b) => a[1].label.localeCompare(b[1].label, locale));
    for (const [id, node] of sorted) {
      const next = [...path, id];
      out.push({ key: next.join('/'), label: node.label, depth: path.length });
      walk(node.children, next);
    }
  };
  walk(root, []);
  return out;
}
