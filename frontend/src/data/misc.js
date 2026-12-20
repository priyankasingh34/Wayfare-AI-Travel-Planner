export const testimonials = [
  {
    id: 't1',
    name: 'Ananya Rao',
    location: 'Bengaluru',
    avatar: 'https://i.pravatar.cc/100?img=47',
    quote:
      'Wayfare planned our Udaipur trip down to the hidden rooftop we would have never found ourselves. Every day just worked.',
    rating: 5
  },
  {
    id: 't2',
    name: 'Rahul Menon',
    location: 'Kochi',
    avatar: 'https://i.pravatar.cc/100?img=12',
    quote:
      'I typed in a budget and came out with a full 6-day Himalayan itinerary, hotel picks included. Genuinely saved a weekend of research.',
    rating: 5
  },
  {
    id: 't3',
    name: 'Priya Sharma',
    location: 'Delhi',
    avatar: 'https://i.pravatar.cc/100?img=32',
    quote:
      'The budget breakdown alone is worth it — no more guessing what a trip will actually cost before booking anything.',
    rating: 4.8
  },
  {
    id: 't4',
    name: 'Karan Vora',
    location: 'Mumbai',
    avatar: 'https://i.pravatar.cc/100?img=68',
    quote:
      'Booked our anniversary trip through the AI planner. The hidden gems section found us a sunrise spot with zero crowds.',
    rating: 5
  }
]

export const currentUser = {
  name: 'Aarav Kapoor',
  email: 'aarav.kapoor@example.com',
  avatar: 'https://i.pravatar.cc/150?img=15',
  location: 'Bengaluru, India',
  memberSince: 'March 2024',
  tripsPlanned: 12,
  countriesVisited: 4,
  preferredStyle: 'Adventure & Culture'
}

export const weatherSnapshot = {
  city: 'Udaipur',
  condition: 'Sunny',
  temp: 29,
  low: 19,
  high: 31,
  humidity: 42,
  forecast: [
    { day: 'Mon', temp: 29, condition: 'sunny' },
    { day: 'Tue', temp: 28, condition: 'cloudy' },
    { day: 'Wed', temp: 27, condition: 'sunny' },
    { day: 'Thu', temp: 25, condition: 'rain' },
    { day: 'Fri', temp: 28, condition: 'sunny' }
  ]
}

export const budgetSummary = {
  totalBudget: 120000,
  spent: 68500,
  remaining: 51500,
  categories: [
    { label: 'Stay', amount: 32000, color: '#0E6F6B' },
    { label: 'Food', amount: 15200, color: '#E8A33D' },
    { label: 'Transport', amount: 13800, color: '#4C9A6A' },
    { label: 'Activities', amount: 7500, color: '#436E90' }
  ]
}
