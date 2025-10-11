
import { LoginForm } from "@/components/auth/login-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import Link from "next/link"

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2">BENEFIT</h1>
          <p className="text-muted-foreground">Sistema de Gestión de Gimnasio</p>
        </div>

        <Card className="border-border/50 shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Iniciar Sesión</CardTitle>
            <CardDescription>Ingresa tus credenciales para acceder al sistema</CardDescription>
          </CardHeader>
          <CardContent>
            <LoginForm />
          </CardContent>
          {/* 👇 AÑADE ESTA SECCIÓN 👇 */}
          <CardFooter className="text-center text-sm text-muted-foreground justify-center">
             <p>¿No tienes una cuenta? <Link href="/auth/register" className="text-primary hover:underline">Regístrate aquí</Link></p>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}