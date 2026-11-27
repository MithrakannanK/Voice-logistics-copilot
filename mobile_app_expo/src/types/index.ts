export interface Order {
  id: string;
  tracking_number: string;
  barcode_data: string;
  customer_name: string;
  customer_phone: string;
  delivery_address: string;
  lat: number;
  lng: number;
  status: 'pending' | 'in_transit' | 'delivered' | 'failed';
  items: string[];
  eta: string;
  time_window: string;
  delivery_notes?: string;
  gate_code?: string;
  is_fragile?: boolean;
  signature_required?: boolean;
  proof_of_delivery?: string;
}

export interface DriverProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  is_online: boolean;
  vehicle_type: string;
  battery_level: string;
  current_speed_kmph: number;
  rating: number;
}

export interface VoiceCommandResponse {
  reply_text: string;
  action_type: string;
  data?: any;
}
