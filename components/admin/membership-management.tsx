"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Edit, Trash2, Users } from "lucide-react"

export function MembershipManagement() {
  const [isAddPlanOpen, setIsAddPlanOpen] = useState(false)

  // Mock membership plans data
  const membershipPlans = [
    {
      id: 1,
      name: "Básico",
      description: "Acceso a equipos básicos y vestuarios",
      price: 29.99,
      duration: 1,
      features: ["Acceso al gimnasio", "Vestuarios", "Soporte básico"],
      status: "active",
      activeMembers: 85,
    },
    {
      id: 2,
      name: "Premium",
      description: "Acceso completo con entrenamientos personalizados",
      price: 59.99,
      duration: 1,
      features: ["Acceso al gimnasio", "Vestuarios", "2 sesiones PT", "Clases grupales", "Consulta nutricional"],
      status: "active",
      activeMembers: 120,
    },
    {
      id: 3,
      name: "VIP",
      description: "Membresía todo incluido con servicios ilimitados",
      price: 99.99,
      duration: 1,
      features: [
        "Acceso ilimitado",
        "PT ilimitado",
        "Todas las clases",
        "Plan nutricional",
        "Masajes",
        "Reservas prioritarias",
      ],
      status: "active",
      activeMembers: 40,
    },
  ]

  const getStatusColor = (status: string) => {
    return status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Membresías</h2>
        <p className="text-muted-foreground">Administra los planes de membresía disponibles</p>
      </div>

      {/* Actions Bar */}
      <div className="flex justify-between">
        <div className="flex gap-4">
          <Card className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">Total Miembros Activos</p>
                <p className="text-2xl font-bold">245</p>
              </div>
            </div>
          </Card>
        </div>

        <Dialog open={isAddPlanOpen} onOpenChange={setIsAddPlanOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Crear Nuevo Plan de Membresía</DialogTitle>
              <DialogDescription>Define los detalles del nuevo plan de membresía</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="planName">Nombre del Plan</Label>
                <Input id="planName" placeholder="Ej: Premium Plus" />
              </div>
              <div>
                <Label htmlFor="planDescription">Descripción</Label>
                <Textarea id="planDescription" placeholder="Describe las características del plan..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="planPrice">Precio Mensual ($)</Label>
                  <Input id="planPrice" type="number" placeholder="49.99" />
                </div>
                <div>
                  <Label htmlFor="planDuration">Duración (meses)</Label>
                  <Input id="planDuration" type="number" placeholder="1" />
                </div>
              </div>
              <div>
                <Label htmlFor="planFeatures">Características (una por línea)</Label>
                <Textarea
                  id="planFeatures"
                  placeholder="Acceso al gimnasio&#10;Vestuarios&#10;Clases grupales"
                  rows={4}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsAddPlanOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={() => setIsAddPlanOpen(false)}>Crear Plan</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Membership Plans Table */}
      <Card>
        <CardHeader>
          <CardTitle>Planes de Membresía</CardTitle>
          <CardDescription>Gestiona los diferentes planes disponibles para los miembros</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Plan</TableHead>
                <TableHead>Precio</TableHead>
                <TableHead>Duración</TableHead>
                <TableHead>Miembros Activos</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Características</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {membershipPlans.map((plan) => (
                <TableRow key={plan.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{plan.name}</p>
                      <p className="text-sm text-muted-foreground">{plan.description}</p>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">${plan.price}/mes</TableCell>
                  <TableCell>
                    {plan.duration} mes{plan.duration > 1 ? "es" : ""}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      {plan.activeMembers}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(plan.status)}>
                      {plan.status === "active" ? "Activo" : "Inactivo"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="max-w-xs">
                      {plan.features.slice(0, 2).map((feature, index) => (
                        <p key={index} className="text-sm text-muted-foreground">
                          • {feature}
                        </p>
                      ))}
                      {plan.features.length > 2 && (
                        <p className="text-sm text-muted-foreground">+{plan.features.length - 2} más...</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
