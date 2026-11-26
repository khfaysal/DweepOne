import { endpoint } from '../server/http.js'
import { publicPlaceDetails, publicPlaces } from '../server/places.js'

export default endpoint(['GET'], async (req, res) => {
  if (req.query.id !== undefined) return res.status(200).json(await publicPlaceDetails(req.query.id))
  res.status(200).json(await publicPlaces())
})
