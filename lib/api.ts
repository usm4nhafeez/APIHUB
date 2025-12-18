import axios, { AxiosInstance, AxiosError } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

class ApiClient {
  private client: AxiosInstance;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Load tokens from localStorage
    if (typeof window !== 'undefined') {
      this.accessToken = localStorage.getItem('access_token');
      this.refreshToken = localStorage.getItem('refresh_token');
    }

    // Request interceptor
    this.client.interceptors.request.use((config) => {
      if (this.accessToken) {
        config.headers.Authorization = `Bearer ${this.accessToken}`;
      }
      return config;
    });

    // Response interceptor for token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as any;
        
        if (error.response?.status === 401 && !originalRequest._retry && this.refreshToken) {
          originalRequest._retry = true;
          
          try {
            const response = await axios.post(`${API_URL}/api/v1/auth/token/refresh/`, {
              refresh: this.refreshToken,
            });
            
            this.setTokens(response.data.access, this.refreshToken!);
            originalRequest.headers.Authorization = `Bearer ${this.accessToken}`;
            return this.client(originalRequest);
          } catch {
            this.clearTokens();
            if (typeof window !== 'undefined') {
              window.location.href = '/sign-in';
            }
          }
        }
        
        return Promise.reject(error);
      }
    );
  }

  setTokens(access: string, refresh: string) {
    this.accessToken = access;
    this.refreshToken = refresh;
    if (typeof window !== 'undefined') {
      localStorage.setItem('access_token', access);
      localStorage.setItem('refresh_token', refresh);
    }
  }

  clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      localStorage.removeItem('user');
    }
  }

  getAccessToken() {
    return this.accessToken;
  }

  // Auth
  async loginWithClerk(clerkToken: string) {
    const response = await axios.post(
      `${API_URL}/api/v1/auth/clerk/login/`,
      {},
      { headers: { Authorization: `Bearer ${clerkToken}` } }
    );
    this.setTokens(response.data.access, response.data.refresh);
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  }

  async getMe() {
    const response = await this.client.get('/api/v1/auth/me/');
    return response.data;
  }

  // Marketplace
  async getMarketplace(search?: string) {
    const params = search ? { search } : {};
    const response = await this.client.get('/api/v1/marketplace/', { params });
    return response.data;
  }

  async getMarketplaceAPI(id: number | string) {
    const response = await this.client.get(`/api/v1/marketplace/${id}/`);
    return response.data;
  }

  // My APIs (Seller)
  async getMyAPIs() {
    const response = await this.client.get('/api/v1/apis/my/');
    return response.data;
  }

  async createAPI(data: { name: string; description: string; base_url: string; endpoints?: any[] }) {
    const response = await this.client.post('/api/v1/apis/create/', data);
    return response.data;
  }

  async getAPI(id: number | string) {
    const response = await this.client.get(`/api/v1/apis/${id}/`);
    return response.data;
  }

  async updateAPI(id: number | string, data: Partial<{ name: string; description: string; base_url: string; endpoints?: any[] }>) {
    const response = await this.client.put(`/api/v1/apis/${id}/`, data);
    return response.data;
  }

  async deleteAPI(id: number | string) {
    await this.client.delete(`/api/v1/apis/${id}/`);
  }

  async submitAPIForApproval(id: number | string) {
    const response = await this.client.post(`/api/v1/apis/${id}/submit/`);
    return response.data;
  }

  // Test Console
  async testAPI(data: { method: string; url: string; headers?: any; params?: any; body?: any }) {
    const response = await this.client.post('/api/v1/apis/test/', data);
    return response.data;
  }

  // Subscriptions
  async subscribe(apiId: number | string, plan: 'FREE' | 'PREMIUM') {
    const response = await this.client.post(`/api/v1/billing/subscribe/${apiId}/`, { plan });
    return response.data;
  }

  async getSubscriptions() {
    const response = await this.client.get('/api/v1/billing/subscriptions/');
    return response.data;
  }

  async cancelSubscription(id: number | string) {
    const response = await this.client.post(`/api/v1/billing/subscriptions/${id}/cancel/`);
    return response.data;
  }

  // API Keys
  async getAPIKeys() {
    const response = await this.client.get('/api/v1/billing/keys/');
    return response.data;
  }

  async revokeAPIKey(id: number | string) {
    const response = await this.client.post(`/api/v1/billing/keys/${id}/revoke/`);
    return response.data;
  }

  // Analytics
  async getAnalytics(apiId: number | string, days: number = 7) {
    const response = await this.client.get(`/api/v1/analytics/api/${apiId}/`, { params: { days } });
    return response.data;
  }

  // Admin
  async getAdminDashboard() {
    const response = await this.client.get('/api/v1/admin/dashboard/');
    return response.data;
  }

  async getAdminAPIs(status?: string) {
    const params = status ? { status } : {};
    const response = await this.client.get('/api/v1/admin/apis/', { params });
    return response.data;
  }

  async reviewAPI(id: number | string, action: 'approve' | 'reject') {
    const response = await this.client.post(`/api/v1/admin/apis/${id}/review/`, { action });
    return response.data;
  }

  async getAdminUsers() {
    const response = await this.client.get('/api/v1/admin/users/');
    return response.data;
  }

  async blockUser(id: number | string) {
    const response = await this.client.post(`/api/v1/admin/users/${id}/block/`);
    return response.data;
  }
}

export const api = new ApiClient();
