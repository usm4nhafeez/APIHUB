"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Play, Plus, X, ChevronDown, ChevronUp, Copy } from "lucide-react"
import { cn } from "@/lib/utils"
import { testAPI } from "@/lib/api-client"

interface Header {
  id: string
  key: string
  value: string
}

interface QueryParam {
  id: string
  key: string
  value: string
}

export function TestConsole() {
  const [method, setMethod] = useState<string>("GET")
  const [url, setUrl] = useState<string>("https://api.example.com/endpoint")
  const [headers, setHeaders] = useState<Header[]>([{ id: "1", key: "", value: "" }])
  const [queryParams, setQueryParams] = useState<QueryParam[]>([{ id: "1", key: "", value: "" }])
  const [body, setBody] = useState<string>('{\n  "example": "value"\n}')
  const [response, setResponse] = useState<any>(null)
  const [responseTime, setResponseTime] = useState<number | null>(null)
  const [statusCode, setStatusCode] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showHeaders, setShowHeaders] = useState(false)
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string>>({})

  const addHeader = () => {
    setHeaders([...headers, { id: Date.now().toString(), key: "", value: "" }])
  }

  const removeHeader = (id: string) => {
    setHeaders(headers.filter((h) => h.id !== id))
  }

  const updateHeader = (id: string, field: "key" | "value", value: string) => {
    setHeaders(headers.map((h) => (h.id === id ? { ...h, [field]: value } : h)))
  }

  const addQueryParam = () => {
    setQueryParams([...queryParams, { id: Date.now().toString(), key: "", value: "" }])
  }

  const removeQueryParam = (id: string) => {
    setQueryParams(queryParams.filter((q) => q.id !== id))
  }

  const updateQueryParam = (id: string, field: "key" | "value", value: string) => {
    setQueryParams(queryParams.map((q) => (q.id === id ? { ...q, [field]: value } : q)))
  }

  const sendRequest = async () => {
    setIsLoading(true)

    try {
      const headersObj: Record<string, string> = {}
      headers.forEach((h) => {
        if (h.key && h.value) {
          headersObj[h.key] = h.value
        }
      })

      const paramsObj: Record<string, string> = {}
      queryParams.forEach((p) => {
        if (p.key && p.value) {
          paramsObj[p.key] = p.value
        }
      })

      let parsedBody = undefined
      if (method !== "GET" && body) {
        try {
          parsedBody = JSON.parse(body)
        } catch {
          parsedBody = body
        }
      }

      const result = await testAPI({
        method,
        url,
        headers: headersObj,
        params: paramsObj,
        body: parsedBody,
      })

      console.log("[v0] Test API response:", result)

      setResponseTime(result.time_ms)
      setStatusCode(result.status)
      setResponse(result.data)
      setResponseHeaders(result.headers)
    } catch (error: any) {
      console.error("[v0] Test API error:", error)
      setStatusCode(500)
      setResponse({
        error: error.message || "Request failed",
      })
      setResponseHeaders({})
      setResponseTime(0)
    } finally {
      setIsLoading(false)
    }
  }

  const copyResponse = () => {
    if (response) {
      navigator.clipboard.writeText(JSON.stringify(response, null, 2))
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Request Panel */}
      <Card>
        <CardHeader>
          <CardTitle>Request</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Method and URL */}
          <div className="flex gap-2">
            <Select value={method} onValueChange={setMethod}>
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
            <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Enter URL" className="flex-1" />
          </div>

          {/* Headers */}
          <div>
            <Label className="mb-2 block">Headers</Label>
            <div className="space-y-2">
              {headers.map((header) => (
                <div key={header.id} className="flex gap-2">
                  <Input
                    placeholder="Key"
                    value={header.key}
                    onChange={(e) => updateHeader(header.id, "key", e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    placeholder="Value"
                    value={header.value}
                    onChange={(e) => updateHeader(header.id, "value", e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeHeader(header.id)}
                    disabled={headers.length === 1}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addHeader} className="w-full bg-transparent">
                <Plus className="mr-2 h-4 w-4" />
                Add Header
              </Button>
            </div>
          </div>

          {/* Query Parameters */}
          <div>
            <Label className="mb-2 block">Query Parameters</Label>
            <div className="space-y-2">
              {queryParams.map((param) => (
                <div key={param.id} className="flex gap-2">
                  <Input
                    placeholder="Key"
                    value={param.key}
                    onChange={(e) => updateQueryParam(param.id, "key", e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    placeholder="Value"
                    value={param.value}
                    onChange={(e) => updateQueryParam(param.id, "value", e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeQueryParam(param.id)}
                    disabled={queryParams.length === 1}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button variant="outline" size="sm" onClick={addQueryParam} className="w-full bg-transparent">
                <Plus className="mr-2 h-4 w-4" />
                Add Parameter
              </Button>
            </div>
          </div>

          {/* Body (for POST, PUT, PATCH) */}
          {(method === "POST" || method === "PUT" || method === "PATCH") && (
            <div>
              <Label className="mb-2 block">Body</Label>
              <Textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Enter JSON body"
                className="font-mono text-sm"
                rows={8}
              />
            </div>
          )}

          {/* Send Button */}
          <Button onClick={sendRequest} disabled={isLoading} className="w-full">
            <Play className="mr-2 h-4 w-4" />
            {isLoading ? "Sending..." : "Send Request"}
          </Button>
        </CardContent>
      </Card>

      {/* Response Panel */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Response</CardTitle>
            {response && (
              <Button variant="ghost" size="sm" onClick={copyResponse}>
                <Copy className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {response ? (
            <>
              {/* Status and Time */}
              <div className="flex items-center gap-4">
                <Badge
                  className={cn(
                    statusCode && statusCode >= 200 && statusCode < 300
                      ? "bg-success text-success-foreground"
                      : "bg-destructive text-destructive-foreground",
                  )}
                >
                  {statusCode}
                </Badge>
                <span className="text-sm text-muted-foreground">{responseTime}ms</span>
              </div>

              {/* Headers Toggle */}
              <div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowHeaders(!showHeaders)}
                  className="w-full justify-between bg-transparent"
                >
                  Headers
                  {showHeaders ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </Button>
                {showHeaders && (
                  <div className="mt-2 rounded-lg bg-muted p-4">
                    <pre className="text-xs">
                      {Object.entries(responseHeaders).map(([key, value]) => (
                        <div key={key}>
                          <span className="text-primary">{key}:</span> {value}
                        </div>
                      ))}
                    </pre>
                  </div>
                )}
              </div>

              {/* Body */}
              <div>
                <Label className="mb-2 block">Body</Label>
                <div className="rounded-lg bg-slate-900 p-4">
                  <pre className="overflow-x-auto text-sm text-slate-50">
                    <code>{JSON.stringify(response, null, 2)}</code>
                  </pre>
                </div>
              </div>
            </>
          ) : (
            <div className="flex h-64 items-center justify-center text-muted-foreground">
              <p>Send a request to see the response</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
