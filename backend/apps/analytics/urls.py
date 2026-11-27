from django.urls import path
from .views import OrganizerDashboardStatsView

urlpatterns = [
    path("organizer/summary/", OrganizerDashboardStatsView.as_view(), name="organizer-summary"),
]
