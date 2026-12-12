export const historyPhotoLimit = 30
export const historySlideInterval = 2000

export function historyPhotoDate(entry) {
  if (/^\d{4}-\d{2}$/.test(entry.acquisitionDate || '')) {
    return new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })
      .format(new Date(entry.acquisitionDate + '-01T00:00:00Z'))
  }
  return entry.acquisitionDate || (entry.year ? String(entry.year) : '')
}

// Keep legacy exact dates and credits when only the tagline is edited.
export function historyEditFields(entry, values) {
  const previousMonth = entry.acquisitionDate?.slice(0, 7) || ''
  const changedMonth = values.acquisitionDate !== previousMonth
  const acquisitionDate = changedMonth ? values.acquisitionDate : (entry.acquisitionDate || '')
  return {
    title: values.title,
    description: entry.description === entry.title ? values.title : entry.description,
    year: changedMonth ? (acquisitionDate ? Number(acquisitionDate.slice(0, 4)) : null) : entry.year,
    acquisitionDate,
    source: values.source === undefined ? (entry.source || '') : values.source,
    displayOrder: entry.displayOrder,
  }
}
