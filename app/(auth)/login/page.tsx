"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { authApi } from "@/lib/api-client"
import { toast } from "react-hot-toast"
import { Loader2, Eye, EyeOff, Mail, Lock, ArrowRight, ArrowLeft, Download, ShieldCheck } from "lucide-react"
import { setupNotifications } from "@/lib/fcm-helper"
import { getBrandConfig } from "@/lib/brand-config"
import { GoogleButton } from "@/components/google-button"

const loginSchema = z.object({
  email_or_phone: z.string().min(1, "Email ou téléphone requis"),
  password: z.string().min(6, "Minimum 6 caractères"),
})
type LoginFormData = z.infer<typeof loginSchema>
const forgotEmailSchema = z.object({ email: z.string().email("Email invalide") })
const forgotOtpSchema = z.object({ otp: z.string().min(4, "Code invalide") })
const forgotPasswordSchema = z.object({
  new_password: z.string().min(6).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/),
  confirm_new_password: z.string(),
}).refine(d => d.new_password === d.confirm_new_password, { message: "Les mots de passe ne correspondent pas", path: ["confirm_new_password"] })
type ForgotEmailFormData = z.infer<typeof forgotEmailSchema>
type ForgotOtpFormData = z.infer<typeof forgotOtpSchema>
type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>

const inputStyle = (focused: boolean) => ({
  width: "100%", height: "44px", borderRadius: "8px", padding: "0 0.875rem",
  border: `1.5px solid ${focused ? "var(--accent)" : "var(--border)"}`,
  background: focused ? "var(--card)" : "var(--input)", color: "var(--foreground)",
  fontSize: "0.875rem", fontWeight: 500, outline: "none",
  boxShadow: focused ? "0 0 0 3px rgba(201,168,76,0.12)" : "none",
  transition: "all 0.15s",
})

function CGInput({ icon, right, focus, setFocus, ...props }: any) {
  return (
    <div style={{ position: "relative" }}>
      {icon && <span style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--muted-foreground)", opacity: 0.55, pointerEvents: "none" }}>{icon}</span>}
      <input {...props} style={{ ...inputStyle(focus), paddingLeft: icon ? "38px" : "0.875rem", paddingRight: right ? "40px" : "0.875rem" }}
        onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} />
      {right && <span style={{ position: "absolute", right: "8px", top: "50%", transform: "translateY(-50%)" }}>{right}</span>}
    </div>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <label style={{ fontSize: "0.68rem", fontWeight: 700, letterSpacing: "0.09em", textTransform: "uppercase", color: "var(--muted-foreground)" }}>{label}</label>
      {children}
      {error && <p style={{ fontSize: "0.7rem", color: "#c0392b", display: "flex", alignItems: "center", gap: "5px" }}><span style={{ height: "4px", width: "4px", borderRadius: "9999px", background: "#c0392b", flexShrink: 0, display: "inline-block" }} />{error}</p>}
    </div>
  )
}

function SubmitBtn({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={loading} className="btn-gold w-full" style={{ height: "46px", opacity: loading ? 0.65 : 1 }}>
      {loading ? <Loader2 style={{ width: "16px", height: "16px", animation: "spin 1s linear infinite" }} /> : children}
    </button>
  )
}

