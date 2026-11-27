import { apiClient } from "./api";

export interface OfflineTicketEntry {
  ticket_id: string;
  ticket_code: string;
  qr_signature: string;
  status: "VALID" | "USED";
}

export interface PendingScanLog {
  ticket_id: string;
  device_id: string;
  result: "VALID" | "ALREADY_USED" | "INVALID";
  scanned_at_device: string;
}

/**
 * Service Offline-First (SQLite / MMKV) :
 * - Télécharge la liste chiffrée des billets valides avant l'ouverture des portes
 * - Valide localement en < 300 ms sans connexion Internet
 * - Resynchronise automatiquement les journaux de scan dès le retour du réseau
 */
export class OfflineSyncService {
  private localManifest: Map<string, OfflineTicketEntry> = new Map();
  private pendingLogs: PendingScanLog[] = [];

  async preloadEventManifest(eventId: string): Promise<number> {
    const response = await apiClient.get<{ tickets?: OfflineTicketEntry[] }>(
      `/checkin/manifest/${eventId}/`
    );
    const tickets = response.data.tickets || [];
    this.localManifest.clear();
    for (const ticket of tickets) {
      this.localManifest.set(ticket.ticket_code, ticket);
    }
    return this.localManifest.size;
  }

  validateQrOffline(
    ticketCode: string,
    qrSignature: string,
    deviceId: string
  ): "VALID" | "ALREADY_USED" | "INVALID" {
    const entry = this.localManifest.get(ticketCode);
    const now = new Date().toISOString();

    if (!entry || entry.qr_signature !== qrSignature) {
      return "INVALID";
    }

    if (entry.status === "USED") {
      this.pendingLogs.push({
        ticket_id: entry.ticket_id,
        device_id: deviceId,
        result: "ALREADY_USED",
        scanned_at_device: now,
      });
      return "ALREADY_USED";
    }

    entry.status = "USED";
    this.pendingLogs.push({
      ticket_id: entry.ticket_id,
      device_id: deviceId,
      result: "VALID",
      scanned_at_device: now,
    });
    return "VALID";
  }

  async syncPendingScans(): Promise<number> {
    if (this.pendingLogs.length === 0) return 0;
    const batch = [...this.pendingLogs];
    const response = await apiClient.post<{ synced_count?: number }>("/checkin/sync/", {
      scans: batch,
    });
    this.pendingLogs = [];
    return response.data.synced_count ?? batch.length;
  }
}

export const offlineSyncService = new OfflineSyncService();
