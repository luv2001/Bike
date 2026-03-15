from django.test import TestCase
from users.models import CustomUser
from documents.models import UserDocument

class UserDocumentTest(TestCase):
    def setUp(self):
        self.user = CustomUser.objects.create_user(phone_number="1234567890", password="testpassword")
        self.document = UserDocument.objects.create(
            user=self.user,
            document_type="License",
            is_verified=False
        )

    def test_document_creation(self):
        self.assertEqual(self.document.user, self.user)
        self.assertEqual(self.document.document_type, "License")
        self.assertFalse(self.document.is_verified)

    def test_mark_verified(self):
        self.document.is_verified = True
        self.document.save()
        self.assertTrue(self.document.is_verified)
