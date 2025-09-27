"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Calendar, Clock, MapPin, Users, Search } from "lucide-react"

export function BookingManagement() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterDate, setFilterDate] = useState("today")

  // Mock bookings data
  const bookings = [
    {
      id: 1,
      userId: 1,
      userName: "Juan Pérez",
      facility: "Sala de Entrenamiento Personal",
      date: "2024-01-15",
      startTime: "09:00",
      endTime: "10:00",
      status: "confirmed",
      cost: 40.0,
      notes: "Entrenamiento de fuerza",
    },
    {
      id: 2,
      userId: 2,
      userName: "María García",
      facility: "Estudio de Clases Grupales",
      date: "2024-01-15",
      startTime: "18:00",
      endTime: "19:00",
      status: "confirmed",
      cost: 25.0,
      notes: "Clase de yoga",
    },
    {
      id: 3,
      userId: 3,
      userName: "Carlos López",
      facility: "Zona de Cardio",
      date: "2024-01-16",
      startTime: "07:00",
      endTime: "08:00",
      status: "cancelled",
      cost: 0.0,
      notes: "Cancelado por el cliente",
    },
    {
      id: 4,
      userId: 4,
      userName: "Ana Martínez",
      facility: "Gimnasio Principal",
      date: "2024-01-16",
      startTime: "15:00",
      endTime: "16:30",
      status: "completed",
      cost: 0.0,
      notes: "Acceso general",
    },
  ]

  // Mock facilities data
  const facilities = [
    { id: 1, name: "Gimnasio Principal", capacity: 50, hourlyRate: 0.0 },
    { id: 2, name: "Estudio de Clases Grupales", capacity: 20, hourlyRate: 25.0 },
    { id: 3, name: "Sala de Entrenamiento Personal", capacity: 2, hourlyRate: 40.0 },
    { id: 4, name: "Zona de Cardio", capacity: 30, hourlyRate: 0.0 },
  ]

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch =
      booking.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      booking.facility.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === "all" || booking.status === filterStatus

    let matchesDate = true
    if (filterDate === "today") {
      matchesDate = booking.date === "2024-01-15" // Mock today
    } else if (filterDate === "tomorrow") {
      matchesDate = booking.date === "2024-01-16" // Mock tomorrow
    }

    return matchesSearch && matchesStatus && matchesDate
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      case "completed":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const todayBookings = bookings.filter((b) => b.date === "2024-01-15").length
  const confirmedBookings = bookings.filter((b) => b.status === "confirmed").length
  const totalRevenue = bookings
    .filter((b) => b.status === "completed" || b.status === "confirmed")
    .reduce((sum, b) => sum + b.cost, 0)

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Reservas</h2>
        <p className="text-muted-foreground">Administra las reservas de instalaciones</p>
      </div>

      {/* Booking Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reservas Hoy</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayBookings}</div>
            <p className="text-xs text-muted-foreground">Instalaciones reservadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Confirmadas</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{confirmedBookings}</div>
            <p className="text-xs text-muted-foreground">Reservas activas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos por Reservas</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalRevenue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Este período</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Instalaciones</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{facilities.length}</div>
            <p className="text-xs text-muted-foreground">Disponibles para reserva</p>
          </CardContent>
        </Card>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar reservas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 w-64"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="confirmed">Confirmadas</SelectItem>
              <SelectItem value="cancelled">Canceladas</SelectItem>
              <SelectItem value="completed">Completadas</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterDate} onValueChange={setFilterDate}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Fecha" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="today">Hoy</SelectItem>
              <SelectItem value="tomorrow">Mañana</SelectItem>
              <SelectItem value="week">Esta Semana</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button>
          <Calendar className="h-4 w-4 mr-2" />
          Nueva Reserva
        </Button>
      </div>

      {/* Bookings Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Reservas</CardTitle>
          <CardDescription>
            {filteredBookings.length} reserva{filteredBookings.length !== 1 ? "s" : ""} encontrada
            {filteredBookings.length !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Instalación</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Horario</TableHead>
                <TableHead>Costo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Notas</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBookings.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-medium">{booking.userName}</TableCell>
                  <TableCell>{booking.facility}</TableCell>
                  <TableCell>{new Date(booking.date).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      {booking.startTime} - {booking.endTime}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {booking.cost > 0 ? `$${booking.cost.toFixed(2)}` : "Gratis"}
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(booking.status)}>
                      {booking.status === "confirmed"
                        ? "Confirmada"
                        : booking.status === "cancelled"
                          ? "Cancelada"
                          : "Completada"}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-xs truncate">{booking.notes}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm">
                        Ver
                      </Button>
                      {booking.status === "confirmed" && (
                        <Button variant="ghost" size="sm">
                          Cancelar
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Facilities Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Instalaciones Disponibles</CardTitle>
          <CardDescription>Resumen de las instalaciones y sus tarifas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {facilities.map((facility) => (
              <Card key={facility.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{facility.name}</h4>
                      <p className="text-sm text-muted-foreground">Capacidad: {facility.capacity} personas</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">
                        {facility.hourlyRate > 0 ? `$${facility.hourlyRate}/hora` : "Gratis"}
                      </p>
                    </div>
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
