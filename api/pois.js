import { endpoint } from '../server/http.js'
import { publicPlaces } from '../server/places.js'

export default endpoint(['GET'], async (_req, res) => {
  res.status(200).json(await publicPlaces())
})
