from rest_framework import serializers
from .models import Payment


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            "id",
            "order",
            "provider",
            "provider_tx_id",
            "payer_phone_or_mask",
            "amount",
            "currency",
            "status",
            "created_at",
        ]
        read_only_fields = ["id", "provider_tx_id", "status", "created_at"]
