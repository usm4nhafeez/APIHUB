"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Key, Zap } from "lucide-react"
import { StatusBadge } from "@/components/status-badge"
import { CopyButton } from "@/components/copy-button"
import Link from "next/link"
import { getMySubscriptions, getMyAPIKeys } from "@/lib/api-client"
import { useAuthContext } from "@/lib/auth-context"
import type { Subscription, APIKey } from "@/lib/types"

export default function DashboardPage() {
  const { user } = useAuthContext()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [apiKeys, setApiKeys] = useState<APIKey[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  async function loadData() {
    try {
      const [subsData, keysData] = await Promise.all([getMySubscriptions(), getMyAPIKeys()])
      console.log("[v0] Loaded subscriptions:", subsData)
      console.log("[v0] Loaded API keys:", keysData)
      setSubscriptions(subsData)
      setApiKeys(keysData)
    } catch (error) {
      console.error("[v0] Error loading dashboard data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const recentSubscriptions = subscriptions.slice(0, 3)
  const recentAPIKeys = apiKeys.slice(0, 3)

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground">Loading...</p>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-bold">Dashboard</h1>
            <p className="text-lg text-muted-foreground">Welcome back, {user?.email}</p>
          </div>

          {/* Stats Cards */}
          <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{subscriptions.filter((s) => s.is_active).length}</div>
                <p className="text-xs text-muted-foreground">APIs you're using</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">API Keys</CardTitle>
                <Key className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{apiKeys.filter((k) => k.is_active).length}</div>
                <p className="text-xs text-muted-foreground">Active keys</p>
              </CardContent>
            </Card>

            {(user?.role === "SELLER" || user?.role === "ADMIN") && (
              <Card className="border-2 border-primary/20 bg-primary/5">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Create New API</CardTitle>
                  <Plus className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <Button asChild className="w-full">
                    <Link href="/my-apis/new">Get Started</Link>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Recent Subscriptions */}
          <Card className="mb-8">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Subscriptions</CardTitle>
                <CardDescription>Your active API subscriptions</CardDescription>
              </div>
              <Button variant="outline" asChild className="bg-transparent">
                <Link href="/subscriptions">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentSubscriptions.length > 0 ? (
                <div className="space-y-4">
                  {recentSubscriptions.map((subscription) => (
                    <div
                      key={subscription.id}
                      className="flex items-center justify-between border-b pb-4 last:border-0"
                    >
                      <div>
                        <p className="font-medium">{subscription.api_name}</p>
                        <p className="text-sm text-muted-foreground">
                          Subscribed on {new Date(subscription.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <StatusBadge status={subscription.plan} />
                        <StatusBadge status={subscription.is_active ? "ACTIVE" : "INACTIVE"} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground">No subscriptions yet</p>
              )}
            </CardContent>
          </Card>

          {/* Recent API Keys */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent API Keys</CardTitle>
                <CardDescription>Your active API access keys</CardDescription>
              </div>
              <Button variant="outline" asChild className="bg-transparent">
                <Link href="/api-keys">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              {recentAPIKeys.length > 0 ? (
                <div className="space-y-4">
                  {recentAPIKeys.map((apiKey) => (
                    <div key={apiKey.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                      <div className="flex-1">
                        <p className="font-medium">{apiKey.api_name}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <code className="rounded bg-muted px-2 py-1 text-xs">{apiKey.key.slice(0, 20)}...</code>
                          <CopyButton text={apiKey.key} />
                        </div>
                      </div>
                      <StatusBadge status={apiKey.is_active ? "ACTIVE" : "REVOKED"} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground">No API keys yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  )
}
