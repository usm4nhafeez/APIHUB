import type { API, Subscription, APIKey, User } from "./types"

export const mockAPIs: API[] = [
  {
    id: "1",
    name: "Weather API",
    description: "Get real-time weather data and forecasts for any location worldwide",
    baseUrl: "https://api.weather.example.com",
    owner: "weather@example.com",
    subscribers: 1234,
    status: "PUBLISHED",
    createdAt: "2024-01-15",
    endpoints: [
      {
        id: "1",
        method: "GET",
        path: "/current",
        description: "Get current weather for a location",
      },
      {
        id: "2",
        method: "GET",
        path: "/forecast",
        description: "Get 7-day weather forecast",
      },
      {
        id: "3",
        method: "POST",
        path: "/alerts",
        description: "Subscribe to weather alerts",
      },
    ],
  },
  {
    id: "2",
    name: "Currency Exchange API",
    description: "Access real-time exchange rates and historical currency data",
    baseUrl: "https://api.currency.example.com",
    owner: "finance@example.com",
    subscribers: 856,
    status: "PUBLISHED",
    createdAt: "2024-02-01",
    endpoints: [
      {
        id: "4",
        method: "GET",
        path: "/rates",
        description: "Get current exchange rates",
      },
      {
        id: "5",
        method: "GET",
        path: "/convert",
        description: "Convert between currencies",
      },
    ],
  },
  {
    id: "3",
    name: "Image Processing API",
    description: "Transform, resize, and optimize images with powerful AI tools",
    baseUrl: "https://api.images.example.com",
    owner: "media@example.com",
    subscribers: 2341,
    status: "PUBLISHED",
    createdAt: "2024-01-20",
    endpoints: [
      {
        id: "6",
        method: "POST",
        path: "/resize",
        description: "Resize images to specified dimensions",
      },
      {
        id: "7",
        method: "POST",
        path: "/optimize",
        description: "Optimize image file size",
      },
      {
        id: "8",
        method: "DELETE",
        path: "/remove-background",
        description: "Remove background from images",
      },
    ],
  },
  {
    id: "4",
    name: "Email Validation API",
    description: "Verify email addresses and check for validity and deliverability",
    baseUrl: "https://api.email.example.com",
    owner: "tools@example.com",
    subscribers: 543,
    status: "PUBLISHED",
    createdAt: "2024-02-10",
  },
  {
    id: "5",
    name: "Payment Gateway API",
    description: "Accept payments securely with support for all major payment methods",
    baseUrl: "https://api.payments.example.com",
    owner: "payments@example.com",
    subscribers: 1876,
    status: "PUBLISHED",
    createdAt: "2024-01-05",
  },
  {
    id: "6",
    name: "SMS Notification API",
    description: "Send SMS messages globally with delivery tracking",
    baseUrl: "https://api.sms.example.com",
    owner: "messaging@example.com",
    subscribers: 967,
    status: "PUBLISHED",
    createdAt: "2024-02-15",
  },
]

export const mockSubscriptions: Subscription[] = [
  {
    id: "1",
    apiId: "1",
    apiName: "Weather API",
    plan: "FREE",
    status: "ACTIVE",
    createdAt: "2024-03-01",
  },
  {
    id: "2",
    apiId: "2",
    apiName: "Currency Exchange API",
    plan: "PREMIUM",
    status: "ACTIVE",
    createdAt: "2024-03-05",
  },
]

export const mockAPIKeys: APIKey[] = [
  {
    id: "1",
    apiId: "1",
    apiName: "Weather API",
    key: "wapi_1234567890abcdef",
    status: "ACTIVE",
    createdAt: "2024-03-01",
  },
  {
    id: "2",
    apiId: "2",
    apiName: "Currency Exchange API",
    key: "capi_abcdef1234567890",
    status: "ACTIVE",
    createdAt: "2024-03-05",
  },
]

export const mockUsers: User[] = [
  {
    id: "1",
    email: "john@example.com",
    role: "user",
    status: "ACTIVE",
    createdAt: "2024-01-10",
  },
  {
    id: "2",
    email: "seller@example.com",
    role: "seller",
    status: "ACTIVE",
    createdAt: "2024-01-15",
  },
  {
    id: "3",
    email: "blocked@example.com",
    role: "user",
    status: "BLOCKED",
    createdAt: "2024-02-01",
  },
]
