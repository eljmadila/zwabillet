from django.urls import path
from .views import OfflineManifestDownloadView, OfflineScanSyncView

urlpatterns = [
    path("manifest/<uuid:event_id>/", OfflineManifestDownloadView.as_view(), name="offline-manifest"),
    path("sync/", OfflineScanSyncView.as_view(), name="offline-scan-sync"),
]
