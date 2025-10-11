"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Eye, EyeOff, Loader2 } from "lucide-react"

// <-- NUEVAS IMPORTACIONES CLAVE -->
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { useToast } from "@/hooks/use-toast"; // Hook para mostrar notificaciones


export function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  
  // <-- INICIALIZAR TOAST -->
  const { toast } = useToast(); 

  // <-- FUNCIÓN DE GOOGLE SIGN-IN -->
  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    setIsLoading(true);
    setError("");

    try {
      // 1. Obtener el token de Google
      const googleIdToken = credentialResponse.credential;

      // 2. Enviar el token a la API para verificación/registro
      const response = await fetch("/api/auth/google-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: googleIdToken }),
      });

      const data = await response.json();

      if (response.ok) {
        
        // LÓGICA DE TOAST CONDICIONAL FINAL
        if (data.isNewUser) {
            // 1. Mensaje para un REGISTRO INESPERADO (nueva cuenta)
            toast({
                title: "¡Bienvenido a BENEFIT! 🎉",
                description: `Hemos creado tu cuenta usando tu perfil de Google. Redirigiendo...`,
                duration: 5000,
            });
        } else {
            // 2. Mensaje para un LOGIN ESPERADO (cuenta existente)
            toast({
                title: "Inicio de Sesión Exitoso",
                description: `Bienvenido de vuelta, ${data.user.first_name || data.user.email}.`,
                duration: 3000,
            });
        }
        // FIN LÓGICA DE TOAST

        // Guardar datos y redirigir
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);

        // Redireccionar basado en el rol
        switch (data.user.role) {
          case "admin":
            router.push("/admin/dashboard");
            break;
          case "trainer":
            router.push("/trainer/dashboard");
            break;
          case "client":
            router.push("/client/dashboard");
            break;
          default:
            router.push("/client/dashboard");
        }
      } else {
        setError(data.message || "Error al autenticar con Google.");
      }
    } catch (error) {
      setError("Error de conexión al intentar Google Sign-In.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError("Fallo la autenticación con Google. Inténtalo de nuevo.");
  };
  // <-- FIN LÓGICA DE GOOGLE SIGN-IN -->

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      })

      const data = await response.json()

      if (response.ok) {
        // Store user data and redirect based on role
        localStorage.setItem("user", JSON.stringify(data.user))
        localStorage.setItem("token", data.token)

        // Redirect based on user role
        switch (data.user.role) {
          case "admin":
            router.push("/admin/dashboard")
            break
          case "trainer":
            router.push("/trainer/dashboard")
            break
          case "client":
            router.push("/client/dashboard")
            break
          default:
            router.push("/client/dashboard")
        }
      } else {
        setError(data.message || "Error al iniciar sesión")
      }
    } catch (error) {
      setError("Error de conexión. Intenta nuevamente.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="tu@email.com"
          required
          disabled={isLoading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Contraseña</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            disabled={isLoading}
          />
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
            onClick={() => setShowPassword(!showPassword)}
            disabled={isLoading}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading && !error ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Iniciando sesión...
          </>
        ) : (
          "Iniciar Sesión"
        )}
      </Button>

      {/* <-- Separador y Botón de Google --> */}
      <div className="my-4 flex items-center">
          <hr className="flex-grow border-t border-border" />
          <span className="mx-4 text-sm text-muted-foreground">O</span>
          <hr className="flex-grow border-t border-border" />
      </div>
      
      <div className="w-full pt-2 flex justify-center">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
          text="continue_with" 
          theme="outline" 
          type="standard"
          size="large"
          locale="es" 
        />
      </div>
      {/* <-- FIN Botón de Google --> */}


      <div className="text-center text-sm text-muted-foreground">
        <p>Usuarios de prueba:</p>
        <p>Admin: admin@benefit.com / admin123</p>
        <p>Alex: alex.cueva@email.com / alex123</p>
        <p>Carlos: carlos.tovar@email.com / carlos123</p>
        <p>William: william.rojas@email.com / william123</p>
      </div>
    </form>
  )
}