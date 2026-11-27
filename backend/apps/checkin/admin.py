from django.contrib import admin
from .models import ScanLog


@admin.register(ScanLog)
class ScanLogAdmin(admin.ModelAdmin):
    list_display = ("ticket", "scanner", "device_id", "result", "scanned_at_device", "synced_at")
    list_filter = ("result", "synced_at")
    search_fields = ("ticket__ticket_code", "scanner__phone_number", "device_id")
    readonly_fields = ("id", "synced_at")
