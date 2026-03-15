from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.translation import gettext_lazy as _

class CustomUser(AbstractUser):
    username = None  # Remove the default username field
    phone_number = models.CharField(max_length=15, unique=True, verbose_name=_("Phone Number"))
    is_customer = models.BooleanField(default=False, verbose_name=_("Is Customer"))
    is_admin = models.BooleanField(default=False, verbose_name=_("Is Admin"))
    last_location_lat = models.FloatField(null=True, blank=True, verbose_name=_("Last Location Latitude"))
    last_location_lon = models.FloatField(null=True, blank=True, verbose_name=_("Last Location Longitude"))
    is_trusted_user = models.BooleanField(default=False, verbose_name=_("Is Trusted User"))

    USERNAME_FIELD = 'phone_number'  # Set phone_number as the unique identifier
    REQUIRED_FIELDS = []  # No additional required fields

    def __str__(self):
        return self.phone_number
