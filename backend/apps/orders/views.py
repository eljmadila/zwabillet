from rest_framework import generics
from apps.users.permissions import IsBuyer
from .models import Order, Ticket
from .serializers import OrderSerializer, TicketSerializer


class BuyerOrderListCreateView(generics.ListCreateAPIView):
    """Création de commande avec verrouillage stock 10 minutes & historique acheteur."""

    permission_classes = [IsBuyer]
    serializer_class = OrderSerializer

    def get_queryset(self):
        return Order.objects.filter(buyer=self.request.user).prefetch_related("tickets")


class BuyerWalletTicketListView(generics.ListAPIView):
    """Portefeuille de billets (E-Wallet) de l'acheteur."""

    permission_classes = [IsBuyer]
    serializer_class = TicketSerializer

    def get_queryset(self):
        return Ticket.objects.filter(owner=self.request.user)
