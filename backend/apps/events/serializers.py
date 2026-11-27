from rest_framework import serializers
from .models import Event, TicketTier


class TicketTierSerializer(serializers.ModelSerializer):
    available_quantity = serializers.IntegerField(read_only=True)

    class Meta:
        model = TicketTier
        fields = [
            "id",
            "event",
            "name",
            "price_usd",
            "price_cdf",
            "total_quantity",
            "sold_quantity",
            "reserved_quantity",
            "available_quantity",
            "max_per_order",
        ]


class EventSerializer(serializers.ModelSerializer):
    ticket_tiers = TicketTierSerializer(many=True, read_only=True)

    class Meta:
        model = Event
        fields = [
            "id",
            "organizer",
            "title",
            "slug",
            "image",
            "category",
            "city",
            "venue_name",
            "latitude",
            "longitude",
            "start_at",
            "end_at",
            "status",
            "ticket_tiers",
        ]
