"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, Edit, Trash2 } from "lucide-react"
import Link from "next/link"
import { StatusBadge } from "@/components/status-badge"
import { EmptyState } from "@/components/empty-state"
import { Zap } from "lucide-react"
import { getMyAPIs, deleteAPI, submitAPIForApproval } from "@/lib/api-client"
import { useRouter } from "next/navigation"
import type { API } from "@/lib/types"

export default function MyAPIsPage() {
  const [apis, setApis] = useState<API[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [deleting, setDeleting] = useState<number | null>(null)
  const [submitting, setSubmitting] = useState<number | null>(null)
  const router = useRouter()

  useEffect(() => {
    loadAPIs()
  }, [])

  async function loadAPIs() {
    try {
      const data = await getMyAPIs()
      console.log("[v0] Loaded my APIs:", data)
      setApis(data)
    } catch (error) {
      console.error("[v0] Error loading APIs:", error)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Are you sure you want to delete this API? This cannot be undone.")) return

    try {
      setDeleting(id)
      await deleteAPI(id.toString())
      await loadAPIs()
    } catch (error: any) {
      console.error("[v0] Delete error:", error)
      alert(error.message || "Failed to delete API")
    } finally {
      setDeleting(null)
    }
  }

  async function handleSubmit(id: number) {
    try {
      setSubmitting(id)
      await submitAPIForApproval(id.toString())
      await loadAPIs()
      alert("API submitted for approval successfully!")
    } catch (error: any) {
      console.error("[v0] Submit error:", error)
      alert(error.message || "Failed to submit API")
    } finally {
      setSubmitting(null)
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
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="mb-2 text-4xl font-bold">My APIs</h1>
              <p className="text-lg text-muted-foreground">Manage and monitor your published APIs</p>
            </div>
            <Button asChild>
              <Link href="/my-apis/new">
                <Plus className="mr-2 h-4 w-4" />
                Create New API
              </Link>
            </Button>
          </div>

          {apis.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {apis.map((api) => (
                <Card key={api.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="line-clamp-1">{api.name}</CardTitle>
                        <CardDescription className="line-clamp-2">{api.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Status:</span>
                      <StatusBadge status={api.status} />
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Created:</span>
                      <span>{new Date(api.created_at).toLocaleDateString()}</span>
                    </div>
                    {api.status === "DRAFT" && (
                      <Button
                        variant="outline"
                        className="w-full bg-transparent"
                        onClick={() => handleSubmit(api.id)}
                        disabled={submitting === api.id}
                      >
                        {submitting === api.id ? "Submitting..." : "Submit for Approval"}
                      </Button>
                    )}
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild className="flex-1 bg-transparent">
                        <Link href={`/my-apis/${api.id}/edit`}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild className="flex-1 bg-transparent">
                        <Link href={`/my-apis/${api.id}/analytics`}>Analytics</Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(api.id)}
                        disabled={deleting === api.id}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Zap}
              title="No APIs yet"
              description="Create your first API to start earning from your services"
              action={{
                label: "Create API",
                onClick: () => router.push("/my-apis/new"),
              }}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
