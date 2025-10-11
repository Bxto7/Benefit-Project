// File: app/layout.tsx

import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider" // 👈 1. Importa el ThemeProvider
import AuthProvider from "@/components/AuthProvider" // Asegúrate de que este también esté

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "BENEFIT - Gym Management System",
  description: "Complete gym management solution",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // Se añade 'suppressHydrationWarning' para evitar advertencias con el cambio de tema
    <html lang="es" suppressHydrationWarning>
      <body>
        {/* 👇 2. Envuelve todo con el ThemeProvider */}
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AuthProvider>
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}