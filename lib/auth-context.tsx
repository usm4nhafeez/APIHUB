"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { useUser, useAuth } from "@clerk/nextjs"
import { loginWithClerk, clearTokens, getUser, setTokens, setUser as storeUser } from "./api-client"

interface AuthContextType {
  user: any
  isLoading: boolean
  signOut: () => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  signOut: () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user: clerkUser, isLoaded } = useUser()
  const { getToken, signOut: clerkSignOut } = useAuth()
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function syncAuth() {
      if (!isLoaded) return

      if (clerkUser) {
        try {
          // Get Clerk session token
          const clerkToken = await getToken()
          if (clerkToken) {
            try {
              const authData = await loginWithClerk(clerkToken)
              setUser(authData.user)
            } catch (error) {
              console.error("[v0] Backend auth failed, using Clerk user data:", error)
              // Fallback: use Clerk user data directly
              const fallbackUser = {
                id: clerkUser.id,
                email: clerkUser.primaryEmailAddress?.emailAddress,
                role: "CONSUMER",
              }
              setUser(fallbackUser)
              storeUser(fallbackUser)
            }
          }
        } catch (error) {
          console.error("[v0] Auth sync error:", error)
        }
      } else {
        // Check if we have a stored user
        const storedUser = getUser()
        if (storedUser) {
          setUser(storedUser)
        } else {
          setUser(null)
        }
      }

      setIsLoading(false)
    }

    syncAuth()
  }, [clerkUser, isLoaded, getToken])

  const signOut = () => {
    clearTokens()
    setUser(null)
    clerkSignOut()
  }

  return <AuthContext.Provider value={{ user, isLoading, signOut }}>{children}</AuthContext.Provider>
}

export function useAuthContext() {
  return useContext(AuthContext)
}