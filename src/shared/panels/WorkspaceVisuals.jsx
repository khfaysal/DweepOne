import { foodListingTitle, foodCategoryTitle } from '../food-categories'
import { listingPhotoUrls } from '../listing-photos'
import { useId, useRef, useState } from 'react'
import { Icon } from '../Brand'
import { ActionForm } from './Workspace'
export function BusinessVisual({ business, compact = false }) {
  const photos = listingPhotoUrls(business)
  const [index, setIndex] = useState(0)
  const current = photos[Math.min(index, photos.length - 1)]
  return <div className={'ws-business-visual' + (compact ? ' ws-visual-compact' : '')}>
    {current ? <img src={current} alt={foodListingTitle(business) + ' — photo ' + (Math.min(index, photos.length - 1) + 1)} loading="lazy"/> :
      <div className="ws-photo-empty"><Icon name="camera" size={36}/><span>No service photos yet</span></div>}
    <span className="ws-category-chip"><Icon name={business.category === 'other' ? 'island' : business.category} size={16}/>{business.category === 'restaurant' ? foodCategoryTitle(business) : business.category}</span>
    {photos.length > 1 && <div className="ws-gallery-controls"><button type="button" aria-label="Previous service photo" onClick={() => setIndex((index + photos.length - 1) % photos.length)}><span aria-hidden="true">‹</span></button><span>{Math.min(index, photos.length - 1) + 1} / {photos.length}</span><button type="button" aria-label="Next service photo" onClick={() => setIndex((index + 1) % photos.length)}><span aria-hidden="true">›</span></button></div>}
  </div>
}

export function ActionDialog({ label, title, icon = 'edit', danger = false, children }) {
  const dialog = useRef(null)
  const heading = useId()
  const close = () => dialog.current?.close()
  return <>
    <button type="button" className={'ws-action-button' + (danger ? ' ws-action-danger' : '')} onClick={() => dialog.current.showModal()}>
      <Icon name={icon} size={17}/>{label}
    </button>
    <dialog ref={dialog} className={'ws-dialog' + (danger ? ' ws-dialog-danger' : '')} aria-labelledby={heading}>
      <div className="ws-dialog-heading"><div><span className="ws-kicker">{danger ? 'CONFIRM ACTION' : 'YOUR WORKSPACE'}</span><h2 id={heading}>{title}</h2></div>
        <button type="button" onClick={close} aria-label="Close dialog" className="ws-dialog-close"><Icon name="close" size={20}/></button></div>
      {typeof children === 'function' ? children(close) : children}
    </dialog>
  </>
}

export function DeleteAction({ name, onDelete }) {
  return <ActionDialog label="Delete" title={`Delete “${name}”?`} icon="trash" danger>{close => <>
    <div className="ws-delete-symbol" aria-hidden="true"><Icon name="trash" size={28}/></div>
    <p>This removes the listing from your workspace. Booking history is kept. Current or upcoming confirmed reservations must be resolved first.</p>
    <ActionForm label="Delete" submit={async () => { await onDelete(); close() }}>
      <button type="button" onClick={close} autoFocus>Cancel</button>
    </ActionForm>
  </>}</ActionDialog>
}
