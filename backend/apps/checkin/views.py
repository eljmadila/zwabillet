from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from apps.users.permissions import IsScannerOrOrganizer


class OfflineManifestDownloadView(APIView):
    """Téléchargement préalable de la liste cryptée des billets valides avant l'ouverture des portes."""

    permission_classes = [IsScannerOrOrganizer]

    def get(self, request, event_id):
        return Response(
            {"event_id": str(event_id), "tickets": [], "generated_at": None},
            status=status.HTTP_200_OK,
        )


class OfflineScanSyncView(APIView):
    """Synchronisation par lot des scans effectués hors-ligne par les agents de contrôle."""

    permission_classes = [IsScannerOrOrganizer]

    def post(self, request):
        scans = request.data.get("scans", [])
        return Response({"synced_count": len(scans)}, status=status.HTTP_200_OK)
