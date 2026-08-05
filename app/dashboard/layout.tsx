"use client"
import React, { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Loader2 } from "lucide-react"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const { user, isLoading } = useAuth()

  useEffect(() => { if (!isLoading && !user) router.push("/login") }, [user, isLoading, router])

  if (isLoading) return (
    <div style={{ display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "14px" }}>
        <div style={{ height: "44px", width: "44px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(145deg,#1a1a2e,#16213e)" }}>
          <Loader2 style={{ height: "20px", width: "20px", color: "white", animation: "spin 1s linear infinite" }} />
        </div>
        <p style={{ fontSize: "0.85rem", fontWeight: 500, color: "var(--muted-foreground)" }}>Chargement...</p>
      </div>
    </div>
  )

  if (!user) return null

  return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      <div style={{ maxWidth: "672px", margin: "0 auto", padding: "0 1rem" }}>
        {children}
      </div>
    </div>
  )
}
