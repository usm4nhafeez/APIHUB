"use client"

import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { TestConsole } from "@/components/test-console"

export default function TestConsolePage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-12">
          <div className="mb-8">
            <h1 className="mb-2 text-4xl font-bold">API Test Console</h1>
            <p className="text-lg text-muted-foreground">Test API endpoints and see responses in real-time</p>
          </div>

          <TestConsole />
        </div>
      </main>

      <Footer />
    </div>
  )
}
