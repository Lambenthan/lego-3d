import type { HwType, PartType } from "./types";

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[×✕]/g, "x").replace(/\s*x\s*(?=\d)/g, "x").trim();
}

/** Match the names and identifiers already present in the guide's part data. */
export function matchesPartSearch(part: PartType | HwType, query: string, ...aliases: (string | undefined)[]) {
  const fields = "label" in part
    ? [part.name, part.label, part.ldraw?.file, part.sizeCaption]
    : [part.name, part.id, part.spec];
  const text = normalize([...fields, ...aliases].filter(Boolean).join(" "));
  return normalize(query).split(/\s+/).every((word) => text.includes(word));
}
