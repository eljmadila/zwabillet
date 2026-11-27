from rest_framework import serializers
from .models import ScanLog


class ScanLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = ScanLog
        fields = [
            "id",
            "ticket",
            "scanner",
            "device_id",
            "result",
            "scanned_at_device",
            "synced_at",
        ]
        read_only_fields = ["id", "synced_at"]
