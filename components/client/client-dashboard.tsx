"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { User, CreditCard, ShoppingCart, Calendar, Dumbbell, Target, Clock, Settings, LogOut, CheckCircle, TrendingUp, Zap } from "lucide-react";

// Importamos los componentes para cada pestaña
import { MyMembership } from "./my-membership";
import { MyWorkouts } from "./my-workouts";
import { StoreClient } from "./store-client";
import { BookingsClient } from "./bookings-client";
import { ProfileSettings } from "./profile-settings";

// Tipos de datos para el usuario y el resumen
type AuthUser = { id: number; first_name: string; last_name: string; email: string; };
type SummaryData = { workoutsCompleted: number; nextBooking: string; membershipDaysLeft: number; };

export function ClientDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [user, setUser] = useState<AuthUser | null>(null);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      fetchSummary(parsedUser.id);
    } else {
      window.location.href = "/auth/login";
    }
  }, []);

  const fetchSummary = async (userId: number) => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/client/dashboard-summary/${userId}`);
      if(!response.ok) throw new Error("No se pudo cargar el resumen");
      const data = await response.json();
      setSummary(data);
    } catch (error) {
      console.error("Error al cargar el resumen:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // --- FUNCIÓN `handleLogout` RESTAURADA ---
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "/auth/login";
  };

  if (!user) return <div>Cargando...</div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="flex h-16 items-center justify-between px-6">
            <div className="flex items-center space-x-4">
                <h1 className="text-2xl font-bold text-primary">BENEFIT</h1>
                <Badge variant="secondary">Portal del Cliente</Badge>
            </div>
            <div className="flex items-center space-x-4">
                <span className="text-sm text-muted-foreground">Hola, <span className="font-medium">{user.first_name}</span></span>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab('profile')}><Settings className="h-4 w-4 mr-2" />Configuración</Button>
                <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut className="h-4 w-4 mr-2" />Cerrar Sesión</Button>
            </div>
        </div>
      </header>

      <div className="flex">
        {/* --- BARRA LATERAL RESTAURADA --- */}
        <aside className="w-64 border-r bg-card h-[calc(100vh-4rem)]">
          <nav className="p-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} orientation="vertical" className="w-full">
              <TabsList className="grid w-full grid-cols-1 h-auto bg-transparent">
                <TabsTrigger value="overview" className="justify-start"><TrendingUp className="h-4 w-4 mr-2" />Mi Dashboard</TabsTrigger>
                <TabsTrigger value="membership" className="justify-start"><CreditCard className="h-4 w-4 mr-2" />Mi Membresía</TabsTrigger>
                <TabsTrigger value="workouts" className="justify-start"><Dumbbell className="h-4 w-4 mr-2" />Mis Rutinas</TabsTrigger>
                <TabsTrigger value="bookings" className="justify-start"><Calendar className="h-4 w-4 mr-2" />Mis Reservas</TabsTrigger>
                <TabsTrigger value="store" className="justify-start"><ShoppingCart className="h-4 w-4 mr-2" />Tienda</TabsTrigger>
                <TabsTrigger value="profile" className="justify-start"><User className="h-4 w-4 mr-2" />Mi Perfil</TabsTrigger>
              </TabsList>
            </Tabs>
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-auto">
          <Tabs value={activeTab}>
            <TabsContent value="overview" className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">¡Bienvenido de nuevo, {user.first_name}!</h2>
                <p className="text-muted-foreground">Aquí tienes un resumen de tu progreso y actividad.</p>
              </div>

              {/* Tarjetas de Resumen Mejoradas */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Rutinas Completadas</CardTitle><CheckCircle className="h-4 w-4 text-green-600" /></CardHeader>
                  <CardContent><div className="text-2xl font-bold">{isLoading ? '...' : summary?.workoutsCompleted}</div><p className="text-xs text-muted-foreground">Total histórico</p></CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Días de Membresía</CardTitle><Calendar className="h-4 w-4 text-muted-foreground" /></CardHeader>
                  <CardContent><div className="text-2xl font-bold">{isLoading ? '...' : summary?.membershipDaysLeft}</div><p className="text-xs text-muted-foreground">Días restantes</p></CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Racha de Visitas</CardTitle><Zap className="h-4 w-4 text-orange-500" /></CardHeader>
                  <CardContent><div className="text-2xl font-bold">5</div><p className="text-xs text-muted-foreground">Días consecutivos</p></CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Próxima Reserva</CardTitle><Clock className="h-4 w-4 text-muted-foreground" /></CardHeader>
                  <CardContent><div className="text-lg font-bold">{isLoading ? '...' : summary?.nextBooking}</div><p className="text-xs text-muted-foreground">¡No te la pierdas!</p></CardContent>
                </Card>
              </div>

              {/* Nuevas Secciones del Dashboard */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader><CardTitle>Actividad Reciente</CardTitle></CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3"><div className="p-2 bg-green-100 rounded-full"><CheckCircle className="h-4 w-4 text-green-600" /></div><p className="text-sm">Completaste la rutina "Pecho y Tríceps".</p><span className="ml-auto text-xs text-muted-foreground">Hace 2h</span></div>
                    <div className="flex items-center gap-3"><div className="p-2 bg-blue-100 rounded-full"><Calendar className="h-4 w-4 text-blue-600" /></div><p className="text-sm">Tu reserva para "Clase de Yoga" fue confirmada.</p><span className="ml-auto text-xs text-muted-foreground">Ayer</span></div>
                    <div className="flex items-center gap-3"><div className="p-2 bg-orange-100 rounded-full"><ShoppingCart className="h-4 w-4 text-orange-600" /></div><p className="text-sm">Compraste "Proteína Whey" en la tienda.</p><span className="ml-auto text-xs text-muted-foreground">Hace 3 días</span></div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Objetivos del Mes</CardTitle><CardDescription>Sigue así para alcanzar tus metas.</CardDescription></CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1"><span>Rutinas completadas</span><span>8 / 12</span></div>
                      <Progress value={(8/12)*100} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1"><span>Días de asistencia</span><span>15 / 20</span></div>
                      <Progress value={(15/20)*100} className="h-2" />
                    </div>
                  </CardContent>
                </Card>
              </div>

            </TabsContent>
            
            {/* El resto de las pestañas */}
            <TabsContent value="membership"><MyMembership /></TabsContent>
            <TabsContent value="workouts"><MyWorkouts /></TabsContent>
            <TabsContent value="bookings"><BookingsClient /></TabsContent>
            <TabsContent value="store"><StoreClient /></TabsContent>
            <TabsContent value="profile"><ProfileSettings /></TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}