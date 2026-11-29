from rest_framework import permissions


class IsAdminRole(permissions.BasePermission):
    """
    Grants access only to users with role='admin', is_staff=True, or is_superuser=True.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (getattr(request.user, 'role', '') == 'admin' or request.user.is_staff or request.user.is_superuser)
        )


class IsDoctorRole(permissions.BasePermission):
    """
    Grants access to users with role='doctor' or administrators.
    """
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (getattr(request.user, 'role', '') in ['doctor', 'admin'] or request.user.is_staff or request.user.is_superuser)
        )


class IsVerifiedDoctor(permissions.BasePermission):
    """
    Grants access to verified doctors or administrators.
    """
    def has_permission(self, request, view):
        if not (request.user and request.user.is_authenticated):
            return False
        if getattr(request.user, 'role', '') == 'admin' or request.user.is_staff or request.user.is_superuser:
            return True
        if getattr(request.user, 'role', '') == 'doctor':
            profile = getattr(request.user, 'doctor_profile', None)
            return bool(profile and profile.verification_status == 'approved')
        return False


class IsOwnerOrAdmin(permissions.BasePermission):
    """
    Allows access only to the resource owner or an administrator.
    """
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        if getattr(request.user, 'role', '') == 'admin' or request.user.is_staff or request.user.is_superuser:
            return True
        return hasattr(obj, 'user') and obj.user == request.user


class IsOwnerOrDoctorOrAdmin(permissions.BasePermission):
    """
    Allows access to the patient owner, the assigned doctor, or an administrator.
    """
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated:
            return False
        user = request.user
        if getattr(user, 'role', '') == 'admin' or user.is_staff or user.is_superuser:
            return True

        # Check if user is the patient
        if hasattr(obj, 'patient') and obj.patient == user:
            return True
        if hasattr(obj, 'user') and obj.user == user:
            return True

        # Check if user is the assigned doctor
        if hasattr(obj, 'doctor') and hasattr(user, 'doctor_profile') and obj.doctor == user.doctor_profile:
            return True

        return False
