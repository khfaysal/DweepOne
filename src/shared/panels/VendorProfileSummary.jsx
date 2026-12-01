import { profileFields, profileComplete } from '../vendor-profile'
import { dayLabel } from './Workspace'

export function VendorProfileSummary({ profile }) {
  return <section className="ws-group"><h4>Vendor business profile at submission</h4>
    {!profile ? <p>No profile was attached to this application.</p> : <>
      {profile.photo?.url && <img className="vp-picture-preview" src={profile.photo.url} alt="Vendor profile"/>}
      <p>{profileComplete(profile) ? 'Profile complete' : 'Profile incomplete'} · Saved {dayLabel(profile.updatedAt)}</p>
      <dl className="ws-profile-details"><div><dt>Service category</dt><dd>{profile.category || 'Not provided'}</dd></div>
        {profileFields.map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{profile[key] || 'Not provided'}</dd></div>)}
      </dl>
    </>}
  </section>
}
