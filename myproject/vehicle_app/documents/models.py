from django.db import models
from django.conf import settings
from cryptography.fernet import Fernet
import os

# Generate or load an encryption key (this should be securely stored in production)
ENCRYPTION_KEY = os.environ.get('DOCUMENT_ENCRYPTION_KEY', Fernet.generate_key())
cipher = Fernet(ENCRYPTION_KEY)

class UserDocument(models.Model):
    DOCUMENT_TYPES = [
        ('License', 'License'),
        ('RC', 'Registration Certificate'),
        ('Insurance', 'Insurance'),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    document_type = models.CharField(max_length=50, choices=DOCUMENT_TYPES)
    file = models.FileField(upload_to='documents/')
    is_verified = models.BooleanField(default=False)

    def save(self, *args, **kwargs):
        # Encrypt the file name or sensitive details before saving
        if self.file and not self.encrypted_data:
            self.encrypted_data = cipher.encrypt(self.file.name.encode())
        super().save(*args, **kwargs)

    def mark_verified(self, verified_by):
        """
        Mark the document as verified and log the verifier.
        """
        self.is_verified = True
        self.save()
        # Log the verification (this could be extended to use a logging framework)
        print(f"Document {self.id} verified by {verified_by}")

    def __str__(self):
        return f"{self.document_type} for {self.user.phone_number}"
