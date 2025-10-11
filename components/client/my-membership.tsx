// File: components/client/my-membership.tsx

"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, XCircle } from "lucide-react"; 

// ✨ FUNCIÓN PARA FORMATEAR MONEDA
const formatCurrency = (value: number) => new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(value);

// Tipos adaptados a la nueva respuesta de la API
type Plan = {
    id: number; name: string; description: string; price: number; duration_months: number; features: string; status: 'active' | 'inactive';
};

type UserMembership = {
    id: number;
    planName: string;
    price: number;
    end_date: string;
    start_date: string;
    features: string[];
    status: 'active' | 'expired' | 'cancelled';
    payment_status: 'paid' | 'pending' | 'overdue';
    membership_plan_id: number;
};

// Componente para mostrar un solo plan disponible para la compra/renovación
const PlanCard = ({ plan, userId, onSubscribe, isRenewal, isDisabled }: { plan: any, userId: number, onSubscribe: () => void, isRenewal: boolean, isDisabled: boolean }) => {
    const handleSubscribe = async () => {
        const message = isRenewal 
            ? `¿Confirmas la programación del plan ${plan.name} que iniciará al finalizar tu membresía actual?`
            : `¿Confirmas la suscripción al ${plan.name} por ${formatCurrency(plan.price)}?`;

        if (!confirm(message)) return;
        
        try {
            const response = await fetch('/api/client/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, planId: plan.id }),
            });
            if (response.ok) {
                const data = await response.json();
                alert(data.message);
                onSubscribe(); // Llama a la función para refrescar los datos
            } else {
                const errorData = await response.json();
                throw new Error(errorData.message || "No se pudo completar la suscripción/renovación.");
            }
        } catch (error: any) {
            console.error(error);
            alert(`Ocurrió un error: ${error.message}`);
        }
    };

    return (
        <Card className={isDisabled ? "opacity-50" : ""}>
            <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <CardDescription>{formatCurrency(plan.price)}/{plan.duration_months} mes(es)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <ul className="space-y-2 text-sm text-muted-foreground">
                    {JSON.parse(plan.features || '[]').map((feature: string, index: number) => <li key={index}>• {feature}</li>)}
                </ul>
                <Button className="w-full" onClick={handleSubscribe} disabled={isDisabled}>
                    {isRenewal ? "Programar Cambio de Plan" : "Suscribirse"}
                </Button>
            </CardContent>
        </Card>
    );
};

// Componente para mostrar el plan pendiente de renovación/cambio
const PendingRenewalCard = ({ pendingRenewal, onCancel }: { pendingRenewal: UserMembership, onCancel: (membershipId: number) => void }) => (
    <Card className="border-yellow-500 bg-yellow-50">
        <CardHeader>
            <div className="flex justify-between items-center">
                <CardTitle className="text-xl text-yellow-800">Próximo Plan: {pendingRenewal.planName}</CardTitle>
                <Badge variant="secondary" className="bg-yellow-300 text-yellow-900">Programado</Badge>
            </div>
            <CardDescription className="text-yellow-700 flex items-center gap-1">
                <Calendar className="h-4 w-4"/>
                Inicia el **{new Date(pendingRenewal.start_date).toLocaleDateString()}**
            </CardDescription>
        </CardHeader>
        <CardContent>
            <p className="text-2xl font-bold text-yellow-800 mb-4">{formatCurrency(pendingRenewal.price)}<span className="text-sm font-normal text-yellow-700">/mes</span></p>
            <h4 className="font-semibold mb-2 text-yellow-800">Beneficios:</h4>
            <ul className="space-y-2 text-sm text-yellow-700">
                {pendingRenewal.features.map((feature: string, index: number) => <li key={index}>• {feature}</li>)}
            </ul>
            <Button variant="destructive" className="w-full mt-4" onClick={() => onCancel(pendingRenewal.id)}>
                <XCircle className="h-4 w-4 mr-2" />
                Cancelar Cambio Programado
            </Button>
        </CardContent>
    </Card>
);


