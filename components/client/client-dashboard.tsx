"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  User,
  CreditCard,
  ShoppingCart,
  Calendar,
  Dumbbell,
  Target,
  Clock,
  Settings,
  LogOut,
  CheckCircle,
  TrendingUp,
} from "lucide-react"
import { MyMembership } from "./my-membership"
import { MyWorkouts } from "./my-workouts"
import { StoreClient } from "./store-client"
import { BookingsClient } from "./bookings-client"
import { ProfileSettings } from "./profile-settings"

export function ClientDashboard() {
  const [activeTab, setActiveTab] = useState("overview")

  // Mock user data
  const user = {
    firstName: "Alex Cueva Ricse",
    lastName: "Client",
    email: "client@benefit.com",
    membershipPlan: "Premium",
    membershipStatus: "active",
    membershipExpiry: "2024-06-15",
    joinDate: "2024-01-15",
  }

  // Mock stats
  const stats = {
    workoutsCompleted: 24,
    workoutsThisMonth: 8,
    totalVisits: 45,
    currentStreak: 5,
    nextBooking: "Mañana 18:00",
    membershipDaysLeft: 142,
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
            <Badge variant="secondary">Portal del Cliente</Badge>
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-muted-foreground">
              Hola, <span className="font-medium">{user.firstName}</span>
            </span>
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
                  Mi Dashboard
                </TabsTrigger>
                <TabsTrigger value="membership" className="justify-start">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Mi Membresía
                </TabsTrigger>
                <TabsTrigger value="workouts" className="justify-start">
                  <Dumbbell className="h-4 w-4 mr-2" />
                  Mis Rutinas
                </TabsTrigger>
                <TabsTrigger value="bookings" className="justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  Mis Reservas
                </TabsTrigger>
                <TabsTrigger value="store" className="justify-start">
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Tienda
                </TabsTrigger>
                <TabsTrigger value="profile" className="justify-start">
                  <User className="h-4 w-4 mr-2" />
                  Mi Perfil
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
                <h2 className="text-3xl font-bold tracking-tight">¡Bienvenido, {user.firstName}!</h2>
                <p className="text-muted-foreground">Aquí tienes un resumen de tu actividad en el gimnasio</p>
              </div>

              {/* Quick Stats */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Rutinas Completadas</CardTitle>
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.workoutsCompleted}</div>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-green-600">{stats.workoutsThisMonth}</span> este mes
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Visitas Totales</CardTitle>
                    <Target className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.totalVisits}</div>
                    <p className="text-xs text-muted-foreground">Desde que te uniste</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Racha Actual</CardTitle>
                    <TrendingUp className="h-4 w-4 text-orange-600" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.currentStreak}</div>
                    <p className="text-xs text-muted-foreground">días consecutivos</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Próxima Reserva</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-lg font-bold">{stats.nextBooking}</div>
                    <p className="text-xs text-muted-foreground">Entrenamiento Personal</p>
                  </CardContent>
                </Card>
              </div>

              {/* Membership Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Estado de Membresía</CardTitle>
                  <CardDescription>Tu plan actual y beneficios</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">Plan {user.membershipPlan}</h3>
                      <p className="text-sm text-muted-foreground">
                        Vence el {new Date(user.membershipExpiry).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Activa</Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Días restantes</span>
                      <span className="font-medium">{stats.membershipDaysLeft} días</span>
                    </div>
                    <Progress value={(stats.membershipDaysLeft / 365) * 100} className="h-2" />
                  </div>
                  <div className="mt-4">
                    <Button variant="outline" onClick={() => setActiveTab("membership")}>
                      Ver Detalles
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Actividad Reciente</CardTitle>
                    <CardDescription>Tus últimas actividades en el gimnasio</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">Rutina de Pecho y Tríceps completada</p>
                          <p className="text-xs text-muted-foreground">Hace 2 horas</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">Reserva confirmada para mañana</p>
                          <p className="text-xs text-muted-foreground">Hace 1 día</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                        <div className="flex-1">
                          <p className="text-sm font-medium">Compra en tienda: Proteína Whey</p>
                          <p className="text-xs text-muted-foreground">Hace 3 días</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Objetivos del Mes</CardTitle>
                    <CardDescription>Tu progreso hacia las metas mensuales</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Rutinas completadas</span>
                          <span>8/12</span>
                        </div>
                        <Progress value={67} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Días de asistencia</span>
                          <span>15/20</span>
                        </div>
                        <Progress value={75} className="h-2" />
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Horas de entrenamiento</span>
                          <span>18/25</span>
                        </div>
                        <Progress value={72} className="h-2" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Acciones Rápidas</CardTitle>
                  <CardDescription>Accede rápidamente a las funciones más utilizadas</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Button className="h-20 flex-col" onClick={() => setActiveTab("bookings")}>
                      <Calendar className="h-6 w-6 mb-2" />
                      Nueva Reserva
                    </Button>
                    <Button
                      className="h-20 flex-col bg-transparent"
                      variant="outline"
                      onClick={() => setActiveTab("workouts")}
                    >
                      <Dumbbell className="h-6 w-6 mb-2" />
                      Ver Rutinas
                    </Button>
                    <Button
                      className="h-20 flex-col bg-transparent"
                      variant="outline"
                      onClick={() => setActiveTab("store")}
                    >
                      <ShoppingCart className="h-6 w-6 mb-2" />
                      Ir a Tienda
                    </Button>
                    <Button
                      className="h-20 flex-col bg-transparent"
                      variant="outline"
                      onClick={() => setActiveTab("profile")}
                    >
                      <User className="h-6 w-6 mb-2" />
                      Mi Perfil
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="membership">
              <MyMembership />
            </TabsContent>

            <TabsContent value="workouts">
              <MyWorkouts />
            </TabsContent>

            <TabsContent value="bookings">
              <BookingsClient />
            </TabsContent>

            <TabsContent value="store">
              <StoreClient />
            </TabsContent>

            <TabsContent value="profile">
              <ProfileSettings />
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
