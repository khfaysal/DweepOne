// Stored Cloudinary assets contain metadata; older listings may contain plain URLs.
export function listingPhotoUrls(listing) {
  const urls = photos => photos.map(photo => typeof photo === 'string' ? photo : photo?.url)
    .filter(url => typeof url === 'string' && /^https?:\/\//i.test(url))
  const gallery = Array.isArray(listing.photos) ? urls(listing.photos) : []
  return [...new Set(gallery.length ? gallery : urls([listing.photo]))]
}
