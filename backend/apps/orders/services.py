import hashlib
import hmac
from django.conf import settings


def sign_ticket_qr(ticket_id: str, ticket_code: str, owner_id: str) -> str:
    """Génère la signature cryptographique HMAC-SHA256 pour un QR Code billet."""
    payload = f"{ticket_id}:{ticket_code}:{owner_id}".encode("utf-8")
    secret = settings.QR_HMAC_SECRET.encode("utf-8")
    return hmac.new(secret, payload, hashlib.sha256).hexdigest()
