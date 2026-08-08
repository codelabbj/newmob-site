"use client"
import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import {
  ArrowDownToLine, ArrowUpFromLine, Bell, ChevronRight,
  Gift, Send, Clock, CheckCircle2, XCircle, AlertCircle,
  Bitcoin, Ticket, Wallet, Download,
} from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { transactionApi, advertisementApi, settingsApi, notificationApi } from "@/lib/api-client"
import type { Transaction, Advertisement } from "@/lib/types"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { getBrandConfig } from "@/lib/brand-config"

const ST: Record<string, any> = {
  pending:      { icon: Clock,        color: "#e67e22", bg: "rgba(230,126,34,0.10)",  label: "En attente" },
  accept:       { icon: CheckCircle2, color: "#27ae60", bg: "rgba(39,174,96,0.10)",   label: "Accepté" },
  init_payment: { icon: Clock,        color: "#e67e22", bg: "rgba(230,126,34,0.10)",  label: "En attente" },
  error:        { icon: XCircle,      color: "#c0392b", bg: "rgba(192,57,43,0.10)",   label: "Erreur" },
  reject:       { icon: XCircle,      color: "#c0392b", bg: "rgba(192,57,43,0.10)",   label: "Rejeté" },
  timeout:      { icon: AlertCircle,  color: "#7f8c8d", bg: "rgba(127,140,141,0.10)", label: "Expiré" },
  cancel:       { icon: XCircle,      color: "#7f8c8d", bg: "rgba(127,140,141,0.10)", label: "Annulé" },
  annuler:      { icon: XCircle,      color: "#7f8c8d", bg: "rgba(127,140,141,0.10)", label: "Annulé" },
}
const gs = (s: string) => ST[s] || ST.timeout

