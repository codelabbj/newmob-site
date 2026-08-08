"use client"
import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { Copy, Check, LogOut, Eye, EyeOff, ArrowLeft, Download } from "lucide-react"
import toast from "react-hot-toast"
import { authApi } from "@/lib/api-client"
import { ThemeToggle } from "@/components/theme-toggle"
import { getBrandConfig } from "@/lib/brand-config"

function CGInput({value,onChange,type="text",placeholder="",right}:{value:string;onChange:(v:string)=>void;type?:string;placeholder?:string;right?:React.ReactNode}) {
  const [f,setF]=useState(false)
  return <div style={{position:"relative"}}><input value={value} onChange={e=>onChange(e.target.value)} type={type} placeholder={placeholder} style={{width:"100%",height:"44px",borderRadius:"8px",paddingLeft:"14px",paddingRight:right?"40px":"14px",border:`1.5px solid ${f?"var(--accent)":"var(--border)"}`,background:f?"var(--card)":"var(--input)",color:"var(--foreground)",fontSize:"0.875rem",fontWeight:500,outline:"none",boxShadow:f?"0 0 0 3px rgba(201,168,76,0.12)":"none",transition:"all 0.15s"} as any} onFocus={()=>setF(true)} onBlur={()=>setF(false)}/>{right&&<span style={{position:"absolute",right:"8px",top:"50%",transform:"translateY(-50%)"}}>{right}</span>}</div>
}

function Section({title,children}:{title:string;children:React.ReactNode}) {
  return <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"14px",overflow:"hidden",boxShadow:"0 2px 8px rgba(0,0,0,0.04)"}}>
    <div style={{padding:"10px 16px",borderBottom:"1px solid var(--border)",background:"var(--muted)"}}>
      <p style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.10em",textTransform:"uppercase",color:"var(--muted-foreground)"}}>{title}</p>
    </div>
    <div style={{padding:"1.125rem"}}>{children}</div>
  </div>
}

