export const requestTypes = {
  stay: { title: 'Stay', quantity: 'Rooms' },
  order: { title: 'Food order', quantity: 'Portions / items' },
  seats: { title: 'Restaurant seating', quantity: 'Seats' },
  ride: { title: 'Ride', quantity: 'Vehicles' },
  sea: { title: 'Sea experience', quantity: 'Participants' },
}
export const dhakaToday = () => new Date(Date.now() + 6 * 3600000).toISOString().slice(0, 10)
