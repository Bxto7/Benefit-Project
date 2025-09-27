"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Clock, MapPin, Plus, X } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

export function BookingsClient() {
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false)

  // Mock bookings data
  const myBookings = [
    {
      id: 1,
      facility: "Sala de Entrenamiento Personal",
      date: "2024-01-16",
      startTime: "18:00",
      endTime: "19:00",
      status: "confirmed",
      cost: 40.0,
      trainer: "John Trainer",
    },
    {
      id: 2,
      facility: "Estudio de Clases Grupales",
      date: "2024-01-18",
      startTime: "19:00",
      endTime: "20:00",
      status: "confirmed",
      cost: 25.0,
      class: "Yoga Avanzado",
    },
    {
      id: 3,
      facility: "Gimnasio Principal",
      date: "2024-01-20",
      startTime: "08:00",
      endTime: "09:30",
      status: "confirmed",
      cost: 0.0,
    },
  ]

  // Mock available facilities
  const facilities = [
    { id: 1, name: "Gimnasio Principal", hourlyRate: 0.0, available: true },
    { id: 2, name: "Estudio de Clases Grupales", hourlyRate: 25.0, available: true },
    { id: 3, name: "Sala de Entrenamiento Personal", hourlyRate: 40.0, available: false },
    { id: 4, name: "Zona de Cardio", hourlyRate: 0.0, available: true },
  ]

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const upcomingBookings = myBookings.filter((booking) => new Date(booking.date) >= new Date())
  const totalCost = myBookings.reduce((sum, booking) => sum + booking.cost, 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Mis Reservas</h2>
        <p className="text-muted-foreground">Gestiona tus reservas de instalaciones</p>
      </div>

      {/* Booking Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reservas Próximas</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingBookings.length}</div>
            <p className="text-xs text-muted-foreground">Confirmadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Costo Total</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">S/. {totalCost.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próxima Reserva</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">Mañana 18:00</div>
            <p className="text-xs text-muted-foreground">Entrenamiento Personal</p>
          </CardContent>
        </Card>
      </div>

      {/* New Booking Button */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Mis Reservas Activas</h3>
        <Dialog open={isNewBookingOpen} onOpenChange={setIsNewBookingOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Nueva Reserva
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Nueva Reserva</DialogTitle>
              <DialogDescription>Reserva una instalación para tu entrenamiento</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="facility">Instalación</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar instalación" />
                  </SelectTrigger>
                  <SelectContent>
                    {facilities
                      .filter((f) => f.available)
                      .map((facility) => (
                        <SelectItem key={facility.id} value={facility.id.toString()}>
                          {facility.name} {facility.hourlyRate > 0 && `- $${facility.hourlyRate}/hora`}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="date">Fecha</Label>
                <Input id="date" type="date" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="startTime">Hora de Inicio</Label>
                  <Input id="startTime" type="time" />
                </div>
                <div>
                  <Label htmlFor="endTime">Hora de Fin</Label>
                  <Input id="endTime" type="time" />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsNewBookingOpen(false)}>
                  Cancelar
                </Button>
                <Button onClick={() => setIsNewBookingOpen(false)}>Reservar</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Bookings List */}
      <div className="space-y-4">
        {myBookings.map((booking) => (
          <Card key={booking.id}>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <h3 className="font-medium">{booking.facility}</h3>
                    <Badge className={getStatusColor(booking.status)}>Confirmada</Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(booking.date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {booking.startTime} - {booking.endTime}
                    </div>
                    {booking.cost > 0 && <span className="font-medium">S/. {booking.cost}</span>}
                  </div>
                  {booking.trainer && <p className="text-sm text-muted-foreground">Entrenador: {booking.trainer}</p>}
                  {booking.class && <p className="text-sm text-muted-foreground">Clase: {booking.class}</p>}
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    Modificar
                  </Button>
                  <Button variant="outline" size="sm">
                    <X className="h-4 w-4" />
                    Cancelar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Available Facilities */}
      <Card>
        <CardHeader>
          <CardTitle>Instalaciones Disponibles</CardTitle>
          <CardDescription>Conoce nuestras instalaciones y tarifas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {facilities.map((facility) => (
              <Card key={facility.id} className={!facility.available ? "opacity-50" : ""}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{facility.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {facility.hourlyRate > 0 ? `S/. ${facility.hourlyRate}/hora` : "Incluido en membresía"}
                      </p>
                    </div>
                    <Badge variant={facility.available ? "default" : "secondary"}>
                      {facility.available ? "Disponible" : "No Disponible"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
