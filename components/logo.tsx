"use client"
import React from "react"
import Image from "next/image"
import { getBrandConfig } from "@/lib/brand-config"

interface LogoProps {
  variant?: "icon-only" | "text-only" | "full" | "image-only"
  className?: string
  iconSize?: number
  height?: number
  width?: number
}

export function Logo({ variant="full", className="", iconSize=44, height=40, width=160 }: LogoProps) {
  const brand = getBrandConfig()

  const IconMark = () => (
    <div style={{ width:iconSize, height:iconSize, borderRadius:"12px", background:"linear-gradient(145deg,#1a1a2e 0%,#16213e 100%)", border:"1px solid rgba(201,168,76,0.35)", boxShadow:"0 4px 14px rgba(26,26,46,0.30), inset 0 1px 0 rgba(201,168,76,0.15)", display:"flex", alignItems:"center", justifyContent:"center", position:"relative", flexShrink:0 }}>
      <span style={{ fontFamily:"monospace", fontWeight:800, fontSize:iconSize>36?"0.8rem":"0.65rem", letterSpacing:"0.06em", color:"#c9a84c" }}>{brand.acronym}</span>
      <span style={{ position:"absolute", bottom:"4px", right:"4px", width:"5px", height:"5px", borderRadius:"9999px", background:"#c9a84c", boxShadow:"0 0 5px rgba(201,168,76,0.70)" }}/>
    </div>
  )

  if (variant === "image-only") return <Image src={brand.logo} alt={brand.name} width={width} height={height} className={`h-auto w-auto object-contain ${className}`} priority/>
  if (variant === "icon-only") return <div className={className}><IconMark/></div>
  if (variant === "text-only") return <span className={`font-extrabold tracking-tight ${className}`} style={{ fontSize:"1.1rem", color:"var(--foreground)" }}>{brand.name}</span>

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <IconMark/>
      <div className="flex flex-col leading-none">
        <span className="font-extrabold tracking-tight" style={{ fontSize:"1rem", letterSpacing:"-0.02em", color:"var(--foreground)" }}>{brand.name}</span>
        <span className="font-bold uppercase mt-0.5" style={{ fontSize:"0.6rem", letterSpacing:"0.18em", color:"var(--accent)" }}>Platform</span>
      </div>
    </div>
  )
}
