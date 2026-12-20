import api from './api.js'

/**
 * @param {Object} params
 * @param {string} [params.search]
 * @param {string} [params.city]
 * @param {number} [params.rating_min]
 * @param {number} [params.price_max]
 * @param {string} [params.amenities] - comma separated
 * @param {string} [params.ordering] - e.g. 'price', '-price', '-rating'
 * @param {number} [params.page]
 */
export async function fetchHotels(params = {}) {
  const { data } = await api.get('/hotels/', { params })
  return data
}

export async function fetchHotel(id) {
  const { data } = await api.get(`/hotel/${id}/`)
  return data
}

export async function fetchHotelFilterOptions() {
  const { data } = await api.get('/meta/hotel-filters/')
  return data
}
