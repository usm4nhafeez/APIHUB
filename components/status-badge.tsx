import { cn } from "@/lib/utils"

type StatusType =
  | "DRAFT"
  | "PENDING"
  | "PUBLISHED"
  | "REJECTED"
  | "FREE"
  | "PREMIUM"
  | "ACTIVE"
  | "INACTIVE"
  | "BLOCKED"
  | "REVOKED"

interface StatusBadgeProps {
  status: StatusType
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variants: Record<StatusType, { bg: string; text: string; label: string }> = {
    DRAFT: {
      bg: "bg-muted",
      text: "text-muted-foreground",
      label: "Draft",
    },
    PENDING: {
      bg: "bg-yellow-500/10",
      text: "text-yellow-600",
      label: "Pending",
    },
    PUBLISHED: {
      bg: "bg-green-500/10",
      text: "text-green-600",
      label: "Published",
    },
    REJECTED: {
      bg: "bg-destructive/10",
      text: "text-destructive-foreground",
      label: "Rejected",
    },
    FREE: {
      bg: "bg-blue-500/10",
      text: "text-blue-600",
      label: "Free",
    },
    PREMIUM: {
      bg: "bg-purple-500/10",
      text: "text-purple-600",
      label: "Premium",
    },
    ACTIVE: {
      bg: "bg-green-500/10",
      text: "text-green-600",
      label: "Active",
    },
    INACTIVE: {
      bg: "bg-muted",
      text: "text-muted-foreground",
      label: "Inactive",
    },
    BLOCKED: {
      bg: "bg-destructive/10",
      text: "text-destructive-foreground",
      label: "Blocked",
    },
    REVOKED: {
      bg: "bg-destructive/10",
      text: "text-destructive-foreground",
      label: "Revoked",
    },
  }

  const variant = variants[status]

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variant.bg,
        variant.text,
        className
      )}
    >
      {variant.label}
    </span>
  )
}