"use client"

import { useEffect, useState } from "react"
import { use } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { getAPIDetails, updateAPI, submitAPIForApproval } from "@/lib/api-client"
import { StatusBadge } from "@/components/status-badge"
import type { API } from "@/lib/types"

interface PageProps {
  params: Promise<{ id: string }>
}

export default function EditAPIPage({ params }: PageProps) {
  const { id } = use(params)
  const router = useRouter()
  const [api, setApi] = useState<API | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [baseUrl, setBaseUrl] = useState("")

  useEffect(() => {
    loadAPI()
  }, [id])

  async function loadAPI() {
    try {
      const data = await getAPIDetails(id)
      setApi(data)
      setName(data.name)
      setDescription(data.description || "")
      setBaseUrl(data.base_url)
    } catch (error) {
      console.error("[v0] Error loading API:", error)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleSave() {
    try {
      setIsSaving(true)
      await updateAPI(id, { name, description, base_url: baseUrl })
      alert("API updated!")
      router.push("/my-apis")
    } catch (error: any) {
      alert(error.message || "Failed to update")
    } finally {
      setIsSaving(false)
    }
  }

  async function handleSubmitForApproval() {
    try {
      setIsSaving(true)
      await submitAPIForApproval(id)
      alert("Submitted for approval!")
      router.push("/my-apis")
    } catch (error: any) {
      alert(error.message || "Failed to submit")
    } finally {
      setIsSaving(false)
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

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto max-w-4xl px-4 py-12">
          <Link href="/my-apis" className="mb-4 inline-flex items-center text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to My APIs
          </Link>

          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="mb-2 text-4xl font-bold">Edit API</h1>
              <StatusBadge status={api.status} />
            </div>
            {api.status === "DRAFT" && (
              <Button onClick={handleSubmitForApproval} disabled={isSaving}>
                Submit for Approval
              </Button>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>API Details</CardTitle>
              <CardDescription>Update your API information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">API Name</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
              </div>
              <div>
                <Label htmlFor="baseUrl">Base URL</Label>
                <Input id="baseUrl" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} />
              </div>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  )
}