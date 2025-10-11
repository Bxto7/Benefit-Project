// File: components/admin/admin-dashboard.tsx

"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes"; 
// 🚨 FIX CRÍTICO: Aseguramos que CardDescription y CardDescription estén en la lista.
import { 
  Card, 
  CardContent, 
  CardDescription, // <--- ESTO DEBE ESTAR DEFINIDO AQUÍ
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"; 
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"; 
import { Label } from "@/components/ui/label"; 
import {
  Users,
  CreditCard,
  ShoppingCart,
  Calendar,
  Dumbbell,
  TrendingUp,
  UserPlus,
  DollarSign,
  Package,
  Clock,
  Settings,
  LogOut,
  Loader2, // <-- Componente Loader2
} from "lucide-react";

// Importamos todos los componentes de gestión
import { UserManagement } from "./user-management";
import { MembershipManagement } from "./membership-management";
import { PaymentManagement } from "./payment-management";
import { StoreManagement } from "./store-management";
import { BookingManagement } from "./booking-management";
import { WorkoutManagement } from "./workout-management";
import { ReportsAnalytics } from "./reports-analytics";

// ✨ FUNCIÓN PARA FORMATEAR MONEDA
const formatCurrency = (value: number) => {
  if (typeof value !== 'number') return "S/ 0.00";
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);
};

