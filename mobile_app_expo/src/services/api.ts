import { VoiceCommandResponse, Order, DriverProfile } from '../types';

// For Android emulator: 10.0.2.2 points to host localhost. For physical device: use your machine's LAN IP.
const BASE_URL = 'http://10.0.2.2:8000/api/v1';

export const apiService = {
  async sendVoiceCommand(transcription: string, speed = 0): Promise<VoiceCommandResponse> {
    const res = await fetch(`${BASE_URL}/voice/command`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcription,
        driver_id: 'DRV-001',
        driver_speed: speed
      })
    });
    return res.json();
  },

  async getDashboardStats() {
    const res = await fetch(`${BASE_URL}/dashboard/stats`);
    return res.json();
  },

  async getOrders(): Promise<Order[]> {
    const res = await fetch(`${BASE_URL}/orders/`);
    return res.json();
  },

  async verifyBarcode(barcode: string) {
    const res = await fetch(`${BASE_URL}/scan/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ barcode, driver_id: 'DRV-001' })
    });
    return res.json();
  },

  async getNavigationRoute() {
    const res = await fetch(`${BASE_URL}/navigation/route`);
    return res.json();
  }
};
