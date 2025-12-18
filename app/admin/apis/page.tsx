"use client"

import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { mockAPIs } from "@/lib/mock-data"
import { StatusBadge } from "@/components/status-badge"
import { useState } from "react"
import { CheckCircle, X } from "lucide-react"

export default function AdminAPIsPage() {
  const [statusFilter, setStatusFilter] = useState("ALL")

  const filteredAPIs = statusFilter === "ALL" ? mockAPIs : mockAPIs.filter((api) => api.status === statusFilter)

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="mb-2 text-4xl font-bold">API Management</h1>
              <p className="text-lg text-muted-foreground">Review and manage all APIs on the platform</p>
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="PUBLISHED">Published</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>All APIs</CardTitle>
              <CardDescription>
                Showing {filteredAPIs.length} {statusFilter.toLowerCase()} APIs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredAPIs.map((api) => (
                  <div
                    key={api.id}
                    className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex-1">
                      <div className="mb-1 flex items-center gap-2">
                        <p className="font-medium">{api.name}</p>
                        <StatusBadge status={api.status} />
                      </div>
                      <p className="mb-2 text-sm text-muted-foreground line-clamp-1">{api.description}</p>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                        <span>Owner: {api.owner}</span>
                        <span>Subscribers: {api.subscribers.toLocaleString()}</span>
                        <span>Created: {new Date(api.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {api.status === "PENDING" && (
                        <>
                          <Button size="sm">
                            <CheckCircle className="mr-2 h-4 w-4" />
                            Approve
                          </Button>
                          <Button variant="destructive" size="sm">
                            <X className="mr-2 h-4 w-4" />
                            Reject
                          </Button>
                        </>
                      )}
                      {api.status === "PUBLISHED" && (
                        <Button variant="outline" size="sm" className="bg-transparent">
                          View Details
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  )
}
