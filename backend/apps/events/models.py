import uuid
from django.db import models
from django.db.models import F, Q
from apps.users.models import OrganizerProfile


class Event(models.Model):
    """Représente un événement (Concert, Sport, Conférence, Cinéma)."""

    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Brouillon"
        PUBLISHED = "PUBLISHED", "Publié"
        CANCELLED = "CANCELLED", "Annulé"
        COMPLETED = "COMPLETED", "Terminé"

    class City(models.TextChoices):
        KINSHASA = "KINSHASA", "Kinshasa"
        LUBUMBASHI = "LUBUMBASHI", "Lubumbashi"
        GOMA = "GOMA", "Goma"
        BUKAVU = "BUKAVU", "Bukavu"
        KOLWEZI = "KOLWEZI", "Kolwezi"
        KISANGANI = "KISANGANI", "Kisangani"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organizer = models.ForeignKey(OrganizerProfile, on_delete=models.CASCADE, related_name="events")
    title = models.CharField(max_length=255)
    slug = models.SlugField(max_length=255, unique=True)
    image = models.ImageField(upload_to="events/images/", null=True, blank=True, help_text="Affiche de l'événement")
    category = models.CharField(max_length=100)
    city = models.CharField(max_length=20, choices=City.choices, default=City.KINSHASA)
    venue_name = models.CharField(max_length=100, help_text="Lieu de l'événement")
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    start_at = models.DateTimeField()
    end_at = models.DateTimeField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)

    class Meta:
        db_table = "events"

    def __str__(self) -> str:
        return f"{self.title} ({self.city})"


class TicketTier(models.Model):
    """Catégorie tarifaire d'un événement avec double devise (USD/CDF) et contrôle de stock."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="ticket_tiers")
    name = models.CharField(max_length=100, help_text="Ex: Standard, VIP, VVIP, Loge")
    price_usd = models.DecimalField(max_digits=10, decimal_places=2)
    price_cdf = models.DecimalField(max_digits=14, decimal_places=2)
    total_quantity = models.PositiveIntegerField()
    sold_quantity = models.PositiveIntegerField(default=0)
    reserved_quantity = models.PositiveIntegerField(default=0)
    max_per_order = models.PositiveIntegerField(default=10)

    class Meta:
        db_table = "ticket_tiers"
        constraints = [
            models.CheckConstraint(
                condition=Q(sold_quantity__lte=F("total_quantity") - F("reserved_quantity")),
                name="sold_plus_reserved_lte_total_quantity",
            )
        ]

    @property
    def available_quantity(self) -> int:
        return max(0, self.total_quantity - self.sold_quantity - self.reserved_quantity)

    def __str__(self) -> str:
        return f"{self.event.title} - {self.name}"
