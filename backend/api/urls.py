from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView

from . import views

router = DefaultRouter()
router.register('destinations', views.DestinationViewSet, basename='destination')
router.register('hotels', views.HotelViewSet, basename='hotel')
router.register('trips', views.TripViewSet, basename='trip')
router.register('saved-trips', views.SavedTripViewSet, basename='saved-trip')

urlpatterns = [
    # Auth
    path('auth/register/', views.RegisterView.as_view(), name='auth-register'),
    path('auth/login/', views.LoginView.as_view(), name='auth-login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='auth-refresh'),
    path('auth/me/', views.MeView.as_view(), name='auth-me'),

    # Literal singular aliases requested in the brief, in addition to the
    # standard plural REST endpoints provided by the routers below.
    path('destination/<int:pk>/', views.DestinationDetailView.as_view(), name='destination-detail-alias'),
    path('hotel/<int:pk>/', views.HotelDetailView.as_view(), name='hotel-detail-alias'),

    # Filter option metadata for building frontend filter UIs from real data
    path('meta/destination-filters/', views.DestinationFilterOptionsView.as_view(), name='destination-filter-options'),
    path('meta/hotel-filters/', views.HotelFilterOptionsView.as_view(), name='hotel-filter-options'),

    path('', include(router.urls)),
]
