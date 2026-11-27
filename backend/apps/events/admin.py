from django.contrib import admin
from .models import Event, TicketTier


class TicketTierInline(admin.TabularInline):
    model = TicketTier
    extra = 1
    fields = ("name", "price_usd", "price_cdf", "total_quantity", "sold_quantity", "reserved_quantity", "max_per_order")


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("title", "city", "category", "venue_name", "start_at", "status", "organizer")
    list_filter = ("city", "status", "category")
    search_fields = ("title", "slug", "venue_name", "organizer__company_name")
    prepopulated_fields = {"slug": ("title",)}
    readonly_fields = ("id",)
    inlines = [TicketTierInline]


@admin.register(TicketTier)
class TicketTierAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "event",
        "price_usd",
        "price_cdf",
        "total_quantity",
        "sold_quantity",
        "reserved_quantity",
        "available_quantity",
    )
    list_filter = ("event__city",)
    search_fields = ("name", "event__title")
    readonly_fields = ("id",)
