from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from users.models import CustomUser
from feed.models import VehiclePost

class VehiclePostAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = CustomUser.objects.create_user(phone_number="1234567890", password="testpassword")
        self.client.force_authenticate(user=self.user)
        self.vehicle_post = VehiclePost.objects.create(
            user=self.user,
            vehicle_number="ABC123",
            description="Test vehicle",
            amount=1000.00,
            latitude=12.34,
            longitude=56.78,
            status="PENDING"
        )

    def test_create_vehicle_post(self):
        data = {
            "vehicle_number": "XYZ789",
            "description": "New vehicle",
            "amount": 2000.00,
            "latitude": 10.00,
            "longitude": 20.00
        }
        response = self.client.post("/api/vehicle-posts/", data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(VehiclePost.objects.count(), 2)

    def test_list_verified_posts(self):
        self.vehicle_post.status = "VERIFIED"
        self.vehicle_post.save()
        response = self.client.get("/api/vehicle-posts/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_my_posts(self):
        response = self.client.get("/api/vehicle-posts/my-posts/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
