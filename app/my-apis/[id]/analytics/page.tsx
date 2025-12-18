"use client"

import { useEffect, useState } from "react"
import { use } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Activity, AlertCircle, Clock, Download } from "lucide-react"
import Link from "next/link"
import { getAPIAnalytics, getAPIDetails } from "@/lib/api-client"
import type { API } from "@/lib/types"

interface PageProps {
  params: Promise<{ id: string }>
}

interface Analytics {
  api_id: number
  api_name: string
  period_days: number
  total_calls: number
  error_count: number
  avg_response_ms: number
  error_rate: number
  daily: Array<{ date: string; count: number }>
}

export default function AnalyticsPage({ params }: PageProps) {
  const { id } = use(params)
  const [api, setApi] = useState<API | null>(null)
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [period, setPeriod] = useState("7")

  useEffect(() => {
    loadData()
  }, [id])

  useEffect(() => {
    if (api) loadAnalytics()
  }, [period, api])

  async function loadData() {
    try {
      const apiData = await getAPIDetails(id)
      setApi(apiData)
    } catch (error) {
      console.error("[v0] Error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  async function loadAnalytics() {
    try {
      const data = await getAPIAnalytics(id, Number(period))
      setAnalytics(data)
    } catch (error) {
      console.error("[v0] Analytics error:", error)
    }
  }

  function exportCSV() {
    window.open(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/analytics/api/${id}/export/csv/?days=${period}`, "_blank")
  }

  function exportPDF() {
    window.open(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/analytics/api/${id}/export/pdf/?days=${period}`, "_blank")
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
          <Link href="/my-apis" className="mb-6 inline-flex items-center text-sm text-muted-foreground hover:text-primary">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to My APIs
          </Link>

          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="mb-2 text-4xl font-bold">{api?.name} Analytics</h1>
              <p className="text-lg text-muted-foreground">Monitor your API performance</p>
            </div>
            <div className="flex gap-2">
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" onClick={exportCSV}>
                <Download className="mr-2 h-4 w-4" />CSV
              </Button>
              <Button variant="outline" size="sm" onClick={exportPDF}>
                <Download className="mr-2 h-4 w-4" />PDF
              </Button>
            </div>
          </div>

          {analytics ? (
            <>
              <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Calls</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.total_calls.toLocaleString()}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Error Count</CardTitle>
                    <AlertCircle className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.error_count}</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Avg Response</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.avg_response_ms}ms</div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{analytics.error_rate}%</div>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Daily Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  {analytics.daily.length > 0 ? (
                    <div className="space-y-2">
                      {analytics.daily.map((day, i) => (
                        <div key={i} className="flex items-center justify-between border-b pb-2 last:border-0">
                          <span>{new Date(day.date).toLocaleDateString()}</span>
                          <span className="font-medium">{day.count} calls</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-center text-muted-foreground">No data for this period</p>
                  )}
                </CardContent>
              </Card>
            </>
          ) : (
            <p className="text-center text-muted-foreground">Loading analytics...</p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}