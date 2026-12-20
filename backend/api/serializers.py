from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from planner.models import Destination, Hotel, UserProfile, Trip, SavedTrip


# ---------------------------------------------------------------------------
# Auth / User
# ---------------------------------------------------------------------------
class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = ('phone', 'location', 'avatar_url', 'preferred_style')


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'date_joined', 'profile')
        read_only_fields = ('id', 'date_joined')


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    confirm_password = serializers.CharField(write_only=True)
    name = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'confirm_password', 'name')

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value

    def validate(self, attrs):
        if attrs['password'] != attrs.pop('confirm_password'):
            raise serializers.ValidationError({'confirm_password': "Passwords don't match."})
        return attrs

    def create(self, validated_data):
        name = validated_data.pop('name', '').strip()
        first_name, _, last_name = name.partition(' ')

        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            first_name=first_name,
            last_name=last_name,
        )
        UserProfile.objects.create(user=user)
        return user


# ---------------------------------------------------------------------------
# Destination
# ---------------------------------------------------------------------------
class DestinationListSerializer(serializers.ModelSerializer):
    trip_types = serializers.SerializerMethodField()
    activities = serializers.SerializerMethodField()

    class Meta:
        model = Destination
        fields = (
            'id', 'state', 'district', 'region', 'latitude', 'longitude',
            'popularity_score', 'accessibility', 'trip_types', 'activities',
            'best_seasons', 'estimated_budget',
        )

    def get_trip_types(self, obj):
        return obj.trip_types_list

    def get_activities(self, obj):
        return obj.activities_list


class DestinationDetailSerializer(serializers.ModelSerializer):
    trip_types = serializers.SerializerMethodField()
    activities = serializers.SerializerMethodField()
    primary_attractions = serializers.SerializerMethodField()
    hidden_gems = serializers.SerializerMethodField()
    hotels = serializers.SerializerMethodField()

    class Meta:
        model = Destination
        fields = (
            'id', 'state', 'district', 'region', 'latitude', 'longitude',
            'popularity_score', 'accessibility', 'trip_types', 'primary_attractions',
            'activities', 'hidden_gems', 'best_seasons', 'avoid_seasons',
            'peak_tourist_season', 'off_season', 'nearest_airport', 'nearest_railway',
            'road_connectivity', 'estimated_budget', 'hotels',
        )

    def get_trip_types(self, obj):
        return obj.trip_types_list

    def get_activities(self, obj):
        return obj.activities_list

    def get_primary_attractions(self, obj):
        return obj.primary_attractions_list

    def get_hidden_gems(self, obj):
        return obj.hidden_gems_list

    def get_hotels(self, obj):
        """Best-effort match: hotels whose city appears in this destination's state/district."""
        haystack = f'{obj.state} {obj.district}'.lower()
        qs = Hotel.objects.all()
        matched = [h for h in qs if h.city and h.city.lower() in haystack]
        matched = sorted(matched, key=lambda h: (h.rating or 0), reverse=True)[:6]
        return HotelListSerializer(matched, many=True).data


# ---------------------------------------------------------------------------
# Hotel
# ---------------------------------------------------------------------------
class HotelListSerializer(serializers.ModelSerializer):
    amenities = serializers.SerializerMethodField()

    class Meta:
        model = Hotel
        fields = ('id', 'hotel_name', 'city', 'rating', 'price', 'property_type', 'amenities')

    def get_amenities(self, obj):
        return obj.amenities_list


class HotelDetailSerializer(serializers.ModelSerializer):
    amenities = serializers.SerializerMethodField()
    features_raw = serializers.SerializerMethodField()

    class Meta:
        model = Hotel
        fields = (
            'id', 'hotel_name', 'city', 'rating', 'price', 'property_type',
            'amenities', 'features_raw',
        )

    def get_amenities(self, obj):
        return obj.amenities_list

    def get_features_raw(self, obj):
        return obj.features_raw_list


# ---------------------------------------------------------------------------
# Trip / SavedTrip
# ---------------------------------------------------------------------------
class TripSerializer(serializers.ModelSerializer):
    class Meta:
        model = Trip
        fields = (
            'id', 'source_city', 'destination', 'destination_text', 'budget', 'days',
            'travel_style', 'interests', 'companions', 'season', 'itinerary_json',
            'status', 'created_at', 'updated_at',
        )
        read_only_fields = ('id', 'itinerary_json', 'status', 'created_at', 'updated_at')

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class SavedTripSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedTrip
        fields = (
            'id', 'trip', 'destination', 'title', 'image_url', 'days', 'travelers',
            'budget', 'start_date', 'status', 'created_at',
        )
        read_only_fields = ('id', 'created_at')

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
