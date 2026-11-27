# Suivi des Milestones & Fonctionnalités — ZwaBillet RDC

Ce document sert de tableau de bord d'avancement du projet **ZwaBillet RDC** basé sur la Roadmap de 12 semaines du cahier des charges. Il est mis à jour à chaque fonctionnalité terminée.

## Tableau de Bord Global

| Milestone | Semaine | Phase | Statut | Progression |
| :--- | :--- | :--- | :--- | :--- |
| **M1** | Semaine 1 | Fondations, Architecture & Authentification | 🟢 Terminé | 9 / 9 |
| **M2** | Semaine 2 | Noyau Événements & Stocks | 🟡 En cours | 3 / 6 |
| **M3** | Semaine 3 | Intégration Airtel Money & M-Pesa | ⚪ À faire | 0 / 5 |
| **M4** | Semaine 4 | Cartes Bancaires & Tunnel d'Achat | 🟡 En cours | 2 / 5 |
| **M5** | Semaine 5 | Génération de Billets & Notifications | 🟡 En cours | 2 / 5 |
| **M6** | Semaine 6 | Espace Organisateur & Back-Office (Web Next.js) | 🟡 En cours | 5 / 6 |
| **M7** | Semaine 7 | App Mobile Acheteur (iOS & Android) | 🟡 En cours | 6 / 7 |
| **M8** | Semaine 8 | Module Scanner & Mode Offline | 🟡 En cours | 1 / 5 |
| **M9** | Semaine 9 | Transfert de Billets & Rapports | 🟡 En cours | 1 / 5 |
| **M10** | Semaine 10 | Tests de Charge & Sécurité | ⚪ À faire | 0 / 4 |
| **M11** | Semaine 11 | Passage en Production Opérateurs | ⚪ À faire | 0 / 3 |
| **M12** | Semaine 12 | Déploiement & Publication Stores | ⚪ À faire | 0 / 4 |

---

## Détail des Fonctionnalités par Milestone

