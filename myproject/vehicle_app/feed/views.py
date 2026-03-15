from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from django.db.models import Q
from django.contrib.gis.geos import Point
from django.contrib.gis.measure import D  # For distance calculations
from .models import VehiclePost
from .serializers import VehiclePostSerializer
from .permissions import IsOwnerOrReadOnly

class VehiclePostViewSet(viewsets.ModelViewSet):
    queryset = VehiclePost.objects.all()
    serializer_class = VehiclePostSerializer
    permission_classes = [IsAuthenticated, IsOwnerOrReadOnly]  # Add custom permission

    def get_permissions(self):
        if self.action == 'list':
            return [AllowAny()]
        return [permission() for permission in self.permission_classes]

    def get_queryset(self):
        """
        Override the default queryset to filter posts based on the action.
        """
        if self.action == 'list':
            # Public feed: only return VERIFIED posts
            return VehiclePost.objects.filter(status='VERIFIED')
        elif self.action == 'my_posts':
            # Return posts belonging to the logged-in user
            return VehiclePost.objects.filter(user=self.request.user)
        return super().get_queryset()

    def create(self, request, *args, **kwargs):
        """
        Allow authenticated users to create a new post.
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)  # Automatically set the user to the logged-in user
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'], url_path='my-posts')
    def my_posts(self, request):
        """
        Custom action to return all posts (Pending and Verified) for the logged-in user.
        """
        queryset = self.get_queryset()
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

    def filter_queryset(self, queryset):
        """
        Support filtering by vehicle_number or location radius.
        """
        vehicle_number = self.request.query_params.get('vehicle_number')
        latitude = self.request.query_params.get('latitude')
        longitude = self.request.query_params.get('longitude')
        radius = self.request.query_params.get('radius')  # Radius in kilometers

        if vehicle_number:
            queryset = queryset.filter(vehicle_number__icontains=vehicle_number)

        if latitude and longitude and radius:
            try:
                latitude = float(latitude)
                longitude = float(longitude)
                radius = float(radius)
                user_location = Point(longitude, latitude, srid=4326)
                queryset = queryset.filter(
                    Q(latitude__isnull=False) & Q(longitude__isnull=False)
                ).filter(
                    Point('longitude', 'latitude').distance_lte(user_location, D(km=radius))
                )
            except ValueError:
                pass  # Ignore invalid values for latitude, longitude, or radius

        return queryset
