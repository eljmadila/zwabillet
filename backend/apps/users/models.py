import uuid
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models


class UserManager(BaseUserManager):
    """Gestionnaire personnalisé pour le modèle User avec authentification par téléphone (+243)."""

    @staticmethod
    def normalize_phone(phone_number: str) -> str:
        cleaned = phone_number.strip().replace(" ", "").replace("-", "")
        if cleaned.startswith("0") and len(cleaned) == 10:
            cleaned = "+243" + cleaned[1:]
        elif cleaned.startswith("243") and len(cleaned) == 12:
            cleaned = "+" + cleaned
        return cleaned

    def create_user(
        self,
        email: str | None = None,
        full_name: str = "",
        password: str | None = None,
        phone_number: str | None = None,
        **extra_fields,
    ):
        if not email and not phone_number:
            raise ValueError("Une adresse e-mail ou un numéro de téléphone est obligatoire.")

        if email:
            email = self.normalize_email(email)
        if phone_number:
            phone_number = self.normalize_phone(phone_number)

        user = self.model(
            email=email,
            phone_number=phone_number,
            full_name=full_name,
            **extra_fields,
        )
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(
        self,
        email: str,
        full_name: str = "",
        password: str | None = None,
        **extra_fields,
    ):
        if not email:
            raise ValueError("Un superutilisateur doit avoir une adresse e-mail.")
        if not password:
            raise ValueError("Un superutilisateur doit avoir un mot de passe.")

        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_verified", True)
        extra_fields.setdefault("role", "ADMIN")

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Un superutilisateur doit avoir is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Un superutilisateur doit avoir is_superuser=True.")

        return self.create_user(email=email, full_name=full_name, password=password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """Compte unique multi-rôle (+243, OTP SMS/WhatsApp, ou Email + Mot de passe)."""

    class Role(models.TextChoices):
        BUYER = "BUYER", "Acheteur"
        ORGANIZER = "ORGANIZER", "Organisateur"
        SCANNER = "SCANNER", "Contrôleur Scanner"
        ADMIN = "ADMIN", "Administrateur"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    phone_number = models.CharField(
        max_length=20,
        unique=True,
        null=True,
        blank=True,
        help_text="Format international (+243, +254...)",
    )
    email = models.EmailField(unique=True, null=True, blank=True)
    full_name = models.CharField(max_length=150)
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.BUYER)
    is_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name"]

    class Meta:
        db_table = "users"

    def __str__(self) -> str:
        identifier = self.email or self.phone_number
        return f"{self.full_name} ({identifier})"


class OrganizerProfile(models.Model):
    """Profil légal et coordonnées de versement des promoteurs d'événements."""

    class KycStatus(models.TextChoices):
        PENDING = "PENDING", "En attente"
        APPROVED = "APPROVED", "Approuvé"
        REJECTED = "REJECTED", "Rejeté"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name="organizer_profile")
    company_name = models.CharField(max_length=200)
    rccm_number = models.CharField(max_length=100)
    kyc_status = models.CharField(max_length=20, choices=KycStatus.choices, default=KycStatus.PENDING)
    payout_phone = models.CharField(max_length=20)
    bank_details = models.JSONField(default=dict, blank=True)

    class Meta:
        db_table = "organizer_profiles"

    def __str__(self) -> str:
        return f"{self.company_name} ({self.kyc_status})"


class OtpVerification(models.Model):
    """Code OTP à 6 chiffres (haché SHA-256) pour l'authentification par SMS ou WhatsApp."""

    class Channel(models.TextChoices):
        SMS = "SMS", "SMS"
        WHATSAPP = "WHATSAPP", "WhatsApp"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    phone_number = models.CharField(max_length=20, db_index=True)
    channel = models.CharField(max_length=15, choices=Channel.choices, default=Channel.SMS)
    code_hash = models.CharField(max_length=64, help_text="Empreinte SHA-256 du code OTP")
    attempts = models.PositiveSmallIntegerField(default=0)
    is_used = models.BooleanField(default=False)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "otp_verifications"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"OTP {self.phone_number} ({self.channel}) - used={self.is_used}"
