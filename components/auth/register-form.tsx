// File: components/auth/register-form.tsx

"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link"; // <-- ¡NUEVA IMPORTACIÓN REQUERIDA!
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2 } from "lucide-react";
import { GoogleLogin, CredentialResponse } from '@react-oauth/google';
import { useToast } from "@/hooks/use-toast";

export function RegisterForm() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  // LÓGICA DE REGISTRO MANUAL
  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          role: "client"
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast({
            title: "¡Registro exitoso! 🎉",
            description: "Tu cuenta ha sido creada. Inicia sesión.",
            duration: 5000,
        });
        router.push("/auth/login");
      } else {
        setError(data.message || "Error al registrar el usuario.");
      }
    } catch (error) {
      setError("Error de conexión. Intenta nuevamente.");
    } finally {
      setIsLoading(false);
    }
  };

  // LÓGICA DE REGISTRO/LOGIN CON GOOGLE (Con lógica de notificación)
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
        // Lógica de Mensaje TOAST
        if (data.isNewUser) {
            toast({
                title: "¡Bienvenido a BENEFIT! 🎉",
                description: `Hemos creado tu cuenta usando Google. Redirigiendo al dashboard...`,
                duration: 5000,
            });
        } else {
            toast({
                title: "Inicio de Sesión Exitoso",
                description: `Bienvenido de vuelta, ${data.user.first_name || data.user.email}.`,
                duration: 3000,
            });
        }

        // Guardar datos y redirigir
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.token);
        router.push("/client/dashboard");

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

  return (
    // <--- NOTA: El formulario ahora usa una clase con espaciado vertical mayor para separar el enlace del botón de registrarse -->
    <form onSubmit={handleManualSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      
      {/* Botón de Google */}
      <div className="w-full pb-4 flex justify-center">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={handleGoogleError}
          text="signup_with"
          theme="filled_blue"
          type="standard"
          size="large"
          locale="es" 
        />
      </div>
      
      {/* Separador "O" */}
      <div className="my-4 flex items-center">
          <hr className="flex-grow border-t border-border" />
          <span className="mx-4 text-sm text-muted-foreground">O</span>
          <hr className="flex-grow border-t border-border" />
      </div>

      {/* Campos del Formulario Manual */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">Nombre</Label>
          <Input id="firstName" value={formData.firstName} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Apellido</Label>
          <Input id="lastName" value={formData.lastName} onChange={handleChange} required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" value={formData.email} onChange={handleChange} required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input id="password" type="password" value={formData.password} onChange={handleChange} required />
      </div>

      {/* Botón de Registrarse */}
      <Button type="submit" className="w-full mb-3" disabled={isLoading}> {/* Añadido margin-bottom para separador visual */}
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Registrando...
          </>
        ) : (
          "Registrarse"
        )}
      </Button>
      <div className="text-center text-sm text-muted-foreground pt-1">
        <p>¿Ya tienes una cuenta?{" "}
        <Link href="/auth/login" className="text-primary hover:underline font-medium">Inicia sesión aquí</Link></p>
      </div>
      
    </form>
  );
}