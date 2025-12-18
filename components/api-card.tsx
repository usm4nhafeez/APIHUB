import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Users } from "lucide-react"
import type { API } from "@/lib/types"

interface APICardProps {
  api: API
}

export function APICard({ api }: APICardProps) {
  return (
    <Card className="flex flex-col transition-shadow hover:shadow-lg">
      <CardHeader>
        <CardTitle className="line-clamp-1">{api.name}</CardTitle>
        <CardDescription className="line-clamp-2">{api.description}</CardDescription>
      </CardHeader>
      <CardContent className="mt-auto">
        <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            <span>{api.subscribers.toLocaleString()} subscribers</span>
          </div>
          <span>{new Date(api.createdAt).toLocaleDateString()}</span>
        </div>
        <Button asChild className="w-full">
          <Link href={`/marketplace/${api.id}`}>View Details</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
