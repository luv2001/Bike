from rest_framework import serializers
from .models import UserDocument

class UserDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserDocument
        fields = ['id', 'user', 'document_type', 'file', 'is_verified']
        read_only_fields = ['is_verified']  # Users cannot modify the verification status
