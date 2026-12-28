export type IndexItem = {
  id: string;
  kind: "tile" | "fitting";
  name: string;
  href: string;
  image?: string;
  code?: string;
  group: string;
  sample: boolean;
  vectors: Float32Array[];
};
export type RawIndex = {
  model: string;
  dims: number;
  built: string;
  items: (Omit<IndexItem, "vectors"> & { vectors: string[] })[];
};
export function decodeIndex(raw: RawIndex): {
  model: string;
  dims: number;
  built: string;
  items: IndexItem[];
};
export function rank(
  index: { items: IndexItem[] },
  queryVectors: ArrayLike<number>[],
  opts?: { kind?: "tile" | "fitting" },
): { item: IndexItem; score: number }[];
export function matchLabel(score: number): string;
