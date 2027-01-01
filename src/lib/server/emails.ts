import { siteUrl } from './env'

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Plain text with a matching, escaped HTML copy. Subjects never contain what a reader typed. */
const email = (subject: string, text: string) => ({
  subject,
  text,
  html: `<div style="font:16px/1.6 sans-serif;white-space:pre-wrap">${escape(text)}</div>`,
})

export const confirmSubmissionEmail = (token: string) =>
  email(
    'Confirm your article for Canvas by Ravi',
    `Hello,

Someone used this email address to send an article to Canvas by Ravi. If that was you, open this link and press Confirm:

${siteUrl()}/forms/submissions/confirm?token=${token}

The link works for 7 days. We read every article before anything is published.

If it was not you, ignore this email and nothing will happen.`,
  )

export const confirmNewsletterEmail = (token: string) =>
  email(
    'Confirm your subscription to Canvas by Ravi',
    `Hello,

Open this link and press Confirm to get new articles from Canvas by Ravi by email:

${siteUrl()}/forms/newsletter/confirm?token=${token}

If you did not ask for this, ignore this email and you will not hear from us again.`,
  )

const DECISION: Record<string, [subject: string, line: string]> = {
  approved: ['Your article was accepted', 'Good news: we have accepted your article. We may edit it lightly before it is published.'],
  'changes-requested': [
    'Your article needs a few changes',
    'Thank you for your article. We would like a few changes before we can accept it. Please send the new version through the form on the site.',
  ],
  rejected: ['About your article', 'Thank you for sending your article. We have decided not to publish it.'],
}

export const decisionEmail = (doc: { status: string; name: string; title: string; message?: string | null }) => {
  const [subject, line] = DECISION[doc.status]!
  return email(
    `${subject} - Canvas by Ravi`,
    [`Hello ${doc.name},`, `Article: ${doc.title}`, line, doc.message, 'Canvas by Ravi'].filter(Boolean).join('\n\n'),
  )
}
