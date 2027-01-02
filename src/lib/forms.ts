/** Shapes of the two public forms. The browser and the server both check against these. */
import { z } from "zod";
import { LOCALES, TOPIC_SLUGS } from "./content/types";

// Without this, zod tests for eval(), which the security policy blocks and reports.
z.config({ jitless: true });

export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export const MIN_WORDS = 200;

export const submissionSchema = z.object({
  name: z.string().trim().min(2, "Enter the name to publish with.").max(80, "Keep the name under 80 characters."),
  email: z.email("Enter an email address like you@example.com.").max(254),
  topic: z.enum(TOPIC_SLUGS, "Choose a topic."),
  locale: z.enum(LOCALES).default("en"),
  title: z.string().trim().min(8, "Give it a title of at least 8 characters.").max(110, "Keep the title under 110 characters."),
  body: z
    .string()
    .trim()
    .max(40_000, "This is too long for the form. Keep it under 40,000 characters.")
    .refine((v) => wordCount(v) >= MIN_WORDS, `Write at least ${MIN_WORDS} words.`),
  original: z.literal(true, "Confirm that this is your own work."),
  consent: z.literal(true, "We need your consent to handle your submission."),
  /** Hidden from people. Anything in it means a bot filled in the form. */
  website: z.string().max(0).optional(),
});

export const newsletterSchema = z.object({
  email: z.email("Enter an email address like you@example.com.").max(254),
  consent: z.literal(true, "Tick the box so we can email you."),
  website: z.string().max(0).optional(),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(80, "Keep the name under 80 characters."),
  email: z.email("Enter an email address like you@example.com.").max(254),
  message: z.string().trim().min(10, "Write a message of at least 10 characters.").max(4000, "Keep the message under 4,000 characters."),
  consent: z.literal(true, "Tick the box so Ravi can reply to you."),
  website: z.string().max(0).optional(),
});

export type Submission = z.infer<typeof submissionSchema>;
export type NewsletterSignup = z.infer<typeof newsletterSchema>;

/** What every POST to /forms/… answers with. */
export type FormResult =
  | { ok: true }
  | { ok: false; code: "invalid"; fields: Record<string, string> }
  | { ok: false; code: "not_open" | "rate_limited" | "error" };

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) fields[String(issue.path[0])] ??= issue.message;
  return fields;
}
