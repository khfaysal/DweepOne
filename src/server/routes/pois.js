import { endpoint } from '../http.js'
import { publicPlaces } from '../places.js'

export default endpoint(['GET'], async (_req, res) => {
  res.status(200).json(await publicPlaces())
})
