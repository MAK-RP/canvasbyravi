import config from '@payload-config'
import { getPayload } from 'payload'
import { confirm, receive } from './intake'

type Form = 'submissions' | 'newsletter'
const payload = () => getPayload({ config })

export const receiveRoute = (form: Form) => async (request: Request) => {
  const { status, result } = await receive(form, request, payload)
  return Response.json(result, { status, headers: { 'cache-control': 'no-store' } })
}

const page = (title: string, body: string, status = 200) =>
  new Response(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><meta name="referrer" content="no-referrer"><title>${title}</title><body style="font:18px/1.6 system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 1.25rem"><h1 style="line-height:1.2">${title}</h1>${body}</body></html>`,
    { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } },
  )

const home = '<p><a href="/">Go to Canvas by Ravi</a></p>'

/**
 * Opening the link only shows a button. Mail scanners open links by themselves, so the
 * confirmation has to take a press.
 */
export const confirmPage = () => () =>
  page('One last step', '<form method="post"><button style="font:inherit;padding:.6em 1.4em;cursor:pointer">Confirm my email</button></form>')

export const confirmRoute = (form: Form) => async (request: Request) => {
  const done = await confirm(form, new URL(request.url).searchParams.get('token') ?? '', await payload())
  if (!done) return page('This link no longer works', `<p>It was already used, or it is more than 7 days old.</p>${home}`, 400)
  return form === 'submissions'
    ? page('Thank you', `<p>Your article is with us for review. We will email you when we decide.</p>${home}`)
    : page('You are subscribed', `<p>New articles will come to your inbox.</p>${home}`)
}
