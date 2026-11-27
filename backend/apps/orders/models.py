import uuid
from django.db import models
from apps.users.models import User
from apps.events.models import Event, TicketTier


class Order(models.Model):
    """Commande regroupant un ou plusieurs billets. Expire après 10 minutes si non payée."""

    class Currency(models.TextChoices):
        USD = "USD", "Dollar Américain"
        CDF = "CDF", "Franc Congolais"

    class Status(models.TextChoices):
        PENDING = "PENDING", "En attente de paiement"
        PAID = "PAID", "Payée"
        EXPIRED = "EXPIRED", "Expirée"
        REFUNDED = "REFUNDED", "Remboursée"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order_reference = models.CharField(max_length=50, unique=True)
    buyer = models.ForeignKey(User, on_delete=models.PROTECT, related_name="orders")
    event = models.ForeignKey(Event, on_delete=models.PROTECT, related_name="orders")
    currency = models.CharField(max_length=3, choices=Currency.choices)
    total_amount = models.DecimalField(max_digits=14, decimal_places=2)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "orders"

    def __str__(self) -> str:
        return f"{self.order_reference} ({self.total_amount} {self.currency})"


class Ticket(models.Model):
    """Billet individuel nominatif ou au porteur avec empreinte HMAC-SHA256."""

    class Status(models.TextChoices):
        VALID = "VALID", "Valide"
        USED = "USED", "Utilisé"
        TRANSFERRED = "TRANSFERRED", "Transféré"
        CANCELLED = "CANCELLED", "Annulé"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="tickets")
    tier = models.ForeignKey(TicketTier, on_delete=models.PROTECT, related_name="tickets")
    owner = models.ForeignKey(User, on_delete=models.PROTECT, related_name="tickets")
    ticket_code = models.CharField(max_length=64, unique=True)
    qr_signature = models.CharField(max_length=64, help_text="Signature HMAC-SHA256")
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.VALID)
    scanned_at = models.DateTimeField(null=True, blank=True)
    scanned_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="scanned_tickets",
    )

    class Meta:
        db_table = "tickets"

    def __str__(self) -> str:
        return f"{self.ticket_code} [{self.status}]"
