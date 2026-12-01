const origins = import.meta.env.SAME_ORIGIN_PANELS ? null : {
  client: import.meta.env.VITE_CLIENT_URL || ('http://' + location.hostname + ':5173'),
  vendor: import.meta.env.VITE_VENDOR_URL || ('http://' + location.hostname + ':5174'),
  'super-admin': import.meta.env.VITE_ADMIN_URL || ('http://' + location.hostname + ':5175'),
}

export function panelLink(panel, hash) {
  if (import.meta.env.SAME_ORIGIN_PANELS) {
    return panel === 'client' ? '/' + hash : hash.slice(1)
  }
  return panel === import.meta.env.PANEL ? hash : new URL(hash, origins[panel]).href
}

export function accountLink(route) {
  const panel = route.startsWith('vendor/') ? 'vendor' : route.startsWith('admin/') ? 'super-admin' : 'client'
  return panelLink(panel, '#/' + route)
}
