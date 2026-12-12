import { useState } from 'react'
import { request } from '../shared/request'
import { ActionForm, Field, Notice, useData, dayLabel } from '../shared/panels/Workspace'

function Editor({ notice, refresh }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function change(action) {
    setBusy(true); setError('')
    try { await request('admin-travel-notices', { action, id: notice._id, revision: notice.revision }); refresh() }
    catch (failure) { setError(failure.message) } finally { setBusy(false) }
  }
  return <section className="ws-card"><h3>{notice ? notice.title : 'Create a travel notice'}</h3>
    {notice && <p>{notice.published ? 'Published · Visible to everyone' : 'Draft · Not visible publicly'} · Updated {dayLabel(notice.updatedAt)}</p>}
    <ActionForm label={notice ? 'Save notice' : 'Create draft'} reset={!notice} submit={async values => {
      await request('admin-travel-notices', { ...values, action: notice ? 'save' : 'create', id: notice?._id, revision: notice?.revision }); refresh()
      return notice ? 'Notice saved.' : 'Draft created. Review it below and publish when ready.'
    }}>
      <Field label="Title" name="title" maxLength="160" defaultValue={notice?.title || ''}/>
      <Field label="Priority"><select name="priority" defaultValue={notice?.priority || 'information'}><option value="information">Information</option><option value="important">Important</option><option value="urgent">Urgent</option></select></Field>
      <Field label="Notice details"><textarea name="body" required rows="5" maxLength="5000" defaultValue={notice?.body || ''}/></Field>
      <Field label="Source or issuing authority" name="source" maxLength="300" defaultValue={notice?.source || ''}/>
      <Field label="Source link (optional)" name="sourceUrl" type="url" required={false} maxLength="2000" defaultValue={notice?.sourceUrl || ''}/>
    </ActionForm>
    {notice && <div className="ws-actions"><button type="button" disabled={busy} onClick={() => change(notice.published ? 'unpublish' : 'publish')}>{notice.published ? 'Unpublish' : 'Publish notice'}</button><button type="button" disabled={busy} onClick={() => { if (window.confirm('Delete this travel notice? It will be removed from the public board.')) change('delete') }}>Delete</button></div>}
    {error && <p role="alert">{error}</p>}
  </section>
}

export function AdminTravelNotices({ version, refresh }) {
  const result = useData('admin-travel-notices', version)
  return <><section className="ws-card"><h2>Keep every visitor informed</h2><p>Create a sourced notice, review the draft, then publish it to the public Travel Notice board. Visitors do not need an account. Saved changes to published notices are public immediately; open boards refresh every minute.</p></section><Editor refresh={refresh}/>
    {result.error ? <Notice error={result.error} retry={refresh}/> : !result.data ? <Notice/> : result.data.notices.length ? result.data.notices.map(notice => <Editor key={notice._id + '-' + notice.revision} notice={notice} refresh={refresh}/>) : <p className="ws-empty">No notices yet. Create your first draft above.</p>}
  </>
}
