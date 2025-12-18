
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"

// ...rest of the file stays the same...
// Token management
export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("access_token")
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null
  return localStorage.getItem("refresh_token")
}

export function setTokens(access: string, refresh: string) {
  if (typeof window === "undefined") return
  localStorage.setItem("access_token", access)
  localStorage.setItem("refresh_token", refresh)
}

export function clearTokens() {
  if (typeof window === "undefined") return
  localStorage.removeItem("access_token")
  localStorage.removeItem("refresh_token")
  localStorage.removeItem("user")
}

export function getUser() {
  if (typeof window === "undefined") return null
  const user = localStorage.getItem("user")
  return user ? JSON.parse(user) : null
}

export function setUser(user: any) {
  if (typeof window === "undefined") return
  localStorage.setItem("user", JSON.stringify(user))
}

// API request helper with automatic token refresh
async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const accessToken = getAccessToken()

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  }

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`
  }

  const fetchOptions: RequestInit = {
    ...options,
    headers,
    mode: "cors", // Explicitly set CORS mode
    credentials: "omit", // Don't send credentials for public endpoints
  }

  console.log("[v0] API Request:", `${API_BASE_URL}${endpoint}`, fetchOptions)

  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, fetchOptions)
  } catch (error) {
    console.error("[v0] Fetch error:", error)
    throw new Error(`Network error: ${error instanceof Error ? error.message : "Failed to connect to server"}`)
  }

  // If unauthorized, try to refresh token
  if (response.status === 401 && getRefreshToken()) {
    const refreshed = await refreshAccessToken()
    if (refreshed) {
      // Retry the request with new token
      headers["Authorization"] = `Bearer ${getAccessToken()}`
      try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
          ...fetchOptions,
          headers,
        })
      } catch (error) {
        console.error("[v0] Retry fetch error:", error)
        throw new Error(`Network error: ${error instanceof Error ? error.message : "Failed to connect to server"}`)
      }
    } else {
      clearTokens()
      if (typeof window !== "undefined") {
        window.location.href = "/sign-in"
      }
      throw new Error("Session expired")
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ detail: "An error occurred" }))
    console.error("[v0] API Error:", response.status, error)
    throw new Error(error.detail || error.message || `Request failed with status ${response.status}`)
  }

  if (response.status === 204) {
    return {} as T
  }

  const data = await response.json()
  console.log("[v0] API Response:", data)
  return data
}

// Auth endpoints
export async function loginWithClerk(clerkToken: string) {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/clerk/login/`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${clerkToken}`,
    },
  })

  if (!response.ok) {
    throw new Error("Authentication failed")
  }

  const data = await response.json()
  setTokens(data.access, data.refresh)
  setUser(data.user)
  return data
}

export async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getRefreshToken()
  if (!refreshToken) return false

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/token/refresh/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refresh: refreshToken }),
    })

    if (!response.ok) return false

    const data = await response.json()
    setTokens(data.access, refreshToken)
    return true
  } catch {
    return false
  }
}

export async function getCurrentUser() {
  return apiRequest<{ id: number; email: string; role: string }>("/api/v1/auth/me/")
}

// Marketplace endpoints
export async function getMarketplaceAPIs(search?: string) {
  const query = search ? `?search=${encodeURIComponent(search)}` : ""
  try {
    // For marketplace, use a direct fetch without authentication for public access
    const response = await fetch(`${API_BASE_URL}/api/v1/marketplace/${query}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      mode: "cors",
      credentials: "omit",
    })

    console.log("[v0] Marketplace response status:", response.status)

    if (!response.ok) {
      const error = await response.json().catch(() => ({ detail: "An error occurred" }))
      console.error("[v0] Marketplace API Error:", response.status, error)
      throw new Error(error.detail || error.message || `Request failed with status ${response.status}`)
    }

    const data = await response.json()
    console.log("[v0] Marketplace data:", data)
    return data
  } catch (error) {
    console.error("[v0] Marketplace fetch error:", error)
    throw error
  }
}

export async function getMarketplaceAPIDetails(id: string) {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/marketplace/${id}/`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      mode: "cors",
      credentials: "omit",
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch API details: ${response.status}`)
    }

    return response.json()
  } catch (error) {
    console.error("[v0] Error fetching API details:", error)
    throw error
  }
}

// API publishing endpoints
export async function getMyAPIs() {
  return apiRequest<any[]>("/api/v1/apis/my/")
}

export async function createAPI(data: {
  name: string
  description: string
  base_url: string
  endpoints: Array<{ path: string; method: string; description: string }>
}) {
  return apiRequest<any>("/api/v1/apis/create/", {
    method: "POST",
    body: JSON.stringify(data),
  })
}

export async function getAPIDetails(id: string) {
  return apiRequest<any>(`/api/v1/apis/${id}/`)
}

export async function updateAPI(
  id: string,
  data: Partial<{
    name: string
    description: string
    base_url: string
  }>,
) {
  return apiRequest<any>(`/api/v1/apis/${id}/`, {
    method: "PUT",
    body: JSON.stringify(data),
  })
}

export async function deleteAPI(id: string) {
  return apiRequest<void>(`/api/v1/apis/${id}/`, {
    method: "DELETE",
  })
}

export async function submitAPIForApproval(id: string) {
  return apiRequest<any>(`/api/v1/apis/${id}/submit/`, {
    method: "POST",
  })
}

// Test console endpoint
export async function testAPI(request: {
  method: string
  url: string
  headers?: Record<string, string>
  params?: Record<string, string>
  body?: any
}) {
  return apiRequest<{
    status: number
    time_ms: number
    headers: Record<string, string>
    data: any
  }>("/api/v1/apis/test/", {
    method: "POST",
    body: JSON.stringify(request),
  })
}

// Billing & subscriptions
export async function subscribeToAPI(apiId: string, plan: "FREE" | "PREMIUM") {
  return apiRequest<any>(`/api/v1/billing/subscribe/${apiId}/`, {
    method: "POST",
    body: JSON.stringify({ plan }),
  })
}

export async function getMySubscriptions() {
  return apiRequest<any[]>("/api/v1/billing/subscriptions/")
}

export async function cancelSubscription(id: string) {
  return apiRequest<any>(`/api/v1/billing/subscriptions/${id}/cancel/`, {
    method: "POST",
  })
}

export async function getMyAPIKeys() {
  return apiRequest<any[]>("/api/v1/billing/keys/")
}

export async function revokeAPIKey(id: string) {
  return apiRequest<any>(`/api/v1/billing/keys/${id}/revoke/`, {
    method: "POST",
  })
}

// Analytics
export async function getAPIAnalytics(id: string, days = 7) {
  return apiRequest<any>(`/api/v1/analytics/api/${id}/?days=${days}`)
}

// Admin endpoints
export async function getAdminDashboard() {
  return apiRequest<any>("/api/v1/admin/dashboard/")
}

export async function getAdminAPIs(status?: string) {
  const query = status ? `?status=${status}` : ""
  return apiRequest<any[]>(`/api/v1/admin/apis/${query}`)
}

export async function reviewAPI(id: string, action: "approve" | "reject") {
  return apiRequest<any>(`/api/v1/admin/apis/${id}/review/`, {
    method: "POST",
    body: JSON.stringify({ action }),
  })
}

export async function getAdminUsers() {
  return apiRequest<any[]>("/api/v1/admin/users/")
}

export async function blockUser(id: string) {
  return apiRequest<any>(`/api/v1/admin/users/${id}/block/`, {
    method: "POST",
  })
}
