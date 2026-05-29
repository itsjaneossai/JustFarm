export interface Crop {
  id: string;
  name: string;
  variety: string;
  plantedDate: string;
  harvestExpectedDate: string;
  healthStatus: 'HEALTHY' | 'NEEDS_WATER' | 'PEST_WARNING' | 'READY_FOR_HARVEST' | 'STRESSED';
  soilMoisture: number; // percentage
  fieldSector: string; // e.g., "North Field 3"
  currentYieldEst: string; // e.g., "4.2 tons/hectare"
  notes: string;
  imageUrl?: string;
}

export interface WeatherData {
  location: string;
  temp: number;
  humidity: number;
  condition: string;
  rainProb: number;
  windSpeed: number;
  forecast: Array<{
    day: string;
    temp: number;
    condition: string;
    rainProb: number;
  }>;
}

export interface Task {
  id: string;
  cropId?: string;
  title: string;
  dueDate: string;
  completed: boolean;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  notes?: string;
}

export interface Reminder {
  id: string;
  title: string;
  time: string; // HH:MM or ISO string
  date?: string; // YYYY-MM-DD
  enabled: boolean;
  daysOfWeek: number[]; // 0 for Sunday, 1 for Monday, etc.
  cropId?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface NewsletterArticle {
  id: string;
  title: string;
  category: string;
  author: string;
  publishDate: string;
  summary: string;
  content: string;
}
