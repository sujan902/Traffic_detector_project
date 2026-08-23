import {
  ServiceSummary,
  Reservation,
  VirtualQueueEntry,
  BestTimeRecommendation,
  SimulationResult,
  UserProfile
} from '../types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

async function fetchJSON(url: string, options?: RequestInit) {
  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {})
      }
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'API request failed' }));
      throw new Error(err.detail || 'API Request Failed');
    }
    return await res.json();
  } catch (error: any) {
    console.warn(`API call failed: ${url}`, error.message);
    throw error;
  }
}

export const api = {
  // Auth
  login: async (email: string, password: string) => {
    return fetchJSON(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  },
  register: async (full_name: string, email: string, password: string, role: string) => {
    return fetchJSON(`${API_BASE}/api/auth/register`, {
      method: 'POST',
      body: JSON.stringify({ full_name, email, password, role })
    });
  },
  getProfile: async (): Promise<UserProfile> => {
    return fetchJSON(`${API_BASE}/api/auth/profile`);
  },

  // Services & Discovery
  getServices: async (query?: { search?: string; business_type?: string }): Promise<ServiceSummary[]> => {
    const params = new URLSearchParams();
    if (query?.search) params.append('search', query.search);
    if (query?.business_type) params.append('business_type', query.business_type);
    return fetchJSON(`${API_BASE}/api/services?${params.toString()}`);
  },
  getServiceDetails: async (serviceId: string) => {
    return fetchJSON(`${API_BASE}/api/services/${serviceId}`);
  },

  // Queue Calculations & Intelligence
  estimateQueue: async (data: {
    people_ahead: number;
    avg_service_time: number;
    active_resources: number;
    available_time_minutes?: number;
  }) => {
    return fetchJSON(`${API_BASE}/api/queue/estimate`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  simulateQueue: async (data: {
    current_people_waiting: number;
    current_active_resources: number;
    current_avg_service_time: number;
    simulated_people_waiting: number;
    simulated_active_resources: number;
    simulated_avg_service_time: number;
  }): Promise<SimulationResult> => {
    return fetchJSON(`${API_BASE}/api/queue/simulate`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  getBestTimes: async (serviceId: string): Promise<BestTimeRecommendation> => {
    return fetchJSON(`${API_BASE}/api/queue/best-times?service_id=${serviceId}`);
  },
  getAnalytics: async (serviceId?: string) => {
    return fetchJSON(`${API_BASE}/api/queue/analytics?service_id=${serviceId || ''}`);
  },

  // Customer Reservations
  getReservations: async (userId?: string): Promise<Reservation[]> => {
    return fetchJSON(`${API_BASE}/api/reservations?user_id=${userId || ''}`);
  },
  getReservationSlots: async (serviceId: string, date: string) => {
    return fetchJSON(`${API_BASE}/api/reservations/availability?service_id=${serviceId}&date=${date}`);
  },
  createReservation: async (data: { service_id: string; slot_id: string; party_size: number }) => {
    return fetchJSON(`${API_BASE}/api/reservations`, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },
  cancelReservation: async (id: string) => {
    return fetchJSON(`${API_BASE}/api/reservations/${id}/cancel`, {
      method: 'PATCH'
    });
  },

  // Customer Virtual Queue
  getVirtualQueues: async (userId?: string): Promise<VirtualQueueEntry[]> => {
    return fetchJSON(`${API_BASE}/api/virtual-queue?user_id=${userId || ''}`);
  },
  joinVirtualQueue: async (serviceId: string) => {
    return fetchJSON(`${API_BASE}/api/virtual-queue/join`, {
      method: 'POST',
      body: JSON.stringify({ service_id: serviceId })
    });
  },
  leaveVirtualQueue: async (entryId: string) => {
    return fetchJSON(`${API_BASE}/api/virtual-queue/${entryId}`, {
      method: 'DELETE'
    });
  },

  // Business Admin
  getBusinessOverview: async () => {
    return fetchJSON(`${API_BASE}/api/admin/overview`);
  },
  updateLiveQueue: async (serviceId: string, data: any) => {
    return fetchJSON(`${API_BASE}/api/admin/queue/${serviceId}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },
  getResources: async () => {
    return fetchJSON(`${API_BASE}/api/admin/resources`);
  },
  updateResource: async (resourceId: string, data: any) => {
    return fetchJSON(`${API_BASE}/api/admin/resources/${resourceId}`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  },
  callNextVirtualQueue: async (serviceId: string) => {
    return fetchJSON(`${API_BASE}/api/admin/virtual-queue/call-next?service_id=${serviceId}`, {
      method: 'POST'
    });
  },
  applySimulation: async (serviceId: string, simulationData: any) => {
    return fetchJSON(`${API_BASE}/api/admin/simulator/apply?service_id=${serviceId}`, {
      method: 'POST',
      body: JSON.stringify(simulationData)
    });
  }
};
