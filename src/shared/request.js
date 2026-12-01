export async function request(path, body) {
  const headers = { 'X-Dweep-Panel': import.meta.env.PANEL }
  const response = await fetch('/api/' + path, body ? {
    method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  } : { headers })
  if (response.status === 204) return
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('The account service is unavailable. Try again shortly.')
  }
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.')
  return data
}
