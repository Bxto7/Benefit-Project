"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2 } from "lucide-react";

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
  features: string[] | string;
  status: 'active' | 'inactive';
};

// 👇 NUEVO: Definimos un tipo explícito para el estado del formulario
type PlanFormData = {
    id?: number;
    name: string;
    description: string;
    price: string | number;
    duration_months: string | number;
    features: string;
    status: 'active' | 'inactive';
};

// --- Formulario reutilizable para Crear y Editar ---
const PlanForm = ({ onSave, onCancel, initialData }: { onSave: (plan: any) => void; onCancel: () => void; initialData?: Plan | null }) => {
  
  const featuresAsArray = initialData?.features 
    ? (typeof initialData.features === 'string' ? JSON.parse(initialData.features) : initialData.features) 
    : [];

  // Usamos el nuevo tipo para el estado
  const [formData, setFormData] = useState<PlanFormData>({
    id: initialData?.id,
    name: initialData?.name || "",
    description: initialData?.description || "",
    price: initialData?.price || "",
    duration_months: initialData?.duration_months || "",
    features: featuresAsArray.join('\n') || "",
    status: initialData?.status || "active",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };
  
  const handleStatusChange = (value: 'active' | 'inactive') => {
    setFormData(prev => ({ ...prev, status: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const submissionData = {
      ...formData,
      price: parseFloat(String(formData.price)),
      duration_months: parseInt(String(formData.duration_months), 10),
      features: formData.features.split('\n').filter((line: string) => line.trim() !== ''),
    };
    onSave(submissionData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div>
        <Label htmlFor="name">Nombre del Plan</Label>
        <Input id="name" value={formData.name} onChange={handleChange} required />
      </div>
       <div>
        <Label htmlFor="description">Descripción</Label>
        <Textarea id="description" value={formData.description} onChange={handleChange} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="price">Precio (S/)</Label>
          <Input id="price" type="number" value={formData.price} onChange={handleChange} required />
        </div>
        <div>
          <Label htmlFor="duration_months">Duración (meses)</Label>
          <Input id="duration_months" type="number" value={formData.duration_months} onChange={handleChange} required />
        </div>
      </div>
      <div>
        <Label htmlFor="features">Características (una por línea)</Label>
        <Textarea id="features" value={formData.features} onChange={handleChange} rows={4} />
      </div>
       <div>
          <Label htmlFor="status">Estado</Label>
          <Select value={formData.status} onValueChange={handleStatusChange}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="active">Activo</SelectItem>
              <SelectItem value="inactive">Inactivo</SelectItem>
            </SelectContent>
          </Select>
        </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button type="submit">{initialData ? 'Guardar Cambios' : 'Crear Plan'}</Button>
      </div>
    </form>
  );
};


export function MembershipManagement() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  useEffect(() => {
    fetchPlans();
  }, []);

  const fetchPlans = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/memberships');
      const data = await response.json();
      setPlans(data);
    } catch (error) {
      console.error("Error al obtener planes:", error);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleOpenForm = (plan: Plan | null) => {
      setSelectedPlan(plan);
      setIsFormOpen(true);
  };
  
  const handleCloseForm = () => {
      setIsFormOpen(false);
      setSelectedPlan(null);
  };

  const handleSavePlan = async (planData: any) => {
    const isEditing = !!planData.id;
    const url = isEditing ? `/api/memberships/${planData.id}` : '/api/memberships';
    const method = isEditing ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(planData),
      });

      if (response.ok) {
        handleCloseForm();
        fetchPlans(); // Recargar la lista
      } else {
        const errorData = await response.json();
        alert(`Error al guardar el plan: ${errorData.message}`);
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

      <div className="flex justify-end">
        <Button onClick={() => handleOpenForm(null)}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Plan
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Planes de Membresía</CardTitle>
          <CardDescription>{isLoading ? "Cargando..." : `${plans.length} plan(es) encontrado(s)`}</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Precio</TableHead>
                <TableHead>Duración</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24">Cargando planes...</TableCell></TableRow>
              ) : (
                plans.map((plan) => (
                  <TableRow key={plan.id}>
                    <TableCell className="font-medium">{plan.name}</TableCell>
                    <TableCell>{formatCurrency(plan.price)}</TableCell>
                    <TableCell>{plan.duration_months} mes(es)</TableCell>
                    <TableCell><Badge variant={plan.status === 'active' ? 'default' : 'secondary'}>{plan.status}</Badge></TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-2 justify-end">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenForm(plan)}><Edit className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeletePlan(plan.id)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      
      {/* Modal para Crear/Editar Planes */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>{selectedPlan ? 'Editar Plan' : 'Crear Nuevo Plan'}</DialogTitle>
              <DialogDescription>
                {selectedPlan ? 'Modifica los detalles del plan.' : 'Define los detalles del nuevo plan.'}
              </DialogDescription>
            </DialogHeader>
            <PlanForm onSave={handleSavePlan} onCancel={handleCloseForm} initialData={selectedPlan} />
          </DialogContent>
        </Dialog>
    </div>
  );
} 