"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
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
} from "lucide-react"
import { UserManagement } from "./user-management"
import { MembershipManagement } from "./membership-management"
import { PaymentManagement } from "./payment-management"
import { StoreManagement } from "./store-management"
import { BookingManagement } from "./booking-management"
import { WorkoutManagement } from "./workout-management"
import { ReportsAnalytics } from "./reports-analytics"

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("overview")

  // Mock data for dashboard stats
  const stats = {
    totalMembers: 245,
    activeMembers: 198,
    monthlyRevenue: 12450,
    pendingPayments: 8,
    totalProducts: 45,
    lowStockItems: 3,
    todayBookings: 12,
    activeWorkouts: 28,
  }

  const handleLogout = () => {
    localStorage.removeItem("user")
    localStorage.removeItem("token")
    window.location.href = "/auth/login"
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-bold text-primary">BENEFIT</h1>
            <Badge variant="secondary">Panel de Administración</Badge>
          </div>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Configuración
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 border-r bg-card h-[calc(100vh-4rem)]">
          <nav className="p-4">
            <Tabs value={activeTab} onValueChange={setActiveTab} orientation="vertical" className="w-full">
              <TabsList className="grid w-full grid-cols-1 h-auto bg-transparent">
                <TabsTrigger value="overview" className="justify-start">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Resumen
                </TabsTrigger>
                <TabsTrigger value="users" className="justify-start">
                  <Users className="h-4 w-4 mr-2" />
                  Usuarios
                </TabsTrigger>
                <TabsTrigger value="memberships" className="justify-start">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Membresías
                </TabsTrigger>
                <TabsTrigger value="payments" className="justify-start">
                  <DollarSign className="h-4 w-4 mr-2" />
                  Pagos
                </TabsTrigger>
                <TabsTrigger value="store" className="justify-start">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Tienda
                </TabsTrigger>
                <TabsTrigger value="bookings" className="justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  Reservas
                </TabsTrigger>
                <TabsTrigger value="workouts" className="justify-start">
                  <Dumbbell className="h-4 w-4 mr-2" />
                  Rutinas
                </TabsTrigger>
                <TabsTrigger value="reports" className="justify-start">
                  <TrendingUp className="h-4 w-4 mr-2" />
                  Reportes
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsContent value="overview" className="space-y-6">
              <div>
                <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
                <p className="text-muted-foreground">Resumen general del gimnasio</p>
              </div>

              {/* Stats Grid */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Miembros Totales</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.totalMembers}</div>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-green-600">+12</span> desde el mes pasado
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Miembros Activos</CardTitle>
                    <UserPlus className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.activeMembers}</div>
                    <p className="text-xs text-muted-foreground">
                      {((stats.activeMembers / stats.totalMembers) * 100).toFixed(1)}% del total
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Ingresos Mensuales</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">${stats.monthlyRevenue.toLocaleString()}</div>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-green-600">+8.2%</span> vs mes anterior
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Pagos Pendientes</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.pendingPayments}</div>
                    <p className="text-xs text-muted-foreground">Requieren seguimiento</p>
                  </CardContent>
                </Card>
              </div>

              {/* Additional Stats */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Productos en Tienda</CardTitle>
                    <Package className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.totalProducts}</div>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-red-600">{stats.lowStockItems}</span> con stock bajo
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Reservas Hoy</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.todayBookings}</div>
                    <p className="text-xs text-muted-foreground">Instalaciones reservadas</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Rutinas Activas</CardTitle>
                    <Dumbbell className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.activeWorkouts}</div>
                    <p className="text-xs text-muted-foreground">Asignadas a miembros</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Tasa de Retención</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">92.5%</div>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-green-600">+2.1%</span> este trimestre
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Acciones Rápidas</CardTitle>
                  <CardDescription>Tareas comunes de administración</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Button className="h-20 flex-col" onClick={() => setActiveTab("users")}>
                      <UserPlus className="h-6 w-6 mb-2" />
                      Nuevo Usuario
                    </Button>
                    <Button
                      className="h-20 flex-col bg-transparent"
                      variant="outline"
                      onClick={() => setActiveTab("memberships")}
                    >
                      <CreditCard className="h-6 w-6 mb-2" />
                      Nueva Membresía
                    </Button>
                    <Button
                      className="h-20 flex-col bg-transparent"
                      variant="outline"
                      onClick={() => setActiveTab("store")}
                    >
                      <Package className="h-6 w-6 mb-2" />
                      Gestionar Inventario
                    </Button>
                    <Button
                      className="h-20 flex-col bg-transparent"
                      variant="outline"
                      onClick={() => setActiveTab("reports")}
                    >
                      <TrendingUp className="h-6 w-6 mb-2" />
                      Ver Reportes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="users">
              <UserManagement />
            </TabsContent>

            <TabsContent value="memberships">
              <MembershipManagement />
            </TabsContent>

            <TabsContent value="payments">
              <PaymentManagement />
            </TabsContent>

            <TabsContent value="store">
              <StoreManagement />
            </TabsContent>

            <TabsContent value="bookings">
              <BookingManagement />
            </TabsContent>

            <TabsContent value="workouts">
              <WorkoutManagement />
            </TabsContent>

            <TabsContent value="reports">
              <ReportsAnalytics />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