// Tipo de datos que esperamos de la API de resumen
type SummaryData = {
  totalUsers: number;
  monthlyIncome: number;
  pendingPayments: number;
  // 🚨 Añadido totalRevenue
  totalRevenue: number; 
};

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { setTheme } = useTheme(); 
  const [isSettingsOpen, setIsSettingsOpen] = useState(false); 

  // Función para cargar los datos del resumen
  const fetchSummary = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/reports/summary');
      if (!response.ok) throw new Error("No se pudo cargar el resumen");
      const data: SummaryData = await response.json(); 
      setSummaryData(data);
    } catch (error) {
      console.error("Error al cargar datos del resumen:", error);
      setSummaryData({ totalUsers: 0, monthlyIncome: 0, pendingPayments: 0, totalRevenue: 0 }); 
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'overview') {
      fetchSummary();
    }
  }, [activeTab]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "/auth/login";
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center space-x-4"><h1 className="text-2xl font-bold text-primary">BENEFIT</h1><Badge variant="secondary">Panel de Administración</Badge></div>
          <div className="flex items-center space-x-4">
            
            {/* --- BOTÓN DE CONFIGURACIÓN --- */}
            <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  Configuración
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader><DialogTitle>Configuración General</DialogTitle></DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="theme-selector" className="text-right">Tema</Label>
                    <Select onValueChange={(value) => setTheme(value)}>
                      <SelectTrigger id="theme-selector" className="col-span-3"><SelectValue placeholder="Seleccionar tema" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">Claro</SelectItem>
                        <SelectItem value="dark">Oscuro</SelectItem>
                        <SelectItem value="system">Automático</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Button variant="ghost" size="sm" onClick={handleLogout}><LogOut className="h-4 w-4 mr-2" />Cerrar Sesión</Button>
          </div>
        </div>
      </header>

      <div className="flex">
        <aside className="w-64 border-r bg-card h-[calc(100vh-4rem)]">
          <nav className="p-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} orientation="vertical" className="w-full">
              <TabsList className="grid w-full grid-cols-1 h-auto bg-transparent">
                <TabsTrigger value="overview" className="justify-start"><TrendingUp className="h-4 w-4 mr-2" />Resumen</TabsTrigger>
                <TabsTrigger value="users" className="justify-start"><Users className="h-4 w-4 mr-2" />Usuarios</TabsTrigger>
                <TabsTrigger value="memberships" className="justify-start"><CreditCard className="h-4 w-4 mr-2" />Membresías</TabsTrigger>
                <TabsTrigger value="payments" className="justify-start"><DollarSign className="h-4 w-4 mr-2" />Pagos</TabsTrigger>
                <TabsTrigger value="store" className="justify-start"><ShoppingCart className="h-4 w-4 mr-2" />Tienda</TabsTrigger>
                <TabsTrigger value="bookings" className="justify-start"><Calendar className="h-4 w-4 mr-2" />Reservas</TabsTrigger>
                <TabsTrigger value="workouts" className="justify-start"><Dumbbell className="h-4 w-4 mr-2" />Rutinas</TabsTrigger>
                <TabsTrigger value="reports" className="justify-start"><TrendingUp className="h-4 w-4 mr-2" />Reportes</TabsTrigger>
              </TabsList>
            </Tabs>
          </nav>
        </aside>

        <main className="flex-1 p-6 overflow-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="overview" className="space-y-6">
              <div><h2 className="text-3xl font-bold tracking-tight">Dashboard</h2><p className="text-muted-foreground">Resumen general del gimnasio</p></div>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                
                {/* 🚨 Tarjeta 1: Ingresos Totales (Membresías + Reservas) */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle><DollarSign className="h-4 w-4 text-green-600" /></CardHeader>
                  <CardContent>
                    {isLoading ? 
                      <Loader2 className="h-5 w-5 animate-spin" /> : 
                      <div className="text-2xl font-bold">{formatCurrency(summaryData?.totalRevenue || 0)}</div>}
                    <p className="text-xs text-muted-foreground">Total histórico (Membresías y Reservas).</p>
                  </CardContent>
                </Card>
                
                {/* Tarjeta 2: Ingresos Mensuales */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Ingresos Mensuales</CardTitle><DollarSign className="h-4 w-4 text-muted-foreground" /></CardHeader>
                  <CardContent>
                    {isLoading ? 
                      <Loader2 className="h-5 w-5 animate-spin" /> :
                      <div className="text-2xl font-bold">{formatCurrency(summaryData?.monthlyIncome || 0)}</div>}
                    <p className="text-xs text-muted-foreground">Ingresos de clientes del último mes.</p>
                  </CardContent>
                </Card>
                
                {/* Tarjeta 3: Pagos Pendientes */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Pagos Pendientes</CardTitle><Clock className="h-4 w-4 text-muted-foreground" /></CardHeader>
                  <CardContent><div className="text-2xl font-bold">{isLoading ? '...' : summaryData?.pendingPayments}</div><p className="text-xs text-muted-foreground">Clientes con membresías por pagar.</p></CardContent>
                </Card>
                
                {/* Tarjeta 4: Usuarios Totales */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2"><CardTitle className="text-sm font-medium">Usuarios Totales</CardTitle><Users className="h-4 w-4 text-muted-foreground" /></CardHeader>
                  <CardContent><div className="text-2xl font-bold">{isLoading ? '...' : summaryData?.totalUsers}</div><p className="text-xs text-muted-foreground">Clientes, admins y entrenadores.</p></CardContent>
                </Card>
              </div>
              <Card>
                {/* 🚨 FIX: CardDescription ahora está disponible */}
                <CardHeader><CardTitle>Acciones Rápidas</CardTitle><CardDescription>Navega a las secciones más importantes.</CardDescription></CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Button className="h-20 flex-col" onClick={() => setActiveTab("users")}><UserPlus className="h-6 w-6 mb-2" />Nuevo Usuario</Button>
                    <Button className="h-20 flex-col" variant="outline" onClick={() => setActiveTab("memberships")}><CreditCard className="h-6 w-6 mb-2" />Nuevo Plan</Button>
                    <Button className="h-20 flex-col" variant="outline" onClick={() => setActiveTab("store")}><Package className="h-6 w-6 mb-2" />Gestionar Inventario</Button>
                    <Button className="h-20 flex-col" variant="outline" onClick={() => setActiveTab("reports")}><TrendingUp className="h-6 w-6 mb-2" />Ver Reportes</Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
            <TabsContent value="users"><UserManagement /></TabsContent>
            <TabsContent value="memberships"><MembershipManagement /></TabsContent>
            <TabsContent value="payments"><PaymentManagement /></TabsContent>
            <TabsContent value="store"><StoreManagement /></TabsContent>
            <TabsContent value="bookings"><BookingManagement /></TabsContent>
            <TabsContent value="workouts"><WorkoutManagement /></TabsContent>
            <TabsContent value="reports"><ReportsAnalytics /></TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}