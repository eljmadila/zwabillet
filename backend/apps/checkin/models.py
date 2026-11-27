import uuid
from django.db import models
from apps.orders.models import Ticket
from apps.users.models import User


class ScanLog(models.Model):
    """Journal d'audit des passages aux portes et réconciliation des scans hors-ligne."""

    class Result(models.TextChoices):
        VALID = "VALID", "Valide"
        ALREADY_USED = "ALREADY_USED", "Déjà scanné"
        INVALID = "INVALID", "Invalide / Faux"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    ticket = models.ForeignKey(Ticket, on_delete=models.CASCADE, related_name="scan_logs")
    scanner = models.ForeignKey(User, on_delete=models.PROTECT, related_name="scan_logs")
    device_id = models.CharField(max_length=120)
    result = models.CharField(max_length=20, choices=Result.choices)
    scanned_at_device = models.DateTimeField()
    synced_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "scan_logs"

    def __str__(self) -> str:
        return f"{self.ticket.ticket_code} - {self.result} ({self.scanned_at_device})"