export default function LoginPage() {
  const brand = getBrandConfig()
  const router = useRouter()
  const { login } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [isForgot, setIsForgot] = useState(false)
  const [forgotStep, setForgotStep] = useState(1)
  const [forgotEmail, setForgotEmail] = useState("")
  const [forgotOtp, setForgotOtp] = useState("")
  const [forgotLoading, setForgotLoading] = useState(false)
  const [showNewPass, setShowNewPass] = useState(false)
  const [showConfPass, setShowConfPass] = useState(false)
  const [f1, setF1] = useState(false); const [f2, setF2] = useState(false)
  const [f3, setF3] = useState(false); const [f4, setF4] = useState(false); const [f5, setF5] = useState(false)

  const mainForm = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) })
  const emailForm = useForm<ForgotEmailFormData>({ resolver: zodResolver(forgotEmailSchema) })
  const otpForm = useForm<ForgotOtpFormData>({ resolver: zodResolver(forgotOtpSchema) })
  const passForm = useForm<ForgotPasswordFormData>({ resolver: zodResolver(forgotPasswordSchema) })

  useEffect(() => {
    const e = localStorage.getItem("remembered_email"); const p = localStorage.getItem("remembered_password")
    if (e && p) { mainForm.setValue("email_or_phone", e); mainForm.setValue("password", p); setRememberMe(true) }
  }, [])

  const onLogin = async (data: LoginFormData) => {
    setIsLoading(true)
    try {
      if (rememberMe) { localStorage.setItem("remembered_email", data.email_or_phone); localStorage.setItem("remembered_password", data.password) }
      else { localStorage.removeItem("remembered_email"); localStorage.removeItem("remembered_password") }
      const res = await authApi.login(data.email_or_phone, data.password)
      login(res.access, res.refresh, res.data)
      toast.success("Connexion réussie!")
      try { if (res.data?.id) { await new Promise(r => setTimeout(r, 100)); await setupNotifications(res.data.id) } } catch {}
      await new Promise(r => setTimeout(r, 300)); router.push("/dashboard")
    } catch {} finally { setIsLoading(false) }
  }

  const onForgotEmail = async (d: ForgotEmailFormData) => {
    setForgotLoading(true)
    try { await authApi.sendOtp(d.email); setForgotEmail(d.email); toast.success("Code envoyé"); setForgotStep(2) }
    catch {} finally { setForgotLoading(false) }
  }
  const onForgotOtp = (d: ForgotOtpFormData) => { setForgotOtp(d.otp); setForgotStep(3) }
  const onForgotPass = async (d: ForgotPasswordFormData) => {
    setForgotLoading(true)
    try { await authApi.resetPassword({ otp: forgotOtp, new_password: d.new_password, confirm_new_password: d.confirm_new_password }); toast.success("Mot de passe réinitialisé!"); resetForgot() }
    catch {} finally { setForgotLoading(false) }
  }
  const resetForgot = () => { setIsForgot(false); setForgotStep(1); setForgotEmail(""); setForgotOtp(""); emailForm.reset(); otpForm.reset(); passForm.reset() }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {/* APK strip */}
      <a href={brand.apkUrl} download={brand.apkFileName} className="surface-hero rounded-2xl group" style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", textDecoration: "none" }}>
        <div style={{ height: "36px", width: "36px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.18)" }}>
          <Download style={{ width: "15px", height: "15px", color: "white" }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: "0.85rem", fontWeight: 700, color: "white" }}>Télécharger l'app Android</p>
          <p style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.45)", marginTop: "2px" }}>APK officiel · {brand.name}</p>
        </div>
        <ArrowRight style={{ width: "15px", height: "15px", color: "rgba(201,168,76,0.80)", flexShrink: 0 }} />
      </a>

      {/* Card */}
      <div style={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "12px", overflow: "hidden", boxShadow: "0 8px 25px rgba(0,0,0,0.08)" }}>
        {/* Gold top bar */}
        <div style={{ height: "2px", background: "linear-gradient(90deg,#1a1a2e,#c9a84c,#f0d080)" }} />

        <div style={{ padding: "2rem 2rem 1.75rem" }}>
          {!isForgot ? (
            <>
              <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "6px" }}>Connexion</h2>
                <p style={{ fontSize: "0.875rem", color: "var(--muted-foreground)" }}>Accédez à votre espace de transactions</p>
              </div>
              <form onSubmit={mainForm.handleSubmit(onLogin)} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <Field label="Email ou Téléphone" error={mainForm.formState.errors.email_or_phone?.message}>
                  <CGInput type="text" placeholder="votre@email.com ou +229…" icon={<Mail style={{ width: "15px", height: "15px" }} />} focus={f1} setFocus={setF1} disabled={isLoading} {...mainForm.register("email_or_phone")} />
                </Field>
                <Field label="Mot de passe" error={mainForm.formState.errors.password?.message}>
                  <CGInput type={showPass ? "text" : "password"} placeholder="••••••••" icon={<Lock style={{ width: "15px", height: "15px" }} />} focus={f2} setFocus={setF2} disabled={isLoading}
                    right={<button type="button" onClick={() => setShowPass(!showPass)} style={{ padding: "4px", color: "var(--muted-foreground)", background: "none", border: "none", cursor: "pointer" }}>{showPass ? <EyeOff style={{ width: "15px", height: "15px" }} /> : <Eye style={{ width: "15px", height: "15px" }} />}</button>}
                    {...mainForm.register("password")} />
                </Field>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", userSelect: "none" }}>
                    <div style={{ height: "16px", width: "16px", borderRadius: "4px", border: `2px solid ${rememberMe ? "var(--accent)" : "var(--border)"}`, background: rememberMe ? "var(--accent)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.15s" }}
                      onClick={() => setRememberMe(!rememberMe)}>
                      {rememberMe && <svg style={{ width: "10px", height: "10px" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>}
                    </div>
                    <span style={{ fontSize: "0.78rem", color: "var(--muted-foreground)" }}>Se souvenir</span>
                  </label>
                  <button type="button" onClick={() => setIsForgot(true)} disabled={isLoading} style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--accent)", background: "none", border: "none", cursor: "pointer" }}>
                    Mot de passe oublié?
                  </button>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "12px", paddingTop: "4px" }}>
                  <SubmitBtn loading={isLoading}>Se connecter <ArrowRight style={{ width: "15px", height: "15px" }} /></SubmitBtn>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "5px", fontSize: "0.75rem", color: "var(--muted-foreground)" }}>
                    <ShieldCheck style={{ width: "12px", height: "12px", color: "#27ae60" }} />
                    <span>Connexion sécurisée SSL</span>
                  </div>
                </div>
                <GoogleButton mode="login" />
              </form>
            </>
          ) : forgotStep === 1 ? (
            <>
              <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                <button onClick={resetForgot} style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontSize: "0.8rem", fontWeight: 700, color: "var(--accent)", background: "none", border: "none", cursor: "pointer", marginBottom: "1rem" }}>
                  <ArrowLeft style={{ width: "14px", height: "14px" }} />Retour à la connexion
                </button>
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.02em", marginBottom: "6px" }}>Mot de passe oublié</h2>
                <p style={{ fontSize: "0.875rem", color: "var(--muted-foreground)" }}>Entrez votre email pour recevoir un code</p>
              </div>
              <form onSubmit={emailForm.handleSubmit(onForgotEmail)} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <Field label="Adresse email" error={emailForm.formState.errors.email?.message}>
                  <CGInput type="email" placeholder="votre@email.com" icon={<Mail style={{ width: "15px", height: "15px" }} />} focus={f3} setFocus={setF3} disabled={forgotLoading} {...emailForm.register("email")} />
                </Field>
                <SubmitBtn loading={forgotLoading}>Envoyer le code <ArrowRight style={{ width: "15px", height: "15px" }} /></SubmitBtn>
              </form>
            </>
          ) : forgotStep === 2 ? (
            <>
              <button onClick={() => setForgotStep(1)} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.78rem", fontWeight: 700, color: "var(--accent)", background: "none", border: "none", cursor: "pointer", marginBottom: "1rem" }}>
                <ArrowLeft style={{ width: "14px", height: "14px" }} />Retour
              </button>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: "4px" }}>Vérification</h2>
              <p style={{ fontSize: "0.8rem", color: "var(--muted-foreground)", marginBottom: "1.5rem" }}>Code envoyé à <strong style={{ color: "var(--foreground)" }}>{forgotEmail}</strong></p>
              <form onSubmit={otpForm.handleSubmit(onForgotOtp)} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <Field label="Code de vérification" error={otpForm.formState.errors.otp?.message}>
                  <input type="text" {...otpForm.register("otp")} disabled={forgotLoading} placeholder="· · · · · ·"
                    style={{ width: "100%", height: "52px", borderRadius: "8px", border: "1.5px solid var(--border)", background: "var(--input)", color: "var(--foreground)", fontSize: "1.5rem", fontFamily: "monospace", fontWeight: 700, letterSpacing: "0.5em", textAlign: "center", outline: "none" }}
                    onFocus={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(201,168,76,0.12)" }}
                    onBlur={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.boxShadow = "none" }} />
                </Field>
                <SubmitBtn loading={forgotLoading}>Vérifier <ArrowRight style={{ width: "15px", height: "15px" }} /></SubmitBtn>
              </form>
            </>
          ) : (
            <>
              <button onClick={() => setForgotStep(2)} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.78rem", fontWeight: 700, color: "var(--accent)", background: "none", border: "none", cursor: "pointer", marginBottom: "1rem" }}>
                <ArrowLeft style={{ width: "14px", height: "14px" }} />Retour
              </button>
              <h2 style={{ fontSize: "1.3rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: "4px" }}>Nouveau mot de passe</h2>
              <p style={{ fontSize: "0.8rem", color: "var(--muted-foreground)", marginBottom: "1.5rem" }}>Créez un nouveau mot de passe sécurisé.</p>
              <form onSubmit={passForm.handleSubmit(onForgotPass)} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <Field label="Nouveau mot de passe" error={passForm.formState.errors.new_password?.message}>
                  <CGInput type={showNewPass ? "text" : "password"} placeholder="••••••••" icon={<Lock style={{ width: "15px", height: "15px" }} />} focus={f4} setFocus={setF4} disabled={forgotLoading}
                    right={<button type="button" onClick={() => setShowNewPass(!showNewPass)} style={{ padding: "4px", color: "var(--muted-foreground)", background: "none", border: "none", cursor: "pointer" }}>{showNewPass ? <EyeOff style={{ width: "15px", height: "15px" }} /> : <Eye style={{ width: "15px", height: "15px" }} />}</button>}
                    {...passForm.register("new_password")} />
                </Field>
                <Field label="Confirmer" error={passForm.formState.errors.confirm_new_password?.message}>
                  <CGInput type={showConfPass ? "text" : "password"} placeholder="••••••••" icon={<Lock style={{ width: "15px", height: "15px" }} />} focus={f5} setFocus={setF5} disabled={forgotLoading}
                    right={<button type="button" onClick={() => setShowConfPass(!showConfPass)} style={{ padding: "4px", color: "var(--muted-foreground)", background: "none", border: "none", cursor: "pointer" }}>{showConfPass ? <EyeOff style={{ width: "15px", height: "15px" }} /> : <Eye style={{ width: "15px", height: "15px" }} />}</button>}
                    {...passForm.register("confirm_new_password")} />
                </Field>
                <SubmitBtn loading={forgotLoading}>Réinitialiser</SubmitBtn>
              </form>
            </>
          )}
        </div>

        {!isForgot && (
          <div style={{ padding: "1rem 2rem", borderTop: "1px solid var(--border)", background: "rgba(0,0,0,0.02)", textAlign: "center" }}>
            <p style={{ fontSize: "0.875rem", color: "var(--muted-foreground)" }}>
              Pas encore de compte?{" "}
              <Link href="/signup" style={{ fontWeight: 700, color: "var(--accent)", textDecoration: "none" }}>Créer un compte</Link>
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
