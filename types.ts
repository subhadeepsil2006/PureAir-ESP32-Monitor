
export interface SensorData {
  timestamp: number;
  co2: number;      // ppm
  tvoc: number;     // ppb
  pm25: number;     // µg/m³
  temp: number;     // °C
  humidity: number; // %
}

export interface AIInsight {
  status: 'Healthy' | 'Moderate' | 'Unhealthy' | 'Hazardous';
  summary: string;
  recommendations: string[];
  explanation: string;
}

export enum ConnectionStatus {
  DISCONNECTED = 'Disconnected',
  CONNECTING = 'Connecting',
  CONNECTED = 'Connected',
  ERROR = 'Error'
}
