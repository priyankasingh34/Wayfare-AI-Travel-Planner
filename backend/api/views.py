from django.contrib.auth.models import User
from rest_framework import generics, viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.tokens import RefreshToken

from planner.models import Destination, Hotel, Trip, SavedTrip
from . import ai as ai_service
from .filters import DestinationFilter, HotelFilter
from .serializers import (
    RegisterSerializer,
    UserSerializer,
    UserProfileSerializer,
    DestinationListSerializer,
    DestinationDetailSerializer,
    HotelListSerializer,
    HotelDetailSerializer,
    TripSerializer,
    SavedTripSerializer,
)


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------
class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/ - create an account and return JWT tokens."""

    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = (AllowAny,)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        refresh = RefreshToken.for_user(user)
        return Response(
            {
                'user': UserSerializer(user).data,
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            },
            status=status.HTTP_201_CREATED,
        )


class EmailOrUsernameTokenSerializer(TokenObtainPairSerializer):
    """Allows logging in with either username or email in the same field."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        return token

    def validate(self, attrs):
        login = attrs.get(self.username_field)
        if login and '@' in login:
            try:
                user = User.objects.get(email__iexact=login)
                attrs[self.username_field] = user.username
            except User.DoesNotExist:
                pass
        data = super().validate(attrs)
        data['user'] = UserSerializer(self.user).data
        return data


class LoginView(TokenObtainPairView):
    """POST /api/auth/login/ - returns access + refresh tokens and the user object."""

    serializer_class = EmailOrUsernameTokenSerializer
    permission_classes = (AllowAny,)


class MeView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/auth/me/ - the logged-in user's profile."""

    serializer_class = UserSerializer
    permission_classes = (IsAuthenticated,)

    def get_object(self):
        return self.request.user

    def update(self, request, *args, **kwargs):
        user = self.get_object()
        profile, _ = user.profile, None
        profile_data = request.data.pop('profile', None) if hasattr(request.data, 'pop') else None

        for field in ('first_name', 'last_name', 'email'):
            if field in request.data:
                setattr(user, field, request.data[field])
        user.save()

        if profile_data:
            profile_serializer = UserProfileSerializer(user.profile, data=profile_data, partial=True)
            profile_serializer.is_valid(raise_exception=True)
            profile_serializer.save()

        return Response(UserSerializer(user).data)


# ---------------------------------------------------------------------------
# Destinations
# ---------------------------------------------------------------------------
class DestinationViewSet(viewsets.ReadOnlyModelViewSet):
    """
    GET /api/destinations/            - list, filterable & searchable
    GET /api/destinations/{id}/       - detail
    """

    queryset = Destination.objects.all()
    filterset_class = DestinationFilter
    search_fields = ('state', 'district', 'primary_attractions', 'activities', 'hidden_gems')
    ordering_fields = ('popularity_score', 'estimated_budget', 'state')
    ordering = ('-popularity_score',)

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return DestinationDetailSerializer
        return DestinationListSerializer


class DestinationDetailView(generics.RetrieveAPIView):
    """GET /api/destination/{id}/ - literal singular alias requested in the brief."""

    queryset = Destination.objects.all()
    serializer_class = DestinationDetailSerializer


# ---------------------------------------------------------------------------
# Hotels
# ---------------------------------------------------------------------------
class HotelViewSet(viewsets.ReadOnlyModelViewSet):
    """
    GET /api/hotels/         - list, filterable & searchable
    GET /api/hotels/{id}/    - detail
    """

    queryset = Hotel.objects.all()
    filterset_class = HotelFilter
    search_fields = ('hotel_name', 'city')
    ordering_fields = ('price', 'rating', 'hotel_name')
    ordering = ('-rating',)

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return HotelDetailSerializer
        return HotelListSerializer


class HotelDetailView(generics.RetrieveAPIView):
    """GET /api/hotel/{id}/ - literal singular alias requested in the brief."""

    queryset = Hotel.objects.all()
    serializer_class = HotelDetailSerializer


