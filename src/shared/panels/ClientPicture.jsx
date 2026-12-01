import { useId, useRef, useState } from 'react'
import { Icon } from '../Brand'
import { Notice, useData } from './Workspace'
import { PictureUpload } from './PictureUpload'

export function ClientPicture() {
  const result = useData('auth?view=profile', 0)
  const [saved, setSaved] = useState(null)
  const [open, setOpen] = useState(false)
  const dialog = useRef(null)
  const heading = useId()
  const profile = saved || result.data?.profile
  return <div className="client-profile-picture">
    <button type="button" className="client-avatar" aria-label="Add or change profile picture" aria-haspopup="dialog" onClick={() => { setOpen(true); dialog.current.showModal() }}>
      {profile?.photo?.url ? <img src={profile.photo.url} alt="Your profile"/> : <Icon name="guide" size={40}/>}<span><Icon name="camera" size={16}/></span>
    </button>
    <dialog className="ws-dialog vp-picture-dialog" ref={dialog} aria-labelledby={heading} onClose={() => setOpen(false)}>
      <div className="ws-dialog-heading"><h2 id={heading}>Your profile picture</h2><button type="button" aria-label="Close picture upload" onClick={() => dialog.current.close()}>Close</button></div>
      {open && <PictureUpload endpoint="auth" photo={profile?.photo} done={next => { setSaved(next); dialog.current.close() }}/ >}
    </dialog>
    {result.error && !saved && <Notice error={result.error}/>}
  </div>
}
