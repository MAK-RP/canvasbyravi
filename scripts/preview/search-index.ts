import index from "@/generated/search.json";
import type { SearchEntry } from "@/lib/content/types";

/** The one-file preview has no server to ask, so the index is built in. */
export const loadSearchIndex = async () => index as SearchEntry[];
