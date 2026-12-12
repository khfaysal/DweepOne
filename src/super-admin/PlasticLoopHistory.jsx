import { historyPhotoLimit, historyPhotoDate } from '../shared/island-history.js'
import { useRef, useState } from 'react'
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

import './plasticloop-history.css'

function PhotoRow({ entry, refresh }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function action(name) {
    setBusy(true); setError('')
    try { await request('admin-plasticloop-history', { action: name, id: entry._id, revision: entry.revision }); refresh() }
    catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }
  return <li className="history-admin-row">
    <img src={entry.url} alt={entry.description || entry.title} loading="lazy"/>
    <div className="history-admin-summary"><strong>{entry.title}</strong><small>{entry.published ? 'Published' : 'Not published'}{historyPhotoDate(entry) ? ` · ${historyPhotoDate(entry)}` : ''}</small>{error && <p role="alert">{error}</p>}</div>
    <div className="ws-actions"><button type="button" disabled={busy} onClick={() => action(entry.published ? 'unpublish' : 'publish')}>{entry.published ? 'Unpublish' : 'Publish'}</button>
      <button type="button" disabled={busy} onClick={() => { if (window.confirm('Delete this carousel photo?')) action('delete') }}>Delete</button></div>
  </li>
}

export function AdminPlasticLoopHistory({ version, refresh }) {
  const result = useData('admin-plasticloop-history', version)
  const entries = result.data?.entries || []
  const published = entries.filter(entry => entry.published)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')
  const selection = useRef(0)
  return <>
    <section className="ws-card history-admin-editor"><h2>Saint Martin Through the Years</h2><p>Choose a photo, add a short tagline and publish it to the public carousel.</p>
      <ActionForm label="Publish" reset submit={async (values, form) => {
        const dataUrl = await selectedImage(form.elements.photo.files?.[0])
        if (!dataUrl) throw new Error('Choose a photo.')
        await request('admin-plasticloop-history', { action: 'upload-publish', title: values.title, acquisitionDate: values.acquisitionDate, data: dataUrl.split(',')[1] })
        selection.current++; setPreview(null); setError(''); refresh()
        return 'Published. Your photo is now available on the client homepage.'
      }}>
        <div className="history-admin-upload"><div className="history-admin-preview">{preview ? <img src={preview} alt="Selected carousel photo"/> : <span>Photo preview</span>}</div><div>
          <Field label="Photo"><input name="photo" type="file" required accept="image/jpeg,image/png,image/webp" onChange={async event => {
            const current = ++selection.current
            setPreview(null); setError('')
            try { const next = await selectedImage(event.target.files?.[0]); if (current === selection.current) setPreview(next) }
            catch (failure) { if (current === selection.current) setError(failure.message) }
          }}/></Field>
          <small>JPEG, PNG or WebP · up to 3 MiB</small>
          <Field label="Photo tagline" name="title" maxLength="120" placeholder="A quiet afternoon on Saint Martin"/>
          <Field label="Photo month and year (optional)" name="acquisitionDate" type="month" min="1850-01" max={new Date().toISOString().slice(0, 7)} required={false}/>
        </div></div>
      </ActionForm>
      {error && <p role="alert">{error}</p>}
    </section>
    <section className="ws-card"><h3>Carousel photos <small>({published.length}/{historyPhotoLimit} published)</small></h3>
      {result.error || !result.data ? <Notice error={result.error} retry={refresh}/> : entries.length ? <ul className="history-admin-list">{entries.map(entry => <PhotoRow key={entry._id + '-' + entry.revision} entry={entry} refresh={refresh}/>)}</ul> : <p>No photos yet. Publish your first photo above.</p>}
    </section>
  </>
}
