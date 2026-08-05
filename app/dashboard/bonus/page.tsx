"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Loader2, Gift, Sparkles, CheckCircle2, ChevronDown, ArrowRight, X, ArrowLeft } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { bonusApi, settingsApi, platformApi, userAppIdApi, authApi, bonusTransactionApi } from "@/lib/api-client"
import type { Bonus, Platform, UserAppId, User } from "@/lib/types"
import { toast } from "react-hot-toast"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

const CARD = { background:"var(--card)", border:"1px solid var(--border)", borderRadius:"14px", overflow:"hidden" } as const
const BACK = { height:"38px", width:"38px", borderRadius:"10px", border:"1px solid var(--border)", background:"var(--card)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", flexShrink:0 } as const
const INPUT_S = { width:"100%", height:"44px", paddingLeft:"14px", paddingRight:"14px", borderRadius:"9px", border:"1.5px solid var(--border)", background:"var(--input)", color:"var(--foreground)", fontSize:"0.875rem", fontWeight:500, outline:"none", transition:"all 0.15s" } as const
const BTN_GOLD = { width:"100%", height:"44px", borderRadius:"9px", display:"flex", alignItems:"center", justifyContent:"center", gap:"8px", fontSize:"0.875rem", fontWeight:700, cursor:"pointer", border:"none", background:"linear-gradient(135deg,#c9a84c,#f0d080)", color:"#0d0d0d" } as const

