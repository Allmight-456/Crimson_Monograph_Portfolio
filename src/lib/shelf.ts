import {
  FALLBACK_SHELF,
  ShelfDataSchema,
  type ShelfData,
} from "@/content/fallback-snapshot";

const SHELF_URL =
  "https://raw.githubusercontent.com/Allmight-456/allmight-456/main/shelf.json";

export async function getShelf(): Promise<ShelfData> {
  try {
    const res = await fetch(SHELF_URL, {
      next: { revalidate: 3600, tags: ["shelf"] },
      signal: AbortSignal.timeout(3500),
    });
    if (!res.ok) return FALLBACK_SHELF;
    const json = await res.json();
    const parsed = ShelfDataSchema.parse(json);
    return { ...parsed, source: "github-live" };
  } catch {
    return FALLBACK_SHELF;
  }
}
