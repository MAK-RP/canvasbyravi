'use client'

import { Form, FormSubmit, Link, PasswordField, TextField, useAuth, useConfig } from '@payloadcms/ui'
import { formatAdminURL, getSafeRedirect } from 'payload/shared'

const field = (name: string) => ({ [name]: { initialValue: '', valid: true, value: '' } })
const fields = { ...field('email'), ...field('password'), ...field('code') }

/** Payload's login page, with a place for the code. */
export function LoginForm({ redirect }: { redirect?: string }) {
  const { setUser } = useAuth()
  const { config } = useConfig()
  const { admin, api } = config.routes
  return (
    <Form
      action={formatAdminURL({ apiRoute: api, path: '/users/login' })}
      className="login__form"
      disableSuccessStatus
      initialState={fields}
      method="POST"
      onSuccess={(data) => setUser(data as Parameters<typeof setUser>[0])}
      redirect={getSafeRedirect({ fallbackTo: admin, redirectTo: redirect ?? admin })}
      waitForAutocomplete
    >
      <div className="login__form__inputWrap">
        <TextField field={{ name: 'email', label: 'Email', required: true, admin: { autoComplete: 'email' } }} path="email" />
        <PasswordField field={{ name: 'password', label: 'Password', required: true }} path="password" />
        <TextField
          field={{
            name: 'code',
            label: 'Code from your authenticator app',
            admin: { autoComplete: 'one-time-code', description: 'Leave it empty if you have not set up two-step login. A recovery code works too.' },
          }}
          path="code"
        />
      </div>
      <Link href={formatAdminURL({ adminRoute: admin, path: '/forgot' })} prefetch={false}>
        Forgot password?
      </Link>
      <FormSubmit size="large">Log in</FormSubmit>
    </Form>
  )
}
