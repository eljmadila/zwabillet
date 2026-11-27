from django import forms
from django.contrib import admin
from django.contrib.admin.forms import AdminAuthenticationForm
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import OrganizerProfile, OtpVerification, User


class EmailOrPhoneAdminAuthenticationForm(AdminAuthenticationForm):
    """Permet à l'administrateur de se connecter à Django Admin avec son Email + Mot de passe."""

    username = forms.CharField(
        label="Adresse e-mail (ou téléphone)",
        widget=forms.TextInput(attrs={"autofocus": True, "placeholder": "admin@zwabillet.cd"}),
    )


admin.site.login_form = EmailOrPhoneAdminAuthenticationForm
admin.site.site_header = "ZwaBillet RDC — Administration"
admin.site.site_title = "ZwaBillet Admin"


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    ordering = ("-created_at",)
    list_display = ("phone_number", "full_name", "email", "role", "is_verified", "is_active", "is_staff", "created_at")
    list_filter = ("role", "is_verified", "is_active", "is_staff")
    search_fields = ("phone_number", "full_name", "email")
    readonly_fields = ("id", "created_at", "last_login")

    fieldsets = (
        (None, {"fields": ("id", "email", "phone_number", "password")}),
        ("Informations personnelles", {"fields": ("full_name", "role", "is_verified")}),
        ("Permissions", {"fields": ("is_active", "is_staff", "is_superuser", "groups", "user_permissions")}),
        ("Dates importantes", {"fields": ("last_login", "created_at")}),
    )

    add_fieldsets = (
        (
            None,
            {
                "classes": ("wide",),
                "fields": ("email", "phone_number", "full_name", "role", "password1", "password2", "is_verified", "is_staff"),
            },
        ),
    )


@admin.register(OrganizerProfile)
class OrganizerProfileAdmin(admin.ModelAdmin):
    list_display = ("company_name", "rccm_number", "user", "kyc_status", "payout_phone")
    list_filter = ("kyc_status",)
    search_fields = ("company_name", "rccm_number", "user__phone_number", "user__full_name")
    readonly_fields = ("id",)
    actions = ("approve_kyc", "reject_kyc")

    @admin.action(description="Approuver le dossier KYC et promouvoir en ORGANIZER")
    def approve_kyc(self, request, queryset):
        for profile in queryset.select_related("user"):
            profile.kyc_status = OrganizerProfile.KycStatus.APPROVED
            profile.save(update_fields=["kyc_status"])
            if profile.user.role == User.Role.BUYER:
                profile.user.role = User.Role.ORGANIZER
                profile.user.save(update_fields=["role"])

    @admin.action(description="Rejeter le dossier KYC")
    def reject_kyc(self, request, queryset):
        queryset.update(kyc_status=OrganizerProfile.KycStatus.REJECTED)


@admin.register(OtpVerification)
class OtpVerificationAdmin(admin.ModelAdmin):
    list_display = ("phone_number", "channel", "attempts", "is_used", "expires_at", "created_at")
    list_filter = ("channel", "is_used", "created_at")
    search_fields = ("phone_number",)
    readonly_fields = ("id", "code_hash", "created_at")
