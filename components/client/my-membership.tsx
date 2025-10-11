// File: components/client/my-membership.tsx

"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Calendar, XCircle } from "lucide-react"; 

// ✨ FUNCIÓN PARA FORMATEAR MONEDA
const formatCurrency = (value: number) => new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(value);

// Tipos
type Membership = { status: 'active' | 'expired' | 'cancelled'; planName: string; price: number; end_date: string; features: any[]; membership_plan_id: number; };
// 🚨 FIX: features debe ser un array de strings ya que se parsea antes de pasarlo aquí
type Plan = { id: number; name: string; price: number; features: string[] | string; }; 


// Componente para mostrar un solo plan disponible para la compra
const PlanCard = ({ plan, userId, onSubscribe }: { plan: Plan, userId: number, onSubscribe: (plan: Plan) => Promise<void> }) => {
    
    const handleLocalSubscribe = () => {
        onSubscribe(plan); 
    };

    // Aseguramos que features sea un array, incluso si viene sin parsear.
    const featuresArray = Array.isArray(plan.features) 
        ? plan.features 
        : (typeof plan.features === 'string' ? JSON.parse(plan.features || '[]') : []);

    return (
        <Card>
            <CardHeader><CardTitle>{plan.name}</CardTitle><CardDescription>{formatCurrency(plan.price)}/mes</CardDescription></CardHeader>
            <CardContent className="space-y-4">
                <ul className="space-y-2 text-sm text-muted-foreground">
                    {/* 🚨 FIX CRÍTICO: Usamos el array directamente. */}
                    {featuresArray.map((feature: string, index: number) => <li key={index}>• {feature}</li>)}
                </ul>
                <Button className="w-full" onClick={handleLocalSubscribe}>Suscribirse</Button>
            </CardContent>
        </Card>
    );
};


export function MyMembership({ userId, onMembershipChange }: { userId: number, onMembershipChange: () => void }) {
  const [availablePlans, setAvailablePlans] = useState<Plan[]>([]);
  const [currentMembership, setCurrentMembership] = useState<Membership | null>(null); 
  const [isLoading, setIsLoading] = useState(true);

  // Función para obtener todos los datos
  const loadAllData = useCallback(async () => {
    setIsLoading(true);
    try {
        // 1. Fetch Planos Disponibles
        const plansRes = await fetch('/api/memberships');
        // 2. Fetch Membresía Actual del Usuario
        const membershipRes = await fetch(`/api/client/membership/${userId}`); 

        const [plansData, membershipData] = await Promise.all([
            plansRes.json(),
            membershipRes.json()
        ]);
        
        // 🚨 FIX: Procesar Planes: Parseamos features AQUÍ para que lleguen como Array al PlanCard
        const processedPlans = plansData.map((plan: any) => ({
            ...plan,
            features: typeof plan.features === 'string' ? JSON.parse(plan.features) : plan.features
        }));
        setAvailablePlans(processedPlans);

        // Procesar Membresía (Aseguramos que features sea un array si existe)
        if (membershipData && membershipData.features && typeof membershipData.features === 'string') {
             membershipData.features = JSON.parse(membershipData.features);
        }
        setCurrentMembership(membershipData);


    } catch (error) {
        console.error("Error al cargar los datos del cliente:", error);
        setCurrentMembership(null);
        setAvailablePlans([]);
    } finally {
        setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData]); 

  // Función de Submisión (Crea la membresía y notifica al padre)
  const handleSubscribe = async (plan: Plan) => {
    if (!confirm(`¿Confirmas la suscripción al ${plan.name} por ${formatCurrency(plan.price)}?`)) return;
    
    try {
        const response = await fetch('/api/client/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, planId: plan.id }),
        });
        
        if (response.ok) {
            alert("¡Suscripción exitosa!");
            onMembershipChange(); // Notify parent dashboard to unlock tabs
            await loadAllData(); // Reload local data to show new status
        } else {
            const errorData = await response.json();
            throw new Error(errorData.message || "No se pudo completar la suscripción.");
        }
    } catch (error: any) {
        console.error(error);
        alert(`Ocurrió un error al intentar suscribirte: ${error.message || 'Desconocido'}`);
    }
  };


  // --- Renderizado Condicional ---
  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /> <span className="ml-2">Cargando planes disponibles...</span></div>;
  }

  // 1. Si el usuario NO tiene una membresía, mostramos la lista para COMPRAR
  if (!currentMembership) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Elige tu Plan</h2>
          <p className="text-muted-foreground">No tienes una membresía activa. ¡Suscríbete a uno de nuestros planes para empezar!</p>
        </div>
        
        <div className="grid gap-6 md:grid-cols-3">
          {availablePlans.map((plan: Plan) => (
            <PlanCard key={plan.id} plan={plan} userId={userId} onSubscribe={handleSubscribe} />
          ))}
        </div>
      </div>
    );
  }

  // 2. Si el usuario SÍ tiene una membresía, mostramos los detalles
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
            {/* Usamos el array de features ya parseado */}
            {(currentMembership.features as string[]).map((feature: string, index: number) => <li key={index}>• {feature}</li>)}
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
                    {/* Filtramos el plan actual para no mostrarlo como opción de cambio */}
                    {availablePlans.filter(p => p.id !== currentMembership.membership_plan_id).map((plan: Plan) => (
                        <PlanCard key={plan.id} plan={plan} userId={userId} onSubscribe={handleSubscribe} />
                    ))}
                </div>
            </CardContent>
        </Card>
    </div>
  );
}