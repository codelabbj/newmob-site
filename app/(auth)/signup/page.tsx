"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { authApi } from "@/lib/api-client"
import toast from "react-hot-toast"
import { Loader2, Eye, EyeOff, User, Mail, Phone, Lock, Check, CheckCircle2, ArrowRight, ArrowLeft, Download } from "lucide-react"
import { getBrandConfig } from "@/lib/brand-config"
import { GoogleButton } from "@/components/google-button"

const s1Schema = z.object({ first_name: z.string().min(1,"Requis"), last_name: z.string().min(1,"Requis"), email: z.string().email("Email invalide"), phone: z.string().min(8,"Invalide") })
const s2Schema = z.object({ password: z.string().min(6).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/), confirm_password: z.string(), referral_code: z.string().optional() }).refine(d=>d.password===d.confirm_password,{message:"Ne correspondent pas",path:["confirm_password"]})
type S1=z.infer<typeof s1Schema>; type S2=z.infer<typeof s2Schema>

function Field({label,error,children}:{label:string;error?:string;children:React.ReactNode}) {
  return <div style={{display:"flex",flexDirection:"column",gap:"5px"}}><label style={{fontSize:"0.65rem",fontWeight:700,letterSpacing:"0.10em",textTransform:"uppercase",color:"var(--muted-foreground)"}}>{label}</label>{children}{error&&<p style={{fontSize:"0.7rem",color:"#c0392b",display:"flex",alignItems:"center",gap:"4px"}}><span style={{height:"4px",width:"4px",borderRadius:"50%",background:"#c0392b",display:"inline-block"}}/>{error}</p>}</div>
}
function CGInput({icon,right,...props}:React.InputHTMLAttributes<HTMLInputElement>&{icon?:React.ReactNode;right?:React.ReactNode}) {
  const [f,setF]=useState(false)
  return <div style={{position:"relative"}}>{icon&&<span style={{position:"absolute",left:"12px",top:"50%",transform:"translateY(-50%)",color:"var(--muted-foreground)",opacity:0.55,pointerEvents:"none"}}>{icon}</span>}<input {...props} style={{width:"100%",height:"44px",borderRadius:"8px",paddingLeft:icon?"38px":"14px",paddingRight:right?"40px":"14px",border:`1.5px solid ${f?"var(--accent)":"var(--border)"}`,background:f?"var(--card)":"var(--input)",color:"var(--foreground)",fontSize:"0.875rem",fontWeight:500,outline:"none",boxShadow:f?"0 0 0 3px rgba(201,168,76,0.12)":"none",transition:"all 0.15s"} as any} onFocus={()=>setF(true)} onBlur={()=>setF(false)}/>{right&&<span style={{position:"absolute",right:"8px",top:"50%",transform:"translateY(-50%)"}}>{right}</span>}</div>
}

