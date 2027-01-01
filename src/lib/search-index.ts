import type { SearchEntry } from "@/lib/content/types";

/** The index is only downloaded when someone starts a search. */
export const loadSearchIndex = (): Promise<SearchEntry[]> => fetch("/search.json").then((r) => r.json());
