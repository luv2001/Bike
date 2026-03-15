from django.test import TestCase
from django.utils.timezone import now, timedelta
from authentication.models import OTP
from django.core.management import call_command

class ClearExpiredOTPsTest(TestCase):
    def setUp(self):
        self.valid_otp = OTP.objects.create(user_id=1, code="1234", created_at=now())
        self.expired_otp = OTP.objects.create(user_id=2, code="5678", created_at=now() - timedelta(minutes=10))

    def test_clear_expired_otps(self):
        # Ensure both OTPs exist before running the command
        self.assertEqual(OTP.objects.count(), 2)

        # Run the management command
        call_command('clear_expired_otps')

        # Verify that only the valid OTP remains
        self.assertEqual(OTP.objects.count(), 1)
        self.assertEqual(OTP.objects.first(), self.valid_otp)
