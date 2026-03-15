from django.test import TestCase
from users.models import CustomUser

class CustomUserModelTest(TestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(
            phone_number="1234567890",
            password="testpassword",
            is_customer=True
        )

    def test_user_creation(self):
        self.assertEqual(self.user.phone_number, "1234567890")
        self.assertTrue(self.user.is_customer)
        self.assertFalse(self.user.is_admin)

    def test_is_trusted_user_default(self):
        self.assertFalse(self.user.is_trusted_user)
