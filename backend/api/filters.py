import django_filters as filters

from planner.models import Destination, Hotel


class DestinationFilter(filters.FilterSet):
    state = filters.CharFilter(field_name='state', lookup_expr='iexact')
    district = filters.CharFilter(field_name='district', lookup_expr='icontains')
    region = filters.CharFilter(field_name='region', lookup_expr='iexact')

    # "Trip Type" in the brief - matches against the comma-separated trip_types text
    trip_type = filters.CharFilter(method='filter_trip_type')

    # Multiple activities, comma separated in the query string: ?activities=Beach,Trekking
    activities = filters.CharFilter(method='filter_activities')

    season = filters.CharFilter(method='filter_season')

    budget_max = filters.NumberFilter(method='filter_budget_max')
    budget_min = filters.NumberFilter(field_name='estimated_budget', lookup_expr='gte')

    popularity_min = filters.NumberFilter(field_name='popularity_score', lookup_expr='gte')

    class Meta:
        model = Destination
        fields = ['state', 'district', 'region', 'trip_type', 'activities', 'season', 'budget_max', 'budget_min', 'popularity_min']

    def filter_trip_type(self, queryset, name, value):
        return queryset.filter(trip_types__icontains=value)

    def filter_budget_max(self, queryset, name, value):
        # Roughly 80% of destinations have no derived budget (the source CSV
        # has no price column - see Destination.estimated_budget docstring).
        # Excluding them outright on every request would make the budget
        # slider hide most of the catalogue, so "unknown budget" passes the
        # filter rather than being treated as "too expensive".
        from django.db.models import Q
        return queryset.filter(Q(estimated_budget__lte=value) | Q(estimated_budget__isnull=True))

    def filter_activities(self, queryset, name, value):
        terms = [t.strip() for t in value.split(',') if t.strip()]
        for term in terms:
            queryset = queryset.filter(activities__icontains=term)
        return queryset

    def filter_season(self, queryset, name, value):
        return queryset.filter(best_seasons__icontains=value)


class HotelFilter(filters.FilterSet):
    city = filters.CharFilter(field_name='city', lookup_expr='iexact')
    rating_min = filters.NumberFilter(field_name='rating', lookup_expr='gte')
    price_max = filters.NumberFilter(field_name='price', lookup_expr='lte')
    price_min = filters.NumberFilter(field_name='price', lookup_expr='gte')

    # Multiple amenities, comma separated: ?amenities=Pool,Free Wi-Fi
    amenities = filters.CharFilter(method='filter_amenities')

    class Meta:
        model = Hotel
        fields = ['city', 'rating_min', 'price_max', 'price_min', 'amenities']

    def filter_amenities(self, queryset, name, value):
        terms = [t.strip() for t in value.split(',') if t.strip()]
        for term in terms:
            queryset = queryset.filter(amenities__icontains=term)
        return queryset
