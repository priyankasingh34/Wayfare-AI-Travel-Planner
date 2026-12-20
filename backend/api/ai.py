"""
Gemini-powered itinerary generator.

Isolated in its own module so the rest of the API layer never needs to know
whether an itinerary came from Gemini or was entered manually - api/views.py
just calls generate_itinerary() and handles the two documented exceptions.

Setup:
  1. `pip install google-generativeai` (already in requirements.txt)
  2. Set GEMINI_API_KEY in backend/.env (see backend/.env.example)
  3. Optionally override GEMINI_MODEL in backend/.env - defaults to
     "gemini-flash-latest", an auto-updating alias Google recommends so this
     project doesn't need code changes every time a specific model version
     is deprecated.
"""
import json
import logging

from django.conf import settings

logger = logging.getLogger(__name__)


class GeminiNotConfiguredError(Exception):
    """Raised when generate_itinerary() is called without an API key set."""


class GeminiGenerationError(Exception):
    """Raised when the Gemini API call fails or returns something unusable."""


def is_configured() -> bool:
    return bool(settings.GEMINI_API_KEY)


# JSON schema Gemini is constrained to respond with (via response_schema),
# so the frontend always receives a predictable, structured payload instead
# of having to defensively parse free-form text.
ITINERARY_RESPONSE_SCHEMA = {
    "type": "object",
    "properties": {
        "trip_overview": {"type": "string"},
        "itinerary": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "day": {"type": "integer"},
                    "title": {"type": "string"},
                    "morning": {"type": "string"},
                    "afternoon": {"type": "string"},
                    "evening": {"type": "string"},
                },
                "required": ["day", "title", "morning", "afternoon", "evening"],
            },
        },
        "recommended_attractions": {"type": "array", "items": {"type": "string"}},
        "hotel_suggestions": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "name": {"type": "string"},
                    "price_range": {"type": "string"},
                    "notes": {"type": "string"},
                },
                "required": ["name", "price_range", "notes"],
            },
        },
        "food_recommendations": {"type": "array", "items": {"type": "string"}},
        "local_transport": {"type": "array", "items": {"type": "string"}},
        "estimated_daily_budget": {"type": "string"},
        "travel_tips": {"type": "array", "items": {"type": "string"}},
    },
    "required": [
        "trip_overview", "itinerary", "recommended_attractions", "hotel_suggestions",
        "food_recommendations", "local_transport", "estimated_daily_budget", "travel_tips",
    ],
}


def _build_prompt(*, source_city, destination, budget, days, travel_style,
                   interests, companions, season):
    interests_text = interests if isinstance(interests, str) else ', '.join(interests or [])

    return f"""You are an expert Indian travel planner. Create a detailed, realistic, and
personalized day-by-day travel itinerary based on the following trip request.

Trip details:
- Source city: {source_city}
- Destination: {destination}
- Total budget: Rs. {budget} (Indian Rupees, for the whole trip, all travelers combined)
- Number of days: {days}
- Travel style: {travel_style or 'Not specified'}
- Travelling with: {companions or 'Not specified'}
- Preferred season: {season or 'Not specified'}
- Interests: {interests_text or 'Not specified'}

Instructions:
- Write a short, engaging trip overview (2-4 sentences).
- Create exactly {days} day-by-day itinerary entries, each with a short title and separate
  Morning, Afternoon, and Evening activity descriptions.
- Suggest 5-8 recommended attractions specific to {destination}.
- Suggest 3-5 realistic hotel options with an approximate price range in Rs. and a short reason
  for each recommendation (these are AI suggestions, not live bookings).
- Suggest 4-6 local food and restaurant recommendations, including regional specialties.
- Suggest practical local transport options for getting around {destination}.
- Give a realistic estimated daily budget in Rs. that fits within the total budget of
  Rs. {budget} across {days} days.
- Give 4-6 important, practical travel tips (safety, weather, packing, local customs, etc.)
  relevant to {destination} during {season or 'the specified season'}.

Respond ONLY with valid JSON matching the required schema. Do not include markdown
formatting, backticks, or any text outside the JSON object."""


def generate_itinerary(*, source_city, destination, budget, days, travel_style,
                        interests, companions, season):
    """
    Calls the Gemini API and returns a parsed dict matching
    ITINERARY_RESPONSE_SCHEMA.

    Raises:
        GeminiNotConfiguredError: no GEMINI_API_KEY is set.
        GeminiGenerationError: the request failed, was blocked, or Gemini's
            response could not be parsed as JSON.
    """
    if not is_configured():
        raise GeminiNotConfiguredError(
            'GEMINI_API_KEY is not set. Add it to backend/.env to enable AI itinerary generation.'
        )

    # Imported lazily so the rest of the app works even if this package
    # isn't installed in an environment that never calls this function.
    import google.generativeai as genai

    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel(
            settings.GEMINI_MODEL,
            generation_config=genai.types.GenerationConfig(
                response_mime_type='application/json',
                response_schema=ITINERARY_RESPONSE_SCHEMA,
                temperature=0.8,
            ),
        )
        prompt = _build_prompt(
            source_city=source_city, destination=destination, budget=budget, days=days,
            travel_style=travel_style, interests=interests, companions=companions, season=season,
        )
        response = model.generate_content(prompt)
        text = (response.text or '').strip()
    except Exception as exc:
        logger.exception('Gemini API request failed')
        raise GeminiGenerationError(f'The AI service request failed: {exc}') from exc

    if not text:
        raise GeminiGenerationError('The AI service returned an empty response.')

    try:
        return json.loads(text)
    except json.JSONDecodeError as exc:
        logger.error('Gemini returned non-JSON output: %s', text[:500])
        raise GeminiGenerationError('The AI service returned a response that could not be read.') from exc
