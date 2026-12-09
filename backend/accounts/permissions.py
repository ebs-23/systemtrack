from rest_framework.permissions import BasePermission


class IsStaffAdministrator(BasePermission):
    """Allow access only to authenticated staff/administrator users."""

    message = 'Administrator authentication is required to access this resource.'

    def has_permission(self, request, view):
        return bool(
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.is_staff
        )
