import { dayLabel } from './Workspace'

export function ReviewFeedback({ business }) {
  return <>
    {(business.reviewNote || business.changeArea || business.suggestion) && <section className="ws-feedback" aria-label="Admin feedback">
      <h3>{business.status === 'changes_requested' ? 'Changes requested by admin' : 'Latest admin feedback'}</h3>
      {business.changeArea && <p><strong>Where to change</strong><br />{business.changeArea}</p>}
      {business.reviewNote && <p><strong>What needs attention</strong><br />{business.reviewNote}</p>}
      {business.suggestion && <p><strong>Suggested changes</strong><br />{business.suggestion}</p>}
      {business.status === 'changes_requested' && <p>Edit your business or existing service items, then submit your changes for review.</p>}
    </section>}
    {business.reviewHistory?.length > 0 && <details><summary>Review history ({business.reviewHistory.length})</summary>
      {[...business.reviewHistory].reverse().map((review, index) => <div className="ws-group" key={index}>
        <p><strong>{review.action}</strong> · {dayLabel(review.at)}</p>
        {review.changeArea && <p>Area: {review.changeArea}</p>}
        {review.note && <p>{review.note}</p>}{review.suggestion && <p>Suggestion: {review.suggestion}</p>}
      </div>)}
    </details>}
  </>
}