# ---------------------------------------------------------------------------
# Trips & Saved Trips (per-user)
# ---------------------------------------------------------------------------
class TripViewSet(viewsets.ModelViewSet):
    """
    GET  /api/trips/                  - the logged-in user's trip history
    POST /api/trips/                  - create a trip request AND generate its
                                         AI itinerary via Gemini in the same call
    GET  /api/trips/{id}/
    POST /api/trips/{id}/regenerate/  - re-run Gemini generation for an existing
                                         trip (e.g. after a failure, or to retry)
    """

    serializer_class = TripSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return Trip.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        trip = serializer.save(user=self.request.user)
        self._generate_itinerary(trip)

    @action(detail=True, methods=['post'])
    def regenerate(self, request, pk=None):
        trip = self.get_object()
        self._generate_itinerary(trip)
        return Response(self.get_serializer(trip).data)

    def _generate_itinerary(self, trip):
        """
        Calls the Gemini service and stores the result on the trip.

        Never lets an AI failure turn into a 500: if Gemini isn't configured,
        the request fails, or the response can't be parsed, the trip is still
        saved with status='failed' and a clean {"error": "..."} payload the
        frontend can display.
        """
        try:
            itinerary = ai_service.generate_itinerary(
                source_city=trip.source_city,
                destination=trip.destination_text,
                budget=trip.budget,
                days=trip.days,
                travel_style=trip.travel_style,
                interests=trip.interests,
                companions=trip.companions,
                season=trip.season,
            )
            trip.itinerary_json = itinerary
            trip.status = 'generated'
        except (ai_service.GeminiNotConfiguredError, ai_service.GeminiGenerationError) as exc:
            trip.status = 'failed'
            trip.itinerary_json = {'error': str(exc)}
        except Exception as exc:  # belt-and-braces: an AI hiccup should never 500 the request
            trip.status = 'failed'
            trip.itinerary_json = {'error': f'Unexpected error generating itinerary: {exc}'}

        trip.save(update_fields=['itinerary_json', 'status', 'updated_at'])


class SavedTripViewSet(viewsets.ModelViewSet):
    """
    GET    /api/saved-trips/       - the logged-in user's saved/bookmarked trips
    POST   /api/saved-trips/
    DELETE /api/saved-trips/{id}/
    """

    serializer_class = SavedTripSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return SavedTrip.objects.filter(user=self.request.user)


# ---------------------------------------------------------------------------
# Filter metadata - lets the frontend build filter dropdowns from real data
# instead of a hardcoded list.
# ---------------------------------------------------------------------------
class DestinationFilterOptionsView(APIView):
    permission_classes = (AllowAny,)

    def get(self, request):
        states = list(
            Destination.objects.order_by('state').values_list('state', flat=True).distinct()
        )
        all_trip_types = set()
        all_activities = set()
        all_seasons = set()
        for d in Destination.objects.only('trip_types', 'activities', 'best_seasons'):
            all_trip_types.update(d.trip_types_list)
            all_activities.update(d.activities_list)
            for s in d.best_seasons.split(','):
                s = s.strip()
                if s:
                    all_seasons.add(s)

        prices = list(
            Destination.objects.exclude(estimated_budget__isnull=True)
            .values_list('estimated_budget', flat=True)
        )

        return Response({
            'states': states,
            'trip_types': sorted(all_trip_types),
            'activities': sorted(all_activities),
            'seasons': sorted(all_seasons),
            'budget_min': min(prices) if prices else None,
            'budget_max': max(prices) if prices else None,
        })


class HotelFilterOptionsView(APIView):
    permission_classes = (AllowAny,)

    def get(self, request):
        cities = list(Hotel.objects.order_by('city').values_list('city', flat=True).distinct())
        all_amenities = set()
        for h in Hotel.objects.only('amenities'):
            all_amenities.update(h.amenities_list)

        prices = list(Hotel.objects.exclude(price__isnull=True).values_list('price', flat=True))

        return Response({
            'cities': cities,
            'amenities': sorted(all_amenities),
            'price_min': min(prices) if prices else None,
            'price_max': max(prices) if prices else None,
        })
