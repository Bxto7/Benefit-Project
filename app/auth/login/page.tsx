// File: app/auth/login/page.tsx (CORREGIDO Y LISTO)

"use client"; // <-- 1. Es un Client Component debido a GoogleOAuthProvider y LoginForm

import { LoginForm } from "@/components/auth/login-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { GoogleOAuthProvider } from '@react-oauth/google'; 
import Link from 'next/link';
import { Button } from "@/components/ui/button"; 
import type React from "react"; 

const GOOGLE_CLIENT_ID = "106449784639-aq7hnhdq1u89nsh07tjk2vhipkjdcu15.apps.googleusercontent.com"; 

export default function LoginPage() {
    return (
        // 3. El proveedor de Google envuelve toda la página
        <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary p-4">
                <div className="w-full max-w-md">
                    <div className="text-center mb-8">
                        <h1 className="text-4xl font-bold text-primary mb-2">BENEFIT</h1>
                        <p className="text-muted-foreground">Sistema de Gestión de Gimnasio</p>
                    </div>

                    <Card className="border-border/50 shadow-2xl">
                        <CardHeader className="text-center">
                            <CardTitle className="text-2xl">Iniciar Sesión</CardTitle>
                            <CardDescription>Ingresa tus credenciales o usa Google</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {/* Aquí usamos el LoginForm, que ya está corregido */}
                            <LoginForm /> 
                        </CardContent>
                    </Card>
                </div>
            </div>
        </GoogleOAuthProvider>
    )
}