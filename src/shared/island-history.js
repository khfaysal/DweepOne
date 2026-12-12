export const historyPhotoLimit = 30
export const historySlideInterval = 2500

export function historyPhotoDate(entry) {
  if (/^\d{4}-\d{2}$/.test(entry.acquisitionDate || '')) {
    return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(entry.acquisitionDate + '-01T00:00:00Z'))
  }
  return entry.acquisitionDate || (entry.year ? String(entry.year) : '')
}
