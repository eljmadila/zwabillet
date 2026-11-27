import hashlib
import hmac
import logging
import os
import secrets
from datetime import timedelta
import requests
from django.conf import settings
from django.utils import timezone
from .models import OtpVerification, UserManager

logger = logging.getLogger(__name__)

OTP_TTL_MINUTES = 5
OTP_MAX_ATTEMPTS = 5
OTP_RESEND_COOLDOWN_SECONDS = 30


def hash_otp_code(phone_number: str, code: str) -> str:
    """Calcule un HMAC-SHA256 du code OTP lié au numéro de téléphone."""
    secret = settings.SECRET_KEY.encode("utf-8")
    payload = f"{phone_number}:{code}".encode("utf-8")
    return hmac.new(secret, payload, hashlib.sha256).hexdigest()


def generate_otp_code() -> str:
    """Génère un code OTP aléatoire cryptographiquement sûr à 6 chiffres."""
    return f"{secrets.randbelow(900000) + 100000:06d}"


def send_otp_message(phone_number: str, code: str, channel: str = "SMS") -> bool:
    """
    Envoie le code OTP par SMS ou WhatsApp via Africa's Talking ou Twilio.
    En mode DEBUG (ou sans clés opérateur), journalise le code dans la console.
    """
    message = (
        f"ZwaBillet RDC : Votre code de vérification est {code}. "
        f"Valable {OTP_TTL_MINUTES} minutes. Ne le partagez avec personne."
    )

    at_api_key = os.environ.get("AFRICASTALKING_API_KEY")
    at_username = os.environ.get("AFRICASTALKING_USERNAME", "sandbox")
    twilio_sid = os.environ.get("TWILIO_ACCOUNT_SID")
    twilio_token = os.environ.get("TWILIO_AUTH_TOKEN")

    if channel == OtpVerification.Channel.SMS and at_api_key:
        try:
            url = (
                "https://api.sandbox.africastalking.com/version1/messaging"
                if at_username == "sandbox"
                else "https://api.africastalking.com/version1/messaging"
            )
            response = requests.post(
                url,
                headers={
                    "ApiKey": at_api_key,
                    "Accept": "application/json",
                },
                data={
                    "username": at_username,
                    "to": phone_number,
                    "message": message,
                },
                timeout=10,
            )
            response.raise_for_status()
            return True
        except requests.RequestException as exc:
            logger.error("Erreur d'envoi SMS Africa's Talking vers %s : %s", phone_number, exc)

    if twilio_sid and twilio_token:
        try:
            from_number = (
                os.environ.get("TWILIO_WHATSAPP_FROM", "whatsapp:+14155238886")
                if channel == OtpVerification.Channel.WHATSAPP
                else os.environ.get("TWILIO_SMS_FROM", "")
            )
            to_number = (
                f"whatsapp:{phone_number}"
                if channel == OtpVerification.Channel.WHATSAPP
                else phone_number
            )
            url = f"https://api.twilio.com/2010-04-01/Accounts/{twilio_sid}/Messages.json"
            response = requests.post(
                url,
                auth=(twilio_sid, twilio_token),
                data={"From": from_number, "To": to_number, "Body": message},
                timeout=10,
            )
            response.raise_for_status()
            return True
        except requests.RequestException as exc:
            logger.error("Erreur d'envoi Twilio (%s) vers %s : %s", channel, phone_number, exc)

    logger.info("[OTP %s] %s -> Code: %s", channel, phone_number, code)
    return True


def create_and_send_otp(raw_phone: str, channel: str = "SMS") -> tuple[OtpVerification, str]:
    """
    Crée une nouvelle entrée OtpVerification (après invalidation des précédentes) et déclenche l'envoi.
    """
    phone_number = UserManager.normalize_phone(raw_phone)
    now = timezone.now()

    recent_otp = (
        OtpVerification.objects.filter(
            phone_number=phone_number,
            is_used=False,
            created_at__gte=now - timedelta(seconds=OTP_RESEND_COOLDOWN_SECONDS),
        )
        .first()
    )
    if recent_otp:
        raise ValueError("Veuillez patienter 30 secondes avant de demander un nouveau code OTP.")

    # Invalide les anciens codes non utilisés pour ce numéro
    OtpVerification.objects.filter(phone_number=phone_number, is_used=False).update(is_used=True)

    code = generate_otp_code()
    otp_record = OtpVerification.objects.create(
        phone_number=phone_number,
        channel=channel,
        code_hash=hash_otp_code(phone_number, code),
        expires_at=now + timedelta(minutes=OTP_TTL_MINUTES),
    )

    send_otp_message(phone_number, code, channel=channel)
    return otp_record, code


def verify_otp_code(raw_phone: str, code: str) -> str:
    """
    Vérifie un code OTP à 6 chiffres avec protection anti-force brute et expiration.
    Retourne le numéro de téléphone normalisé si le code est valide.
    """
    phone_number = UserManager.normalize_phone(raw_phone)
    now = timezone.now()

    otp_record = (
        OtpVerification.objects.filter(
            phone_number=phone_number,
            is_used=False,
        )
        .order_by("-created_at")
        .first()
    )

    if not otp_record:
        raise ValueError("Aucun code OTP actif trouvé pour ce numéro.")

    if otp_record.expires_at < now:
        otp_record.is_used = True
        otp_record.save(update_fields=["is_used"])
        raise ValueError("Ce code OTP a expiré. Veuillez en demander un nouveau.")

    if otp_record.attempts >= OTP_MAX_ATTEMPTS:
        otp_record.is_used = True
        otp_record.save(update_fields=["is_used"])
        raise ValueError("Nombre maximal de tentatives atteint. Veuillez demander un nouveau code.")

    expected_hash = hash_otp_code(phone_number, code.strip())
    if not hmac.compare_digest(otp_record.code_hash, expected_hash):
        otp_record.attempts += 1
        if otp_record.attempts >= OTP_MAX_ATTEMPTS:
            otp_record.is_used = True
        otp_record.save(update_fields=["attempts", "is_used"])
        raise ValueError("Code OTP invalide.")

    otp_record.is_used = True
    otp_record.save(update_fields=["is_used"])
    return phone_number
