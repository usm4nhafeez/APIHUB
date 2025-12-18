"use client"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Check } from "lucide-react"
import Link from "next/link"
import { getMarketplaceAPIDetails, subscribeToAPI } from "@/lib/api-client"
import { useAuthContext } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import type { API } from "@/lib/types"
import { use } from "react"

interface PageProps {
  params: Promise<{ id: string }>
}

export default function APIDetailsPage({ params }: PageProps) {
  const { id } = use(params)
  const [api, setApi] = useState<API | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [subscribing, setSubscribing] = useState<string | null>(null)
  const { user } = useAuthContext()
  const router = useRouter()

  useEffect(() => {
    loadAPI()
  }, [id])

  async function loadAPI() {
    try {
      const data = await getMarketplaceAPIDetails(id)
      console.log("[v0] Loaded API details:", data)
      setApi(data)
    } catch (error) {
      console.error("[v0] Error loading API:", error)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSubscribe(plan: "FREE" | "PREMIUM") {
    if (!user) {
      router.push("/sign-in")
      return
    }

    try {
      setSubscribing(plan)
      const response = await subscribeToAPI(id, plan)
      console.log("[v0] Subscription response:", response)

      if (plan === "FREE" && response.api_key) {
        alert(`Subscribed successfully! Your API Key: ${response.api_key}`)
        router.push("/dashboard")
      } else if (plan === "PREMIUM" && response.checkout_url) {
        window.location.href = response.checkout_url
      }
    } catch (error: any) {
      console.error("[v0] Subscription error:", error)
      alert(error.message || "Failed to subscribe")
    } finally {
      setSubscribing(null)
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

  if (!api) {
    return (
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <main className="flex flex-1 items-center justify-center">
          <p className="text-muted-foreground">API not found</p>
        </main>
        <Footer />
      </div>
    )
  }

  const methodColors: Record<string, string> = {
    GET: "bg-success text-success-foreground",
    POST: "bg-primary text-primary-foreground",
    PUT: "bg-warning text-warning-foreground",
    DELETE: "bg-destructive text-destructive-foreground",
    PATCH: "bg-accent text-accent-foreground",
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="container mx-auto px-4 py-12">
          {/* Back Button */}
          <Button variant="ghost" asChild className="mb-6">
            <Link href="/marketplace">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Marketplace
            </Link>
          </Button>

          {/* API Header */}
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-bold">{api.name}</h1>
            <p className="mb-4 text-lg text-muted-foreground">{api.description}</p>
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <div>
                <span className="font-medium">Base URL:</span>{" "}
                <code className="rounded bg-muted px-2 py-1">{api.base_url}</code>
              </div>
              {api.owner_email && (
                <div>
                  <span className="font-medium">Owner:</span> {api.owner_email}
                </div>
              )}
              <div>
                <span className="font-medium">Created:</span> {new Date(api.created_at).toLocaleDateString()}
              </div>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="mb-12 grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Free Plan</CardTitle>
                <CardDescription>Perfect for getting started</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <span className="text-4xl font-bold">$0</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <ul className="mb-6 space-y-2">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success" />
                    <span className="text-sm">100 requests per day</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success" />
                    <span className="text-sm">Basic support</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success" />
                    <span className="text-sm">Standard rate limits</span>
                  </li>
                </ul>
                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={() => handleSubscribe("FREE")}
                  disabled={subscribing !== null}
                >
                  {subscribing === "FREE" ? "Subscribing..." : "Subscribe Free"}
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 border-primary">
              <CardHeader>
                <CardTitle>Premium Plan</CardTitle>
                <CardDescription>For production applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <span className="text-4xl font-bold">$10</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <ul className="mb-6 space-y-2">
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success" />
                    <span className="text-sm">Unlimited requests</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success" />
                    <span className="text-sm">Priority support</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success" />
                    <span className="text-sm">Higher rate limits</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-success" />
                    <span className="text-sm">Advanced analytics</span>
                  </li>
                </ul>
                <Button className="w-full" onClick={() => handleSubscribe("PREMIUM")} disabled={subscribing !== null}>
                  {subscribing === "PREMIUM" ? "Subscribing..." : "Subscribe Premium"}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Endpoints Section */}
          {api.endpoints && api.endpoints.length > 0 && (
            <div>
              <h2 className="mb-4 text-2xl font-bold">Endpoints</h2>
              <div className="space-y-4">
                {api.endpoints.map((endpoint, index) => (
                  <Card key={endpoint.id || index}>
                    <CardContent className="flex flex-col gap-2 p-6 sm:flex-row sm:items-center">
                      <Badge className={methodColors[endpoint.method]}>{endpoint.method}</Badge>
                      <code className="rounded bg-muted px-3 py-1 text-sm">{endpoint.path}</code>
                      <span className="text-sm text-muted-foreground sm:ml-auto">{endpoint.description}</span>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
