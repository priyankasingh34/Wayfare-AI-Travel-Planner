import api from './api.js'

/**
 * @param {Object} params
 * @param {string} [params.search]
 * @param {string} [params.state]
 * @param {string} [params.trip_type]
 * @param {string} [params.activities] - comma separated
 * @param {string} [params.season]
 * @param {number} [params.budget_max]
 * @param {number} [params.page]
 */
export async function fetchDestinations(params = {}) {
  const { data } = await api.get('/destinations/', { params })
  return data // { count, next, previous, results }
}

export async function fetchDestination(id) {
  const { data } = await api.get(`/destination/${id}/`)
  return data
}

export async function fetchDestinationFilterOptions() {
  const { data } = await api.get('/meta/destination-filters/')
  return data
}
