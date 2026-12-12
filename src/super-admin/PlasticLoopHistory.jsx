import { historyPhotoLimit } from '../shared/island-history.js'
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

function Editor({ entry, refresh, nextSlot = 1 }) {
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
    <h3>{entry ? entry.title : 'Add a photo to the carousel'}</h3>
    {!entry && <p>Choose a photo below and complete its details. Save it as a draft, then use Publish to make it visible on the homepage.</p>}
    {entry && <p>{entry.published ? `Published in slot ${entry.displayOrder}` : 'Unpublished draft'} · {entry.year}</p>}
    {(preview || entry?.url) && <img src={preview || entry.url} alt={entry?.description || 'Selected historical image preview'} style={{ width: 'min(100%, 560px)', maxHeight: 320, objectFit: 'contain', display: 'block' }} />}
    <ActionForm label={entry ? 'Save details or replace image' : 'Upload photo as draft'} reset={!entry} submit={async (values, form) => {
      const data = preview?.split(',')[1]
      if (!entry && !data) throw new Error('Choose a historical image.')
      const action = entry ? data ? 'replace' : 'save' : 'create'
      await request('admin-plasticloop-history', { ...values, action, id, revision: entry?.revision, ...(data ? { data } : {}) })
      if (!entry) form.reset()
      setPreview(null); refresh()
      return entry ? 'Entry updated.' : 'Photo uploaded. Find it below and click Publish to display it on the homepage.'
    }}>
      <Field label="Choose photo (JPEG, PNG or WebP, up to 3 MiB)"><input type="file" required={!entry} accept="image/jpeg,image/png,image/webp" onChange={async event => {
        setError('')
        try { setPreview(await selectedImage(event.target.files?.[0])) }
        catch (failure) { setPreview(null); setError(failure.message) }
      }}/></Field>
      <Field label="Year" name="year" type="number" min="1850" max={new Date().getFullYear()} defaultValue={entry?.year || ''}/>
      <Field label="Photo date (optional if only the year is known)" name="acquisitionDate" type="date" required={false} defaultValue={entry?.acquisitionDate || ''}/>
      <Field label="Title" name="title" maxLength="120" defaultValue={entry?.title || ''}/>
      <Field label="Caption / photo description"><textarea name="description" required maxLength="1200" rows="3" defaultValue={entry?.description || ''}/></Field>
      <Field label="Image source" name="source" maxLength="300" defaultValue={entry?.source || ''}/>
      <Field label={`Carousel slot (1–${historyPhotoLimit})`} name="displayOrder" type="number" min="1" max={historyPhotoLimit} defaultValue={entry?.displayOrder || nextSlot}/>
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
  const nextSlot = Array.from({ length: historyPhotoLimit }, (_, index) => index + 1).find(slot => !published.some(entry => entry.displayOrder === slot)) || 1
  return <>
    <section className="ws-card"><h2>Saint Martin Through the Years</h2><p>Add photographs from the 1990s to today, then publish them to the public homepage carousel. Photos advance every six seconds, oldest year first. Add the year, caption and source; an exact photo date is optional. Each published photo needs its own slot (used to order photos within the same year).</p>
      <p>{published.length}/{historyPhotoLimit} photos published. Images are stored on Cloudinary; drafts stay private.</p></section>
    <Editor key={`new-${nextSlot}`} nextSlot={nextSlot} refresh={refresh}/>
    {result.error || !result.data ? <Notice error={result.error} retry={refresh}/> : entries.length ? entries.map(entry => <Editor key={entry._id + '-' + entry.revision} entry={entry} refresh={refresh}/>) : <section className="ws-card"><p>No historical images have been uploaded.</p></section>}
  </>
}
