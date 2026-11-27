import re
from django.conf import settings
from django.contrib.auth import authenticate
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken
from .models import OrganizerProfile, OtpVerification, User, UserManager
from .services import create_and_send_otp, verify_otp_code

PHONE_REGEX = re.compile(r"^\+?[1-9]\d{7,14}$")


def get_tokens_for_user(user: User) -> dict:
    refresh = RefreshToken.for_user(user)
    refresh["role"] = user.role
    refresh["full_name"] = user.full_name
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
        "user": UserSerializer(user).data,
    }


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "phone_number", "email", "full_name", "role", "is_verified", "created_at"]
        read_only_fields = ["id", "role", "is_verified", "created_at"]


class RequestOtpSerializer(serializers.Serializer):
    """Demande d'envoi d'un code OTP par SMS ou WhatsApp (+243...)."""

    phone_number = serializers.CharField(max_length=20)
    channel = serializers.ChoiceField(
        choices=OtpVerification.Channel.choices,
        default=OtpVerification.Channel.SMS,
    )

    def validate_phone_number(self, value: str) -> str:
        normalized = UserManager.normalize_phone(value)
        if not PHONE_REGEX.match(normalized):
            raise serializers.ValidationError(
                "Format de numéro invalide. Utilisez le format congolais (+243...) ou international."
            )
        return normalized

    def create(self, validated_data):
        phone_number = validated_data["phone_number"]
        channel = validated_data["channel"]
        try:
            otp_record, raw_code = create_and_send_otp(phone_number, channel=channel)
        except ValueError as exc:
            raise serializers.ValidationError({"detail": str(exc)})

        result = {
            "detail": f"Code OTP envoyé par {channel} au {phone_number}.",
            "phone_number": phone_number,
            "channel": channel,
            "expires_at": otp_record.expires_at,
        }
        if settings.DEBUG:
            result["debug_otp"] = raw_code
        return result


class VerifyOtpSerializer(serializers.Serializer):
    """Vérification du code OTP et connexion/inscription automatique avec émission JWT."""

    phone_number = serializers.CharField(max_length=20)
    code = serializers.RegexField(r"^\d{6}$", error_messages={"invalid": "Le code OTP doit contenir 6 chiffres."})
    full_name = serializers.CharField(max_length=150, required=False, allow_blank=True)

    def validate(self, attrs):
        raw_phone = attrs["phone_number"]
        code = attrs["code"]
        full_name = attrs.get("full_name", "").strip()

        try:
            normalized_phone = verify_otp_code(raw_phone, code)
        except ValueError as exc:
            raise serializers.ValidationError({"detail": str(exc)})

        user = User.objects.filter(phone_number=normalized_phone).first()
        is_new_user = False

        if not user:
            is_new_user = True
            default_name = full_name or f"Acheteur {normalized_phone[-4:]}"
            user = User.objects.create_user(
                phone_number=normalized_phone,
                full_name=default_name,
                is_verified=True,
                role=User.Role.BUYER,
            )
        else:
            updated_fields = []
            if not user.is_verified:
                user.is_verified = True
                updated_fields.append("is_verified")
            if full_name and not user.full_name:
                user.full_name = full_name
                updated_fields.append("full_name")
            if updated_fields:
                user.save(update_fields=updated_fields)

        if not user.is_active:
            raise serializers.ValidationError({"detail": "Ce compte utilisateur est désactivé."})

        tokens = get_tokens_for_user(user)
        tokens["is_new_user"] = is_new_user
        return tokens