export default function SignupPage() {
  const brand=getBrandConfig(); const router=useRouter(); const {login}=useAuth()
  const [step,setStep]=useState(1); const [s1,setS1]=useState<S1|null>(null); const [loading,setLoading]=useState(false)
  const [showPw,setShowPw]=useState(false); const [showCf,setShowCf]=useState(false)
  const f1=useForm<S1>({resolver:zodResolver(s1Schema)}); const f2=useForm<S2>({resolver:zodResolver(s2Schema)})
  const pw=f2.watch("password")||""
  const checks={len:pw.length>=6,upper:/[A-Z]/.test(pw),lower:/[a-z]/.test(pw),digit:/[0-9]/.test(pw)}
  const strength=Object.values(checks).filter(Boolean).length
  const colors=["#e74c3c","#e67e22","#f1c40f","#27ae60"]

  const onS1=(d:S1)=>{setS1(d);setStep(2)}
  const onS2=async(d:S2)=>{if(!s1)return;setLoading(true);try{await authApi.register({...s1,password:d.password,confirm_password:d.confirm_password,...(d.referral_code?{referral_code:d.referral_code}:{})});toast.success("Compte créé!");setStep(3)}catch{toast.error("Erreur")}finally{setLoading(false)}}

  return (
    <div style={{display:"flex",flexDirection:"column",gap:"12px"}}>
      {/* APK */}
      <a href={brand.apkUrl} download={brand.apkFileName} className="surface-hero rounded-2xl" style={{display:"flex",alignItems:"center",gap:"12px",padding:"12px 16px",textDecoration:"none"}}>
        <div style={{height:"36px",width:"36px",borderRadius:"10px",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,background:"rgba(255,255,255,0.10)",border:"1px solid rgba(255,255,255,0.18)"}}><Download style={{width:"15px",height:"15px",color:"white"}}/></div>
        <div style={{flex:1,minWidth:0}}><p style={{fontSize:"0.85rem",fontWeight:700,color:"white"}}>Télécharger l'app Android</p><p style={{fontSize:"0.7rem",color:"rgba(255,255,255,0.45)",marginTop:"2px"}}>APK officiel · {brand.name}</p></div>
        <ArrowRight style={{width:"15px",height:"15px",color:"rgba(201,168,76,0.80)",flexShrink:0}}/>
      </a>

      <div style={{background:"var(--card)",border:"1px solid var(--border)",borderRadius:"12px",overflow:"hidden",boxShadow:"0 8px 25px rgba(0,0,0,0.08)"}}>
        <div style={{height:"2px",background:"linear-gradient(90deg,#1a1a2e,#c9a84c,#f0d080)"}}/>

        {step<3&&<div style={{padding:"1.5rem 2rem 0"}}>
          <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"1.5rem"}}>
            {[{n:1,l:"Informations"},{n:2,l:"Sécurité"}].map((s,i)=>(
              <div key={s.n} style={{display:"flex",alignItems:"center",gap:"8px",flex:1}}>
                <div style={{height:"28px",width:"28px",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"12px",fontWeight:700,flexShrink:0,background:step>s.n?"#27ae60":step===s.n?"var(--foreground)":"var(--muted)",color:step>=s.n?"var(--background)":"var(--muted-foreground)"}}>
                  {step>s.n?<Check style={{width:"12px",height:"12px"}}/>:s.n}
                </div>
                <span style={{fontSize:"0.8rem",fontWeight:step===s.n?700:500,color:step===s.n?"var(--foreground)":"var(--muted-foreground)"}}>{s.l}</span>
                {i<1&&<div style={{flex:1,height:"2px",background:step>s.n?"var(--accent)":"var(--border)",borderRadius:"1px"}}/>}
              </div>
            ))}
          </div>
        </div>}

        <div style={{padding:"0 2rem 2rem"}}>
          {step===1&&<>
            <div style={{textAlign:"center",marginBottom:"2rem"}}>
              <h2 style={{fontSize:"1.5rem",fontWeight:800,letterSpacing:"-0.02em",marginBottom:"6px"}}>Créer votre compte</h2>
              <p style={{fontSize:"0.875rem",color:"var(--muted-foreground)"}}>Rejoignez-nous en quelques étapes</p>
            </div>
            <form onSubmit={f1.handleSubmit(onS1)} style={{display:"flex",flexDirection:"column",gap:"12px"}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}>
                <Field label="Prénom" error={f1.formState.errors.first_name?.message}><CGInput placeholder="Prénom" icon={<User style={{width:"14px",height:"14px"}}/>} {...f1.register("first_name")}/></Field>
                <Field label="Nom" error={f1.formState.errors.last_name?.message}><CGInput placeholder="Nom" {...f1.register("last_name")}/></Field>
              </div>
              <Field label="Email" error={f1.formState.errors.email?.message}><CGInput type="email" placeholder="votre@email.com" icon={<Mail style={{width:"14px",height:"14px"}}/>} {...f1.register("email")}/></Field>
              <Field label="Téléphone" error={f1.formState.errors.phone?.message}><CGInput type="tel" placeholder="+229..." icon={<Phone style={{width:"14px",height:"14px"}}/>} {...f1.register("phone")}/></Field>
              <button type="submit" className="btn-gold w-full" style={{height:"46px",marginTop:"4px"}}>Continuer <ArrowRight style={{width:"15px",height:"15px"}}/></button>
              <GoogleButton mode="register" />
            </form>
          </>}

          {step===2&&<>
            <div style={{textAlign:"center",marginBottom:"2rem"}}>
              <button onClick={()=>setStep(1)} style={{display:"inline-flex",alignItems:"center",gap:"6px",fontSize:"0.8rem",fontWeight:700,color:"var(--accent)",background:"none",border:"none",cursor:"pointer",marginBottom:"1rem"}}><ArrowLeft style={{width:"14px",height:"14px"}}/>Retour</button>
              <h2 style={{fontSize:"1.5rem",fontWeight:800,letterSpacing:"-0.02em",marginBottom:"6px"}}>Sécuriser votre compte</h2>
              <p style={{fontSize:"0.875rem",color:"var(--muted-foreground)"}}>Choisissez un mot de passe robuste</p>
            </div>
            <form onSubmit={f2.handleSubmit(onS2)} style={{display:"flex",flexDirection:"column",gap:"12px"}}>
              <Field label="Mot de passe" error={f2.formState.errors.password?.message}>
                <CGInput type={showPw?"text":"password"} placeholder="••••••••" icon={<Lock style={{width:"14px",height:"14px"}}/>} right={<button type="button" onClick={()=>setShowPw(!showPw)} style={{padding:"4px",color:"var(--muted-foreground)",background:"none",border:"none",cursor:"pointer"}}>{showPw?<EyeOff style={{width:"14px",height:"14px"}}/>:<Eye style={{width:"14px",height:"14px"}}/>}</button>} {...f2.register("password")}/>
              </Field>
              {pw&&<div style={{display:"flex",flexDirection:"column",gap:"6px"}}>
                <div style={{display:"flex",gap:"3px"}}>{[0,1,2,3].map(i=><div key={i} style={{flex:1,height:"3px",borderRadius:"9999px",background:i<strength?colors[strength-1]:"var(--border)",transition:"all 0.2s"}}/>)}</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"3px"}}>{[{ok:checks.len,l:"6+ chars"},{ok:checks.upper,l:"Maj."},{ok:checks.lower,l:"Min."},{ok:checks.digit,l:"Chiffre"}].map(({ok,l})=><div key={l} style={{display:"flex",alignItems:"center",gap:"5px"}}><div style={{height:"13px",width:"13px",borderRadius:"9999px",background:ok?"rgba(39,174,96,0.12)":"var(--muted)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{ok&&<Check style={{width:"8px",height:"8px",color:"#27ae60"}}/>}</div><span style={{fontSize:"0.7rem",color:ok?"#27ae60":"var(--muted-foreground)"}}>{l}</span></div>)}</div>
              </div>}
              <Field label="Confirmer" error={f2.formState.errors.confirm_password?.message}>
                <CGInput type={showCf?"text":"password"} placeholder="••••••••" icon={<Lock style={{width:"14px",height:"14px"}}/>} right={<button type="button" onClick={()=>setShowCf(!showCf)} style={{padding:"4px",color:"var(--muted-foreground)",background:"none",border:"none",cursor:"pointer"}}>{showCf?<EyeOff style={{width:"14px",height:"14px"}}/>:<Eye style={{width:"14px",height:"14px"}}/>}</button>} {...f2.register("confirm_password")}/>
              </Field>
              <Field label="Code de parrainage (optionnel)"><CGInput placeholder="Ex: ABC123" {...f2.register("referral_code")}/></Field>
              <button type="submit" disabled={loading} className="btn-dark w-full" style={{height:"46px",marginTop:"4px",opacity:loading?0.65:1}}>
                {loading?<Loader2 style={{width:"16px",height:"16px"}} className="animate-spin"/>:<>Créer mon compte <ArrowRight style={{width:"15px",height:"15px"}}/></>}
              </button>
            </form>
          </>}

          {step===3&&<div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:"1.5rem",padding:"2rem 0",textAlign:"center"}}>
            <div style={{height:"64px",width:"64px",borderRadius:"12px",display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(39,174,96,0.10)",border:"2px solid rgba(39,174,96,0.25)"}}><CheckCircle2 style={{width:"28px",height:"28px",color:"#27ae60"}}/></div>
            <div><h2 style={{fontSize:"1.5rem",fontWeight:800,letterSpacing:"-0.02em"}}>Compte créé avec succès! 🎉</h2><p style={{fontSize:"0.875rem",color:"var(--muted-foreground)",marginTop:"8px",maxWidth:"300px",margin:"8px auto 0"}}>Bienvenue sur {brand.name}. Vous pouvez maintenant vous connecter.</p></div>
            <button onClick={()=>router.push("/login")} className="btn-dark w-full" style={{height:"48px",maxWidth:"280px"}}>Se connecter maintenant</button>
          </div>}
        </div>

        {step<3&&<div style={{padding:"1rem 2rem",borderTop:"1px solid var(--border)",background:"rgba(0,0,0,0.02)",textAlign:"center"}}>
          <p style={{fontSize:"0.875rem",color:"var(--muted-foreground)"}}>Déjà un compte? <Link href="/login" style={{fontWeight:700,color:"var(--accent)",textDecoration:"none"}}>Se connecter</Link></p>
        </div>}
      </div>
    </div>
  )
}
