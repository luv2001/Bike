from django.contrib import admin
from django.utils.html import format_html
from .models import VehiclePost

@admin.register(VehiclePost)
class VehiclePostAdmin(admin.ModelAdmin):
    list_display = ('vehicle_image_thumbnail', 'vehicle_number', 'status', 'user')  # Display columns
    list_filter = ('status',)  # Add filter for status
    search_fields = ('vehicle_number',)  # Make vehicle_number searchable
    actions = ['verify_selected_posts']  # Add custom admin action

    def vehicle_image_thumbnail(self, obj):
        """Display a thumbnail of the vehicle image."""
        if obj.vehicle_image:
            return format_html('<img src="{}" style="width: 50px; height: auto;" />', obj.vehicle_image.url)
        return "No Image"
    vehicle_image_thumbnail.short_description = 'Vehicle Image'

    def verify_selected_posts(self, request, queryset):
        """Custom admin action to verify selected posts."""
        updated_count = queryset.update(status='VERIFIED')
        self.message_user(request, f"{updated_count} post(s) successfully verified.")
    verify_selected_posts.short_description = 'Verify Selected Posts'