### Semaine 1 — M1 : Fondations, Architecture & Authentification
- [x] Initialisation de l'arborescence Monorepo (`backend/`, `web/`, `mobile/`)
- [x] Configuration Django (`base.py`, `dev.py`, `prod.py`), PostgreSQL/SQLite, Redis & Celery
- [x] Modélisation complète de la base de données (9 tables : `users`, `organizer_profiles`, `otp_verifications`, `events`, `ticket_tiers`, `orders`, `payments`, `tickets`, `scan_logs`)
- [x] Création des interfaces TypeScript (`web/types/index.ts`) alignées sur les modèles Django
- [x] Gestionnaire d'utilisateur personnalisé (`UserManager`), migrations initiales et configuration `admin.py` (avec connexion Admin par Email + Mot de passe)
- [x] Authentification Backend complète JWT + génération/vérification réelle du code OTP téléphone (`+243...`) via SMS/WhatsApp (Africa's Talking / Twilio) ou Email/Mot de passe
- [x] Permissions et contrôle d'accès par rôle (RBAC : `BUYER`, `ORGANIZER`, `SCANNER`, `ADMIN`) + tests unitaires (`Ran 4 tests — OK`)
- [x] Identité visuelle Noir & Blanc inspirée de Calvin Klein : Logo (`zB` / `ZWABILLET`), composant `<Logo />` et `favicon.ico` multi-résolution
- [x] Interfaces d'authentification Web (`web/app/(auth)/login` & `register` + cookies `HttpOnly` `/api/auth`) et Mobile (`OtpLoginScreen.tsx` & `RegisterScreen.tsx`) connectées au backend Django JWT

---

### Semaine 2 — M2 : Noyau Événements & Stocks
- [x] Modèles `Event` (avec `City.TextChoices` : Kinshasa, Lubumbashi, Goma, Bukavu, Kolwezi, Kisangani + colonne `image` avec `Pillow`) et `TicketTier` (double devise `USD` / `CDF` + contrainte SQL `sold_quantity + reserved_quantity <= total_quantity`)
- [x] Endpoints publics de lecture et filtrage des événements (`PublicEventListView`, `PublicEventDetailView`)
- [x] Interface Web Next.js du catalogue public (`/`) et page détail événement (`/events/[slug]`) avec filtres par ville/catégorie, bascule `CDF`/`USD` et affiches Unsplash
- [ ] Endpoints CRUD complets des événements et catégories de billets pour les organisateurs + connexion API du catalogue Web
- [ ] Moteur Backend de réservation temporaire (verrouillage panier pendant **10 minutes**) avec verrous atomiques (`select_for_update()` + compteurs Redis)
- [ ] Tâche périodique Celery d'expiration automatique des commandes `PENDING` dépassant 10 minutes et libération du stock réservé

---

### Semaine 3 — M3 : Intégration Airtel Money & M-Pesa
- [ ] Client API **Airtel Money RDC** (OAuth2 `Client_ID`/`Client_Secret`, initiation USSD Push `POST /merchant/v1/payments/` en `USD` ou `CDF`)
- [ ] Client API **Vodacom M-Pesa RDC** (Chiffrement RSA de la clé API pour `SessionID`, appel C2B Single Stage Payment en `USD` ou `CDF`)
- [ ] Endpoint Webhook sécurisé Airtel (`/api/payments/webhooks/airtel/`) avec vérification de signature et idempotence
- [ ] Endpoint Webhook sécurisé M-Pesa (`/api/payments/webhooks/mpesa/`) avec validation `ThirdPartyConversationID` et idempotence
- [ ] Tâches asynchrones Celery de vérification par polling en secours et réconciliation des transactions

---

### Semaine 4 — M4 : Cartes Bancaires & Tunnel d'Achat
- [x] Interface Web Next.js du tunnel d'achat (`/checkout`) avec chronomètre 10 minutes et sélection `CDF`/`USD` + `Airtel Money` / `Vodacom M-Pesa` / `Carte Bancaire`
- [x] Interface d'attente interactive de validation PIN USSD Push sur Web (`/checkout`) et Mobile (`MobileCheckoutScreen.tsx`)
- [ ] Intégration passerelle **Cartes Bancaires** (Flutterwave API v3 / Stripe 3D Secure) pour paiement en `USD`
- [ ] Endpoint Webhook signé Cartes (`/api/payments/webhooks/card/` avec vérification `verif-hash`)
- [ ] Connexion du tunnel d'achat Web & Mobile aux endpoints Backend `/api/orders/` et `/api/payments/initiate/` (polling / WebSocket temps réel)

---

### Semaine 5 — M5 : Génération de Billets & Notifications
- [x] Service de signature cryptographique `HMAC-SHA256` pour les QR Codes (`sign_ticket_qr`)
- [x] Pages Web de confirmation de commande (`/orders/[id]/confirmation`) et portefeuille acheteur (`/tickets`) avec rendu QR Code et impression PDF
- [ ] Génération Backend automatique des billets individuels (`Ticket`) et images QR Code dès confirmation du paiement
- [ ] Génération Backend automatique des billets au format **PDF** téléchargeable (`reportlab`)
- [ ] Envoi multicanal automatique des billets via Celery : Email + SMS / WhatsApp (Africa's Talking / Twilio)

---

### Semaine 6 — M6 : Espace Organisateur & Back-Office (Web Next.js)
- [x] Layout Dashboard (`/dashboard`) et interface organisateur de création/gestion d'événements (`/dashboard/events`, `/dashboard/events/new`, `/dashboard/events/[id]`)
- [x] Constructeur dynamique des paliers tarifaires (`Standard`, `VIP`, `VVIP`, `Loge` en `USD` & `CDF`), quotas, plafonds par acheteur et codes promotionnels
- [x] Tableau de bord financier (`/dashboard` & `/dashboard/finance`) : ventes par canal (`Airtel`, `M-Pesa`, `Carte`), revenus ventilés `USD` et `CDF`, taux de remplissage
- [x] Interface et API Backend (`/api/users/organizer/scanners/`) de création des comptes temporaires d'agents de contrôle (`SCANNER`)
- [x] Interfaces et API Backend (`/api/users/organizer/profile/` & `/api/users/admin/kyc/<id>/`) de soumission et validation **KYC** des organisateurs (`/dashboard/kyc` & `/dashboard/admin/kyc`) + gestion des commissions (`/dashboard/admin/payouts`)
- [ ] Connexion complète des pages `/dashboard/*` aux endpoints REST Django (`events`, `analytics`, `users`)

---

### Semaine 7 — M7 : App Mobile Acheteur (iOS & Android)
- [x] Splash Screen Mobile animé (`ZwaBilletSplash.tsx` & `app.json`) avec le logo officiel ZwaBillet centré, animation pulse et icônes natives (`splash-icon.png`, `icon.png`)
- [x] Navigation React Native complète avec barre inférieure à icônes géométriques et libellés (`Catalogue`, `Billets`, `Scanner`, `Compte`) dans `RootNavigator.tsx` + icônes directionnelles `lucide-icons.tsx` (`MoveLeft`, `MoveRight`, `RefreshCw`)
- [x] Écrans d'inscription (`RegisterScreen.tsx`) et connexion (`OtpLoginScreen.tsx`) par numéro congolais (`+243` OTP) ou Email/Mot de passe connectés au backend Django
- [x] Écrans de découverte d'événements (`BuyerHomeScreen.tsx`) avec filtres par ville RDC, affiches Unsplash et sélection des billets en `USD` ou `CDF` (`EventDetailScreen.tsx`)
- [x] Parcours d'achat mobile intégré Airtel Money, Vodacom M-Pesa et Carte Bancaire (`MobileCheckoutScreen.tsx`)
- [x] Portefeuille de billets (**E-Wallet**) hors-ligne (`WalletScreen.tsx` & `TicketQrDetailScreen.tsx`) avec affichage haute luminosité du QR Code signé `HMAC-SHA256`
- [ ] Connexion des écrans Acheteur Mobile aux endpoints REST Django (`events`, `orders`, `payments`) et stockage local SQLite

---

### Semaine 8 — M8 : Module Scanner & Mode Offline
- [x] Écrans mobiles Contrôleur d'Accès : configuration porte & préchargement manifeste (`ScannerManifestScreen.tsx`), scanner caméra avec retour visuel Vert/Rouge `< 300 ms` (`ScannerScreen.tsx`) et journal local de synchronisation (`ScannerHistoryScreen.tsx`)
- [ ] API Backend de génération de la liste cryptée des billets valides d'un événement (`/api/checkin/manifest/<event_id>/`)
- [ ] API Backend de réconciliation par lot des journaux de passage (`/api/checkin/sync/`)
- [ ] Stockage local persistant SQLite / MMKV sur l'application mobile (`offlineSync.ts`) et intégration caméra physique (`expo-camera`)
- [ ] Synchronisation bidirectionnelle automatique en arrière-plan dès le retour de la connexion réseau

---

### Semaine 9 — M9 : Transfert de Billets & Rapports
- [x] Interfaces Web (`/tickets`) et Mobile (`TicketQrDetailScreen.tsx`) de **transfert sécurisé de billet** à un proche (`+243` / e-mail) et interfaces d'export/reversements (`/dashboard/finance` & `/dashboard/admin/payouts`)
- [ ] API Backend de transfert sécurisé de billet avec invalidation de l'ancien QR Code et régénération d'une nouvelle signature `HMAC-SHA256`
- [ ] API Backend d'exportation des rapports comptables et listes de ventes au format **Excel / CSV / PDF**
- [ ] API Backend de gestion et suivi des reversements (**Payouts**) vers les comptes Mobile Money ou bancaires des promoteurs
- [ ] Journal d'audit complet des transferts et opérations financières

---

### Semaine 10 — M10 : Tests de Charge & Sécurité
- [ ] Tests unitaires et d'intégration sur la concurrence d'achat (vérification de l'absence de survente sous forte affluence)
- [ ] Tests de montée en charge (simulation de 500 achats simultanés lors de l'ouverture d'une billetterie)
- [ ] Audit de sécurité : vérification HMAC des QR Codes, protection anti-rejeu des Webhooks de paiement, rotation JWT
- [ ] Tests de résilience hors-ligne du scanner sur appareils Android et iOS (entrées/milieu de gamme et réseau 3G/4G instable)

---

### Semaine 11 — M11 : Passage en Production Opérateurs
- [ ] Validation des dossiers marchands et conformité technique auprès d'Airtel RDC et Vodacom RDC
- [ ] Configuration et validation du compte marchand de production pour les cartes bancaires (Flutterwave / Stripe)
- [ ] Bascule des clés API Sandbox vers Production et exécution de transactions réelles tests en `USD` et `CDF`

---

### Semaine 12 — M12 : Déploiement & Publication Stores
- [ ] Configuration du serveur de production Backend Django + Reverse Proxy Nginx + SSL/TLS 1.3 + workers Celery/Redis
- [ ] Configuration PostgreSQL 16 en production avec sauvegardes automatiques quotidiennes
- [ ] Déploiement du portail Web Next.js (SSR/ISR pour le référencement SEO des événements)
- [ ] Compilation et soumission de l'application mobile React Native sur **Google Play Store** et **Apple App Store**
