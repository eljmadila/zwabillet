from rest_framework import permissions
from .models import OrganizerProfile, User


class IsBuyer(permissions.BasePermission):
    """
    Autorise les acheteurs (BUYER), ainsi que les organisateurs (ORGANIZER) et administrateurs (ADMIN)
    qui peuvent également acheter des billets selon le cahier des charges.
    """

    message = "Accès réservé aux comptes acheteurs."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return user.is_superuser or user.role in (
            User.Role.BUYER,
            User.Role.ORGANIZER,
            User.Role.ADMIN,
        )


class IsOrganizer(permissions.BasePermission):
    """Autorise uniquement les organisateurs (ORGANIZER) et les administrateurs (ADMIN)."""

    message = "Accès réservé aux organisateurs d'événements."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return user.is_superuser or user.role in (
            User.Role.ORGANIZER,
            User.Role.ADMIN,
        )


class IsApprovedOrganizer(permissions.BasePermission):
    """
    Autorise uniquement les organisateurs dont le dossier KYC (RCCM / ID Nationale)
    a été approuvé (kyc_status == APPROVED), ou les administrateurs.
    """

    message = "Votre profil organisateur doit être validé (KYC Approuvé) pour effectuer cette action."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_superuser or user.role == User.Role.ADMIN:
            return True
        if user.role != User.Role.ORGANIZER:
            return False
        profile = getattr(user, "organizer_profile", None)
        return bool(profile and profile.kyc_status == OrganizerProfile.KycStatus.APPROVED)


class IsEventOwnerOrAdmin(permissions.BasePermission):
    """Vérifie que l'organisateur connecté est bien propriétaire de l'événement (ou ADMIN)."""

    message = "Vous ne pouvez modifier que vos propres événements."

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_superuser or user.role == User.Role.ADMIN:
            return True
        organizer = getattr(obj, "organizer", None) or getattr(getattr(obj, "event", None), "organizer", None)
        return bool(organizer and organizer.user_id == user.id)


class IsScannerOrOrganizer(permissions.BasePermission):
    """
    Autorise les agents de contrôle (SCANNER), les organisateurs (ORGANIZER) et les administrateurs (ADMIN)
    pour le téléchargement du manifeste hors-ligne et la synchronisation des scans aux portes.
    """

    message = "Accès réservé aux agents de contrôle (Scanners) et aux organisateurs."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return user.is_superuser or user.role in (
            User.Role.SCANNER,
            User.Role.ORGANIZER,
            User.Role.ADMIN,
        )


class IsPlatformAdmin(permissions.BasePermission):
    """Autorise uniquement les administrateurs généraux de la plateforme (ADMIN / superuser)."""

    message = "Accès réservé aux administrateurs de la plateforme."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        return bool(user.is_superuser or user.is_staff or user.role == User.Role.ADMIN)
