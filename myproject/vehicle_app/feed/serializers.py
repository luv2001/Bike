from rest_framework import serializers
from .models import VehiclePost

class VehiclePostSerializer(serializers.ModelSerializer):
    user = serializers.HiddenField(default=serializers.CurrentUserDefault())  # Automatically set to the logged-in user
    status = serializers.ReadOnlyField()  # Make the status field read-only
    vehicle_image_url = serializers.SerializerMethodField()  # Custom field for full image URL

    class Meta:
        model = VehiclePost
        fields = [
            'id', 'user', 'vehicle_number', 'vehicle_image', 'vehicle_image_url',
            'description', 'amount', 'latitude', 'longitude', 'status',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['status', 'created_at', 'updated_at']  # Ensure these fields are read-only

    def get_vehicle_image_url(self, obj):
        """Return the full URL of the vehicle image."""
        request = self.context.get('request')
        if obj.vehicle_image and request:
            return request.build_absolute_uri(obj.vehicle_image.url)
        return None
