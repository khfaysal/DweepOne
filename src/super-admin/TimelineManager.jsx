import { useEffect, useState } from 'react'
import { Icon } from '../shared/Brand'
import { request } from '../shared/request'
import { ActionForm, Field, Notice, dayLabel, useData } from '../shared/panels/Workspace'

const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/webp']
const maxImageBytes = 3 * 1024 * 1024

function readImageData(file) {
  if (!file || !file.size) throw new Error('Choose a PNG, JPEG or WebP photograph.')
  if (file.size > maxImageBytes || !allowedMimeTypes.includes(file.type)) {
    throw new Error('Choose a PNG, JPEG or WebP photograph up to 3 MiB.')
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1])
    reader.onerror = () => reject(new Error('Could not read ' + file.name))
    reader.readAsDataURL(file)
  })
}

export function TimelineManager({ version, refresh }) {
  const [retry, setRetry] = useState(0)
  const [previewUrl, setPreviewUrl] = useState('')
  const [busyId, setBusyId] = useState('')
  const [listError, setListError] = useState('')
  const result = useData('timeline', version + '-' + retry)
  const photos = result.data?.photos || []

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
  }, [previewUrl])

  function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(file ? URL.createObjectURL(file) : '')
  }

  async function removePhoto(photo) {
    setBusyId(photo._id)
    setListError('')
    try {
      await request('timeline', { action: 'delete', id: photo._id })
      refresh()
    } catch (error) {
      setListError(error.message)
    } finally {
      setBusyId('')
    }
  }

  return <>
    <section className="ws-card timeline-admin-card">
      <div className="ws-section-title">
        <div>
          <span className="ws-kicker">CLIENT HOME CAROUSEL</span>
          <h2>Add a Saint Martin timeline photo</h2>
        </div>
      </div>
      <p className="ws-muted">Upload dated photographs of Saint Martin’s Island (for example from 1999 through recent years). Photos appear in chronological order in the client homepage carousel and cycle automatically one by one.</p>
      <ActionForm reset label="Upload to carousel" submit={async (values, form) => {
        const file = new FormData(form).get('photo')
        const data = await readImageData(file)
        await request('timeline', {
          action: 'create',
          year: Number(values.year),
          title: values.title,
          caption: values.caption,
          data,
        })
        if (previewUrl) URL.revokeObjectURL(previewUrl)
        setPreviewUrl('')
        refresh()
        return 'Photograph added to the Saint Martin timeline carousel.'
      }}>
        <div className="timeline-upload-grid">
          <Field label="Year (1900–2100)" name="year" type="number" min="1900" max="2100" placeholder="1999" />
          <Field label="Title" name="title" maxLength="100" placeholder="e.g. Quiet coral shoreline" />
        </div>
        <Field label="What changed or story (optional)"><textarea name="caption" rows="2" maxLength="400" placeholder="Describe how the island looked in this year compared with later seasons." /></Field>
        <div className="vp-picture-upload">
          <Field label="Photograph (PNG, JPEG or WebP, up to 3 MiB)"><input type="file" name="photo" accept="image/png,image/jpeg,image/webp" required onChange={handleFileChange} /></Field>
          {previewUrl && <img className="timeline-admin-preview" src={previewUrl} alt="Selected Saint Martin preview" />}
        </div>
      </ActionForm>
    </section>

    <section className="ws-card">
      <div className="ws-section-title">
        <div>
          <span className="ws-kicker">PUBLISHED TIMELINE SLIDES</span>
          <h2>Carousel order ({photos.length})</h2>
        </div>
      </div>
      {listError && <p className="ws-notice" role="alert">{listError}</p>}
      {!result.data ? <Notice error={result.error} retry={() => setRetry(n => n + 1)} /> : !photos.length ? (
        <p className="ws-empty">No timeline photographs yet. Add your first dated Saint Martin photo above.</p>
      ) : (
        <div className="timeline-admin-grid">
          {photos.map(photo => (
            <article className="timeline-admin-item" key={photo._id}>
              <div className="timeline-admin-thumb">
                <img src={photo.url} alt={`${photo.year} — ${photo.title}`} loading="lazy" />
                <span className="timeline-year-badge">{photo.year}</span>
              </div>
              <div className="timeline-admin-body">
                <h3>{photo.title}</h3>
                {photo.caption && <p>{photo.caption}</p>}
                <p className="ws-muted">Added {dayLabel(photo.createdAt)}</p>
                <div className="timeline-admin-actions">
                  <details>
                    <summary><Icon name="edit" size={16} /> Edit details</summary>
                    <ActionForm label="Save changes" submit={async values => {
                      await request('timeline', {
                        action: 'update',
                        id: photo._id,
                        year: Number(values.year),
                        title: values.title,
                        caption: values.caption,
                      })
                      refresh()
                      return 'Slide updated.'
                    }}>
                      <Field label="Year" name="year" type="number" min="1900" max="2100" defaultValue={photo.year} />
                      <Field label="Title" name="title" maxLength="100" defaultValue={photo.title} />
                      <Field label="Caption"><textarea name="caption" rows="2" maxLength="400" defaultValue={photo.caption} /></Field>
                    </ActionForm>
                  </details>
                  <button type="button" className="timeline-delete-button" disabled={busyId === photo._id} onClick={() => removePhoto(photo)}>
                    <Icon name="trash" size={16} /> {busyId === photo._id ? 'Removing…' : 'Remove'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  </>
}
