import { useId, useRef, useState } from 'react'
import { Icon } from '../shared/Brand'
import { ActionForm, Field, dayLabel } from '../shared/panels/Workspace'
import { PictureUpload } from '../shared/panels/PictureUpload'
import { request } from '../shared/request'

const roles = { owner: 'Platform owner', reviewer: 'Service reviewer', support: 'Guest support' }
export function AdminProfile({ profile, nav, done }) {
  const [editing, setEditing] = useState(false)
  const [uploading, setUploading] = useState(false)
  const dialog = useRef(null)
  const heading = useId()
  return <div className="admin-profile-page">
    <section className="vp-identity">
      <div className="admin-profile-cover"><div><span>DWEEP ONE / ADMINISTRATION</span><h2>{roles[profile.access] || 'Administrator'}</h2><p>Thoughtful decisions. Trusted island experiences.</p></div><Icon name="check" size={72}/></div>
      <div className="vp-identity-body">
        <button type="button" className="vp-portrait" aria-label={profile.photo ? 'Change profile picture' : 'Add profile picture'} aria-haspopup="dialog" onClick={() => { setUploading(true); dialog.current.showModal() }}>
          {profile.photo?.url ? <img src={profile.photo.url} alt=""/> : <Icon name="guide" size={44}/>}
          <span className="vp-picture-badge"><Icon name="camera" size={16}/></span>
        </button>
        <dialog ref={dialog} className="ws-dialog vp-picture-dialog" aria-labelledby={heading} onClose={() => setUploading(false)}>
          <div className="ws-dialog-heading"><h2 id={heading}>Administrator picture</h2><button type="button" className="ws-dialog-close" aria-label="Close picture upload" onClick={() => dialog.current.close()}><Icon name="close" size={20}/></button></div>
          {uploading && <PictureUpload endpoint="admin" photo={profile.photo} done={next => { dialog.current.close(); done(next) }}/ >}
        </dialog>
        <div className="vp-identity-title"><div><h2>{profile.name}</h2><p>{profile.title || roles[profile.access]}</p></div>{!editing && <button className="ws-primary" onClick={() => setEditing(true)}><Icon name="edit" size={17}/> Edit profile</button>}</div>
      </div>
    </section>
    <div className="admin-profile-grid">
      <section className="ws-card"><h2>{editing ? 'Edit your details' : 'Personal details'}</h2>
        {editing ? <ActionForm label="Save changes" submit={async values => { const result = await request('admin', { ...values, action: 'profile' }); done(result.profile); setEditing(false) }}>
          <Field label="Full name" name="name" defaultValue={profile.name} maxLength="100"/>
          <Field label="Title (optional)" name="title" defaultValue={profile.title} maxLength="100" required={false}/>
          <Field label="Contact (optional)" name="contact" defaultValue={profile.contact} maxLength="150" required={false}/>
          <Field label="About you (optional)"><textarea name="bio" rows="4" defaultValue={profile.bio} maxLength="1000"/></Field>
          <button type="button" onClick={() => setEditing(false)}>Cancel</button>
        </ActionForm> : <dl className="ws-profile-details"><div><dt>Email</dt><dd>{profile.email}</dd></div><div><dt>Contact</dt><dd>{profile.contact || 'Not added yet'}</dd></div><div><dt>Member since</dt><dd>{dayLabel(profile.createdAt)}</dd></div><div><dt>About</dt><dd>{profile.bio || 'Add a short introduction to your profile.'}</dd></div></dl>}
      </section>
      <section className="ws-card"><h2>Your responsibilities</h2><p className="ws-muted">{profile.access === 'owner' ? 'Oversee service approvals, accounts and your administrative team.' : profile.access === 'reviewer' ? 'Review service applications and follow up on vendor improvements.' : 'Help guests with accounts and reservation enquiries.'}</p><div className="admin-shortcuts">{nav.filter(([key]) => key !== 'overview').map(([key, label, icon, href]) => <a href={href} key={key}><Icon name={icon} size={22}/>{label}</a>)}</div></section>
    </div>
  </div>
}
