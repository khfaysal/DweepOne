import { ServiceDrawing } from './ServiceDrawing'
import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from '../shared/Brand'
import { ActionForm, Field } from '../shared/panels/Workspace'
import { profileFields, profileComplete, businessTypes, profileBusinessType } from '../shared/vendor-profile'
import { request } from '../shared/request'

const sections = [
  ['Business identity', 'Tell guests and reviewers who you are.', 'shop', ['name', 'ownerName', 'description']],
  ['Contact & location', 'Make it easy to reach your business.', 'guide', ['contact', 'email', 'location', 'website']],
  ['Service details', 'Set expectations before guests book.', 'meal', ['hours', 'facilities', 'policies', 'license']],
]

function PictureUpload({ photo, done }) {
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    if (!file) { setPreview(''); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  return <div className="vp-picture-upload">
    <ActionForm label={file ? 'Save picture' : 'Upload picture'} submit={async () => {
      if (!file) throw new Error('Choose a picture first.')
      const data = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result.split(',')[1])
        reader.onerror = () => reject(new Error('Could not read this image. Please try again.'))
        reader.readAsDataURL(file)
      })
      const result = await request('vendor', { action: 'profilePhoto', data })
      done(result.profile)
    }}>
      {preview && <img className="vp-picture-preview" src={preview} alt="Selected profile picture preview"/>}
      <Field label={photo ? 'Change profile picture' : 'Add a profile picture'}><input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
        const next = event.target.files?.[0]
        setError(''); setFile(null)
        if (!next) return
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type) || next.size > 3 * 1024 * 1024) {
          setError('Choose a JPEG, PNG or WebP image up to 3 MiB.'); event.target.value = ''; return
        }
        setFile(next)
      }}/></Field>
      <p className="ws-muted">JPG, PNG or WebP · Up to 3 MiB. A square picture works best.</p>
    </ActionForm>
    {error && <p role="alert">{error}</p>}
  </div>
}

export function Profile({ profile, user, done }) {
  const [editing, setEditing] = useState(false)
  const pictureDialog = useRef(null)
  const pictureHeading = useId()
  const [pictureOpen, setPictureOpen] = useState(false)
  const values = { ownerName: user.name, email: user.email, ...profile }
  const serviceType = profileBusinessType(profile)
  const theme = businessTypes[serviceType]
  const complete = profileComplete(profile)
  const required = profileFields.filter(([, , , needed]) => needed).map(([key]) => key).concat('category')
  const filled = required.filter(key => !!profile?.[key]?.trim()).length
  const progress = Math.round(filled / required.length * 100)
  function sectionFields(keys) {
    return keys.map(key => {
      const [, label, max, needed] = profileFields.find(([name]) => name === key)
      return <Field key={key} label={label + (needed ? '' : ' (optional)')}>
        {max >= 1000 ? <textarea name={key} rows="4" maxLength={max} defaultValue={values[key] || ''}/> :
          <input name={key} type={key === 'email' ? 'email' : key === 'website' ? 'url' : 'text'} maxLength={max} defaultValue={values[key] || ''}/>}
      </Field>
    })
  }
  return <div className="vp-profile">
    <section className="vp-identity">
      <div className={'vp-cover vp-cover-' + serviceType}><div className="vp-cover-copy"><p>{theme.line}</p></div><ServiceDrawing type={serviceType} icons={theme.icons}/></div>
      <div className="vp-identity-body">
        <button type="button" className="vp-portrait" aria-label={profile?.photo ? 'Change profile picture' : 'Add profile picture'} aria-haspopup="dialog" onClick={() => { setPictureOpen(true); pictureDialog.current.showModal() }}>
          {profile?.photo?.url ? <img src={profile.photo.url} alt=""/> : <Icon name="guide" size={44}/>}
          <span className="vp-picture-badge"><Icon name="camera" size={16}/></span>
        </button>
        <dialog ref={pictureDialog} className="ws-dialog vp-picture-dialog" aria-labelledby={pictureHeading} onClose={() => setPictureOpen(false)}>
          <div className="ws-dialog-heading"><h2 id={pictureHeading}>{profile?.photo ? 'Change profile picture' : 'Add profile picture'}</h2><button type="button" className="ws-dialog-close" aria-label="Close picture upload" onClick={() => pictureDialog.current.close()}><Icon name="close" size={20}/></button></div>
          {pictureOpen && <PictureUpload photo={profile?.photo} done={next => { pictureDialog.current.close(); done(next) }}/>}
        </dialog>
        <div className="vp-identity-title"><div className="vp-identity-copy">
          <h2>{values.name || 'Your business name'}</h2>
          <p className="vp-motto">{values.description || 'Add a short bio or service motto in Edit profile.'}</p>
          <p className="vp-owner">Owner · <strong>{values.ownerName || user.name}</strong></p>
        </div>
          {!editing && <button className="ws-primary" onClick={() => setEditing(true)}><Icon name="edit" size={17}/> Edit profile</button>}
        </div>
      </div>
    </section>
    <div className={'vp-layout' + (complete ? ' vp-layout-complete' : '')}>
      {!complete && <aside className="vp-sidebar">
        <section className="ws-card"><h3>Build a complete profile</h3><p className="ws-muted">{filled} of {required.length} essential details added</p>
          <progress value={progress} max="100" aria-label="Business profile completeness"/>
          <p>Your details fill new applications automatically. Super admins receive a copy with each request.</p>
        </section>
      </aside>}
      <div className="vp-content">
        {editing ? <section className="ws-card"><div className="ws-section-title"><h2>Edit business profile</h2><span className="ws-muted">Save a draft at any time</span></div>
          <ActionForm label="Save changes" submit={async input => { const result = await request('vendor', { ...input, action: 'profile' }); done(result.profile); setEditing(false) }}>
            {sections.map(([title, subtitle, icon, keys], index) => <div className="vp-edit-section ws-wide" key={title}>
              <h3>{title}</h3><p className="ws-muted">{subtitle}</p><div className="vp-edit-fields">
                {index === 0 && <Field label="Business type"><select name="businessType" defaultValue={profileBusinessType(values)}>{Object.entries(businessTypes).map(([key, type]) => <option key={key} value={key}>{type.label}</option>)}</select></Field>}
                {sectionFields(keys)}
              </div>
            </div>)}
            <button type="button" onClick={() => setEditing(false)}>Cancel</button>
          </ActionForm>
        </section> : sections.map(([title, subtitle, icon, keys]) => <section className="ws-card vp-detail-card" key={title}>
          <div className="vp-section-heading"><span><Icon name={icon} size={23}/></span><div><h3>{title}</h3><p className="ws-muted">{subtitle}</p></div></div>
          <dl className="ws-profile-details">{keys.map(key => <div key={key} className={['description', 'facilities', 'policies'].includes(key) ? 'vp-full' : ''}><dt>{profileFields.find(([name]) => name === key)[1]}</dt><dd className={!values[key] ? 'vp-missing' : ''}>{values[key] || 'Not added yet'}</dd></div>)}</dl>
        </section>)}
      </div>
    </div>
  </div>
}