// 🚨 CORRECCIÓN PRINCIPAL: Se elimina 'currentMembership' de las props. 
export function MyMembership({ userId, onMembershipChange }: { userId: number, onMembershipChange: () => void }) {
  const [availablePlans, setAvailablePlans] = useState<Plan[]>([]);
  const [currentMembership, setCurrentMembership] = useState<UserMembership | null>(null);
  const [pendingRenewal, setPendingRenewal] = useState<UserMembership | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Función para obtener tanto el plan actual como el pendiente
  const fetchMembershipData = async () => {
    setIsLoading(true);
    try {
      const membershipRes = await fetch(`/api/client/membership/${userId}`);
      if (!membershipRes.ok) throw new Error('Error al cargar la membresía');
      
      // Desestructuramos la respuesta de la API que ya incluye ambos estados
      const { currentMembership: current, pendingRenewal: pending } = await membershipRes.json();
      
      setCurrentMembership(current);
      setPendingRenewal(pending);

      // Cargamos los planes disponibles para la lista de elección
      const plansRes = await fetch('/api/memberships'); 
      const plansData = await plansRes.json();
      setAvailablePlans(plansData);

    } catch (error) {
      console.error("Error al cargar los datos de la membresía:", error);
    } finally {
      setIsLoading(false);
      // onMembershipChange() fue eliminado de aquí para prevenir el bucle infinito.
    }
  };

  useEffect(() => {
    fetchMembershipData();
  }, [userId]);

  const handleCancelRenewal = async (membershipId: number) => {
    if (!confirm("¿Estás seguro de que quieres cancelar el cambio de plan programado?")) return;
    
    try {
        // Llama a la API de suscripción con la acción de cancelar y el ID de la membresía pendiente
        const response = await fetch('/api/client/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, action: 'cancelRenewal', membershipId }),
        });
        
        if (response.ok) {
            alert("Cambio de plan programado cancelado exitosamente.");
            fetchMembershipData(); // Recarga los datos
            onMembershipChange(); // Notifica al padre
        } else {
            const errorData = await response.json();
            throw new Error(errorData.message || "No se pudo cancelar el plan programado.");
        }
    } catch (error: any) {
        console.error(error);
        alert(`Ocurrió un error: ${error.message}`);
    }
  };

  if (isLoading) {
    return <div className="flex h-64 items-center justify-center">Cargando tu membresía...</div>;
  }

  // Lógica si el usuario NO tiene una membresía activa (currentMembership es null)
  if (!currentMembership) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Elige tu Plan</h2>
          <p className="text-muted-foreground">No tienes una membresía activa. ¡Suscríbete a uno de nuestros planes para empezar!</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {availablePlans.map((plan: Plan) => (
            <PlanCard key={plan.id} plan={plan} userId={userId} onSubscribe={fetchMembershipData} isRenewal={false} isDisabled={false} />
          ))}
        </div>
      </div>
    );
  }

  // Lógica si el usuario SÍ tiene una membresía activa
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Mi Membresía</h2>
        <p className="text-muted-foreground">Información detallada de tu plan actual y próximo plan (si aplica).</p>
      </div>

      {/* --- CARTA DE MEMBRESÍA ACTUAL --- */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl">Plan Actual: {currentMembership.planName}</CardTitle>
            <Badge className="bg-green-100 text-green-800">Activa</Badge>
          </div>
          <CardDescription>
            <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4"/>
                Vence el {new Date(currentMembership.end_date).toLocaleDateString()}
            </div>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold mb-4">{formatCurrency(currentMembership.price)}<span className="text-sm font-normal text-muted-foreground">/mes</span></p>
          <h4 className="font-semibold mb-2">Beneficios Incluidos:</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {currentMembership.features.map((feature: string, index: number) => <li key={index}>• {feature}</li>)}
          </ul>
        </CardContent>
      </Card>

      {/* --- CARTA DE RENOVACIÓN PENDIENTE (MUESTRA EL PLAN PROGRAMADO) --- */}
      {pendingRenewal && (
        <PendingRenewalCard 
            pendingRenewal={pendingRenewal} 
            onCancel={handleCancelRenewal} 
        />
      )}

       {/* --- OPCIONES DE CAMBIO/RENOVACIÓN --- */}
       <Card>
            <CardHeader>
                <CardTitle>{pendingRenewal ? 'Cambiar Plan Programado' : 'Programar Renovación/Cambio de Plan'}</CardTitle>
                <CardDescription>
                    {pendingRenewal 
                        ? `Tu plan ${pendingRenewal.planName} está programado para el ${new Date(pendingRenewal.start_date).toLocaleDateString()}. Elige un nuevo plan si deseas reemplazarlo.`
                        : `Elige un nuevo plan. Se activará automáticamente el día después de que venza tu membresía actual.`
                    }
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <div className="grid gap-6 md:grid-cols-3">
                    {availablePlans
                        .filter((plan: Plan) => plan.id !== currentMembership.membership_plan_id) // Filtra el plan actual
                        .map((plan: Plan) => (
                        <PlanCard 
                            key={plan.id} 
                            plan={plan} 
                            userId={userId} 
                            onSubscribe={fetchMembershipData} 
                            isRenewal={true} 
                            // Deshabilita el botón si es el mismo plan que ya está programado
                            isDisabled={pendingRenewal?.membership_plan_id === plan.id}
                        />
                    ))}
                </div>
            </CardContent>
        </Card>
    </div>
  );
}