export default function DashboardPage() {
  const brand = getBrandConfig()
  const { user } = useAuth()
  const router = useRouter()
  const [txs, setTxs] = useState<Transaction[]>([])
  const [loadingTx, setLoadingTx] = useState(true)
  const [ads, setAds] = useState<Advertisement[]>([])
  const [adIdx, setAdIdx] = useState(0)
  const [chat, setChat] = useState(false)
  const [referralEnabled, setReferralEnabled] = useState(false)
  const [whatsapp, setWhatsapp] = useState("")
  const [telegram, setTelegram] = useState("")
  const [unread, setUnread] = useState(0)

  const handleRow = (tx: Transaction) => {
    sessionStorage.setItem("cached_transaction", JSON.stringify(tx))
    router.push(`/dashboard/history/detail?id=${tx.reference}`)
  }

  useEffect(() => {
    window.history.replaceState(null, "", window.location.href)
    const h = () => window.history.pushState(null, "", window.location.href)
    window.addEventListener("popstate", h)
    return () => window.removeEventListener("popstate", h)
  }, [])

  const fetchAll = async () => {
    try { setLoadingTx(true); const d = await transactionApi.getHistory({ page: 1, page_size: 5 }); setTxs(d.results) } catch {} finally { setLoadingTx(false) }
    try { const r = await advertisementApi.get(); if (r?.results) setAds(r.results.filter((a: any) => a.enable && (a.image || a.image_url))) } catch {}
    try { const s = await settingsApi.get(); setReferralEnabled(s?.referral_bonus === true); setWhatsapp(s?.whatsapp_phone || ""); setTelegram(s?.telegram || "") } catch {}
    try { const r = await notificationApi.getAll(1); setUnread(r.results.filter((n: any) => !n.is_read).length) } catch {}
  }

  useEffect(() => { if (user) fetchAll() }, [user])
  useEffect(() => {
    if (ads.length <= 1) return
    const id = setInterval(() => setAdIdx(p => (p + 1) % ads.length), 6000)
    return () => clearInterval(id)
  }, [ads.length])

  const curAd = ads[adIdx] as any
  const initials = `${(user?.first_name?.charAt(0) || "U").toUpperCase()}${(user?.last_name?.charAt(0) || "").toUpperCase()}`

  return (
    <div style={{ paddingBottom: "2rem" }}>

      {/* TOP NAV */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "1rem 0 0.75rem" }}>
        <div>
          <p style={{ fontSize: "0.6rem", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--muted-foreground)", marginBottom: "1px" }}>{brand.name}</p>
          <div style={{ width: "28px", height: "2px", background: "linear-gradient(90deg,#c9a84c,#f0d080)", borderRadius: "2px" }} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Link href="/notifications" style={{ position: "relative", display: "flex", height: "38px", width: "38px", alignItems: "center", justifyContent: "center", borderRadius: "10px", border: "1px solid var(--border)", background: "var(--card)", textDecoration: "none" }}>
            <Bell style={{ width: "16px", height: "16px", color: "var(--muted-foreground)" }} />
            {unread > 0 && <span style={{ position: "absolute", top: "-4px", right: "-4px", height: "16px", width: "16px", display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "9999px", background: "#c0392b", fontSize: "9px", fontWeight: 700, color: "white" }}>{unread > 9 ? "9+" : unread}</span>}
          </Link>
          <Link href="/dashboard/profile" style={{ display: "flex", height: "38px", width: "38px", alignItems: "center", justifyContent: "center", borderRadius: "10px", background: "linear-gradient(145deg,#1a1a2e,#16213e)", border: "1px solid rgba(201,168,76,0.25)", fontSize: "12px", fontWeight: 800, color: "white", textDecoration: "none" }}>{initials}</Link>
        </div>
      </div>

      {/* GREETING */}
      <div style={{ paddingBottom: "1.25rem", borderBottom: "1px solid var(--border)", marginBottom: "1.25rem" }}>
        <p style={{ fontSize: "0.8rem", fontWeight: 500, color: "var(--muted-foreground)", marginBottom: "4px" }}>Bienvenue,</p>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.1, color: "var(--foreground)" }}>
          {user?.first_name || "Client"}{" "}
          <span style={{ color: "var(--muted-foreground)", fontWeight: 600 }}>{user?.last_name || ""}</span>
        </h1>
      </div>

      {/* ACTIONS */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "1.5rem", overflowX: "auto", paddingBottom: "4px" }}>
        <Link href="/dashboard/deposit" style={{ flex: "0 0 auto", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "16px", padding: "16px", borderRadius: "14px", minWidth: "120px", background: "linear-gradient(145deg,#1a1a2e 0%,#16213e 100%)", border: "1px solid rgba(201,168,76,0.20)", boxShadow: "0 4px 16px rgba(26,26,46,0.25)", textDecoration: "none" }}>
          <div style={{ height: "36px", width: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg,#c9a84c,#f0d080)" }}>
            <ArrowDownToLine style={{ width: "18px", height: "18px", color: "#0d0d0d" }} />
          </div>
          <div>
            <p style={{ fontSize: "0.85rem", fontWeight: 800, color: "white", letterSpacing: "-0.01em" }}>Dépôt</p>
            <p style={{ fontSize: "0.65rem", color: "rgba(201,168,76,0.65)", marginTop: "2px", fontWeight: 600 }}>Instantané</p>
          </div>
        </Link>

        <Link href="/dashboard/withdrawal" style={{ flex: "0 0 auto", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "16px", padding: "16px", borderRadius: "14px", minWidth: "120px", background: "var(--card)", border: "1px solid var(--border)", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", textDecoration: "none" }}>
          <div style={{ height: "36px", width: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(230,126,34,0.10)" }}>
            <ArrowUpFromLine style={{ width: "18px", height: "18px", color: "#e67e22" }} />
          </div>
          <div>
            <p style={{ fontSize: "0.85rem", fontWeight: 800, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Retrait</p>
            <p style={{ fontSize: "0.65rem", color: "var(--muted-foreground)", marginTop: "2px", fontWeight: 600 }}>Sécurisé</p>
          </div>
        </Link>

        <Link href="/dashboard/coupon" style={{ flex: "0 0 auto", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "16px", padding: "16px", borderRadius: "14px", minWidth: "120px", background: "var(--card)", border: "1px solid var(--border)", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", textDecoration: "none" }}>
          <div style={{ height: "36px", width: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(39,174,96,0.10)" }}>
            <Ticket style={{ width: "18px", height: "18px", color: "#27ae60" }} />
          </div>
          <div>
            <p style={{ fontSize: "0.85rem", fontWeight: 800, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Coupons</p>
            <p style={{ fontSize: "0.65rem", color: "var(--muted-foreground)", marginTop: "2px", fontWeight: 600 }}>Réductions</p>
          </div>
        </Link>

        {referralEnabled && (
          <Link href="/dashboard/bonus" style={{ flex: "0 0 auto", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: "16px", padding: "16px", borderRadius: "14px", minWidth: "120px", background: "var(--card)", border: "1px solid var(--border)", boxShadow: "0 2px 8px rgba(0,0,0,0.05)", textDecoration: "none" }}>
            <div style={{ height: "36px", width: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(201,168,76,0.10)" }}>
              <Gift style={{ width: "18px", height: "18px", color: "#c9a84c" }} />
            </div>
            <div>
              <p style={{ fontSize: "0.85rem", fontWeight: 800, color: "var(--foreground)", letterSpacing: "-0.01em" }}>Bonus</p>
              <p style={{ fontSize: "0.65rem", color: "var(--muted-foreground)", marginTop: "2px", fontWeight: 600 }}>Parrainage</p>
            </div>
          </Link>
        )}
      </div>

      {/* ADS */}
      {ads.length > 0 && curAd && (
        <div className="rounded-2xl overflow-hidden" style={{ aspectRatio: "21/8", border: "1px solid var(--border)", marginBottom: "1.5rem" }}>
          <div className="relative w-full h-full cursor-pointer" onClick={() => curAd.link && window.open(curAd.link, "_blank")}>
            <Image src={curAd.image || curAd.image_url || ""} alt="" fill className="object-cover" />
            <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(to top,rgba(0,0,0,0.35),transparent 55%)" }} />
            {ads.length > 1 && (
              <div style={{ position: "absolute", bottom: "10px", left: "50%", transform: "translateX(-50%)", display: "flex", gap: "5px", pointerEvents: "none" }}>
                {ads.map((_, i) => <span key={i} style={{ height: "5px", width: i === adIdx ? "18px" : "5px", borderRadius: "9999px", background: i === adIdx ? "#c9a84c" : "rgba(255,255,255,0.40)", transition: "all 0.25s" }} />)}
              </div>
            )}
          </div>
        </div>
      )}

      {/* QUICK LINKS */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "1.5rem" }}>
        <Link href="/dashboard/history" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: "12px", background: "var(--card)", border: "1px solid var(--border)", textDecoration: "none" }}>
          <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--foreground)" }}>Historique</span>
          <ChevronRight style={{ width: "14px", height: "14px", color: "var(--muted-foreground)" }} />
        </Link>
        <Link href="/dashboard/profile" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderRadius: "12px", background: "var(--card)", border: "1px solid var(--border)", textDecoration: "none" }}>
          <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--foreground)" }}>Mon profil</span>
          <ChevronRight style={{ width: "14px", height: "14px", color: "var(--muted-foreground)" }} />
        </Link>
      </div>

      {/* DOWNLOAD APP BANNER */}
      <a href={brand.apkUrl} download={brand.apkFileName} className="surface-hero rounded-2xl"
        style={{ display: "flex", alignItems: "center", gap: "14px", padding: "14px 16px", textDecoration: "none", marginBottom: "1.5rem" }}>
        <div style={{ height: "42px", width: "42px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.18)" }}>
          <Download style={{ width: "18px", height: "18px", color: "white" }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "white" }}>Télécharger l'app Android</p>
          <p style={{ fontSize: "0.72rem", color: "rgba(255,255,255,0.50)", marginTop: "2px" }}>APK officiel · {brand.name} · Gratuit</p>
        </div>
        <ChevronRight style={{ width: "16px", height: "16px", color: "rgba(201,168,76,0.80)", flexShrink: 0 }} />
      </a>

      {/* TRANSACTIONS */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
          <h2 style={{ fontSize: "0.875rem", fontWeight: 800, letterSpacing: "-0.02em" }}>Transactions récentes</h2>
          <Link href="/dashboard/history" style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--accent)", display: "flex", alignItems: "center", gap: "2px", textDecoration: "none" }}>
            Tout voir <ChevronRight style={{ width: "14px", height: "14px" }} />
          </Link>
        </div>
        <div style={{ borderRadius: "14px", overflow: "hidden", border: "1px solid var(--border)", background: "var(--card)" }}>
          {loadingTx ? (
            [0, 1, 2].map(i => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px", borderTop: i > 0 ? "1px solid var(--border)" : "none" }}>
                <div className="skeleton" style={{ height: "40px", width: "40px", borderRadius: "10px", flexShrink: 0 }} />
                <div style={{ flex: 1 }}><div className="skeleton" style={{ height: "12px", width: "55%", borderRadius: "6px", marginBottom: "6px" }} /><div className="skeleton" style={{ height: "10px", width: "35%", borderRadius: "6px" }} /></div>
                <div className="skeleton" style={{ height: "14px", width: "60px", borderRadius: "6px" }} />
              </div>
            ))
          ) : txs.length === 0 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px", padding: "2.5rem 1rem", textAlign: "center" }}>
              <div style={{ height: "48px", width: "48px", borderRadius: "12px", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.18)" }}><Wallet style={{ width: "20px", height: "20px", color: "var(--accent)" }} /></div>
              <div><p style={{ fontSize: "0.875rem", fontWeight: 700 }}>Aucune transaction</p><p style={{ fontSize: "0.75rem", marginTop: "3px", color: "var(--muted-foreground)" }}>Commencez par un dépôt</p></div>
              <Link href="/dashboard/deposit" style={{ padding: "0 1.25rem", height: "36px", borderRadius: "8px", fontSize: "0.8rem", fontWeight: 700, color: "#0d0d0d", background: "linear-gradient(135deg,#c9a84c,#f0d080)", display: "flex", alignItems: "center", textDecoration: "none" }}>Déposer maintenant</Link>
            </div>
          ) : (
            txs.map((tx, i) => {
              const st = gs(tx.status); const SI = st.icon
              const txType = tx.type_trans as string; const isDep = txType === "deposit"; const isBuy = txType === "buy"; const isSale = txType === "sale"
              const lbl = isBuy ? "Achat Crypto" : isSale ? "Vente Crypto" : isDep ? "Dépôt" : "Retrait"
              const icBg = isDep ? "rgba(39,174,96,0.10)" : "rgba(230,126,34,0.10)"
              const icC = isDep ? "#27ae60" : "#e67e22"; const amtC = isDep || isSale ? "#27ae60" : "#e67e22"
              return (
                <button key={tx.reference || i} onClick={() => handleRow(tx)}
                  style={{ width: "100%", display: "flex", alignItems: "center", gap: "12px", padding: "14px 16px", textAlign: "left", background: "transparent", border: "none", cursor: "pointer", borderTop: i > 0 ? "1px solid var(--border)" : "none", transition: "background 0.15s" }}
                  onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = "var(--muted)"}
                  onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = "transparent"}>
                  <div style={{ height: "40px", width: "40px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: icBg }}>
                    {isBuy || isSale ? <Bitcoin style={{ width: "16px", height: "16px", color: icC }} /> : isDep ? <ArrowDownToLine style={{ width: "16px", height: "16px", color: icC }} /> : <ArrowUpFromLine style={{ width: "16px", height: "16px", color: icC }} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: "0.8rem", fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: "var(--foreground)" }}>{lbl}</p>
                    <p style={{ fontSize: "0.7rem", marginTop: "2px", color: "var(--muted-foreground)" }}>{(tx as any).app_name || ""} · {tx.created_at ? format(new Date(tx.created_at), "dd MMM", { locale: fr }) : ""}</p>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "4px", flexShrink: 0 }}>
                    <p style={{ fontSize: "0.8rem", fontWeight: 800, color: amtC }}>{isDep || isSale ? "+" : "−"}{tx.amount?.toLocaleString()} <span style={{ fontSize: "0.65rem", opacity: 0.6 }}>FCFA</span></p>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "3px", padding: "2px 7px", borderRadius: "9999px", fontSize: "0.65rem", fontWeight: 700, background: st.bg, color: st.color }}><SI style={{ width: "10px", height: "10px" }} />{st.label}</span>
                  </div>
                </button>
              )
            })
          )}
        </div>
      </div>

      {/* CHAT */}
      {(whatsapp || telegram) && (
        <div style={{ position: "fixed", bottom: "24px", right: "16px", zIndex: 20 }}>
          {chat && (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "10px" }}>
              {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 16px", borderRadius: "14px", background: "#25D366", color: "white", fontSize: "0.8rem", fontWeight: 700, boxShadow: "0 4px 12px rgba(37,211,102,0.35)", textDecoration: "none" }}><Send style={{ width: "15px", height: "15px" }} />WhatsApp</a>}
              {telegram && <a href={`https://t.me/${telegram}`} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 16px", borderRadius: "14px", background: "#229ED9", color: "white", fontSize: "0.8rem", fontWeight: 700, boxShadow: "0 4px 12px rgba(34,158,217,0.35)", textDecoration: "none" }}><Send style={{ width: "15px", height: "15px" }} />Telegram</a>}
            </div>
          )}
          <button onClick={() => setChat(!chat)} style={{ height: "48px", width: "48px", borderRadius: "14px", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(145deg,#1a1a2e,#16213e)", border: "1px solid rgba(201,168,76,0.28)", boxShadow: "0 8px 24px rgba(26,26,46,0.30)", color: "white", cursor: "pointer" }}>
            <Send style={{ width: "18px", height: "18px" }} />
          </button>
        </div>
      )}
    </div>
  )
}
