import { useState } from 'react'
import { request } from '../shared/request'
import { ActionForm, Field, Notice, useData } from '../shared/panels/Workspace'

async function selectedImage(file) {
  if (!file) return null
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 3 * 1024 * 1024) throw new Error('Choose a JPEG, PNG or WebP image up to 3 MiB.')
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(new Error('Could not read this image.'))
    reader.readAsDataURL(file)
  })
}

function Editor({ entry, refresh }) {
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const id = entry?._id
  async function action(name) {
    setBusy(true); setError('')
    try { await request('admin-plasticloop-history', { action: name, id, revision: entry.revision }); refresh() }
    catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }
  return <section className="ws-card" key={id || 'new'}>
    <h3>{entry ? entry.title : 'Add historical image draft'}</h3>
    {entry && <p>{entry.published ? `Published in slot ${entry.displayOrder}` : 'Unpublished draft'} · {entry.year}</p>}
    {(preview || entry?.url) && <img src={preview || entry.url} alt={entry?.description || 'Selected historical image preview'} style={{ width: 'min(100%, 560px)', maxHeight: 320, objectFit: 'contain', display: 'block' }} />}
    <ActionForm label={entry ? 'Save details or replace image' : 'Upload draft'} reset={!entry} submit={async (values, form) => {
      const data = preview?.split(',')[1]
      if (!entry && !data) throw new Error('Choose a historical image.')
      const action = entry ? data ? 'replace' : 'save' : 'create'
      await request('admin-plasticloop-history', { ...values, action, id, revision: entry?.revision, ...(data ? { data } : {}) })
      if (!entry) form.reset()
      setPreview(null); refresh()
      return entry ? 'Entry updated.' : 'Draft uploaded.'
    }}>
      <Field label="Image (JPEG, PNG or WebP, up to 3 MiB)"><input type="file" accept="image/jpeg,image/png,image/webp" onChange={async event => {
        setError('')
        try { setPreview(await selectedImage(event.target.files?.[0])) }
        catch (failure) { setPreview(null); setError(failure.message) }
      }}/></Field>
      <Field label="Year" name="year" type="number" min="1850" max={new Date().getFullYear()} defaultValue={entry?.year || ''}/>
      <Field label="Acquisition date" name="acquisitionDate" type="date" defaultValue={entry?.acquisitionDate || ''}/>
      <Field label="Title" name="title" maxLength="120" defaultValue={entry?.title || ''}/>
      <Field label="Description"><textarea name="description" required maxLength="1200" rows="3" defaultValue={entry?.description || ''}/></Field>
      <Field label="Image source" name="source" maxLength="300" defaultValue={entry?.source || ''}/>
      <Field label="Carousel slot (1–3)" name="displayOrder" type="number" min="1" max="3" defaultValue={entry?.displayOrder || 1}/>
    </ActionForm>
    {entry && <div className="ws-actions"><button type="button" disabled={busy} onClick={() => action(entry.published ? 'unpublish' : 'publish')}>{entry.published ? 'Unpublish' : 'Publish'}</button>
      <button type="button" disabled={busy} onClick={() => { if (window.confirm('Delete this historical image?')) action('delete') }}>Delete</button></div>}
    {error && <p role="alert">{error}</p>}
  </section>
}

export function AdminPlasticLoopHistory({ version, refresh }) {
  const result = useData('admin-plasticloop-history', version)
  const entries = result.data?.entries || []
  const published = entries.filter(entry => entry.published)
  return <>
    <section className="ws-card"><h2>PlasticLoop · Saint Martin Through the Years</h2><p>Upload sourced historical images as drafts. Publish one image per slot; the homepage displays up to three in slot order. Images support visual comparison only.</p>
      <p>{published.length}/3 carousel slots published.</p></section>
    <Editor refresh={refresh}/>
    {!result.data ? <Notice error={result.error} retry={refresh}/> : entries.length ? entries.map(entry => <Editor key={entry._id + '-' + entry.revision} entry={entry} refresh={refresh}/>) : <section className="ws-card"><p>No historical images have been uploaded.</p></section>}
  </>
}
