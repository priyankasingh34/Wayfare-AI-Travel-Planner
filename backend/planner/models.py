from django.contrib.auth.models import User
from django.db import models


class Destination(models.Model):
    """One row per destination in datasets/destinations.csv."""

    source_id = models.IntegerField(
        unique=True, help_text='Original ID column from destinations.csv'
    )
    state = models.CharField(max_length=150, db_index=True)
    district = models.CharField(max_length=255, blank=True, default='')
    region = models.CharField(max_length=100, blank=True, default='')
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    popularity_score = models.IntegerField(default=0, db_index=True)
    accessibility = models.CharField(max_length=50, blank=True, default='')

    # Stored as comma-separated text (mirrors the source CSV) with list
    # helpers exposed as properties for the API layer.
    trip_types = models.TextField(blank=True, default='')
    primary_attractions = models.TextField(blank=True, default='')
    activities = models.TextField(blank=True, default='')
    hidden_gems = models.TextField(blank=True, default='')

    best_seasons = models.CharField(max_length=255, blank=True, default='')
    avoid_seasons = models.CharField(max_length=255, blank=True, default='')
    peak_tourist_season = models.CharField(max_length=255, blank=True, default='')
    off_season = models.CharField(max_length=255, blank=True, default='')

    nearest_airport = models.CharField(max_length=255, blank=True, default='')
    nearest_railway = models.CharField(max_length=255, blank=True, default='')
    road_connectivity = models.CharField(max_length=255, blank=True, default='')

    # Derived (not present in the source CSV): the average nightly price of
    # hotels whose city matches this destination's state/district, computed
    # by the import_destinations management command from the real hotel
    # dataset. Left null when no matching city could be found.
    estimated_budget = models.PositiveIntegerField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-popularity_score', 'state']

    def __str__(self):
        return f'{self.district or self.state} ({self.state})'

    @staticmethod
    def _split(value):
        return [v.strip() for v in value.split(',') if v.strip()]

    @property
    def trip_types_list(self):
        return self._split(self.trip_types)

    @property
    def activities_list(self):
        return self._split(self.activities)

    @property
    def primary_attractions_list(self):
        return self._split(self.primary_attractions)

    @property
    def hidden_gems_list(self):
        return self._split(self.hidden_gems)


class Hotel(models.Model):
    """One row per hotel in datasets/google_hotel_data_clean_v2.csv."""

    hotel_name = models.CharField(max_length=255, db_index=True)
    rating = models.FloatField(null=True, blank=True, db_index=True)
    city = models.CharField(max_length=100, db_index=True)
    price = models.FloatField(null=True, blank=True, db_index=True)

    # Feature_1 is usually the property class/type (e.g. "4-star hotel",
    # "Apartment"); kept separately from the amenity list below.
    property_type = models.CharField(max_length=100, blank=True, default='')

    # Positive amenities only (features not prefixed with "No "), comma
    # separated, used for amenity filtering.
    amenities = models.TextField(blank=True, default='')

    # Every non-empty Feature_1..Feature_9 value exactly as it appeared in
    # the CSV, comma separated, kept for full transparency/detail display.
    features_raw = models.TextField(blank=True, default='')

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-rating']

    def __str__(self):
        return f'{self.hotel_name} ({self.city})'

    @staticmethod
    def _split(value):
        return [v.strip() for v in value.split(',') if v.strip()]

    @property
    def amenities_list(self):
        return self._split(self.amenities)

    @property
    def features_raw_list(self):
        return self._split(self.features_raw)


class UserProfile(models.Model):
    """Extra profile fields layered on top of Django's built-in User."""

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    phone = models.CharField(max_length=20, blank=True, default='')
    location = models.CharField(max_length=150, blank=True, default='')
    avatar_url = models.URLField(blank=True, default='')
    preferred_style = models.CharField(max_length=100, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Profile: {self.user.username}'


class Trip(models.Model):
    """
    A user's trip-planning request / history entry.

    `itinerary_json` holds the structured Gemini-generated itinerary (see
    api/ai.py). It's populated automatically when the trip is created, and
    `status` reflects whether that generation succeeded ('generated'),
    failed ('failed'), or hasn't run yet ('draft').
    """

    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('generated', 'Generated'),
        ('failed', 'Failed'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='trips')
    source_city = models.CharField(max_length=150)
    destination = models.ForeignKey(
        Destination, null=True, blank=True, on_delete=models.SET_NULL, related_name='trips'
    )
    destination_text = models.CharField(
        max_length=255, help_text='Freeform destination text entered by the user'
    )
    budget = models.PositiveIntegerField()
    days = models.PositiveIntegerField()
    travel_style = models.CharField(max_length=100, blank=True, default='')
    interests = models.TextField(blank=True, default='', help_text='Comma-separated interests')
    companions = models.CharField(max_length=50, blank=True, default='')
    season = models.CharField(max_length=50, blank=True, default='')

    itinerary_json = models.JSONField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.source_city} -> {self.destination_text} ({self.user})'


class SavedTrip(models.Model):
    """A trip a user has bookmarked/saved for later, shown on the dashboard."""

    STATUS_CHOICES = [
        ('Planned', 'Planned'),
        ('Upcoming', 'Upcoming'),
        ('Completed', 'Completed'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='saved_trips')
    trip = models.ForeignKey(
        Trip, null=True, blank=True, on_delete=models.SET_NULL, related_name='saved_entries'
    )
    destination = models.ForeignKey(
        Destination, null=True, blank=True, on_delete=models.SET_NULL, related_name='saved_by'
    )

    title = models.CharField(max_length=255)
    image_url = models.URLField(blank=True, default='')
    days = models.PositiveIntegerField(default=1)
    travelers = models.PositiveIntegerField(default=1)
    budget = models.PositiveIntegerField(default=0)
    start_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Planned')

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.title} ({self.user})'
