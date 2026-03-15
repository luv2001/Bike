from rest_framework.routers import DefaultRouter
from django.urls import path
from .views import VehiclePostViewSet

router = DefaultRouter()
router.register(r'vehicle-posts', VehiclePostViewSet, basename='vehicle-posts')

urlpatterns = [
    path('feed/', VehiclePostViewSet.as_view({'get': 'list'}), name='public-feed'),
]

urlpatterns += router.urls
