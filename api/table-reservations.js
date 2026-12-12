import tables from '../src/server/routes/table-reservations.js'
import requests from '../src/server/routes/service-requests.js'

export default (req, res) => req.query.serviceRequests === '1' ? requests(req, res) : tables(req, res)
