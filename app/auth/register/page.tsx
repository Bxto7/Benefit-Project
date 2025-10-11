// File: app/auth/register/page.tsx

import Link from "next/link";
import { RegisterForm } from "@/components/auth/register-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">BENEFIT</h1>
          <p className="text-muted-foreground">Crea tu cuenta para empezar</p>
        </div>

        <Card className="border-border/50 shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Registro de Nuevo Usuario</CardTitle>
            <CardDescription>Ingresa tus datos para crear una cuenta.</CardDescription>
          </CardHeader>
          <CardContent>
            <RegisterForm />
          </CardContent>
          <CardFooter className="text-center text-sm text-muted-foreground justify-center">
            <p>¿Ya tienes una cuenta? <Link href="/auth/login" className="text-primary hover:underline">Inicia sesión aquí</Link></p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}