"use client"

import { useEffect, useState } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users, DollarSign, CheckCircle, Clock, Zap, XCircle } from "lucide-react"
import { StatusBadge } from "@/components/status-badge"
import { getAdminDashboard, getAdminAPIs, getAdminUsers, reviewAPI, blockUser } from "@/lib/api-client"
import type { API, User } from "@/lib/types"

interface DashboardStats {
  users: { total: number; active: number }
  apis: { total: number; published: number; pending: number }
  subscriptions: number
  revenue: number
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [pendingAPIs, setPendingAPIs] = useState<API[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    try {
      const [dashboardData, apisData, usersData] = await Promise.all([
        getAdminDashboard(),
        getAdminAPIs("PENDING"),
        getAdminUsers(),
      ])
      setStats(dashboardData)
      setPendingAPIs(apisData)
      setUsers(usersData.slice(0, 5))
    } catch (error) {
      console.error("[v0] Admin error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleReviewAPI(id: number, action: "approve" | "reject") {
    try {
      setActionLoading(`api-${id}`)
      await reviewAPI(id.toString(), action)
      await loadData()
    } catch (error: any) {
      alert(error.message || "Failed")
    } finally {
      setActionLoading(null)
    }
  }

  async function handleBlockUser(id: number) {
    try {
      setActionLoading(`user-${id}`)
      await blockUser(id.toString())
      await loadData()
    } catch (error: any) {
      alert(error.message || "Failed")
    } finally {
      setActionLoading(null)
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
            <h1 className="mb-2 text-4xl font-bold">Admin Dashboard</h1>
            <p className="text-lg text-muted-foreground">Platform overview</p>
          </div>

          <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.users.total || 0}</div>
                <p className="text-xs text-muted-foreground">{stats?.users.active || 0} active</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total APIs</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.apis.total || 0}</div>
                <p className="text-xs text-muted-foreground">{stats?.apis.published || 0} published</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stats?.apis.pending || 0}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">${((stats?.revenue || 0) / 100).toFixed(2)}</div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Pending APIs</CardTitle>
                <CardDescription>Awaiting approval</CardDescription>
              </CardHeader>
              <CardContent>
                {pendingAPIs.length > 0 ? (
                  <div className="space-y-4">
                    {pendingAPIs.map((api) => (
                      <div key={api.id} className="rounded-lg border p-4">
                        <div className="mb-2 flex items-start justify-between">
                          <div>
                            <p className="font-medium">{api.name}</p>
                            <p className="text-sm text-muted-foreground">{api.owner_email}</p>
                          </div>
                          <StatusBadge status={api.status} />
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" className="flex-1" onClick={() => handleReviewAPI(api.id, "approve")} disabled={actionLoading === `api-${api.id}`}>
                            <CheckCircle className="mr-2 h-4 w-4" />Approve
                          </Button>
                          <Button variant="destructive" size="sm" className="flex-1" onClick={() => handleReviewAPI(api.id, "reject")} disabled={actionLoading === `api-${api.id}`}>
                            <XCircle className="mr-2 h-4 w-4" />Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground">No pending APIs</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Users</CardTitle>
              </CardHeader>
              <CardContent>
                {users.length > 0 ? (
                  <div className="space-y-4">
                    {users.map((user) => (
                      <div key={user.id} className="flex items-center justify-between border-b pb-4 last:border-0">
                        <div>
                          <p className="font-medium">{user.email}</p>
                          <p className="text-sm text-muted-foreground">{user.role}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={user.is_active ? "ACTIVE" : "BLOCKED"} />
                          <Button variant="outline" size="sm" onClick={() => handleBlockUser(user.id)} disabled={actionLoading === `user-${user.id}`}>
                            {user.is_active ? "Block" : "Unblock"}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-center text-muted-foreground">No users</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}