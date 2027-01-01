const ID = /^[A-Za-z0-9_-]{11}$/

/** Accepts a bare id or any usual YouTube link, and returns the 11-character id. */
export function parseYouTubeId(input: string): string | null {
  const text = input.trim()
  if (ID.test(text)) return text
  let url: URL
  try {
    url = new URL(text)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^(www|m|music)\./, '')
  let id: string | null | undefined
  if (host === 'youtu.be') id = url.pathname.split('/')[1]
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    const [, kind = '', value] = url.pathname.split('/')
    id = ['shorts', 'embed', 'live'].includes(kind) ? value : url.searchParams.get('v')
  }
  return id && ID.test(id) ? id : null
}
