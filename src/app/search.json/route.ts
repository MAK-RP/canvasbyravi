import { getSearchEntries } from "@/lib/content";

export const dynamic = "force-static";

export const GET = async () => Response.json(await getSearchEntries());
