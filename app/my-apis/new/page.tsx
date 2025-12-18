"use client"

import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, X } from "lucide-react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createAPI, submitAPIForApproval } from "@/lib/api-client"

interface Endpoint {
  id: string
  method: string
  path: string
  description: string
}

export default function CreateAPIPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [baseUrl, setBaseUrl] = useState("")
  const [endpoints, setEndpoints] = useState<Endpoint[]>([{ id: "1", method: "GET", path: "", description: "" }])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")

  const addEndpoint = () => {
    setEndpoints([...endpoints, { id: Date.now().toString(), method: "GET", path: "", description: "" }])
  }

  const removeEndpoint = (id: string) => {
    setEndpoints(endpoints.filter((e) => e.id !== id))
  }

  const updateEndpoint = (id: string, field: keyof Endpoint, value: string) => {
    setEndpoints(endpoints.map((e) => (e.id === id ? { ...e, [field]: value } : e)))
  }

  const handleSubmit = async (submitForApproval: boolean) => {
    if (!name || !baseUrl) {
      setError("Name and Base URL are required")
      return
    }

    setIsSubmitting(true)
    setError("")

    try {
      const apiData = {
        name,
        description,
        base_url: baseUrl,
        endpoints: endpoints
          .filter((e) => e.path)
          .map((e) => ({
            path: e.path,
            method: e.method,
            description: e.description,
          })),
      }

      const response = await createAPI(apiData)
      console.log("[v0] Created API:", response)

      if (submitForApproval && response.id) {
        await submitAPIForApproval(response.id.toString())
        alert("API created and submitted for approval!")
      } else {
        alert("API saved as draft!")
      }

      router.push("/my-apis")
    } catch (err: any) {
      console.error("[v0] Create API error:", err)
      setError(err.message || "Failed to create API")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto max-w-4xl px-4 py-12">
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-bold">Create New API</h1>
            <p className="text-lg text-muted-foreground">Publish your API to the marketplace</p>
          </div>

          {error && (
            <div className="mb-6 rounded-lg border border-destructive bg-destructive/10 p-4 text-destructive">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>Enter the details of your API</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="name">API Name *</Label>
                  <Input id="name" placeholder="Weather API" value={name} onChange={(e) => setName(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="A comprehensive weather data API"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                  />
                </div>
                <div>
                  <Label htmlFor="baseUrl">Base URL *</Label>
                  <Input
                    id="baseUrl"
                    placeholder="https://api.example.com"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Endpoints</CardTitle>
                <CardDescription>Define the available endpoints</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {endpoints.map((endpoint) => (
                  <div key={endpoint.id} className="space-y-2 rounded-lg border p-4">
                    <div className="flex items-center gap-2">
                      <Select value={endpoint.method} onValueChange={(v) => updateEndpoint(endpoint.id, "method", v)}>
                        <SelectTrigger className="w-32">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="GET">GET</SelectItem>
                          <SelectItem value="POST">POST</SelectItem>
                          <SelectItem value="PUT">PUT</SelectItem>
                          <SelectItem value="DELETE">DELETE</SelectItem>
                          <SelectItem value="PATCH">PATCH</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input
                        placeholder="/endpoint"
                        value={endpoint.path}
                        onChange={(e) => updateEndpoint(endpoint.id, "path", e.target.value)}
                        className="flex-1"
                      />
                      <Button variant="ghost" size="icon" onClick={() => removeEndpoint(endpoint.id)} disabled={endpoints.length === 1}>
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <Input
                      placeholder="Endpoint description"
                      value={endpoint.description}
                      onChange={(e) => updateEndpoint(endpoint.id, "description", e.target.value)}
                    />
                  </div>
                ))}
                <Button variant="outline" onClick={addEndpoint} className="w-full bg-transparent">
                  <Plus className="mr-2 h-4 w-4" />
                  Add Endpoint
                </Button>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button variant="outline" onClick={() => handleSubmit(false)} className="flex-1 bg-transparent" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save as Draft"}
              </Button>
              <Button onClick={() => handleSubmit(true)} className="flex-1" disabled={isSubmitting}>
                {isSubmitting ? "Submitting..." : "Submit for Approval"}
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}