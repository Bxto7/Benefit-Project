// File: app/layout.tsx

import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

// <-- 1. IMPORTAR COMPONENTES CLAVE -->
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "BENEFIT - Gym Management System",
  description: "Complete gym management solution for administrators and clients",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es" className={`${inter.className} antialiased`} suppressHydrationWarning>
      <body className="min-h-screen bg-background">
        
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
            
            {children}
            
            <Toaster /> 
            
        </ThemeProvider>
        
      </body>
    </html>
  )
}