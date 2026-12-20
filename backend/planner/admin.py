from django.contrib import admin
from .models import Destination, Hotel, UserProfile, Trip, SavedTrip


@admin.register(Destination)
class DestinationAdmin(admin.ModelAdmin):
    list_display = ('source_id', 'state', 'district', 'region', 'popularity_score', 'estimated_budget')
    list_filter = ('state', 'region', 'accessibility')
    search_fields = ('state', 'district', 'primary_attractions', 'activities')
    ordering = ('-popularity_score',)


@admin.register(Hotel)
class HotelAdmin(admin.ModelAdmin):
    list_display = ('hotel_name', 'city', 'rating', 'price', 'property_type')
    list_filter = ('city', 'property_type')
    search_fields = ('hotel_name', 'city')
    ordering = ('-rating',)


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'phone', 'location', 'preferred_style')
    search_fields = ('user__username', 'user__email')


@admin.register(Trip)
class TripAdmin(admin.ModelAdmin):
    list_display = ('user', 'source_city', 'destination_text', 'days', 'budget', 'status', 'created_at')
    list_filter = ('status', 'travel_style', 'season')
    search_fields = ('source_city', 'destination_text', 'user__username')


@admin.register(SavedTrip)
class SavedTripAdmin(admin.ModelAdmin):
    list_display = ('title', 'user', 'destination', 'status', 'start_date')
    list_filter = ('status',)
    search_fields = ('title', 'user__username')
