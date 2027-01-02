import type { FormResult } from "@/lib/forms";

/** Delivery comes with the backend work (docs/NEXT_STEPS.md). Until then nothing is read or kept. */
export const POST = () => Response.json({ ok: false, code: "not_open" } satisfies FormResult, { status: 503, headers: { "cache-control": "no-store" } });
