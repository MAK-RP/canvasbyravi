'use client'

import { Button, useAuth, useDocumentInfo, useField } from '@payloadcms/ui'
import { useState } from 'react'

async function call(step: 'start' | 'confirm' | 'off', body: object = {}) {
  const res = await fetch(`/api/users/two-step/${step}`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.errors?.[0]?.message ?? 'Something went wrong. Please try again.')
  return data
}

/** Turns two-step login on or off, on a person's own account page. */
export function TwoStepField() {
  const { value, setValue } = useField<boolean>({ path: 'twoStepOn' })
  const { id } = useDocumentInfo()
  const { user } = useAuth()
  const [setup, setSetup] = useState<{ secret: string; qr: string }>()
  const [recovery, setRecovery] = useState<string[]>()
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const own = String(user?.id) === String(id)

  const run = (work: () => Promise<void>) => async () => {
    setError('')
    try {
      await work()
      setCode('')
    } catch (e) {
      setError((e as Error).message)
    }
  }
  const codeInput = (
    <p className="field-type text">
      <label className="field-label" htmlFor="two-step-code">
        Code from your authenticator app
      </label>
      <input id="two-step-code" autoComplete="one-time-code" value={code} onChange={(e) => setCode(e.target.value)} />
    </p>
  )

  return (
    <section className="field-type" aria-labelledby="two-step">
      <h3 id="two-step">Two-step login is {value ? 'on' : 'off'}</h3>
      {recovery ? (
        <>
          <p>Save these recovery codes somewhere safe, away from your phone. Each one works once. They are not shown again.</p>
          <pre>{recovery.join('\n')}</pre>
          <Button onClick={() => window.location.reload()}>I have saved them</Button>
        </>
      ) : value && own ? (
        <>
          {codeInput}
          <Button
            buttonStyle="secondary"
            onClick={run(async () => {
              await call('off', { code })
              setValue(false, true)
            })}
          >
            Turn off
          </Button>
        </>
      ) : value ? (
        <Button
          buttonStyle="secondary"
          onClick={run(async () => {
            await call('off', { id })
            setValue(false, true)
          })}
        >
          Turn off, for a lost phone
        </Button>
      ) : !own ? (
        <p>This person turns it on from their own account page.</p>
      ) : setup ? (
        <>
          <p>Scan this with an authenticator app, such as Google Authenticator, then type the code that it shows.</p>
          {/* Drawn by our own server from the address of this setup, never from anything typed. */}
          <div style={{ width: 200, background: '#fff' }} dangerouslySetInnerHTML={{ __html: setup.qr }} />
          <p>
            Or type this key into the app: <code>{setup.secret}</code>
          </p>
          {codeInput}
          <Button
            onClick={run(async () => {
              setRecovery((await call('confirm', { code })).recovery)
              setValue(true, true)
            })}
          >
            Turn on
          </Button>
        </>
      ) : (
        <>
          <p>On the live site, you can only see this page until you turn it on.</p>
          <Button onClick={run(async () => setSetup(await call('start')))}>Set up two-step login</Button>
        </>
      )}
      {error && (
        <p role="alert" style={{ color: 'var(--theme-error-500)' }}>
          {error}
        </p>
      )}
    </section>
  )
}
