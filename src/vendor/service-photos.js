export function selectedPhotos(form) {
  const files = new FormData(form).getAll('photos').filter(file => file?.size)
  if (!files.length || files.length > 10 || files.some(file => file.size > 3 * 1024 * 1024 || !['image/png', 'image/jpeg', 'image/webp'].includes(file.type))) throw new Error('Choose 1–10 PNG, JPEG or WebP photos, up to 3 MiB each.')
  return files
}
export async function uploadPhotos(files, save, itemId) {
  for (const file of files) {
    const data = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result.split(',')[1])
      reader.onerror = () => reject(new Error('Could not read ' + file.name))
      reader.readAsDataURL(file)
    })
    await save({ action: 'photo', data, itemId })
  }
}
