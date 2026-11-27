import uuid
from django.db import models
from apps.orders.models import Order


class Payment(models.Model):
    """Trace comptable exacte de chaque tentative de paiement (Airtel, M-Pesa, Carte)."""

    class Provider(models.TextChoices):
        AIRTEL = "AIRTEL", "Airtel Money RDC"
        MPESA = "MPESA", "Vodacom M-Pesa RDC"
        CARD = "CARD", "Carte Bancaire (Visa / Mastercard)"

    class Status(models.TextChoices):
        INITIATED = "INITIATED", "Initié (USSD Push envoyé)"
        SUCCESS = "SUCCESS", "Succès"
        FAILED = "FAILED", "Échec"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.PROTECT, related_name="payments")
    provider = models.CharField(max_length=20, choices=Provider.choices)
    provider_tx_id = models.CharField(max_length=120, unique=True)
    payer_phone_or_mask = models.CharField(max_length=50)
    amount = models.DecimalField(max_digits=14, decimal_places=2)
    currency = models.CharField(max_length=3)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.INITIATED)
    raw_webhook = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "payments"

    def __str__(self) -> str:
        return f"{self.provider} - {self.provider_tx_id} ({self.status})"
