from django.urls import path
from .views import BuyerOrderListCreateView, BuyerWalletTicketListView

urlpatterns = [
    path("", BuyerOrderListCreateView.as_view(), name="order-list-create"),
    path("wallet/", BuyerWalletTicketListView.as_view(), name="buyer-wallet"),
]
