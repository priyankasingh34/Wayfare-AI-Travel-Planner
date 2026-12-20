// Maps a Destination record from the Django API onto the prop shape the
// existing <DestinationCard /> component expects. The dataset has no image
// column, so we use a deterministic Unsplash "source" query keyed off the
// real state/district name rather than inventing a fake photo library.
export function mapDestinationForCard(d) {
  const name = d.district && d.district.split(',')[0].trim() !== d.state ? d.district.split(',')[0].trim() : d.state
  const activities = d.activities || []
  const tripTypes = d.trip_types || []

  return {
    id: d.id,
    name,
    state: d.state,
    tagline: tripTypes.slice(0, 2).join(' · ') || d.region,
    description:
      activities.slice(0, 3).join(', ') ||
      `A ${d.region || 'India'} destination known for ${(tripTypes[0] || 'travel').toLowerCase()} experiences.`,
    image: `https://source.unsplash.com/800x600/?${encodeURIComponent(d.state)},india,travel`,
    popularity: Math.round((d.popularity_score || 0) * 10),
    bestSeason: d.best_seasons || 'Year-round',
    activities: tripTypes.length ? tripTypes : activities.slice(0, 3),
    priceFrom: d.estimated_budget || null
  }
}

// Maps a Hotel record from the Django API onto the prop shape the existing
// <HotelCard /> component expects.
export function mapHotelForCard(h) {
  return {
    id: h.id,
    name: h.hotel_name,
    city: h.city ? h.city.replace(/\b\w/g, (c) => c.toUpperCase()) : '',
    image: `https://source.unsplash.com/800x600/?hotel,${encodeURIComponent(h.city || 'india')}`,
    rating: h.rating || 0,
    reviews: null,
    price: h.price || 0,
    amenities: (h.amenities || []).slice(0, 4),
    tag: h.property_type || 'Hotel'
  }
}
