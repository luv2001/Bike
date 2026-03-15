from django.test import TestCase
from authentication.models import OTP
from users.models import CustomUser
from authentication.models import generate_otp

class OTPTest(TestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(phone_number="1234567890", password="testpassword")
        self.otp_code = generate_otp()
        self.otp = OTP.objects.create(user=self.user, code=self.otp_code)

    def test_otp_creation(self):
        self.assertEqual(self.otp.user, self.user)
        self.assertEqual(self.otp.code, self.otp_code)
        self.assertFalse(self.otp.is_expired)

    def test_otp_expiry(self):
        self.otp.is_expired = True
        self.otp.save()
        self.assertTrue(self.otp.is_expired)
