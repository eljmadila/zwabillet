from django.contrib import admin
from .models import Order, Ticket


class TicketInline(admin.TabularInline):
    model = Ticket
    extra = 0
    readonly_fields = ("id", "ticket_code", "qr_signature", "scanned_at", "scanned_by")


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ("order_reference", "buyer", "event", "total_amount", "currency", "status", "expires_at", "created_at")
    list_filter = ("status", "currency", "created_at")
    search_fields = ("order_reference", "buyer__phone_number", "buyer__full_name", "event__title")
    readonly_fields = ("id", "created_at")
    inlines = [TicketInline]


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):
    list_display = ("ticket_code", "order", "tier", "owner", "status", "scanned_at", "scanned_by")
    list_filter = ("status",)
    search_fields = ("ticket_code", "owner__phone_number", "owner__full_name", "order__order_reference")
    readonly_fields = ("id", "qr_signature")
