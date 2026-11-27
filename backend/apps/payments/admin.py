from django.contrib import admin
from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ("provider_tx_id", "order", "provider", "payer_phone_or_mask", "amount", "currency", "status", "created_at")
    list_filter = ("provider", "status", "currency", "created_at")
    search_fields = ("provider_tx_id", "payer_phone_or_mask", "order__order_reference")
    readonly_fields = ("id", "created_at")
