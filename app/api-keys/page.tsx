"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { StatusBadge } from "@/components/status-badge"
import { CopyButton } from "@/components/copy-button"
import { EmptyState } from "@/components/empty-state"
import { Key } from "lucide-react"
import { getMyAPIKeys, revokeAPIKey } from "@/lib/api-client"
import { useRouter } from "next/navigation"
import type { APIKey } from "@/lib/types"

export default function APIKeysPage() {
  const [apiKeys, setApiKeys] = useState<APIKey[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [revoking, setRevoking] = useState<number | null>(null)
  const router = useRouter()

  useEffect(() => {
    loadAPIKeys()
  }, [])

  async function loadAPIKeys() {
    try {
      const data = await getMyAPIKeys()
      console.log("[v0] Loaded API keys:", data)
      setApiKeys(data)
    } catch (error) {
      console.error("[v0] Error loading API keys:", error)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleRevoke(id: number) {
    if (!confirm("Are you sure you want to revoke this API key? This cannot be undone.")) return

    try {
      setRevoking(id)
      await revokeAPIKey(id.toString())
      await loadAPIKeys()
    } catch (error: any) {
      console.error("[v0] Revoke error:", error)
      alert(error.message || "Failed to revoke API key")
    } finally {
      setRevoking(null)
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
            <h1 className="mb-2 text-4xl font-bold">API Keys</h1>
            <p className="text-lg text-muted-foreground">Manage your API access keys</p>
          </div>

          {apiKeys.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Your API Keys</CardTitle>
                <CardDescription>Keep your keys secure and never share them publicly</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {apiKeys.map((apiKey) => (
                    <div
                      key={apiKey.id}
                      className="flex flex-col gap-4 border-b pb-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex-1">
                        <p className="mb-1 font-medium">{apiKey.api_name}</p>
                        <div className="flex items-center gap-2">
                          <code className="rounded bg-muted px-2 py-1 text-sm">{apiKey.key}</code>
                          <CopyButton text={apiKey.key} />
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Created on {new Date(apiKey.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <StatusBadge status={apiKey.is_active ? "ACTIVE" : "REVOKED"} />
                        {apiKey.is_active && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRevoke(apiKey.id)}
                            disabled={revoking === apiKey.id}
                          >
                            {revoking === apiKey.id ? "Revoking..." : "Revoke"}
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ) : (
            <EmptyState
              icon={Key}
              title="No API keys yet"
              description="Subscribe to an API to get your access keys"
              action={{
                label: "Browse APIs",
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
