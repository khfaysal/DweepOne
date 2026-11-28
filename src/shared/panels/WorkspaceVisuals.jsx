import { useId, useRef } from 'react'
import { Icon } from '../Brand'
import { ActionForm } from './Workspace'
import hotelImage from '../../client/src/assets/contact-directory/stay-illustration.png'
import restaurantImage from '../../client/src/assets/contact-directory/vendor-illustration.png'
import islandImage from '../../client/src/assets/saint-martin-hero.png'

export function BusinessVisual({ business, compact = false }) {
  const image = business.photo?.url || ({ hotel: hotelImage, restaurant: restaurantImage }[business.category] || islandImage)
  return <div className={'ws-business-visual' + (compact ? ' ws-visual-compact' : '')}>
    <img src={image} alt={business.photo?.url ? business.name : ''} loading="lazy" />
    <span className="ws-category-chip"><Icon name={business.category === 'other' ? 'island' : business.category} size={16}/>{business.category}</span>
    {!business.photo?.url && <span className="ws-image-caption">Category illustration</span>}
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
