export type UserRole = 'CUSTOMER' | 'BUSINESS_ADMIN';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
}

export interface QueueHealth {
  level: 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';
  label: string;
  color: string;
  hex: string;
  icon: string;
  description: string;
}

export interface ServiceSummary {
  id: string;
  business_id: string;
  business_name: string;
  business_type: string;
  name: string;
  description?: string;
  queue_enabled: boolean;
  reservation_enabled: boolean;
  virtual_queue_enabled: boolean;
  walk_in_enabled: boolean;
  current_people_waiting: number;
  estimated_wait_range: string;
  estimated_wait_min: number;
  estimated_wait_max: number;
  queue_health: QueueHealth;
}

export interface WaitRecommendation {
  action: 'WAIT' | 'WAIT_TIGHT' | 'DONT_WAIT';
  recommendation: string;
  suitable: boolean;
  reasoning: string;
  suggestion: string;
}

export interface Reservation {
  id: string;
  service_id: string;
  business_name: string;
  service_name: string;
  reference_code: string;
  party_size: number;
  date: string;
  time: string;
  status: 'PENDING' | 'CONFIRMED' | 'CHECKED_IN' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  created_at: string;
}

export interface VirtualQueueEntry {
  id: string;
  service_id: string;
  business_name: string;
  service_name: string;
  token_number: string;
  people_ahead: number;
  estimated_wait_min: number;
  estimated_wait_max: number;
  status: 'WAITING' | 'CALLED' | 'CHECKED_IN' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED';
  joined_at: string;
}

export interface BestTimeRecommendation {
  business_recommendation: {
    window: string;
    notes: string;
  };
  queueless_observed?: {
    window: string;
    observations: number;
    average_wait_minutes: number;
    confidence: {
      level: string;
      label: string;
      message: string;
    };
  };
  combined_recommendation: {
    window: string;
    badge: string;
    explanation: string;
  };
  cold_start: boolean;
}

export interface SimulationResult {
  baseline: {
    people_waiting: number;
    active_resources: number;
    avg_service_time: number;
    estimated_wait_range: string;
    estimated_wait_avg: number;
    health: QueueHealth;
  };
  simulation: {
    people_waiting: number;
    active_resources: number;
    avg_service_time: number;
    estimated_wait_range: string;
    estimated_wait_avg: number;
    health: QueueHealth;
  };
  impact: {
    wait_difference_minutes: number;
    percentage_change: number;
    resource_delta: number;
    people_delta: number;
    service_time_delta: number;
    is_improvement: boolean;
    summary: string;
  };
}
