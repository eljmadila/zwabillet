from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView


class InitiatePaymentView(APIView):
    """Déclenche un paiement Mobile Money (USSD Push Airtel / M-Pesa) ou intent Carte."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        provider = request.data.get("provider")
        order_id = request.data.get("order_id")
        return Response(
            {"detail": f"Paiement {provider} initié pour la commande {order_id}"},
            status=status.HTTP_202_ACCEPTED,
        )


class AirtelWebhookView(APIView):
    """Callback /api/payments/webhooks/airtel/ pour Airtel Money Africa API."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        return Response({"status": "received"}, status=status.HTTP_200_OK)


class MpesaWebhookView(APIView):
    """Callback /api/payments/webhooks/mpesa/ pour Vodacom M-Pesa OpenAPI."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        return Response({"status": "received"}, status=status.HTTP_200_OK)


class CardWebhookView(APIView):
    """Callback /api/payments/webhooks/card/ pour Flutterwave / Stripe (verif-hash)."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        return Response({"status": "received"}, status=status.HTTP_200_OK)
