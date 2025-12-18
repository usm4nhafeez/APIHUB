"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { APICard } from "@/components/api-card"
import { getMarketplaceAPIs } from "@/lib/api-client"
import type { API } from "@/lib/types"

export default function MarketplacePage() {
  const [apis, setApis] = useState<API[]>([])
  const [search, setSearch] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadAPIs()
  }, [])

  async function loadAPIs(searchTerm?: string) {
    try {
      setIsLoading(true)
      console.log("[v0] Loading marketplace APIs with search:", searchTerm)
      const data = await getMarketplaceAPIs(searchTerm)
      console.log("[v0] Loaded marketplace APIs:", data)
      setApis(data)
    } catch (error) {
      console.error("[v0] Error loading APIs:", error)
      // Show error to user
      setApis([])
    } finally {
      setIsLoading(false)
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    loadAPIs(search)
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="container mx-auto px-4 py-12">
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-bold">API Marketplace</h1>
            <p className="text-lg text-muted-foreground">Discover and integrate powerful APIs into your applications</p>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mb-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search APIs..."
                className="pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </form>

          {/* API Grid */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Loading APIs...</p>
            </div>
          ) : apis.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {apis.map((api) => (
                <APICard key={api.id} api={api} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center gap-4 py-12">
              <p className="text-lg text-muted-foreground">No APIs found</p>
              <p className="text-sm text-muted-foreground">Try adjusting your search or check back later</p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}
