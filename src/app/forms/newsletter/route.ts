/**
 * PLACEHOLDER. Checks the input, stores nothing, and says so.
 * The backend replaces the last line with the real intake. Keep the FormResult shape.
 */
import { fieldErrors, newsletterSchema, type FormResult } from "@/lib/forms";

const answer = (body: FormResult, status: number) => Response.json(body, { status, headers: { "cache-control": "no-store" } });

export async function POST(request: Request) {
  const parsed = newsletterSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return answer({ ok: false, code: "invalid", fields: fieldErrors(parsed.error) }, 400);
  return answer({ ok: false, code: "not_open" }, 503);
}
