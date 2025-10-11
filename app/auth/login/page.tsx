// File: app/auth/login/page.tsx (FINAL CON ENLACE DE REGISTRO)

import { LoginForm } from "@/components/auth/login-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button" // Reimportamos para el enlace de registro
import { GoogleOAuthProvider } from '@react-oauth/google'; 
import Link from 'next/link'; // <-- NUEVO: Para crear el enlace de registro

// ID de cliente hardcodeado temporalmente
const GOOGLE_CLIENT_ID = "106449784639-aq7hnhdq1u89nsh07tjk2vhipkjdcu15.apps.googleusercontent.com"; 

export default function LoginPage() {
    return (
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
                            {/* Este componente contiene: Login manual + Separador + Botón Google (que registra/inicia sesión) */}
                            <LoginForm /> 
                        </CardContent>
                    </Card>

                    {/* <--- NUEVO: Enlace de registro manual --> */}
                    <div className="mt-4 text-center text-sm">
                        <p className="text-muted-foreground">
                            ¿Aún no tienes cuenta?{" "}
                            <Button asChild variant="link" className="p-0 h-auto">
                                {/* Asumimos que crearás la ruta /auth/register */}
                                <Link href="/auth/register">Regístrate</Link>
                            </Button>
                        </p>
                    </div>
                    {/* <--- FIN ENLACE REGISTRO --> */}

                </div>
            </div>
        </GoogleOAuthProvider>
    )
}