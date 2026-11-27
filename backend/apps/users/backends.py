from django.contrib.auth.backends import ModelBackend
from django.db.models import Q
from .models import User, UserManager


class EmailOrPhoneBackend(ModelBackend):
    """
    Authentification par adresse e-mail + mot de passe (Admin / Diaspora / Kenya)
    ou par numéro de téléphone + mot de passe.
    """

    def authenticate(self, request, username=None, password=None, **kwargs):
        identifier = username or kwargs.get("email") or kwargs.get("phone_number")
        if not identifier or not password:
            return None

        identifier = identifier.strip()
        normalized_phone = UserManager.normalize_phone(identifier)

        user = (
            User.objects.filter(
                Q(email__iexact=identifier)
                | Q(phone_number=identifier)
                | Q(phone_number=normalized_phone)
            )
            .first()
        )

        if user and user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None
