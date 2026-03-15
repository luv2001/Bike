from django.db import models
from django.conf import settings
from django.utils.timezone import now
import random

class OTP(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    code = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_expired = models.BooleanField(default=False)

    def __str__(self):
        return f"OTP for {self.user.phone_number}: {self.code}"

# Helper function to generate a 4-digit random OTP
def generate_otp():
    return str(random.randint(1000, 9999))
