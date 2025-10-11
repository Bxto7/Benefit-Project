// File: components/client/bookings-client.tsx

"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar, Clock, MapPin, Plus, X, Loader2 } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { format } from "date-fns" 

// ✨ FUNCIÓN PARA FORMATEAR MONEDA (PEN)
const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-PE", { style: "currency", currency: "PEN" }).format(value ?? 0);
};

// Tipos
type Booking = {
    id: number;
    facility: string;
    booking_date: string;
    start_time: string;
    end_time: string;
    status: 'confirmed' | 'cancelled' | 'completed';
    total_cost: number;
    notes?: string;
};
type Facility = {
    id: number;
    name: string;
    hourly_rate: number;
    description: string;
    capacity: number;
};
type NewBookingForm = {
    facility_id: number | null;
    booking_date: string;
    start_time: string;
    end_time: string;
    notes: string;
};


export function BookingsClient({ userId }: { userId: number }) {
  const [isNewBookingOpen, setIsNewBookingOpen] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [form, setForm] = useState<NewBookingForm>({
      facility_id: null,
      booking_date: format(new Date(), 'yyyy-MM-dd'),
      start_time: '09:00',
      end_time: '10:00',
      notes: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- 1. CARGA DE DATOS ---
  const fetchBookingsAndFacilities = useCallback(async () => {
      setIsLoading(true);
      try {
          const [bookingsRes, facilitiesRes] = await Promise.all([
              // Endpoint del cliente para ver solo sus reservas
              fetch(`/api/client/bookings/${userId}`), 
              fetch('/api/facilities'),
          ]);

          if (bookingsRes.ok) {
              const bookingsData = await bookingsRes.json();
              setBookings(bookingsData);
          } 
          if (facilitiesRes.ok) {
              const facilitiesData = await facilitiesRes.json();
              setFacilities(facilitiesData);
              if (facilitiesData.length > 0 && form.facility_id === null) {
                  // Preseleccionar la primera instalación para evitar errores de NULL
                  setForm(prev => ({ ...prev, facility_id: facilitiesData[0].id }));
              }
          } 
      } catch (error) {
          console.error("Error de conexión al cargar datos de reservas:", error);
      } finally {
          setIsLoading(false);
      }
  }, [userId, form.facility_id]);

  useEffect(() => {
      fetchBookingsAndFacilities();
  }, [fetchBookingsAndFacilities]);

  // --- 2. LÓGICA DEL FORMULARIO ---
  const handleFormChange = (id: keyof NewBookingForm, value: string | number) => {
      setForm(prev => ({ ...prev, [id]: value }));
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!form.facility_id || !form.booking_date || !form.start_time || !form.end_time) {
          alert("Por favor, selecciona la instalación, fecha y horas.");
          return;
      }

      setIsSubmitting(true);
      try {
          // Se envía al endpoint POST /api/bookings para que se guarde en la DB
          const response = await fetch('/api/bookings', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ ...form, user_id: userId }),
          });

          const responseText = await response.text();
          
          if (response.ok) {
              alert("¡Reserva creada con éxito! Ahora aparecerá en tu lista.");
              
              // 🚨 FIX Sincronización: Recargar los datos ANTES de cerrar el modal
              await fetchBookingsAndFacilities(); 
              
              setIsNewBookingOpen(false); // Cerrar el modal solo después de la recarga

          } else {
              try {
                  const data = JSON.parse(responseText);
                  alert(`Error al reservar: ${data.message || 'Error desconocido del servidor.'}`);
              } catch (parseError) {
                  alert(`Error al reservar: Fallo en la comunicación con el servidor. (Status: ${response.status})`);
              }
          }
      } catch (error) {
          alert("Error de conexión con la red. Inténtalo de nuevo.");
      } finally {
          setIsSubmitting(false);
      }
  };

  const handleCancelBooking = async (bookingId: number) => {
      if (!confirm("¿Estás seguro de que deseas cancelar esta reserva?")) return;
      // Usaremos el manejador DELETE de la API para simular la cancelación
      try {
        const response = await fetch(`/api/bookings/${bookingId}`, { method: 'DELETE' });
        if (response.ok) {
            alert("Reserva cancelada exitosamente.");
            fetchBookingsAndFacilities(); 
        } else {
            alert("Error al cancelar la reserva.");
        }
      } catch (error) {
          alert("Error de conexión.");
      }
  };

  // Filtra las reservas que están confirmadas y aún no han terminado
  const upcomingBookings = bookings.filter((booking) => 
    new Date(`${booking.booking_date}T${booking.end_time}`) >= new Date() && booking.status === 'confirmed'
  );
  const totalBookings = bookings.length;
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  // Obtener la tarifa del facility seleccionado para la visualización del costo
  const selectedFacility = facilities.find(f => f.id === form.facility_id);
  const hourlyRate = selectedFacility?.hourly_rate || 0;
  
  const totalCost = bookings.reduce((sum, booking) => sum + booking.total_cost, 0);


  if (isLoading) {
      return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-primary" /> <span className="ml-2">Cargando reservas e instalaciones...</span></div>;
  }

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
            <CardTitle className="text-sm font-medium">Historial Total</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBookings}</div>
            <p className="text-xs text-muted-foreground">Reservas realizadas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Costo Total (Hist.)</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{formatCurrency(totalCost)}</div>
            <p className="text-xs text-muted-foreground">Dinero invertido en reservas</p>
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
            <form onSubmit={handleSubmitBooking} className="space-y-4">
              <div>
                <Label htmlFor="facility">Instalación</Label>
                <Select value={form.facility_id?.toString()} onValueChange={(v) => handleFormChange('facility_id', parseInt(v))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar instalación" />
                  </SelectTrigger>
                  <SelectContent>
                    {facilities.map((facility) => (
                      <SelectItem key={facility.id} value={facility.id.toString()}>
                        {facility.name} {facility.hourly_rate > 0 ? `- ${formatCurrency(facility.hourly_rate)}/hora` : "(Gratuita)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                    {hourlyRate > 0 && `Tarifa: ${formatCurrency(hourlyRate)}/hora`}
                    {hourlyRate === 0 && 'Esta instalación es gratuita con tu membresía.'}
                </p>
              </div>
              
              <div>
                <Label htmlFor="date">Fecha</Label>
                <Input 
                  id="date" 
                  type="date" 
                  value={form.booking_date} 
                  onChange={(e) => handleFormChange('booking_date', e.target.value)} 
                  required 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start_time">Hora de Inicio</Label>
                  <Input 
                    id="start_time" 
                    type="time" 
                    value={form.start_time} 
                    onChange={(e) => handleFormChange('start_time', e.target.value)} 
                    required 
                  />
                </div>
                <div>
                  <Label htmlFor="end_time">Hora de Fin</Label>
                  <Input 
                    id="end_time" 
                    type="time" 
                    value={form.end_time} 
                    onChange={(e) => handleFormChange('end_time', e.target.value)} 
                    required 
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsNewBookingOpen(false)} disabled={isSubmitting}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : 'Reservar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Bookings List (Upcoming) */}
      <div className="space-y-4">
        {upcomingBookings.length === 0 && (
            <Card><CardContent className="p-4 text-muted-foreground text-sm">No tienes reservas próximas confirmadas.</CardContent></Card>
        )}
        {upcomingBookings.map((booking) => (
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
                      {new Date(booking.booking_date).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {booking.start_time.substring(0, 5)} - {booking.end_time.substring(0, 5)}
                    </div>
                    {booking.total_cost > 0 && <span className="font-medium">{formatCurrency(booking.total_cost)}</span>}
                    {booking.total_cost === 0 && <span className="font-medium">Gratuita</span>}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleCancelBooking(booking.id)}>
                    <X className="h-4 w-4" />
                    Cancelar
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Available Facilities (Instalaciones Disponibles) */}
      <Card>
        <CardHeader>
          <CardTitle>Instalaciones Disponibles</CardTitle>
          <CardDescription>Conoce nuestras instalaciones y tarifas (Cargadas de la API)</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {facilities.map((facility) => (
              <Card key={facility.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium">{facility.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {facility.hourly_rate > 0 ? `${formatCurrency(facility.hourly_rate)}/hora` : "Incluido en membresía"}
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