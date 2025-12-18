"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"
import { EmptyState } from "@/components/empty-state"
import { Zap } from "lucide-react"
import { getMySubscriptions, cancelSubscription } from "@/lib/api-client"
import { useRouter } from "next/navigation"
import type { Subscription } from "@/lib/types"

export default function SubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [cancelling, setCancelling] = useState<number | null>(null)
  const router = useRouter()

  useEffect(() => {
    loadSubscriptions()
  }, [])

  async function loadSubscriptions() {
    try {
      const data = await getMySubscriptions()
      console.log("[v0] Loaded subscriptions:", data)
      setSubscriptions(data)
    } catch (error) {
      console.error("[v0] Error loading subscriptions:", error)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleCancel(id: number) {
    if (!confirm("Are you sure you want to cancel this subscription?")) return

    try {
      setCancelling(id)
      await cancelSubscription(id.toString())
      await loadSubscriptions()
    } catch (error: any) {
      console.error("[v0] Cancel error:", error)
      alert(error.message || "Failed to cancel subscription")
    } finally {
      setCancelling(null)
    }
  }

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
            <h1 className="mb-2 text-4xl font-bold">Subscriptions</h1>
            <p className="text-lg text-muted-foreground">Manage your API subscriptions</p>
          </div>

          {subscriptions.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {subscriptions.map((subscription) => (
                <Card key={subscription.id}>
                  <CardHeader>
                    <CardTitle>{subscription.api_name}</CardTitle>
                    <CardDescription>
                      Subscribed on {new Date(subscription.created_at).toLocaleDateString()}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex gap-2">
                      <StatusBadge status={subscription.plan} />
                      <StatusBadge status={subscription.is_active ? "ACTIVE" : "INACTIVE"} />
                    </div>
                    {subscription.is_active && (
                      <Button
                        variant="destructive"
                        className="w-full"
                        onClick={() => handleCancel(subscription.id)}
                        disabled={cancelling === subscription.id}
                      >
                        {cancelling === subscription.id ? "Cancelling..." : "Cancel Subscription"}
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Zap}
              title="No subscriptions yet"
              description="Browse the marketplace to find and subscribe to APIs"
              action={{
                label: "Explore Marketplace",
                onClick: () => router.push("/marketplace"),
              }}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