export default function BonusPage() {
  const router = useRouter(); const { user } = useAuth()
  const [referralBonusEnabled, setReferralBonusEnabled] = useState(false)
  const [isLoadingSettings, setIsLoadingSettings] = useState(true)
  const [profile, setProfile] = useState<User|null>(null); const [loadP, setLoadP] = useState(true)
  const [bonuses, setBonuses] = useState<Bonus[]>([]); const [loadB, setLoadB] = useState(true)
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [betIds, setBetIds] = useState<UserAppId[]>([])
  const [loadPl, setLoadPl] = useState(false); const [loadBI, setLoadBI] = useState(false)
  const [selPl, setSelPl] = useState<Platform|null>(null)
  const [selBI, setSelBI] = useState<UserAppId|null>(null)
  const [amount, setAmount] = useState("")
  const [plOpen, setPlOpen] = useState(false); const [biOpen, setBiOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false); const [submitting, setSubmitting] = useState(false)
  const bonusAvail = profile?.bonus_available ?? 0

  useEffect(() => {
    if (!user) return
    const init = async () => {
      try {
        const s = await settingsApi.get(); const enabled = s?.referral_bonus === true
        setReferralBonusEnabled(enabled)
        if (!enabled) { router.push("/dashboard"); return }
        await Promise.all([fetchProfile(), fetchBonuses(), fetchPlatforms()])
      } catch { router.push("/dashboard") }
      finally { setIsLoadingSettings(false) }
    }
    init()
  }, [user, router])

  useEffect(() => { setSelBI(null); setBetIds([]); if (!selPl) return; fetchBetIds(selPl.id) }, [selPl])

  const fetchProfile = async () => { setLoadP(true); try { setProfile(await authApi.getProfile()) } catch {} finally { setLoadP(false) } }
  const fetchBonuses = async () => { setLoadB(true); try { setBonuses((await bonusApi.getAll(1)).results) } catch {} finally { setLoadB(false) } }
  const fetchPlatforms = async () => { setLoadPl(true); try { setPlatforms((await platformApi.getAll("deposit")).filter((p:Platform)=>p.enable)) } catch {} finally { setLoadPl(false) } }
  const fetchBetIds = async (id:string) => { setLoadBI(true); try { setBetIds(await userAppIdApi.getByPlatform(id)) } catch {} finally { setLoadBI(false) } }

  const validate = () => {
    if (!selPl){toast.error("Sélectionner une plateforme");return false}
    if (!selBI){toast.error("Sélectionner votre ID");return false}
    const n=Number(amount); if(!amount||n<=0){toast.error("Montant invalide");return false}
    if(n>bonusAvail){toast.error("Dépasse votre solde");return false}
    return true
  }

  const confirm = async () => {
    if (!selPl||!selBI) return; setSubmitting(true)
    try { await bonusTransactionApi.create({app:selPl.id,user_app_id:selBI.user_app_id,amount:Number(amount)}); toast.success("Transaction créée!"); setSelPl(null);setSelBI(null);setAmount("");setConfirmOpen(false); await Promise.all([fetchProfile(),fetchBonuses()]) }
    catch {} finally { setSubmitting(false) }
  }

  if (isLoadingSettings) return <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"60vh" }}><Loader2 style={{ width:"24px", height:"24px", color:"var(--accent)", animation:"spin 1s linear infinite" }}/></div>
  if (!referralBonusEnabled) return null

  return (
    <div className="animate-float-up" style={{ paddingBottom:"2rem" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"12px", padding:"1rem 0 1rem" }}>
        <button onClick={()=>router.back()} style={BACK}><ArrowLeft style={{ width:"16px", height:"16px", color:"var(--muted-foreground)" }}/></button>
        <div style={{ flex:1 }}>
          <h1 style={{ fontSize:"1.15rem", fontWeight:800, letterSpacing:"-0.025em" }}>Mes Bonus</h1>
          <p style={{ fontSize:"0.72rem", color:"var(--muted-foreground)", marginTop:"1px" }}>Parrainage & Récompenses</p>
        </div>
      </div>

      {/* Balance card */}
      <div style={{ borderRadius:"14px", padding:"1.25rem", marginBottom:"1rem", background:"linear-gradient(145deg,#1a1a2e 0%,#16213e 100%)", border:"1px solid rgba(201,168,76,0.20)", boxShadow:"0 8px 24px rgba(26,26,46,0.25)" }}>
        <p style={{ fontSize:"0.65rem", fontWeight:700, letterSpacing:"0.14em", textTransform:"uppercase", color:"rgba(201,168,76,0.65)", marginBottom:"6px" }}>Solde bonus disponible</p>
        {loadP ? <Loader2 style={{ width:"20px", height:"20px", color:"#c9a84c", animation:"spin 1s linear infinite" }}/> :
          <p style={{ fontSize:"2rem", fontWeight:800, color:"white", letterSpacing:"-0.03em" }}>
            {bonusAvail.toLocaleString()}<span style={{ fontSize:"0.9rem", fontWeight:500, color:"rgba(255,255,255,0.50)", marginLeft:"6px" }}>FCFA</span>
          </p>}
        <div style={{ marginTop:"12px", paddingTop:"12px", borderTop:"1px solid rgba(255,255,255,0.08)" }}>
          <p style={{ fontSize:"0.72rem", color:"rgba(255,255,255,0.40)" }}>{bonuses.length} bonus reçu(s)</p>
        </div>
      </div>

      {/* Form */}
      {!loadP && bonusAvail > 0 && (
        <div style={{ ...CARD, marginBottom:"1rem" }}>
          <div style={{ padding:"14px 16px 12px", borderBottom:"1px solid var(--border)", background:"var(--muted)" }}>
            <p style={{ fontSize:"0.82rem", fontWeight:700 }}>Convertir en crédit de pari</p>
            <p style={{ fontSize:"0.72rem", color:"var(--muted-foreground)", marginTop:"2px" }}>Transférez votre bonus vers votre compte</p>
          </div>
          <div style={{ padding:"1rem", display:"flex", flexDirection:"column", gap:"12px" }}>
            {/* Platform */}
            <div>
              <label style={{ fontSize:"0.65rem", fontWeight:700, letterSpacing:"0.10em", textTransform:"uppercase", color:"var(--muted-foreground)", display:"block", marginBottom:"5px" }}>Plateforme</label>
              <div style={{ position:"relative" }}>
                <button onClick={()=>{setPlOpen(!plOpen);setBiOpen(false)}} disabled={loadPl}
                  style={{ ...INPUT_S, display:"flex", alignItems:"center", justifyContent:"space-between", cursor:"pointer", height:"44px", paddingRight:"12px" } as any}>
                  {loadPl ? <span style={{ display:"flex", alignItems:"center", gap:"8px", color:"var(--muted-foreground)" }}><Loader2 style={{ width:"14px", height:"14px", animation:"spin 1s linear infinite" }}/>Chargement…</span>
                    : selPl ? <span style={{ display:"flex", alignItems:"center", gap:"8px" }}>{selPl.image&&<Image src={selPl.image} alt={selPl.name} width={18} height={18} style={{ objectFit:"contain", borderRadius:"4px" }}/>}<span style={{ fontWeight:600 }}>{selPl.name}</span></span>
                    : <span style={{ color:"var(--muted-foreground)" }}>Sélectionner une plateforme</span>}
                  <ChevronDown style={{ width:"14px", height:"14px", color:"var(--muted-foreground)", transform:plOpen?"rotate(180deg)":"none" }}/>
                </button>
                {plOpen && <div style={{ position:"absolute", zIndex:20, top:"100%", left:0, right:0, marginTop:"3px", background:"var(--card)", border:"1px solid var(--border)", borderRadius:"10px", boxShadow:"0 8px 24px rgba(0,0,0,0.10)", overflow:"hidden", maxHeight:"220px", overflowY:"auto" }}>
                  {platforms.length===0 ? <p style={{ padding:"1rem", fontSize:"0.82rem", color:"var(--muted-foreground)", textAlign:"center" }}>Aucune plateforme</p>
                    : platforms.map(p=>(
                      <button key={p.id} onClick={()=>{setSelPl(p);setPlOpen(false)}} style={{ width:"100%", display:"flex", alignItems:"center", gap:"10px", padding:"10px 14px", fontSize:"0.875rem", fontWeight:500, cursor:"pointer", border:"none", background:selPl?.id===p.id?"rgba(201,168,76,0.08)":"transparent", color:"var(--foreground)", textAlign:"left" }}>
                        {p.image&&<Image src={p.image} alt={p.name} width={20} height={20} style={{ objectFit:"contain", borderRadius:"4px" }}/>}
                        <span style={{ flex:1 }}>{p.name}</span>
                        {selPl?.id===p.id&&<CheckCircle2 style={{ width:"14px", height:"14px", color:"var(--accent)" }}/>}
                      </button>))}
                </div>}
              </div>
            </div>
            {/* BetID */}
            <div>
              <label style={{ fontSize:"0.65rem", fontWeight:700, letterSpacing:"0.10em", textTransform:"uppercase", color:"var(--muted-foreground)", display:"block", marginBottom:"5px" }}>ID de pari</label>
              <div style={{ position:"relative" }}>
                <button onClick={()=>{if(selPl){setBiOpen(!biOpen);setPlOpen(false)}}} disabled={!selPl||loadBI}
                  style={{ ...INPUT_S, display:"flex", alignItems:"center", justifyContent:"space-between", cursor:selPl?"pointer":"not-allowed", opacity:!selPl?0.55:1, height:"44px", paddingRight:"12px" } as any}>
                  {loadBI ? <span style={{ display:"flex", alignItems:"center", gap:"8px", color:"var(--muted-foreground)" }}><Loader2 style={{ width:"14px", height:"14px", animation:"spin 1s linear infinite" }}/>Chargement…</span>
                    : selBI ? <span style={{ fontFamily:"monospace", fontWeight:700 }}>{selBI.user_app_id}</span>
                    : <span style={{ color:"var(--muted-foreground)" }}>{selPl?"Sélectionner votre ID":"Choisir d'abord une plateforme"}</span>}
                  <ChevronDown style={{ width:"14px", height:"14px", color:"var(--muted-foreground)", transform:biOpen?"rotate(180deg)":"none" }}/>
                </button>
                {biOpen && <div style={{ position:"absolute", zIndex:20, top:"100%", left:0, right:0, marginTop:"3px", background:"var(--card)", border:"1px solid var(--border)", borderRadius:"10px", boxShadow:"0 8px 24px rgba(0,0,0,0.10)", overflow:"hidden", maxHeight:"220px", overflowY:"auto" }}>
                  {betIds.length===0 ? <div style={{ padding:"1rem", textAlign:"center" }}><p style={{ fontSize:"0.82rem", color:"var(--muted-foreground)", marginBottom:"6px" }}>Aucun ID enregistré</p><Link href="/dashboard/phones" style={{ fontSize:"0.78rem", fontWeight:700, color:"var(--accent)", textDecoration:"none" }}>Ajouter un ID →</Link></div>
                    : betIds.map(b=>(
                      <button key={b.id} onClick={()=>{setSelBI(b);setBiOpen(false)}} style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 14px", fontSize:"0.875rem", cursor:"pointer", border:"none", background:selBI?.id===b.id?"rgba(201,168,76,0.08)":"transparent", color:"var(--foreground)" }}>
                        <span style={{ fontFamily:"monospace", fontWeight:700 }}>{b.user_app_id}</span>
                        {selBI?.id===b.id&&<CheckCircle2 style={{ width:"14px", height:"14px", color:"var(--accent)" }}/>}
                      </button>))}
                </div>}
              </div>
            </div>
            {/* Amount */}
            <div>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"5px" }}>
                <label style={{ fontSize:"0.65rem", fontWeight:700, letterSpacing:"0.10em", textTransform:"uppercase", color:"var(--muted-foreground)" }}>Montant</label>
                <button onClick={()=>setAmount(String(bonusAvail))} style={{ fontSize:"0.72rem", fontWeight:700, color:"var(--accent)", background:"none", border:"none", cursor:"pointer" }}>Max: {bonusAvail.toLocaleString()} FCFA</button>
              </div>
              <div style={{ position:"relative" }}>
                <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Montant" style={{ ...INPUT_S, paddingRight:"52px" }}
                  onFocus={e=>{e.currentTarget.style.borderColor="var(--accent)";e.currentTarget.style.boxShadow="0 0 0 3px rgba(201,168,76,0.12)"}}
                  onBlur={e=>{e.currentTarget.style.borderColor="var(--border)";e.currentTarget.style.boxShadow="none"}}/>
                <span style={{ position:"absolute", right:"12px", top:"50%", transform:"translateY(-50%)", fontSize:"0.72rem", color:"var(--muted-foreground)", fontWeight:600 }}>FCFA</span>
              </div>
              {Number(amount)>bonusAvail&&bonusAvail>0&&<p style={{ fontSize:"0.72rem", color:"#c0392b", marginTop:"4px" }}>Dépasse votre solde disponible</p>}
            </div>
            <button onClick={()=>{if(validate())setConfirmOpen(true)}} disabled={!selPl||!selBI||!amount||Number(amount)>bonusAvail}
              style={{ ...BTN_GOLD, opacity:(!selPl||!selBI||!amount)?0.5:1 }}>
              Convertir le bonus <ArrowRight style={{ width:"15px", height:"15px" }}/>
            </button>
          </div>
        </div>
      )}

      {/* History */}
      <div>
        <h2 style={{ fontSize:"0.875rem", fontWeight:800, letterSpacing:"-0.02em", marginBottom:"0.75rem" }}>Historique des bonus</h2>
        {loadB ? <div style={{ display:"flex", alignItems:"center", justifyContent:"center", padding:"3rem 0" }}><Loader2 style={{ width:"22px", height:"22px", color:"var(--accent)", animation:"spin 1s linear infinite" }}/></div>
          : bonuses.length===0 ? (
            <div style={{ ...CARD, display:"flex", flexDirection:"column", alignItems:"center", padding:"3rem 1rem", textAlign:"center" }}>
              <div style={{ height:"48px", width:"48px", borderRadius:"12px", display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(201,168,76,0.08)", border:"1px solid rgba(201,168,76,0.18)", marginBottom:"12px" }}><Gift style={{ width:"20px", height:"20px", color:"var(--accent)" }}/></div>
              <p style={{ fontSize:"0.875rem", fontWeight:700 }}>Aucun bonus</p>
              <p style={{ fontSize:"0.75rem", color:"var(--muted-foreground)", marginTop:"4px" }}>Vos bonus de parrainage apparaîtront ici</p>
            </div>
          ) : (
            <div style={CARD}>
              {bonuses.map((b,i)=>(
                <div key={b.id} style={{ display:"flex", alignItems:"center", gap:"12px", padding:"14px 16px", borderTop:i>0?"1px solid var(--border)":"none" }}>
                  <div style={{ height:"36px", width:"36px", borderRadius:"9px", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, background:"rgba(201,168,76,0.10)", border:"1px solid rgba(201,168,76,0.20)" }}>
                    <Sparkles style={{ width:"15px", height:"15px", color:"var(--accent)" }}/>
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <p style={{ fontSize:"0.82rem", fontWeight:700, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{b.reason_bonus||"Bonus de parrainage"}</p>
                    <p style={{ fontSize:"0.7rem", color:"var(--muted-foreground)", marginTop:"2px" }}>{format(new Date(b.created_at),"dd MMM yyyy à HH:mm",{locale:fr})}</p>
                  </div>
                  <p style={{ fontSize:"0.82rem", fontWeight:800, color:"var(--accent)", flexShrink:0 }}>+{parseFloat(b.amount).toLocaleString()} <span style={{ fontSize:"0.65rem", opacity:0.7 }}>FCFA</span></p>
                </div>
              ))}
            </div>
          )}
      </div>

      {/* Modal */}
      {confirmOpen && (
        <div style={{ position:"fixed", inset:0, zIndex:50, display:"flex", alignItems:"flex-end", justifyContent:"center", padding:"1rem", background:"rgba(0,0,0,0.55)", backdropFilter:"blur(4px)" }}>
          <div style={{ width:"100%", maxWidth:"400px", background:"var(--card)", border:"1px solid var(--border)", borderRadius:"18px", overflow:"hidden" }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"16px 18px", borderBottom:"1px solid var(--border)" }}>
              <p style={{ fontSize:"1rem", fontWeight:800 }}>Confirmer la transaction</p>
              <button onClick={()=>setConfirmOpen(false)} disabled={submitting} style={{ height:"32px", width:"32px", borderRadius:"8px", border:"1px solid var(--border)", background:"var(--muted)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer" }}><X style={{ width:"14px", height:"14px", color:"var(--muted-foreground)" }}/></button>
            </div>
            <div style={{ padding:"16px 18px" }}>
              <div style={{ background:"var(--muted)", border:"1px solid var(--border)", borderRadius:"10px", padding:"14px", display:"flex", flexDirection:"column", gap:"10px" }}>
                {[["Plateforme",selPl?.name],["ID de pari",selBI?.user_app_id]].map(([l,v])=>(
                  <div key={l} style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}><span style={{ fontSize:"0.82rem", color:"var(--muted-foreground)" }}>{l}</span><span style={{ fontSize:"0.82rem", fontWeight:700 }}>{v}</span></div>
                ))}
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", paddingTop:"10px", borderTop:"1px solid var(--border)" }}>
                  <span style={{ fontSize:"0.82rem", color:"var(--muted-foreground)" }}>Montant</span>
                  <span style={{ fontSize:"1.1rem", fontWeight:800, color:"var(--accent)" }}>{Number(amount).toLocaleString()} FCFA</span>
                </div>
              </div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"10px", padding:"0 18px 18px" }}>
              <button onClick={()=>setConfirmOpen(false)} disabled={submitting} style={{ height:"44px", borderRadius:"9px", border:"1.5px solid var(--border)", background:"transparent", fontSize:"0.875rem", fontWeight:700, cursor:"pointer", color:"var(--muted-foreground)" }}>Annuler</button>
              <button onClick={confirm} disabled={submitting} style={{ ...BTN_GOLD, height:"44px", opacity:submitting?0.65:1 }}>
                {submitting?<Loader2 style={{ width:"16px", height:"16px", animation:"spin 1s linear infinite" }}/>:<>Confirmer <ArrowRight style={{ width:"15px", height:"15px" }}/></>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
