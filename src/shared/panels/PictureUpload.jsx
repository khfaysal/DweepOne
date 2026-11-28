import { useEffect, useRef, useState } from 'react'
import { ActionForm, Field } from './Workspace'
import { request } from '../request'
import { cropArea } from './picture-crop'

export function PictureUpload({ photo, done, endpoint = 'vendor' }) {
  const [file, setFile] = useState(null)
  const [source, setSource] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [horizontal, setHorizontal] = useState(50)
  const [vertical, setVertical] = useState(50)
  const [error, setError] = useState('')
  const canvas = useRef(null)
  const drag = useRef(null)
  const reset = () => { setZoom(1); setHorizontal(50); setVertical(50) }
  useEffect(() => {
    if (!file) return
    let active = true
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => { if (active) setSource(image) }
    image.onerror = () => { if (active) setError('This image could not be opened. Choose another picture.') }
    image.src = url
    return () => { active = false; URL.revokeObjectURL(url) }
  }, [file])
  useEffect(() => {
    if (!source || !canvas.current) return
    const context = canvas.current.getContext('2d')
    const { x, y, size } = cropArea(source.naturalWidth, source.naturalHeight, zoom, horizontal, vertical)
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, 512, 512)
    context.drawImage(source, x, y, size, size, 0, 0, 512, 512)
  }, [source, zoom, horizontal, vertical])
  return <div className="vp-picture-upload">
    <ActionForm label={source ? 'Save cropped picture' : 'Upload picture'} submit={async () => {
      if (!source || !canvas.current) throw new Error('Choose a valid picture and adjust the crop first.')
      const data = canvas.current.toDataURL('image/jpeg', .9).split(',')[1]
      const result = await request(endpoint, { action: 'profilePhoto', data })
      done(result.profile)
    }}>
      <Field label={photo ? 'Change profile picture' : 'Add a profile picture'}><input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
        const next = event.target.files?.[0]
        setError(''); setSource(null); setFile(null); reset()
        if (!next) return
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type) || next.size > 3 * 1024 * 1024) {
          setError('Choose a JPEG, PNG or WebP image up to 3 MiB.'); event.target.value = ''; return
        }
        setFile(next)
      }}/></Field>
      {source && <div className="picture-crop ws-wide">
        <p>Drag the picture or use the controls to frame your photo.</p>
        <canvas ref={canvas} width="512" height="512" aria-label="Preview of your cropped profile picture" onPointerDown={event => {
          if (event.currentTarget.closest('fieldset')?.disabled) return
          drag.current = { x: event.clientX, y: event.clientY, horizontal, vertical }
          event.currentTarget.setPointerCapture(event.pointerId)
        }} onPointerMove={event => {
          if (!drag.current) return
          const bounds = event.currentTarget.getBoundingClientRect()
          const { size } = cropArea(source.naturalWidth, source.naturalHeight, zoom)
          const dx = source.naturalWidth - size, dy = source.naturalHeight - size
          if (dx) setHorizontal(Math.max(0, Math.min(100, drag.current.horizontal - (event.clientX - drag.current.x) * size / bounds.width / dx * 100)))
          if (dy) setVertical(Math.max(0, Math.min(100, drag.current.vertical - (event.clientY - drag.current.y) * size / bounds.height / dy * 100)))
        }} onPointerUp={() => { drag.current = null }} onPointerCancel={() => { drag.current = null }}/>
        <Field label={`Zoom (${zoom.toFixed(1)}×)`}><input type="range" min="1" max="4" step=".1" value={zoom} onChange={event => setZoom(Number(event.target.value))}/></Field>
        <Field label="Horizontal position"><input type="range" min="0" max="100" value={horizontal} onChange={event => setHorizontal(Number(event.target.value))}/></Field>
        <Field label="Vertical position"><input type="range" min="0" max="100" value={vertical} onChange={event => setVertical(Number(event.target.value))}/></Field>
        <button type="button" onClick={reset}>Reset crop</button>
      </div>}
      {file && !source && !error && <p role="status">Loading picture…</p>}
      <p className="ws-muted">JPG, PNG or WebP · Up to 3 MiB. Only the cropped square is uploaded.</p>
    </ActionForm>
    {error && <p role="alert">{error}</p>}
  </div>
}