class EmailPasswordRegisterSerializer(serializers.Serializer):
    """Inscription par adresse e-mail et mot de passe (avec numéro de téléphone optionnel)."""

    email = serializers.EmailField()
    full_name = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True, min_length=8)
    phone_number = serializers.CharField(max_length=20, required=False, allow_blank=True, allow_null=True)

    def validate_email(self, value: str) -> str:
        email = value.strip().lower()
        if User.objects.filter(email__iexact=email).exists():
            raise serializers.ValidationError("Un compte avec cette adresse e-mail existe déjà.")
        return email

    def validate_phone_number(self, value: str | None) -> str | None:
        if not value:
            return None
        normalized = UserManager.normalize_phone(value)
        if not PHONE_REGEX.match(normalized):
            raise serializers.ValidationError("Format de numéro de téléphone invalide.")
        if User.objects.filter(phone_number=normalized).exists():
            raise serializers.ValidationError("Ce numéro de téléphone est déjà associé à un compte.")
        return normalized

    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data["email"],
            full_name=validated_data["full_name"],
            password=validated_data["password"],
            phone_number=validated_data.get("phone_number") or None,
            is_verified=True,
        )
        return get_tokens_for_user(user)


class EmailPasswordLoginSerializer(serializers.Serializer):
    """Connexion par adresse e-mail (ou téléphone) et mot de passe."""

    email = serializers.CharField(help_text="Adresse e-mail ou numéro de téléphone")
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        identifier = attrs.get("email")
        password = attrs.get("password")

        user = authenticate(
            request=self.context.get("request"),
            username=identifier,
            password=password,
        )
        if not user:
            raise serializers.ValidationError({"detail": "Identifiants (e-mail/téléphone ou mot de passe) incorrects."})
        if not user.is_active:
            raise serializers.ValidationError({"detail": "Ce compte utilisateur est désactivé."})

        return get_tokens_for_user(user)


class OrganizerProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrganizerProfile
        fields = ["id", "user", "company_name", "rccm_number", "kyc_status", "payout_phone", "bank_details"]
        read_only_fields = ["id", "user", "kyc_status"]


class KycStatusUpdateSerializer(serializers.ModelSerializer):
    """Validation ou rejet KYC d'un organisateur par un administrateur de la plateforme."""

    class Meta:
        model = OrganizerProfile
        fields = ["id", "company_name", "rccm_number", "kyc_status"]
        read_only_fields = ["id", "company_name", "rccm_number"]

    def update(self, instance, validated_data):
        new_status = validated_data.get("kyc_status", instance.kyc_status)
        instance.kyc_status = new_status
        instance.save(update_fields=["kyc_status"])

        if new_status == OrganizerProfile.KycStatus.APPROVED and instance.user.role == User.Role.BUYER:
            instance.user.role = User.Role.ORGANIZER
            instance.user.save(update_fields=["role"])
        return instance


class ScannerAgentCreateSerializer(serializers.Serializer):
    """Création d'un compte d'agent de contrôle (SCANNER) par un organisateur."""

    full_name = serializers.CharField(max_length=150)
    phone_number = serializers.CharField(max_length=20, required=False, allow_blank=True, allow_null=True)
    email = serializers.EmailField(required=False, allow_blank=True, allow_null=True)
    password = serializers.CharField(write_only=True, min_length=6)

    def validate(self, attrs):
        phone = attrs.get("phone_number")
        email = attrs.get("email")
        if not phone and not email:
            raise serializers.ValidationError("Un numéro de téléphone ou une adresse e-mail est requis pour l'agent.")
        if phone:
            normalized = UserManager.normalize_phone(phone)
            if not PHONE_REGEX.match(normalized):
                raise serializers.ValidationError({"phone_number": "Format de numéro invalide."})
            if User.objects.filter(phone_number=normalized).exists():
                raise serializers.ValidationError({"phone_number": "Ce numéro est déjà utilisé."})
            attrs["phone_number"] = normalized
        if email:
            email = email.strip().lower()
            if User.objects.filter(email__iexact=email).exists():
                raise serializers.ValidationError({"email": "Cet e-mail est déjà utilisé."})
            attrs["email"] = email
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(
            email=validated_data.get("email") or None,
            phone_number=validated_data.get("phone_number") or None,
            full_name=validated_data["full_name"],
            password=validated_data["password"],
            role=User.Role.SCANNER,
            is_verified=True,
        )
