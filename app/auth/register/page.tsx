// File: app/auth/register/page.tsx (NUEVO)

import { RegisterForm } from "@/components/auth/register-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GoogleOAuthProvider } from '@react-oauth/google'; 
import Link from "next/link";

// Usa el mismo ID de cliente público
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '106449784639-aq7hnhdq1u89nsh07tjk2vhipkjdcu15.apps.googleusercontent.com';

export default function RegisterPage() {
  return (
    // <--- Es crucial envolver aquí con el Provider para que el botón de Google funcione
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-primary mb-2">BENEFIT</h1>
            <p className="text-muted-foreground">Crea tu cuenta para empezar</p>
          </div>

          <Card className="border-border/50 shadow-2xl">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">Registro de Nuevo Usuario</CardTitle>
              <CardDescription>Ingresa tus datos o usa tu cuenta de Google</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Aquí se renderiza el formulario con el botón de Google integrado */}
              <RegisterForm />
            </CardContent>
          </Card>
          
          <div className="mt-4 text-center text-sm">
            <p className="text-muted-foreground">
                ¿Ya tienes una cuenta?{" "}
                <Link href="/auth/login" className="text-primary hover:underline font-medium">
                    Inicia sesión aquí
                </Link>
            </p>
          </div>
        </div>
      </div>
    </GoogleOAuthProvider>
  );
}