"use client"
import type React from "react"
import { getBrandConfig } from "@/lib/brand-config"
import { Logo } from "@/components/logo"
import { Shield, Clock, Zap } from "lucide-react"

const TRUST = [
  { icon: Shield, l: "Sécurisé SSL" },
  { icon: Clock, l: "Support 24/7" },
  { icon: Zap, l: "Instantané" },
]

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const brand = getBrandConfig()
  
  return (
    <div style={{ minHeight: "100vh", background: "var(--background)" }}>
      {/* Mobile header */}
      <div className="lg:hidden" style={{ padding: "1.25rem", borderBottom: "1px solid var(--border)", background: "var(--card)" }}>
        <Logo variant="full" iconSize={30} />
      </div>

      <div className="lg:grid lg:min-h-screen" style={{ gridTemplateColumns: "1fr 1fr" }}>
        {/* LEFT PANEL - Professional and clean */}
        <div className="hidden lg:flex surface-hero" style={{ 
          flexDirection: "column", 
          justifyContent: "center", 
          alignItems: "flex-start",
          padding: "3rem 4rem", 
          position: "relative", 
          overflow: "hidden" 
        }}>
          {/* Subtle background elements */}
          <div style={{ 
            position: "absolute", 
            inset: 0, 
            opacity: 0.04, 
            backgroundImage: "radial-gradient(circle at 2px 2px, rgba(255,255,255,0.4) 1px, transparent 0)",
            backgroundSize: "20px 20px"
          }} />

          <div style={{ position: "relative", zIndex: 10, maxWidth: "420px" }}>
            {/* Branding */}
            <div style={{ marginBottom: "2rem" }}>
              <Logo variant="full" iconSize={36} style={{ marginBottom: "1rem" }} />
              <div style={{ 
                width: "48px", 
                height: "3px", 
                background: "linear-gradient(90deg, rgba(201,168,76,0.8), rgba(201,168,76,0.3))", 
                borderRadius: "2px" 
              }} />
            </div>

            {/* Main content */}
            <div style={{ marginBottom: "2rem" }}>
              <h1 style={{ 
                fontSize: "2rem", 
                fontWeight: 800, 
                color: "white", 
                lineHeight: 1.2, 
                letterSpacing: "-0.02em", 
                marginBottom: "1rem" 
              }}>
                Gestion simple et sécurisée de vos paris
              </h1>
              
              <p style={{ 
                fontSize: "0.95rem", 
                color: "rgba(255,255,255,0.70)", 
                lineHeight: 1.6, 
                maxWidth: "360px" 
              }}>
                Plateforme professionnelle pour vos dépôts, retraits et coupons. 
                Interface intuitive, sécurité maximale, support réactif.
              </p>
            </div>

            {/* Trust indicators */}
            <div style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
              {TRUST.map(({ icon: Icon, l }) => (
                <div key={l} style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "6px"
                }}>
                  <Icon style={{ 
                    width: "16px", 
                    height: "16px", 
                    color: "rgba(201,168,76,0.8)" 
                  }} />
                  <span style={{ 
                    fontSize: "0.8rem", 
                    fontWeight: 600, 
                    color: "rgba(255,255,255,0.65)" 
                  }}>
                    {l}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT PANEL - Form area */}
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center", 
          justifyContent: "center", 
          padding: "2rem 1.5rem", 
          minHeight: "calc(100vh - 80px)", 
          background: "var(--background)" 
        }} className="lg:min-h-screen lg:px-12">
          <div style={{ width: "100%", maxWidth: "420px" }}>
            {children}
          </div>
        </div>
      </div>
    </div>
  )
}
