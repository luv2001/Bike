from django.contrib import admin
from django.utils.html import format_html
from django.db.models.signals import post_save
from django.dispatch import receiver
from .models import UserDocument
from users.models import CustomUser

@admin.register(UserDocument)
class UserDocumentAdmin(admin.ModelAdmin):
    list_display = ('user', 'document_type', 'is_verified', 'file_link')  # Display columns
    list_filter = ('is_verified', 'document_type')  # Add filters for verification status and document type
    search_fields = ('user__phone_number', 'document_type')  # Make user phone number and document type searchable
    readonly_fields = ('file_link',)  # Add a read-only field for the file link
    actions = ['approve_document']  # Add custom admin action

    def file_link(self, obj):
        """Provide a link to the document file for verification."""
        if obj.file:
            return format_html('<a href="{}" target="_blank">View Document</a>', obj.file.url)
        return "No File"
    file_link.short_description = 'Document Link'

    def approve_document(self, request, queryset):
        """Custom admin action to approve selected documents."""
        updated_count = queryset.update(is_verified=True)
        self.message_user(request, f"{updated_count} document(s) successfully approved.")
    approve_document.short_description = 'Approve Selected Documents'

# Signal to check if a user has all required documents verified
@receiver(post_save, sender=UserDocument)
def check_user_trust_status(sender, instance, **kwargs):
    if instance.is_verified:
        user = instance.user
        required_document_types = ['License', 'RC', 'Insurance']  # Define required document types
        user_documents = UserDocument.objects.filter(user=user, is_verified=True).values_list('document_type', flat=True)
        if all(doc_type in user_documents for doc_type in required_document_types):
            user.is_trusted_user = True
            user.save()
