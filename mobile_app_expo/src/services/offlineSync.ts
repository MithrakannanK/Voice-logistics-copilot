/**
 * Offline Sync Service for Delivery Copilot Mobile App.
 * Handles queuing and automatic retry synchronization of delivery events,
 * barcode scans, and status updates when the driver enters dead zones
 * (such as basements, elevator shafts, or rural transit corridors).
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PendingDeliveryEvent {
  id: string;
  orderId: string;
  eventType: 'DELIVERY_COMPLETED' | 'BARCODE_SCANNED' | 'CUSTOMER_UNREACHABLE' | 'GPS_TELEMETRY';
  payload: Record<string, any>;
  timestamp: string;
  retryCount: number;
}

const QUEUE_STORAGE_KEY = '@delivery_copilot_offline_queue';

class OfflineSyncService {
  private queue: PendingDeliveryEvent[] = [];
  private isSyncing: boolean = false;

  async init(): Promise<void> {
    try {
      const stored = await AsyncStorage.getItem(QUEUE_STORAGE_KEY);
      if (stored) {
        this.queue = JSON.parse(stored);
      }
    } catch (err) {
      console.warn('Failed to load offline sync queue:', err);
    }
  }

  async enqueueEvent(
    orderId: string,
    eventType: PendingDeliveryEvent['eventType'],
    payload: Record<string, any>
  ): Promise<void> {
    const newEvent: PendingDeliveryEvent = {
      id: `evt_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      orderId,
      eventType,
      payload,
      timestamp: new Date().toISOString(),
      retryCount: 0,
    };

    this.queue.push(newEvent);
    await this.persist();
  }

  async getPendingCount(): Promise<number> {
    return this.queue.length;
  }

  async syncQueue(apiDispatchFn: (event: PendingDeliveryEvent) => Promise<boolean>): Promise<{ synced: number; remaining: number }> {
    if (this.isSyncing || this.queue.length === 0) {
      return { synced: 0, remaining: this.queue.length };
    }

    this.isSyncing = true;
    let synced = 0;
    const remainingQueue: PendingDeliveryEvent[] = [];

    for (const evt of this.queue) {
      try {
        const success = await apiDispatchFn(evt);
        if (success) {
          synced++;
        } else {
          evt.retryCount++;
          remainingQueue.push(evt);
        }
      } catch (err) {
        evt.retryCount++;
        remainingQueue.push(evt);
      }
    }

    this.queue = remainingQueue;
    await this.persist();
    this.isSyncing = false;
    return { synced, remaining: this.queue.length };
  }

  private async persist(): Promise<void> {
    try {
      await AsyncStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(this.queue));
    } catch (err) {
      console.warn('Failed to persist offline sync queue:', err);
    }
  }
}

export const offlineSync = new OfflineSyncService();
