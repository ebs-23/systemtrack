from django.contrib.auth import get_user_model
from django.db import connection
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .permissions import IsStaffAdministrator
from .serializers import (
    ChangePasswordSerializer,
    CreateAdminUserSerializer,
    CustomTokenObtainPairSerializer,
    UserProfileSerializer,
)

User = get_user_model()


class HealthCheckView(APIView):
    """Public health check verifying API and PostgreSQL connectivity."""

    permission_classes = [permissions.AllowAny]
    authentication_classes = []

    def get(self, request):
        with connection.cursor() as cursor:
            cursor.execute('SELECT 1;')
            cursor.fetchone()
        return Response({'status': 'ok', 'database': 'connected'})


class LoginView(TokenObtainPairView):
    """Authenticate an administrator and return JWT access/refresh tokens."""

    permission_classes = [permissions.AllowAny]
    authentication_classes = []
    serializer_class = CustomTokenObtainPairSerializer


class LogoutView(APIView):
    """Blacklist the supplied refresh token on sign-out."""

    permission_classes = [IsStaffAdministrator]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return Response(
                {'success': True, 'message': 'Signed out.'},
                status=status.HTTP_200_OK,
            )
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except Exception:
            pass
        return Response({'success': True, 'message': 'Signed out successfully.'})


class MeView(APIView):
    """Retrieve or update the currently signed-in administrator profile."""

    permission_classes = [IsStaffAdministrator]

    def get(self, request):
        return Response(UserProfileSerializer(request.user).data)

    def patch(self, request):
        serializer = UserProfileSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class ChangePasswordView(APIView):
    """Allow an authenticated administrator to rotate their password."""

    permission_classes = [IsStaffAdministrator]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save(update_fields=['password'])
        return Response({'success': True, 'message': 'Password updated successfully.'})


class AdminUserListCreateView(generics.ListCreateAPIView):
    """List or create IT administrator accounts (superuser required for creation)."""

    queryset = User.objects.filter(is_staff=True).order_by('id')

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsStaffAdministrator(), permissions.IsAdminUser()]
        return [IsStaffAdministrator()]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return CreateAdminUserSerializer
        return UserProfileSerializer
