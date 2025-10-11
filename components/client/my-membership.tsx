"use client";

import { useState, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// ✨ FUNCIÓN PARA FORMATEAR MONEDA
const formatCurrency = (value: number) => new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(value);

// Componente para mostrar un solo plan disponible para la compra
const PlanCard = ({ plan, userId, onSubscribe }: { plan: any, userId: number, onSubscribe: () => void }) => {
    const handleSubscribe = async () => {
        if (!confirm(`¿Confirmas la suscripción al ${plan.name} por ${formatCurrency(plan.price)}?`)) return;
        
        try {
            const response = await fetch('/api/client/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, planId: plan.id }),
            });
            if (response.ok) {
                alert("¡Suscripción exitosa!");
                onSubscribe(); // Llama a la función para refrescar los datos del dashboard
            } else {
                throw new Error("No se pudo completar la suscripción.");
            }
        } catch (error) {
            console.error(error);
            alert("Ocurrió un error al intentar suscribirte.");
        }
    };

    return (
        <Card>
            <CardHeader><CardTitle>{plan.name}</CardTitle><CardDescription>{formatCurrency(plan.price)}/mes</CardDescription></CardHeader>
            <CardContent className="space-y-4">
                <ul className="space-y-2 text-sm text-muted-foreground">
                    {JSON.parse(plan.features || '[]').map((feature: string, index: number) => <li key={index}>• {feature}</li>)}
                </ul>
                <Button className="w-full" onClick={handleSubscribe}>Suscribirse</Button>
            </CardContent>
        </Card>
    );
};


export function MyMembership({ userId, currentMembership, onMembershipChange }: { userId: number, currentMembership: any, onMembershipChange: () => void }) {
  const [availablePlans, setAvailablePlans] = useState([]);

  useEffect(() => {
    // Si el usuario no tiene membresía, cargamos los planes disponibles para comprar
    if (!currentMembership) {
      const fetchAvailablePlans = async () => {
        try {
          const response = await fetch('/api/memberships'); // Reutilizamos la API del admin
          const data = await response.json();
          setAvailablePlans(data);
        } catch (error) {
          console.error("Error al cargar los planes:", error);
        }
      };
      fetchAvailablePlans();
    }
  }, [currentMembership]);

  // Si el usuario NO tiene una membresía, mostramos los planes para comprar
  if (!currentMembership) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Elige tu Plan</h2>
          <p className="text-muted-foreground">No tienes una membresía activa. ¡Suscríbete a uno de nuestros planes para empezar!</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {availablePlans.map((plan: any) => (
            <PlanCard key={plan.id} plan={plan} userId={userId} onSubscribe={onMembershipChange} />
          ))}
        </div>
      </div>
    );
  }

  // Si el usuario SÍ tiene una membresía, mostramos los detalles
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Mi Membresía</h2>
        <p className="text-muted-foreground">Información detallada de tu plan y beneficios.</p>
      </div>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl">Plan {currentMembership.planName}</CardTitle>
            <Badge className="bg-green-100 text-green-800">Activa</Badge>
          </div>
          <CardDescription>Vence el {new Date(currentMembership.end_date).toLocaleDateString()}</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold mb-4">{formatCurrency(currentMembership.price)}<span className="text-sm font-normal text-muted-foreground">/mes</span></p>
          <h4 className="font-semibold mb-2">Beneficios Incluidos:</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {currentMembership.features.map((feature: string, index: number) => <li key={index}>• {feature}</li>)}
          </ul>
        </CardContent>
      </Card>
       <Card>
            <CardHeader>
                <CardTitle>Cambiar de Plan</CardTitle>
                <CardDescription>¿Buscas más beneficios? Explora otros planes.</CardDescription>
            </CardHeader>
            <CardContent>
                 <div className="grid gap-6 md:grid-cols-3">
                    {availablePlans.map((plan: any) => (
                        <PlanCard key={plan.id} plan={plan} userId={userId} onSubscribe={onMembershipChange} />
                    ))}
                </div>
            </CardContent>
        </Card>
    </div>
  );
}