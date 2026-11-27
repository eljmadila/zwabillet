from django.urls import path
from .views import (
    AirtelWebhookView,
    CardWebhookView,
    InitiatePaymentView,
    MpesaWebhookView,
)

urlpatterns = [
    path("initiate/", InitiatePaymentView.as_view(), name="payment-initiate"),
    path("webhooks/airtel/", AirtelWebhookView.as_view(), name="webhook-airtel"),
    path("webhooks/mpesa/", MpesaWebhookView.as_view(), name="webhook-mpesa"),
    path("webhooks/card/", CardWebhookView.as_view(), name="webhook-card"),
]
