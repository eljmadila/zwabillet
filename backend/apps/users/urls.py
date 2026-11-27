from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    AdminKycApprovalView,
    CurrentUserProfileView,
    EmailPasswordLoginView,
    EmailPasswordRegisterView,
    OrganizerProfileMeView,
    OrganizerScannerAgentListCreateView,
    RequestOtpView,
    VerifyOtpView,
)

urlpatterns = [
    path("register/", EmailPasswordRegisterView.as_view(), name="email-password-register"),
    path("login/", EmailPasswordLoginView.as_view(), name="email-password-login"),
    path("otp/request/", RequestOtpView.as_view(), name="otp-request"),
    path("otp/verify/", VerifyOtpView.as_view(), name="otp-verify"),
    path("token/refresh/", TokenRefreshView.as_view(), name="token-refresh"),
    path("me/", CurrentUserProfileView.as_view(), name="current-user-profile"),
    path("organizer/profile/", OrganizerProfileMeView.as_view(), name="organizer-profile-me"),
    path("organizer/scanners/", OrganizerScannerAgentListCreateView.as_view(), name="organizer-scanners"),
    path("admin/kyc/<uuid:pk>/", AdminKycApprovalView.as_view(), name="admin-kyc-approval"),
]
