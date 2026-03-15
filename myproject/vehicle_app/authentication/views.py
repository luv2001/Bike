from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.utils.timezone import now
from django.contrib.auth import get_user_model
from rest_framework_simplejwt.tokens import RefreshToken
from .models import OTP, generate_otp

User = get_user_model()

class SendOTPView(APIView):
    def post(self, request):
        phone_number = request.data.get('phone_number')
        if not phone_number:
            return Response({'error': 'Phone number is required'}, status=status.HTTP_400_BAD_REQUEST)

        # Create user if they don't exist
        user, created = User.objects.get_or_create(phone_number=phone_number, defaults={'is_active': True})

        # Generate OTP and save it
        otp_code = generate_otp()
        OTP.objects.create(user=user, code=otp_code)

        # Mock sending OTP (print to console)
        print(f"OTP for {phone_number}: {otp_code}")

        return Response({'message': 'OTP sent successfully'}, status=status.HTTP_200_OK)

class VerifyOTPView(APIView):
    def post(self, request):
        phone_number = request.data.get('phone_number')
        otp_code = request.data.get('otp')
        location_lat = request.data.get('location_lat')
        location_lon = request.data.get('location_lon')

        if not phone_number or not otp_code:
            return Response({'error': 'Phone number and OTP are required'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = User.objects.get(phone_number=phone_number)
            otp = OTP.objects.filter(user=user, code=otp_code, is_expired=False).last()

            if otp and (now() - otp.created_at).seconds <= 300:  # OTP valid for 5 minutes
                otp.is_expired = True
                otp.save()

                # Update user's location if provided
                if location_lat and location_lon:
                    user.last_location_lat = location_lat
                    user.last_location_lon = location_lon
                    user.save()

                # Generate JWT token
                refresh = RefreshToken.for_user(user)
                return Response({
                    'refresh': str(refresh),
                    'access': str(refresh.access_token),
                }, status=status.HTTP_200_OK)
            else:
                return Response({'error': 'Invalid or expired OTP'}, status=status.HTTP_400_BAD_REQUEST)

        except User.DoesNotExist:
            return Response({'error': 'User does not exist'}, status=status.HTTP_404_NOT_FOUND)
