"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Bell, Check, RefreshCw, Loader2, ChevronLeft, ChevronRight, MessageSquare, ArrowLeft } from "lucide-react"
import { notificationApi } from "@/lib/api-client"
import { Notification } from "@/lib/types"
import { format, parseISO } from "date-fns"
import { fr } from "date-fns/locale"
import { toast } from "react-hot-toast"
import { fcmService } from "@/lib/firebase"
import type { MessagePayload } from "firebase/messaging"

interface FCMNotification {
  id: string; title: string; content: string; created_at: string
  is_read: boolean; is_fcm: true; payload?: MessagePayload
}
type CombinedNotification = Notification | FCMNotification

const CARD = { background: "var(--card)", border: "1px solid var(--border)", borderRadius: "14px", overflow: "hidden" } as const

export default function NotificationsPage() {
  const router = useRouter()
  const [notifications, setNotifications]     = useState<Notification[]>([])
  const [fcmNotifications, setFcmNotifications] = useState<FCMNotification[]>([])
  const [isLoading, setIsLoading]             = useState(true)
  const [isRefreshing, setIsRefreshing]       = useState(false)
  const [page, setPage]                       = useState(1)
  const [hasNext, setHasNext]                 = useState(false)
  const [hasPrevious, setHasPrevious]         = useState(false)

  const fetchNotifications = async (pageNum = 1) => {
    try {
      setIsRefreshing(pageNum === 1); setIsLoading(pageNum === 1)
      const r = await notificationApi.getAll(pageNum)
      setNotifications(r.results); setHasNext(!!r.next); setHasPrevious(!!r.previous); setPage(pageNum)
    } catch { toast.error("Échec du chargement") }
    finally { setIsLoading(false); setIsRefreshing(false) }
  }

  useEffect(() => { fetchNotifications() }, [])
  useEffect(() => {
    const h = () => fetchNotifications(page); window.addEventListener("focus", h)
    return () => window.removeEventListener("focus", h)
  }, [page])
  useEffect(() => {
    if (typeof window === "undefined") return
    const s = localStorage.getItem("fcm_notifications")
    if (s) { try { setFcmNotifications(JSON.parse(s)) } catch {} }
  }, [])
  useEffect(() => {
    if (typeof window === "undefined") return
    const handleFCM = (payload: MessagePayload) => {
      const n: FCMNotification = { id: `fcm-${Date.now()}`, title: payload.notification?.title || "Notification", content: payload.notification?.body || "", created_at: new Date().toISOString(), is_read: false, is_fcm: true, payload }
      setFcmNotifications(prev => { const u = [n, ...prev]; localStorage.setItem("fcm_notifications", JSON.stringify(u)); return u })
    }
    fcmService.setupForegroundListener(handleFCM)
    if ("serviceWorker" in navigator) {
      const h = (e: MessageEvent) => { if (e.data?.firebaseMessaging) handleFCM(e.data.firebaseMessaging) }
      navigator.serviceWorker.addEventListener("message", h)
      return () => navigator.serviceWorker.removeEventListener("message", h)
    }
  }, [])

  const markAsRead = async (id: number | string) => {
    if (typeof id === "string" && id.startsWith("fcm-")) {
      setFcmNotifications(prev => { const u = prev.map(n => n.id === id ? { ...n, is_read: true } : n); localStorage.setItem("fcm_notifications", JSON.stringify(u)); return u })
      return
    }
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
  }

  const fmt = (d: string) => { try { return format(parseISO(d), "dd MMM yyyy, HH:mm", { locale: fr }) } catch { return d } }
  const all: CombinedNotification[] = [...fcmNotifications, ...notifications].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
  const unread = all.filter(n => !n.is_read).length

  return (
    <div className="animate-float-up" style={{ paddingBottom: "2rem" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "1rem 0 1rem" }}>
        <button onClick={() => router.back()} style={{ height: "38px", width: "38px", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}>
          <ArrowLeft style={{ width: "16px", height: "16px", color: "var(--muted-foreground)" }} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: "1.15rem", fontWeight: 800, letterSpacing: "-0.025em" }}>Notifications</h1>
          <p style={{ fontSize: "0.72rem", color: "var(--muted-foreground)", marginTop: "1px" }}>{unread > 0 ? `${unread} non lue(s)` : "Tout est à jour"}</p>
        </div>
        <button onClick={() => fetchNotifications()} disabled={isRefreshing}
          style={{ height: "38px", width: "38px", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", opacity: isRefreshing ? 0.5 : 1 }}>
          <RefreshCw style={{ width: "15px", height: "15px", color: "var(--muted-foreground)", animation: isRefreshing ? "spin 1s linear infinite" : "none" }} />
        </button>
      </div>

      {isLoading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "4rem 0" }}>
          <Loader2 style={{ width: "24px", height: "24px", color: "var(--accent)", animation: "spin 1s linear infinite" }} />
        </div>
      ) : all.length === 0 ? (
        <div style={{ ...CARD, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "3.5rem 1rem", textAlign: "center" }}>
          <div style={{ height: "48px", width: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.18)", marginBottom: "12px" }}>
            <Bell style={{ width: "20px", height: "20px", color: "var(--accent)" }} />
          </div>
          <p style={{ fontSize: "0.875rem", fontWeight: 700 }}>Aucune notification</p>
          <p style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", marginTop: "4px" }}>Vos notifications apparaîtront ici.</p>
        </div>
      ) : (
        <div style={CARD}>
          {all.map((n, i) => {
            const isFCM = "is_fcm" in n && n.is_fcm
            return (
              <div key={n.id} style={{ padding: "14px 16px", borderTop: i > 0 ? "1px solid var(--border)" : "none", background: !n.is_read ? "rgba(201,168,76,0.03)" : "transparent" }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: "12px" }}>
                  <div style={{ height: "36px", width: "36px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: isFCM ? "#8b5cf6" : "linear-gradient(145deg,#1a1a2e,#16213e)" }}>
                    {isFCM ? <MessageSquare style={{ width: "15px", height: "15px", color: "white" }} /> : <Bell style={{ width: "15px", height: "15px", color: "#c9a84c" }} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                      <p style={{ fontSize: "0.82rem", fontWeight: 700, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{n.title}</p>
                      {!n.is_read && <span style={{ height: "7px", width: "7px", borderRadius: "9999px", background: "var(--accent)", flexShrink: 0 }} />}
                    </div>
                    <p style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", lineHeight: 1.5, marginBottom: "8px" }}>{n.content}</p>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontSize: "0.65rem", color: "var(--muted-foreground)", opacity: 0.7 }}>{fmt(n.created_at)}</span>
                      {!n.is_read && (
                        <button onClick={() => markAsRead(n.id)} style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.72rem", fontWeight: 700, color: "var(--accent)", background: "none", border: "none", cursor: "pointer" }}>
                          <Check style={{ width: "11px", height: "11px" }} />Marquer lu
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
          {(hasNext || hasPrevious) && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderTop: "1px solid var(--border)", background: "var(--muted)" }}>
              <p style={{ fontSize: "0.72rem", color: "var(--muted-foreground)" }}>Page {page}</p>
              <div style={{ display: "flex", gap: "6px" }}>
                {[{ dir: -1, ok: hasPrevious }, { dir: 1, ok: hasNext }].map(({ dir, ok }) => (
                  <button key={dir} onClick={() => fetchNotifications(page + dir)} disabled={!ok || isLoading}
                    style={{ height: "32px", width: "32px", borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)", display: "flex", alignItems: "center", justifyContent: "center", cursor: ok ? "pointer" : "not-allowed", opacity: !ok ? 0.35 : 1 }}>
                    {dir < 0 ? <ChevronLeft style={{ width: "14px", height: "14px", color: "var(--muted-foreground)" }} /> : <ChevronRight style={{ width: "14px", height: "14px", color: "var(--muted-foreground)" }} />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
