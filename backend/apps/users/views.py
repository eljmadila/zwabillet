from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import OrganizerProfile, User
from .permissions import IsOrganizer, IsPlatformAdmin
from .serializers import (
    EmailPasswordLoginSerializer,
    EmailPasswordRegisterSerializer,
    KycStatusUpdateSerializer,
    OrganizerProfileSerializer,
    RequestOtpSerializer,
    ScannerAgentCreateSerializer,
    UserSerializer,
    VerifyOtpSerializer,
)


class RequestOtpView(APIView):
    """Envoi d'un code OTP à 6 chiffres par SMS ou WhatsApp sur numéro (+243...)."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RequestOtpSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.save()
        return Response(payload, status=status.HTTP_200_OK)


class VerifyOtpView(APIView):
    """Vérification du code OTP et émission des tokens JWT (connexion ou inscription automatique)."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = VerifyOtpSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class EmailPasswordRegisterView(APIView):
    """Inscription par adresse e-mail et mot de passe avec émission directe des tokens JWT."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = EmailPasswordRegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.save()
        return Response(payload, status=status.HTTP_201_CREATED)


class EmailPasswordLoginView(APIView):
    """Connexion par adresse e-mail (ou téléphone) et mot de passe (retourne les tokens JWT)."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = EmailPasswordLoginSerializer(
            data=request.data,
            context={"request": request},
        )
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class CurrentUserProfileView(generics.RetrieveUpdateAPIView):
    """Consultation et mise à jour du profil de l'utilisateur connecté (/api/users/me/)."""

    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user


class OrganizerProfileMeView(APIView):
    """Soumission et consultation du dossier KYC (RCCM, coordonnées de paiement) par un utilisateur."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        profile = getattr(request.user, "organizer_profile", None)
        if not profile:
            return Response({"detail": "Aucun profil organisateur soumis."}, status=status.HTTP_404_NOT_FOUND)
        return Response(OrganizerProfileSerializer(profile).data, status=status.HTTP_200_OK)

    def post(self, request):
        if hasattr(request.user, "organizer_profile"):
            return Response(
                {"detail": "Un profil organisateur existe déjà pour ce compte."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = OrganizerProfileSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        profile = serializer.save(user=request.user)
        return Response(OrganizerProfileSerializer(profile).data, status=status.HTTP_201_CREATED)


class AdminKycApprovalView(generics.UpdateAPIView):
    """Validation ou rejet d'un dossier KYC organisateur par un administrateur (RBAC: ADMIN)."""

    permission_classes = [IsPlatformAdmin]
    serializer_class = KycStatusUpdateSerializer
    queryset = OrganizerProfile.objects.select_related("user").all()


class OrganizerScannerAgentListCreateView(APIView):
    """Gestion et création des comptes d'agents de contrôle (RBAC: ORGANIZER | ADMIN)."""

    permission_classes = [IsOrganizer]

    def get(self, request):
        scanners = User.objects.filter(role=User.Role.SCANNER).order_by("-created_at")
        return Response(UserSerializer(scanners, many=True).data, status=status.HTTP_200_OK)

    def post(self, request):
        serializer = ScannerAgentCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        scanner_user = serializer.save()
        return Response(UserSerializer(scanner_user).data, status=status.HTTP_201_CREATED)
