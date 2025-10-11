"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Calendar as CalendarIcon, Clock, Trash2 } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";

// ✨ FUNCIÓN PARA FORMATEAR MONEDA A SOLES
const formatCurrency = (value: number) => {
  if (!value || value === 0) return "Gratis";
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);
};

// Definimos un tipo para la reserva que recibimos de la API
type Booking = {
  id: number;
  userName: string;
  facility: string;
  booking_date: string; // La API la envía como string "YYYY-MM-DDTHH:mm:ss.sssZ"
  start_time: string;
  end_time: string;
  status: 'confirmed' | 'cancelled' | 'completed';
  total_cost: number;
};

export function BookingManagement() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 1. LEER (GET): Cargar reservas desde la API al cargar el componente
  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/bookings');
      if (!response.ok) {
        throw new Error('Error al cargar las reservas');
      }
      const data = await response.json();
      setBookings(data);
    } catch (error) {
      console.error("Error al obtener las reservas:", error);
      // En caso de error, dejamos la tabla vacía
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  };
  
  // 2. ELIMINAR (DELETE): Función para eliminar una reserva
  const handleDeleteBooking = async (bookingId: number) => {
    if (!confirm("¿Estás seguro de que deseas eliminar esta reserva?")) return;
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, { method: 'DELETE' });
      if (response.ok) {
        fetchBookings(); // Recargamos la lista para que desaparezca la reserva eliminada
      } else {
        const errorData = await response.json();
        alert(`Error al eliminar la reserva: ${errorData.message}`);
      }
    } catch(error) {
      console.error("Error de red al eliminar reserva:", error);
      alert("Error de conexión al intentar eliminar la reserva.");
    }
  };

  // Convertimos las fechas de string a Date para que el calendario las entienda
  const bookingDates = bookings.map(b => new Date(b.booking_date));

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
      case "completed": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Gestión de Reservas</h2>
        <p className="text-muted-foreground">Administra las reservas de instalaciones y clases</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Calendario de Reservas</CardTitle>
            <CardDescription>Días con actividades programadas.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Calendar
              mode="multiple"
              selected={bookingDates}
              className="rounded-md border"
            />
          </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <CardTitle>Estadísticas Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Reservas Totales</span>
                    <span className="font-bold">{bookings.length}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Reservas Confirmadas</span>
                    <span className="font-bold">{bookings.filter(b => b.status === 'confirmed').length}</span>
                </div>
                <div className="flex justify-between">
                    <span className="text-muted-foreground">Ingresos por Reservas</span>
                    <span className="font-bold">{formatCurrency(bookings.reduce((acc, b) => acc + (b.total_cost || 0), 0))}</span>
                </div>
            </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Todas las Reservas</CardTitle>
          <CardDescription>
            {isLoading ? "Cargando reservas..." : `Total de ${bookings.length} reservas.`}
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
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={7} className="text-center h-24">Cargando datos...</TableCell></TableRow>
              ) : bookings.length === 0 ? (
                <TableRow><TableCell colSpan={7} className="text-center h-24">No hay reservas para mostrar.</TableCell></TableRow>
              ) : (
                bookings.map((booking) => (
                  <TableRow key={booking.id}>
                    <TableCell className="font-medium">{booking.userName}</TableCell>
                    <TableCell>{booking.facility}</TableCell>
                    <TableCell>{new Date(booking.booking_date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      {booking.start_time.substring(0, 5)} - {booking.end_time.substring(0, 5)}
                    </TableCell>
                    <TableCell>{formatCurrency(booking.total_cost)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteBooking(booking.id)}>
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">Eliminar</span>
                      </Button>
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