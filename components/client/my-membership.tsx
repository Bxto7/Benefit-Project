"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { CreditCard, CheckCircle, Star, Download, RefreshCw } from "lucide-react"

export function MyMembership() {
  // Mock membership data
  const membership = {
    plan: "Premium",
    status: "active",
    startDate: "2024-01-15",
    endDate: "2024-06-15",
    price: 59.99,
    daysLeft: 142,
    features: [
      "Acceso completo al gimnasio",
      "Vestuarios y duchas",
      "2 sesiones de entrenamiento personal",
      "Todas las clases grupales",
      "Consulta nutricional mensual",
      "Descuentos en tienda",
    ],
    paymentHistory: [
      { date: "2024-01-15", amount: 59.99, status: "paid", method: "Tarjeta" },
      { date: "2023-12-15", amount: 59.99, status: "paid", method: "Tarjeta" },
      { date: "2023-11-15", amount: 59.99, status: "paid", method: "Efectivo" },
    ],
  }

  const progressPercentage = ((365 - membership.daysLeft) / 365) * 100

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Mi Membresía</h2>
        <p className="text-muted-foreground">Información detallada de tu plan y beneficios</p>
      </div>

      {/* Current Membership Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Plan {membership.plan}</CardTitle>
              <CardDescription>Tu membresía actual</CardDescription>
            </div>
            <Badge className="bg-green-100 text-green-800 text-lg px-3 py-1">
              <CheckCircle className="h-4 w-4 mr-1" />
              Activa
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center">
              <p className="text-2xl font-bold">S/{membership.price}</p>
              <p className="text-sm text-muted-foreground">por mes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">{membership.daysLeft}</p>
              <p className="text-sm text-muted-foreground">días restantes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold">
                {new Date(membership.endDate).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}
              </p>
              <p className="text-sm text-muted-foreground">fecha de vencimiento</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progreso del período</span>
              <span>{Math.round(progressPercentage)}% completado</span>
            </div>
            <Progress value={progressPercentage} className="h-3" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{new Date(membership.startDate).toLocaleDateString()}</span>
              <span>{new Date(membership.endDate).toLocaleDateString()}</span>
            </div>
          </div>

          <div className="flex gap-4">
            <Button>
              <RefreshCw className="h-4 w-4 mr-2" />
              Renovar Membresía
            </Button>
            <Button variant="outline">
              <Star className="h-4 w-4 mr-2" />
              Mejorar Plan
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Membership Features */}
      <Card>
        <CardHeader>
          <CardTitle>Beneficios Incluidos</CardTitle>
          <CardDescription>Todo lo que incluye tu plan Premium</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {membership.features.map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Payment History */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Historial de Pagos</CardTitle>
              <CardDescription>Tus últimos pagos de membresía</CardDescription>
            </div>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Descargar Recibo
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {membership.paymentHistory.map((payment, index) => (
              <div key={index}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CreditCard className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">S/{payment.amount}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(payment.date).toLocaleDateString()} • {payment.method}
                      </p>
                    </div>
                  </div>
                  <Badge className="bg-green-100 text-green-800">Pagado</Badge>
                </div>
                {index < membership.paymentHistory.length - 1 && <Separator className="mt-4" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Upgrade Options */}
      <Card>
        <CardHeader>
          <CardTitle>Planes Disponibles</CardTitle>
          <CardDescription>Compara y mejora tu membresía</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="text-lg">Básico</CardTitle>
                <CardDescription>S/89.99/mes</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Acceso al gimnasio</li>
                  <li>• Vestuarios</li>
                  <li>• Soporte básico</li>
                </ul>
                <Button variant="outline" className="w-full mt-4 bg-transparent" disabled>
                  Plan Inferior
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2 border-primary bg-primary/5">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Premium</CardTitle>
                    <CardDescription>S/179.99/mes</CardDescription>
                  </div>
                  <Badge>Actual</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Todo lo del plan Básico</li>
                  <li>• 2 sesiones PT</li>
                  <li>• Clases grupales</li>
                  <li>• Consulta nutricional</li>
                </ul>
                <Button className="w-full mt-4" disabled>
                  Plan Actual
                </Button>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardHeader>
                <CardTitle className="text-lg">VIP</CardTitle>
                <CardDescription>S/299.99/mes</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  <li>• Todo lo del plan Premium</li>
                  <li>• PT ilimitado</li>
                  <li>• Masajes</li>
                  <li>• Reservas prioritarias</li>
                </ul>
                <Button className="w-full mt-4">Mejorar a VIP</Button>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
