"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit, Trash2, Users } from "lucide-react";

// ✨ FUNCIÓN PARA FORMATEAR MONEDA
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);
};

// Definimos un tipo para el plan de membresía
type Plan = {
  id: number;
  name: string;
  description: string;
  price: number;
  duration_months: number;
  features: string[];
  status: string;
  activeMembers: number; // Este dato vendría de un cálculo más complejo
};

export function MembershipManagement() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddPlanOpen, setIsAddPlanOpen] = useState(false);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/memberships');
      const data = await response.json();
      // La API nos devuelve `features` como un string JSON, lo parseamos
      const formattedData = data.map((plan: any) => ({
        ...plan,
        features: JSON.parse(plan.features || '[]'),
        activeMembers: Math.floor(Math.random() * 100) // Dato simulado
      }));
      setPlans(formattedData);
    } catch (error) {
      console.error("Error al obtener planes:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreatePlan = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newPlan = {
      name: formData.get("planName"),
      description: formData.get("planDescription"),
      price: parseFloat(formData.get("planPrice") as string),
      duration_months: parseInt(formData.get("planDuration") as string, 10),
      features: (formData.get("planFeatures") as string).split('\n'),
    };

    try {
      const response = await fetch('/api/memberships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPlan),
      });
      if (response.ok) {
        setIsAddPlanOpen(false);
        fetchPlans();
      } else {
        const errorData = await response.json();
        alert(`Error al crear el plan: ${errorData.message}`);
      }
    } catch (error) {
      console.error("Error de red:", error);
    }
  };

  const handleDeletePlan = async (planId: number) => {
    if (!confirm("¿Estás seguro de que quieres eliminar este plan?")) return;

    try {
      const response = await fetch(`/api/memberships/${planId}`, { method: 'DELETE' });
      if (response.ok) {
        fetchPlans();
      } else {
        alert("Error al eliminar el plan.");
      }
    } catch (error) {
      console.error("Error de red:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Membresías</h2>
        <p className="text-muted-foreground">Administra los planes de membresía disponibles</p>
      </div>

      <div className="flex justify-between">
        <Dialog open={isAddPlanOpen} onOpenChange={setIsAddPlanOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" />Nuevo Plan</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Crear Nuevo Plan de Membresía</DialogTitle>
              <DialogDescription>Define los detalles del nuevo plan.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreatePlan} className="space-y-4">
              <div>
                <Label htmlFor="planName">Nombre del Plan</Label>
                <Input id="planName" name="planName" placeholder="Ej: Premium Plus" required />
              </div>
              <div>
                <Label htmlFor="planDescription">Descripción</Label>
                <Textarea id="planDescription" name="planDescription" placeholder="Describe el plan..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="planPrice">Precio Mensual (S/)</Label>
                  <Input id="planPrice" name="planPrice" type="number" step="0.01" placeholder="149.99" required />
                </div>
                <div>
                  <Label htmlFor="planDuration">Duración (meses)</Label>
                  <Input id="planDuration" name="planDuration" type="number" placeholder="1" required />
                </div>
              </div>
              <div>
                <Label htmlFor="planFeatures">Características (una por línea)</Label>
                <Textarea id="planFeatures" name="planFeatures" placeholder="Acceso al gimnasio\nVestuarios\nClases grupales" rows={4} />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAddPlanOpen(false)}>Cancelar</Button>
                <Button type="submit">Crear Plan</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Planes de Membresía</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Precio</TableHead>
                <TableHead>Duración</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center">Cargando planes...</TableCell></TableRow>
              ) : (
                plans.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell className="font-medium">{plan.name}</TableCell>
                    <TableCell>{formatCurrency(plan.price)}</TableCell>
                    <TableCell>{plan.duration_months} mes(es)</TableCell>
                    <TableCell><Badge>{plan.status}</Badge></TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm"><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeletePlan(plan.id)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}