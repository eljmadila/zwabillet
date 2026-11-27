from rest_framework import serializers
from .models import Order, Ticket


class TicketSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ticket
        fields = [
            "id",
            "order",
            "tier",
            "owner",
            "ticket_code",
            "qr_signature",
            "status",
            "scanned_at",
            "scanned_by",
        ]


class OrderSerializer(serializers.ModelSerializer):
    tickets = TicketSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = [
            "id",
            "order_reference",
            "buyer",
            "event",
            "currency",
            "total_amount",
            "status",
            "expires_at",
            "tickets",
        ]
