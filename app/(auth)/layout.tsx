"use client"
import type React from "react"
import { getBrandConfig } from "@/lib/brand-config"
import { Logo } from "@/components/logo"
import { UserPlus, CreditCard, TrendingUp, Shield, Clock, Zap } from "lucide-react"

const STEPS = [
  { n:"01", icon:UserPlus,   t:"Créez votre compte",  d:"Inscrivez-vous en 2 minutes avec vos informations." },
  { n:"02", icon:CreditCard, t:"Effectuez un dépôt",  d:"Sélectionnez plateforme, réseau Mobile Money et montant." },
  { n:"03", icon:TrendingUp, t:"Misez & retirez",      d:"Fonds crédités instantanément. Retirez quand vous voulez." },
]
const TRUST = [
  { icon:Shield, l:"SSL 256-bit" },
  { icon:Clock,  l:"Support 24h/24" },
  { icon:Zap,    l:"Paiement instant" },
]

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const brand = getBrandConfig()
  return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      {/* Mobile header */}
      <div className="lg:hidden" style={{ padding: "1.5rem 1.25rem 1rem", borderBottom: "1px solid var(--border)", background: "var(--card)" }}>
        <Logo variant="full" iconSize={32} />
      </div>

      <div className="lg:grid lg:min-h-screen" style={{ gridTemplateColumns: "1fr 480px" }}>

        {/* LEFT PANEL */}
        <div className="hidden lg:flex surface-hero grid-overlay" style={{ flexDirection: "column", justifyContent: "space-between", padding: "3.5rem 4rem", position: "relative", overflow: "hidden" }}>
          <div style={{ position: "absolute", top: "-80px", right: "-80px", width: "320px", height: "320px", borderRadius: "9999px", background: "rgba(201,168,76,0.06)", filter: "blur(80px)", pointerEvents: "none" }} />
          <div style={{ position: "absolute", bottom: "-100px", left: "-60px", width: "400px", height: "400px", borderRadius: "9999px", background: "rgba(15,52,96,0.25)", filter: "blur(80px)", pointerEvents: "none" }} />

          <div style={{ position: "relative", zIndex: 10 }}>
            <Logo variant="full" iconSize={40} />
          </div>

          <div style={{ position: "relative", zIndex: 10, maxWidth: "400px" }}>
            {/* Gold rule */}
            <div style={{ width: "40px", height: "3px", background: "linear-gradient(90deg,#c9a84c,#f0d080)", borderRadius: "2px", marginBottom: "1.5rem" }} />
            <p style={{ fontSize: "0.62rem", fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(201,168,76,0.65)", marginBottom: "0.75rem" }}>{brand.name} · Plateforme officielle</p>
            <h1 style={{ fontSize: "2.4rem", fontWeight: 800, color: "white", lineHeight: 1.06, letterSpacing: "-0.03em", marginBottom: "0.875rem" }}>
              La façon la plus<br />simple de gérer<br />
              <span style={{ color: "rgba(255,255,255,0.40)" }}>vos paris.</span>
            </h1>
            <p style={{ fontSize: "0.85rem", color: "rgba(255,255,255,0.50)", lineHeight: 1.6, marginBottom: "2.5rem", maxWidth: "320px" }}>
              Dépôts, retraits et coupons — tout centralisé, sécurisé, instantané.
            </p>

            {/* Steps */}
            <div style={{ marginBottom: "2rem" }}>
              {STEPS.map(({ n, icon: Icon, t, d }, i) => (
                <div key={n} style={{ display: "flex", gap: "1rem", paddingBottom: "1.25rem", position: "relative" }}>
                  {i < STEPS.length - 1 && <div style={{ position: "absolute", left: "16px", top: "38px", width: "1px", height: "calc(100% - 4px)", background: "rgba(201,168,76,0.15)" }} />}
                  <div style={{ flexShrink: 0, height: "32px", width: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(201,168,76,0.10)", border: "1px solid rgba(201,168,76,0.22)", position: "relative", zIndex: 1 }}>
                    <Icon style={{ width: "14px", height: "14px", color: "#c9a84c" }} />
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                      <span style={{ fontSize: "0.6rem", fontWeight: 700, color: "rgba(201,168,76,0.50)" }}>{n}</span>
                      <p style={{ fontSize: "0.875rem", fontWeight: 700, color: "white" }}>{t}</p>
                    </div>
                    <p style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.40)", lineHeight: 1.5 }}>{d}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Trust */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {TRUST.map(({ icon: Icon, l }) => (
                <div key={l} style={{ display: "flex", alignItems: "center", gap: "6px", padding: "5px 10px", borderRadius: "6px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                  <Icon style={{ width: "11px", height: "11px", color: "#c9a84c" }} />
                  <span style={{ fontSize: "0.72rem", fontWeight: 600, color: "rgba(255,255,255,0.50)" }}>{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem 1.25rem", minHeight: "calc(100vh - 5rem)", background: "var(--background)" }} className="lg:min-h-screen lg:px-10">
          <div style={{ width: "100%", maxWidth: "400px" }}>{children}</div>
        </div>
      </div>
    </div>
  )
}
