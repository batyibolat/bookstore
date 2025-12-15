from rest_framework import permissions

class IsAdminUser(permissions.BasePermission):
    """
    Разрешение только для администраторов (is_staff=True)
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_staff