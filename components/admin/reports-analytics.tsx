"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Download, TrendingUp, Users, DollarSign, Calendar } from "lucide-react"

export function ReportsAnalytics() {
  // Mock data for charts
  const monthlyRevenue = [
    { month: "Ene", revenue: 8500, members: 180 },
    { month: "Feb", revenue: 9200, members: 195 },
    { month: "Mar", revenue: 10100, members: 210 },
    { month: "Abr", revenue: 11500, members: 225 },
    { month: "May", revenue: 12450, members: 245 },
  ]

  const membershipDistribution = [
    { name: "Básico", value: 85, color: "#8884d8" },
    { name: "Premium", value: 120, color: "#82ca9d" },
    { name: "VIP", value: 40, color: "#ffc658" },
  ]

  const dailyAttendance = [
    { day: "Lun", attendance: 45 },
    { day: "Mar", attendance: 52 },
    { day: "Mié", attendance: 48 },
    { day: "Jue", attendance: 61 },
    { day: "Vie", attendance: 55 },
    { day: "Sáb", attendance: 38 },
    { day: "Dom", attendance: 25 },
  ]

  const topProducts = [
    { name: "Proteína Whey", sales: 45, revenue: 2069.55 },
    { name: "Creatina", sales: 32, revenue: 799.68 },
    { name: "Camiseta Deportiva", sales: 28, revenue: 447.72 },
    { name: "Botella de Agua", sales: 25, revenue: 324.75 },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Reportes y Análisis</h2>
        <p className="text-muted-foreground">Análisis detallado del rendimiento del gimnasio</p>
      </div>

      {/* Controls */}
      <div className="flex justify-between items-center">
        <div className="flex gap-4">
          <Select defaultValue="month">
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Período" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Esta Semana</SelectItem>
              <SelectItem value="month">Este Mes</SelectItem>
              <SelectItem value="quarter">Trimestre</SelectItem>
              <SelectItem value="year">Año</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button variant="outline">
          <Download className="h-4 w-4 mr-2" />
          Exportar Reporte
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Mensuales</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">S/12,450</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+8.2%</span> vs mes anterior
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nuevos Miembros</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">20</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+12</span> este mes
            </p>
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

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Asistencia Promedio</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">46</div>
            <p className="text-xs text-muted-foreground">Visitas diarias promedio</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Ingresos y Crecimiento de Miembros</CardTitle>
            <CardDescription>Evolución mensual de ingresos y membresías</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyRevenue}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#8884d8" name="Ingresos (S/)" />
                <Bar dataKey="members" fill="#82ca9d" name="Miembros" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Membership Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Distribución de Membresías</CardTitle>
            <CardDescription>Tipos de membresía por número de usuarios</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={membershipDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {membershipDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Daily Attendance */}
        <Card>
          <CardHeader>
            <CardTitle>Asistencia Semanal</CardTitle>
            <CardDescription>Número de visitas por día de la semana</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={dailyAttendance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="attendance" stroke="#8884d8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle>Productos Más Vendidos</CardTitle>
            <CardDescription>Top productos de la tienda este mes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topProducts.map((product, index) => (
                <div key={product.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                      {index + 1}
                    </Badge>
                    <div>
                      <p className="font-medium">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.sales} unidades</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">S/{product.revenue.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Resumen Financiero</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ingresos por Membresías:</span>
              <span className="font-medium">S/9,800</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ingresos por Tienda:</span>
              <span className="font-medium">S/1,850</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ingresos por Reservas:</span>
              <span className="font-medium">S/800</span>
            </div>
            <hr />
            <div className="flex justify-between font-medium">
              <span>Total:</span>
              <span>S/12,450</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Estadísticas de Usuarios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Miembros Activos:</span>
              <span className="font-medium">198</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Miembros Inactivos:</span>
              <span className="font-medium">47</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Entrenadores:</span>
              <span className="font-medium">5</span>
            </div>
            <hr />
            <div className="flex justify-between font-medium">
              <span>Total Usuarios:</span>
              <span>250</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Métricas de Rendimiento</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Ocupación Promedio:</span>
              <span className="font-medium">68%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Satisfacción Cliente:</span>
              <span className="font-medium">4.7/5</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Rutinas Completadas:</span>
              <span className="font-medium">156</span>
            </div>
            <hr />
            <div className="flex justify-between font-medium">
              <span>Puntuación General:</span>
              <span className="text-green-600">Excelente</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
