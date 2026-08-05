"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Loader2, Ticket, Copy, Check, ArrowLeft } from "lucide-react"
import { couponApi, platformApi, settingsApi, transactionApi } from "@/lib/api-client"
import type { Coupon, Platform } from "@/lib/types"
import { toast } from "react-hot-toast"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

const CARD = { background:"var(--card)", border:"1px solid var(--border)", borderRadius:"14px", overflow:"hidden" } as const
const BACK = { height:"38px", width:"38px", borderRadius:"10px", border:"1px solid var(--border)", background:"var(--card)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0 } as const

export default function CouponPage() {
  const router = useRouter(); const { user } = useAuth()
  const [isLoadingSettings, setIsLoadingSettings] = useState(true)
  const [couponAccessEnabled, setCouponAccessEnabled] = useState(false)
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    const init = async () => {
      try {
        const s = await settingsApi.get()
        const req = s?.requires_deposit_to_view_coupon === true
        const min: number = s?.minimun_deposit_before_view_coupon ?? 0
        if (!req) { setCouponAccessEnabled(true); await Promise.all([fetchCoupons(), fetchPlatforms()]); return }
        const h = await transactionApi.getHistory({ type_trans:"deposit", status:"accept", page_size:100 })
        if (!h.results.some((tx: any) => tx.amount >= min)) { toast.error(`Dépôt min. requis: ${min.toLocaleString()} FCFA`); router.push("/dashboard"); return }
        setCouponAccessEnabled(true); await Promise.all([fetchCoupons(), fetchPlatforms()])
      } catch { router.push("/dashboard") }
      finally { setIsLoadingSettings(false) }
    }
    init()
  }, [user, router])

  const fetchPlatforms = async () => { try { setPlatforms(await platformApi.getAll()) } catch {} }
  const fetchCoupons = async () => { setIsLoading(true); try { setCoupons((await couponApi.getAll(1)).results) } catch { toast.error("Erreur de chargement") } finally { setIsLoading(false) } }
  const getPlatformName = (id: string) => platforms.find(p => p.id === id)?.name || "Plateforme"
  const copy = (code: string) => { navigator.clipboard.writeText(code); setCopiedCode(code); toast.success("Code copié!"); setTimeout(() => setCopiedCode(null), 2000) }

  if (isLoadingSettings) return <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"60vh" }}><Loader2 style={{ width:"24px", height:"24px", color:"var(--accent)", animation:"spin 1s linear infinite" }}/></div>
  if (!couponAccessEnabled) return null

  return (
    <div className="animate-float-up" style={{ paddingBottom:"2rem" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"12px", padding:"1rem 0 1rem" }}>
        <button onClick={() => router.back()} style={BACK}><ArrowLeft style={{ width:"16px", height:"16px", color:"var(--muted-foreground)" }}/></button>
        <div style={{ flex:1 }}>
          <h1 style={{ fontSize:"1.15rem", fontWeight:800, letterSpacing:"-0.025em" }}>Mes Coupons</h1>
          <p style={{ fontSize:"0.72rem", color:"var(--muted-foreground)", marginTop:"1px" }}>{coupons.length} coupon(s) disponible(s)</p>
        </div>
      </div>

      {isLoading ? (
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:"4rem 0" }}>
          <Loader2 style={{ width:"24px", height:"24px", color:"var(--accent)", animation:"spin 1s linear infinite" }}/>
        </div>
      ) : coupons.length === 0 ? (
        <div style={{ ...CARD, display:"flex", flexDirection:"column", alignItems:"center", padding:"3.5rem 1rem", textAlign:"center" }}>
          <div style={{ height:"48px", width:"48px", borderRadius:"12px", display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(39,174,96,0.08)", border:"1px solid rgba(39,174,96,0.18)", marginBottom:"12px" }}>
            <Ticket style={{ width:"20px", height:"20px", color:"#27ae60" }}/>
          </div>
          <p style={{ fontSize:"0.875rem", fontWeight:700 }}>Aucun coupon</p>
          <p style={{ fontSize:"0.75rem", color:"var(--muted-foreground)", marginTop:"4px" }}>Vos coupons de pari apparaîtront ici.</p>
        </div>
      ) : (
        <div style={{ display:"grid", gap:"10px", gridTemplateColumns:"1fr" }}>
          {coupons.map(c => (
            <div key={c.id} style={{ ...CARD, padding:"1rem" }}>
              <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", gap:"8px", marginBottom:"10px" }}>
                <div style={{ minWidth:0 }}>
                  <p style={{ fontFamily:"monospace", fontSize:"1.25rem", fontWeight:800, letterSpacing:"0.05em", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{c.code}</p>
                  <p style={{ fontSize:"0.72rem", color:"var(--muted-foreground)", marginTop:"2px" }}>{getPlatformName(c.bet_app)}</p>
                </div>
                <span style={{ flexShrink:0, padding:"3px 8px", borderRadius:"6px", background:"rgba(39,174,96,0.10)", color:"#27ae60", fontSize:"0.65rem", fontWeight:700, border:"1px solid rgba(39,174,96,0.20)" }}>Coupon</span>
              </div>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"12px" }}>
                <span style={{ fontSize:"0.72rem", color:"var(--muted-foreground)" }}>Créé le</span>
                <span style={{ fontSize:"0.78rem", fontWeight:600 }}>{format(new Date(c.created_at), "dd MMM yyyy", { locale:fr })}</span>
              </div>
              <button onClick={() => copy(c.code)}
                style={{ width:"100%", height:"40px", borderRadius:"9px", display:"flex", alignItems:"center", justifyContent:"center", gap:"7px", fontSize:"0.82rem", fontWeight:700, cursor:"pointer", border:"none", background:copiedCode===c.code?"#27ae60":"linear-gradient(135deg,#c9a84c,#f0d080)", color:copiedCode===c.code?"white":"#0d0d0d" }}>
                {copiedCode===c.code ? <><Check style={{ width:"15px", height:"15px" }}/>Copié!</> : <><Copy style={{ width:"15px", height:"15px" }}/>Copier le code</>}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
