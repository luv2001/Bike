from django.core.management.base import BaseCommand
from django.utils.timezone import now, timedelta
from authentication.models import OTP

class Command(BaseCommand):
    help = 'Clear expired OTPs from the database'

    def handle(self, *args, **kwargs):
        expiration_time = now() - timedelta(minutes=5)  # OTPs older than 5 minutes are expired
        expired_otps = OTP.objects.filter(created_at__lt=expiration_time)
        count = expired_otps.delete()[0]
        self.stdout.write(self.style.SUCCESS(f'Successfully deleted {count} expired OTP(s).'))
