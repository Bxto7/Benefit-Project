"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link";
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Eye, EyeOff, Loader2 } from "lucide-react"

import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { useToast } from "@/hooks/use-toast"; 


export function LoginForm() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const router = useRouter()
  
  const { toast } = useToast(); 

  // <-- FUNCIÓN DE GOOGLE SIGN-IN -->
  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    setIsLoading(true);
    setError("");

    try {
      const googleIdToken = credentialResponse.credential;
      const response = await fetch("/api/auth/google-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: googleIdToken }),
      });

      const data = await response.json();

      if (response.ok) {
        
        // 1. Definir los mensajes para el Toast (se enviarán por URL)
        let toastTitle: string;
        let toastDescription: string;
        
        if (data.isNewUser) {
            toastTitle = "¡Bienvenido a BENEFIT! 🎉";
            toastDescription = `Hemos creado tu cuenta usando tu perfil de Google.`;
        } else {
            toastTitle = "Inicio de Sesión Exitoso";
            toastDescription = `Bienvenido de vuelta, ${data.user.first_name || data.user.email}.`;
        }
        
        // 2. Guardar datos
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);

        // 3. Definir la ruta base
        let dashboardPath: string;
        switch (data.user.role) {
          case "admin":
            dashboardPath = "/admin/dashboard";
            break;
          case "trainer":
            dashboardPath = "/trainer/dashboard";
            break;
          case "client":
          default:
            dashboardPath = "/client/dashboard";
        }
        
        // 4. Redirigir con los parámetros codificados (para que el Dashboard muestre el toast)
        const encodedTitle = encodeURIComponent(toastTitle);
        const encodedDescription = encodeURIComponent(toastDescription);
        
        router.push(`${dashboardPath}?toastTitle=${encodedTitle}&toastDescription=${encodedDescription}`);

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
        
        // 1. Definir el mensaje
        const toastTitle = "Inicio de Sesión Exitoso";
        const toastDescription = `Bienvenido de vuelta, ${data.user.first_name || data.user.email}.`;
        
        // 2. Guardar datos
        localStorage.setItem("user", JSON.stringify(data.user))
        localStorage.setItem("token", data.token)

        // 3. Definir la ruta base
        let dashboardPath: string;
        switch (data.user.role) {
          case "admin":
            dashboardPath = "/admin/dashboard";
            break;
          case "trainer":
            dashboardPath = "/trainer/dashboard";
            break;
          case "client":
          default:
            dashboardPath = "/client/dashboard";
        }
        
        // 4. Redirigir **con los parámetros codificados**.
        const encodedTitle = encodeURIComponent(toastTitle);
        const encodedDescription = encodeURIComponent(toastDescription);
        
        router.push(`${dashboardPath}?toastTitle=${encodedTitle}&toastDescription=${encodedDescription}`);
        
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

      {/* 1. CAMPOS DE LOGIN MANUAL */}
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

      {/* 2. SEPARADOR */}
      <div className="my-4 flex items-center">
          <hr className="flex-grow border-t border-border" />
          <span className="mx-4 text-sm text-muted-foreground">O</span>
          <hr className="flex-grow border-t border-border" />
      </div>
      
      {/* 3. BOTÓN DE GOOGLE */}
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
      <div className="text-center text-sm text-muted-foreground">
        <p>¿No tienes una cuenta?{" "}
        <Link href="/auth/register" className="text-primary hover:underline font-medium">Regístrate aquí</Link></p>
      </div>
    </form>
  )
}