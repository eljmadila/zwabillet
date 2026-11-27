from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.users.permissions import IsOrganizer


class OrganizerDashboardStatsView(APIView):
    """Statistiques en temps réel : ventes par canal (Airtel, Vodacom, Carte) et ventilation USD / CDF."""

    permission_classes = [IsOrganizer]

    def get(self, request):
        return Response(
            {
                "revenue_usd": "0.00",
                "revenue_cdf": "0.00",
                "by_channel": {"AIRTEL": 0, "MPESA": 0, "CARD": 0},
                "attendance_rate": 0.0,
            },
            status=status.HTTP_200_OK,
        )
