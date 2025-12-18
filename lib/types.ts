export interface API {
  id: number
  name: string
  description: string
  base_url: string
  owner?: string
  owner_email?: string
  subscribers?: number
  status: "DRAFT" | "PENDING" | "PUBLISHED" | "REJECTED"
  is_approved: boolean
  created_at: string
  endpoints?: Endpoint[]
}

export interface Endpoint {
  id?: number
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH"
  path: string
  description: string
}

export interface Subscription {
  id: number
  api_id: number
  api_name: string
  plan: "FREE" | "PREMIUM"
  is_active: boolean
  created_at: string
}

export interface APIKey {
  id: number
  api_id: number
  api_name: string
  key: string
  is_active: boolean
  expires_at: string | null
  created_at: string
}

export interface User {
  id: number
  email: string
  role: "CONSUMER" | "SELLER" | "ADMIN"
  is_active: boolean
  created_at: string
}

export interface AuthResponse {
  access: string
  refresh: string
  user: {
    id: number
    email: string
    role: "CONSUMER" | "SELLER" | "ADMIN"
  }
}

export interface AnalyticsData {
  api_id: number
  api_name: string
  period_days: number
  total_calls: number
  error_count: number
  avg_response_ms: number
  error_rate: number
  daily: Array<{
    date: string
    count: number
  }>
}

export interface AdminDashboard {
  users: {
    total: number
    active: number
  }
  apis: {
    total: number
    published: number
    pending: number
  }
  subscriptions: number
  revenue: number
}

export interface TestAPIRequest {
  method: string
  url: string
  headers?: Record<string, string>
  params?: Record<string, string>
  body?: any
}

export interface TestAPIResponse {
  status: number
  time_ms: number
  headers: Record<string, string>
  data: any
}