export default function ProfilePage() {
  const { user, logout } = useAuth(); const router = useRouter()
  const brand = getBrandConfig()
  const [fn,setFn]=useState(user?.first_name||""); const [ln,setLn]=useState(user?.last_name||"")
  const [em,setEm]=useState(user?.email||""); const [ph,setPh]=useState(user?.phone||"")
  const [saving,setSaving]=useState(false); const [copied,setCopied]=useState(false)
  const [oldPw,setOldPw]=useState(""); const [newPw,setNewPw]=useState(""); const [confPw,setConfPw]=useState("")
  const [showO,setShowO]=useState(false); const [showN,setShowN]=useState(false); const [showC,setShowC]=useState(false)
  const [pwSaving,setPwSaving]=useState(false)
  const checks={len:newPw.length>=6,upper:/[A-Z]/.test(newPw),lower:/[a-z]/.test(newPw),digit:/[0-9]/.test(newPw)}

  const handleSave=async()=>{setSaving(true);try{await authApi.updateProfile({first_name:fn,last_name:ln,email:em,phone:ph});toast.success("Profil mis à jour")}catch{toast.error("Erreur")}finally{setSaving(false)}}
  const handlePw=async()=>{if(newPw!==confPw){toast.error("Ne correspondent pas");return};setPwSaving(true);try{await authApi.changePassword({old_password:oldPw,new_password:newPw,confirm_new_password:confPw});toast.success("Modifié");setOldPw("");setNewPw("");setConfPw("")}catch{toast.error("Erreur")}finally{setPwSaving(false)}}
  const copyCode=()=>{if(user?.referral_code){navigator.clipboard.writeText(user.referral_code);setCopied(true);setTimeout(()=>setCopied(false),2000)}}
  const handleLogout=()=>{logout();router.push("/login")}

  const SaveBtn=({onClick,loading,label}:{onClick:()=>void;loading:boolean;label:string})=>(
    <button onClick={onClick} disabled={loading} className="btn-dark w-full" style={{height:"44px",fontSize:"0.875rem",opacity:loading?0.65:1}}>{loading?"En cours...":label}</button>
  )

  return (
    <div className="animate-float-up" style={{paddingBottom:"1.5rem"}}>
      <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"1.25rem",paddingTop:"1rem"}}>
        <button onClick={()=>router.back()} style={{height:"38px",width:"38px",borderRadius:"10px",border:"1px solid var(--border)",background:"var(--card)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0}}><ArrowLeft style={{width:"16px",height:"16px",color:"var(--muted-foreground)"}}/></button>
        <h1 style={{flex:1,fontSize:"1.15rem",fontWeight:800,letterSpacing:"-0.025em"}}>Mon Profil</h1>
        <ThemeToggle/>
      </div>

      {/* Avatar hero */}
      <div className="surface-hero rounded-2xl" style={{padding:"1.25rem",display:"flex",alignItems:"center",gap:"1rem",marginBottom:"1rem",boxShadow:"0 12px 32px rgba(26,26,46,0.25)"}}>
        <div style={{height:"60px",width:"60px",borderRadius:"14px",display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(255,255,255,0.12)",border:"1px solid rgba(255,255,255,0.22)",fontSize:"1.25rem",fontWeight:800,color:"white",flexShrink:0}}>
          {(user?.first_name?.charAt(0)||"U").toUpperCase()}{(user?.last_name?.charAt(0)||"").toUpperCase()}
        </div>
        <div style={{flex:1,minWidth:0}}>
          <p style={{fontSize:"1rem",fontWeight:800,color:"white",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user?.first_name} {user?.last_name}</p>
          <p style={{fontSize:"0.75rem",color:"rgba(255,255,255,0.50)",marginTop:"2px",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{user?.email}</p>
          {user?.referral_code&&<button onClick={copyCode} style={{display:"flex",alignItems:"center",gap:"6px",marginTop:"8px",padding:"4px 10px",borderRadius:"6px",background:"rgba(255,255,255,0.10)",border:"1px solid rgba(255,255,255,0.15)",cursor:"pointer"}}>
            {copied?<Check style={{width:"11px",height:"11px",color:"#27ae60"}}/>:<Copy style={{width:"11px",height:"11px",color:"rgba(201,168,76,0.80)"}}/>}
            <span style={{fontSize:"0.72rem",fontWeight:700,color:"rgba(255,255,255,0.75)"}}>{user.referral_code}</span>
          </button>}
        </div>
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:"1rem"}}>
        <Section title="Informations personnelles">
          <div style={{display:"flex",flexDirection:"column",gap:"12px"}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}>
              <div style={{display:"flex",flexDirection:"column",gap:"5px"}}><label style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.10em",textTransform:"uppercase",color:"var(--muted-foreground)"}}>Prénom</label><CGInput value={fn} onChange={setFn} placeholder="Prénom"/></div>
              <div style={{display:"flex",flexDirection:"column",gap:"5px"}}><label style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.10em",textTransform:"uppercase",color:"var(--muted-foreground)"}}>Nom</label><CGInput value={ln} onChange={setLn} placeholder="Nom"/></div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:"5px"}}><label style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.10em",textTransform:"uppercase",color:"var(--muted-foreground)"}}>Email</label><CGInput value={em} onChange={setEm} type="email" placeholder="email@exemple.com"/></div>
            <div style={{display:"flex",flexDirection:"column",gap:"5px"}}><label style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.10em",textTransform:"uppercase",color:"var(--muted-foreground)"}}>Téléphone</label><CGInput value={ph} onChange={setPh} type="tel" placeholder="+229..."/></div>
            <SaveBtn onClick={handleSave} loading={saving} label="Enregistrer les modifications"/>
          </div>
        </Section>

        <Section title="Changer le mot de passe">
          <div style={{display:"flex",flexDirection:"column",gap:"12px"}}>
            {[{v:oldPw,s:setOldPw,show:showO,tog:()=>setShowO(!showO),l:"Mot de passe actuel"},{v:newPw,s:setNewPw,show:showN,tog:()=>setShowN(!showN),l:"Nouveau"},{v:confPw,s:setConfPw,show:showC,tog:()=>setShowC(!showC),l:"Confirmer"}].map(({v,s,show,tog,l})=>(
              <div key={l} style={{display:"flex",flexDirection:"column",gap:"5px"}}>
                <label style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.10em",textTransform:"uppercase",color:"var(--muted-foreground)"}}>{l}</label>
                <CGInput value={v} onChange={s} type={show?"text":"password"} placeholder="••••••••" right={<button type="button" onClick={tog} style={{padding:"4px",color:"var(--muted-foreground)",background:"none",border:"none",cursor:"pointer"}}>{show?<EyeOff style={{width:"14px",height:"14px"}}/>:<Eye style={{width:"14px",height:"14px"}}/>}</button>}/>
              </div>
            ))}
            {newPw&&<div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"4px"}}>
              {[{ok:checks.len,l:"6+"},{ok:checks.upper,l:"Maj"},{ok:checks.lower,l:"Min"},{ok:checks.digit,l:"0-9"}].map(({ok,l})=>(
                <div key={l} style={{display:"flex",flexDirection:"column",gap:"3px",alignItems:"center"}}>
                  <div style={{height:"3px",width:"100%",borderRadius:"9999px",background:ok?"var(--accent)":"var(--border)",transition:"all 0.2s"}}/>
                  <span style={{fontSize:"0.65rem",color:ok?"var(--accent)":"var(--muted-foreground)"}}>{l}</span>
                </div>
              ))}
            </div>}
            <SaveBtn onClick={handlePw} loading={pwSaving} label="Modifier le mot de passe"/>
          </div>
        </Section>

        {/* Download app */}
        <a href={brand.apkUrl} download={brand.apkFileName} className="surface-hero rounded-2xl"
          style={{display:"flex",alignItems:"center",gap:"14px",padding:"14px 16px",textDecoration:"none"}}>
          <div style={{height:"42px",width:"42px",borderRadius:"12px",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,background:"rgba(255,255,255,0.10)",border:"1px solid rgba(255,255,255,0.18)"}}>
            <Download style={{width:"18px",height:"18px",color:"white"}}/>
          </div>
          <div style={{flex:1,minWidth:0}}>
            <p style={{fontSize:"0.875rem",fontWeight:700,color:"white"}}>Télécharger l'app Android</p>
            <p style={{fontSize:"0.72rem",color:"rgba(255,255,255,0.50)",marginTop:"2px"}}>APK officiel · {brand.name} · Gratuit</p>
          </div>
          <svg style={{width:"16px",height:"16px",flexShrink:0}} fill="none" viewBox="0 0 24 24" stroke="rgba(201,168,76,0.80)" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/></svg>
        </a>

        <button onClick={handleLogout} style={{width:"100%",height:"48px",borderRadius:"12px",display:"flex",alignItems:"center",justifyContent:"center",gap:"10px",fontWeight:700,fontSize:"0.875rem",cursor:"pointer",border:"1.5px solid rgba(192,57,43,0.28)",background:"rgba(192,57,43,0.06)",color:"#c0392b"}}>
          <LogOut style={{width:"16px",height:"16px"}}/>Déconnexion
        </button>      </div>
    </div>
  )
}
