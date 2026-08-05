"use client"
import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Logo } from "@/components/logo"

export default function HomePage() {
  const router = useRouter()
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (!isLoading) { router.push(user ? "/dashboard" : "/login") }
  }, [user, isLoading, router])

  return (
    <div className="surface-hero grid-overlay relative flex min-h-screen items-center justify-center overflow-hidden px-6 py-10">
      {/* Ambient blobs */}
      <div className="absolute left-[-8rem] top-16 h-72 w-72 rounded-full blur-3xl pointer-events-none" style={{background:"rgba(217,119,6,0.14)"}}/>
      <div className="absolute bottom-10 right-[-6rem] h-80 w-80 rounded-full blur-3xl pointer-events-none" style={{background:"rgba(109,40,217,0.22)"}}/>
      <div className="absolute inset-x-0 bottom-0 h-48 pointer-events-none" style={{background:"linear-gradient(to top, rgba(30,8,64,0.5), transparent)"}}/>

      <div className="relative z-10 mx-auto flex w-full max-w-sm flex-col items-center gap-10 text-center">
        <div className="space-y-5 flex flex-col items-center">
          <Logo variant="full" iconSize={56} className="text-white"/>
          <div className="space-y-2 mt-2">
            <h1 className="text-2xl font-extrabold text-white tracking-tight">Initialisation...</h1>
            <p className="text-sm" style={{color:"rgba(255,255,255,0.55)"}}>Synchronisation de votre espace de transactions.</p>
          </div>
        </div>

        <div className="w-full rounded-2xl px-6 py-5" style={{background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.12)",backdropFilter:"blur(16px)"}}>
          <div className="flex items-center gap-4">
            <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl flex-shrink-0" style={{background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.14)"}}>
              <div className="h-7 w-7 rounded-full border-[2.5px] animate-spin" style={{borderColor:"rgba(255,255,255,0.20)",borderTopColor:"white"}}/>
            </div>
            <div className="text-left">
              <p className="text-sm font-bold text-white">Connexion à la plateforme</p>
              <p className="text-xs mt-0.5" style={{color:"rgba(255,255,255,0.50)"}}>Chargement en cours...</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
