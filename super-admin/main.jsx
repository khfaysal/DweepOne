import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { SuperAdminPanel } from './SuperAdminPanel'
import '../shared/staff.css'

createRoot(document.getElementById('root')).render(<StrictMode><SuperAdminPanel /></StrictMode>)
