from django.test import TestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient
from .models import OtpVerification, User


class AuthenticationTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    @override_settings(DEBUG=True)
    def test_otp_request_and_verify_creates_buyer_and_returns_jwt(self):
        # 1. Request OTP with local Congolese number 0970001122 -> normalized to +243970001122
        req_res = self.client.post(
            reverse("otp-request"),
            {"phone_number": "0970001122", "channel": "SMS"},
            format="json",
        )
        self.assertEqual(req_res.status_code, status.HTTP_200_OK)
        self.assertEqual(req_res.data["phone_number"], "+243970001122")
        code = req_res.data["debug_otp"]

        # 2. Verify OTP -> creates user and returns JWT access & refresh
        ver_res = self.client.post(
            reverse("otp-verify"),
            {"phone_number": "+243970001122", "code": code, "full_name": "Jean Mukendi"},
            format="json",
        )
        self.assertEqual(ver_res.status_code, status.HTTP_200_OK)
        self.assertIn("access", ver_res.data)
        self.assertIn("refresh", ver_res.data)
        self.assertTrue(ver_res.data["is_new_user"])
        self.assertEqual(ver_res.data["user"]["phone_number"], "+243970001122")
        self.assertEqual(ver_res.data["user"]["full_name"], "Jean Mukendi")

        # 3. Access /api/users/me/ with the issued JWT access token
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {ver_res.data['access']}")
        me_res = self.client.get(reverse("current-user-profile"))
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data["phone_number"], "+243970001122")

    def test_invalid_otp_increments_attempts_and_rejects(self):
        req_res = self.client.post(
            reverse("otp-request"),
            {"phone_number": "+243812345678", "channel": "WHATSAPP"},
            format="json",
        )
        self.assertEqual(req_res.status_code, status.HTTP_200_OK)

        bad_res = self.client.post(
            reverse("otp-verify"),
            {"phone_number": "+243812345678", "code": "000000"},
            format="json",
        )
        self.assertEqual(bad_res.status_code, status.HTTP_400_BAD_REQUEST)
        otp_record = OtpVerification.objects.get(phone_number="+243812345678")
        self.assertEqual(otp_record.attempts, 1)
        self.assertFalse(otp_record.is_used)

    def test_email_password_register_and_login(self):
        reg_res = self.client.post(
            reverse("email-password-register"),
            {
                "email": "admin.kenya@zwabillet.cd",
                "full_name": "Elyamine Admin",
                "password": "StrongPassword123!",
            },
            format="json",
        )
        self.assertEqual(reg_res.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", reg_res.data)

        login_res = self.client.post(
            reverse("email-password-login"),
            {
                "email": "admin.kenya@zwabillet.cd",
                "password": "StrongPassword123!",
            },
            format="json",
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        self.assertIn("access", login_res.data)
        self.assertEqual(login_res.data["user"]["email"], "admin.kenya@zwabillet.cd")

    def test_rbac_permissions_across_buyer_scanner_organizer_admin(self):
        buyer = User.objects.create_user(phone_number="+243971111111", full_name="Acheteur", role=User.Role.BUYER)
        scanner = User.objects.create_user(phone_number="+243972222222", full_name="Scanner", role=User.Role.SCANNER)
        admin_user = User.objects.create_superuser(
            email="superadmin@zwabillet.cd",
            full_name="Super Admin",
            password="AdminPassword123!",
        )

        # 1. BUYER cannot access organizer analytics or scanner sync
        self.client.force_authenticate(user=buyer)
        self.assertEqual(
            self.client.get(reverse("organizer-summary")).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.post(reverse("offline-scan-sync"), {"scans": []}, format="json").status_code,
            status.HTTP_403_FORBIDDEN,
        )

        # 2. BUYER submits KYC OrganizerProfile
        kyc_res = self.client.post(
            reverse("organizer-profile-me"),
            {
                "company_name": "KinEvents SARL",
                "rccm_number": "CD/KIN/RCCM/26-B-001",
                "payout_phone": "+243971111111",
            },
            format="json",
        )
        self.assertEqual(kyc_res.status_code, status.HTTP_201_CREATED)
        profile_id = kyc_res.data["id"]

        # 3. SCANNER can sync offline scans, but cannot access organizer dashboard or approve KYC
        self.client.force_authenticate(user=scanner)
        self.assertEqual(
            self.client.post(reverse("offline-scan-sync"), {"scans": []}, format="json").status_code,
            status.HTTP_200_OK,
        )
        self.assertEqual(
            self.client.get(reverse("organizer-summary")).status_code,
            status.HTTP_403_FORBIDDEN,
        )
        self.assertEqual(
            self.client.patch(
                reverse("admin-kyc-approval", args=[profile_id]),
                {"kyc_status": "APPROVED"},
                format="json",
            ).status_code,
            status.HTTP_403_FORBIDDEN,
        )

        # 4. ADMIN approves KYC -> promotes buyer to ORGANIZER
        self.client.force_authenticate(user=admin_user)
        approve_res = self.client.patch(
            reverse("admin-kyc-approval", args=[profile_id]),
            {"kyc_status": "APPROVED"},
            format="json",
        )
        self.assertEqual(approve_res.status_code, status.HTTP_200_OK)
        buyer.refresh_from_db()
        self.assertEqual(buyer.role, User.Role.ORGANIZER)

        # 5. Now promoted ORGANIZER can access organizer analytics and create a SCANNER agent
        self.client.force_authenticate(user=buyer)
        self.assertEqual(
            self.client.get(reverse("organizer-summary")).status_code,
            status.HTTP_200_OK,
        )
        create_scanner_res = self.client.post(
            reverse("organizer-scanners"),
            {
                "full_name": "Agent Porte A",
                "phone_number": "0819998877",
                "password": "ScannerPass123!",
            },
            format="json",
        )
        self.assertEqual(create_scanner_res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_scanner_res.data["role"], User.Role.SCANNER)
