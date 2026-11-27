from rest_framework import generics, permissions
from .models import Event
from .serializers import EventSerializer


class PublicEventListView(generics.ListAPIView):
    """Catalogue public des événements filtrable par ville et catégorie."""

    permission_classes = [permissions.AllowAny]
    serializer_class = EventSerializer

    def get_queryset(self):
        qs = Event.objects.filter(status=Event.Status.PUBLISHED).prefetch_related("ticket_tiers")
        city = self.request.query_params.get("city")
        category = self.request.query_params.get("category")
        if city:
            qs = qs.filter(city__iexact=city)
        if category:
            qs = qs.filter(category__iexact=category)
        return qs


class PublicEventDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = EventSerializer
    queryset = Event.objects.filter(status=Event.Status.PUBLISHED).prefetch_related("ticket_tiers")
    lookup_field = "slug"
