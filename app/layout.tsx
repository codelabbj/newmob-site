import type React from "react"
import type { Metadata } from "next"
import { Outfit } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/providers"

const outfit = Outfit({ subsets: ["latin"], weight: ["300","400","500","600","700","800"] })

export const metadata: Metadata = {
  title: "Micash — Gestion de Depots et Retraits",
  description: "Plateforme de transactions securisees pour paris sportifs",
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>): React.JSX.Element {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={`${outfit.className} flex flex-col min-h-screen antialiased`}>
        <Providers>
          <div className="flex-1 flex flex-col">{children}</div>
        </Providers>
      </body>
    </html>
  )
}
