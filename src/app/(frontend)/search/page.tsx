import { pageMeta } from "@/lib/seo";
import { SearchView } from "@/views/pages";

export const metadata = pageMeta("Search", "Search every article and video on Canvas by Ravi.", "/search", { robots: { index: false } });

export default SearchView;
