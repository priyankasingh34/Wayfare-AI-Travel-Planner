import api from './api.js'

export async function fetchTrips() {
  const { data } = await api.get('/trips/')
  return data
}

export async function createTrip(payload) {
  const { data } = await api.post('/trips/', payload)
  return data
}

// Re-runs Gemini generation for an existing trip request - used to retry
// after a failed generation without creating a duplicate trip.
export async function regenerateTrip(id) {
  const { data } = await api.post(`/trips/${id}/regenerate/`)
  return data
}

export async function fetchSavedTrips() {
  const { data } = await api.get('/saved-trips/')
  return data
}

export async function saveTrip(payload) {
  const { data } = await api.post('/saved-trips/', payload)
  return data
}

export async function deleteSavedTrip(id) {
  await api.delete(`/saved-trips/${id}/`)
}
