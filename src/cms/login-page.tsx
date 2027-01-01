import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { getSafeRedirect } from 'payload/shared'
import { LoginForm } from './login-view'

export function LoginPage({ initPageResult, searchParams }: AdminViewServerProps) {
  const wanted = typeof searchParams?.redirect === 'string' ? searchParams.redirect : undefined
  const { payload, user } = initPageResult.req
  if (user) redirect(getSafeRedirect({ fallbackTo: payload.config.routes.admin, redirectTo: wanted ?? payload.config.routes.admin }))
  return (
    <>
      <h1 className="login__brand">Canvas by Ravi</h1>
      <LoginForm redirect={wanted} />
    </>
  )
}
