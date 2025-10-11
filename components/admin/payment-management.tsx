// File: components/admin/payment-management.tsx

"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DollarSign, ShoppingCart, Scale, Search } from "lucide-react";

// ✨ FUNCIÓN PARA FORMATEAR MONEDA
const formatCurrency = (value: number) => {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);
};

// Tipo para los datos de ingresos que recibimos de la API
type Income = {
  id: number;
  userName: string;
  // 🚨 Añadido 'Reserva' al tipo
  type: 'Membresía' | 'Tienda' | 'Reserva';
  concept: string;
  amount: number;
  date: string;
  status: string;
};

export function PaymentManagement() {
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    fetchIncomes();
  }, []);

  const fetchIncomes = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/payments');
      if (!response.ok) {
        throw new Error("No se pudo obtener la información de pagos.");
      }
      const data = await response.json();
      setIncomes(data);
    } catch (error) {
      console.error("Error al obtener los ingresos:", error);
      setIncomes([]); // Dejar la tabla vacía en caso de error
    } finally {
      setIsLoading(false);
    }
  };

  const filteredIncomes = incomes.filter((income) =>
    income.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    income.concept.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- Cálculos para las Tarjetas de Resumen ---
  const membershipIncome = filteredIncomes
    .filter(i => i.type === 'Membresía')
    .reduce((sum, i) => sum + i.amount, 0);

  const storeIncome = filteredIncomes
    .filter(i => i.type === 'Tienda')
    .reduce((sum, i) => sum + i.amount, 0);

  // 🚨 Nuevo cálculo: Ingresos por Reservas
  const bookingIncome = filteredIncomes
    .filter(i => i.type === 'Reserva')
    .reduce((sum, i) => sum + i.amount, 0);
  
  // El total ahora incluye las reservas
  const totalIncome = membershipIncome + storeIncome + bookingIncome;

  // Función auxiliar para el Badge
  const getBadgeVariant = (type: Income['type']) => {
      switch (type) {
          case 'Membresía': return 'default';
          case 'Tienda': return 'secondary';
          case 'Reserva': return 'outline'; // Usamos outline para reservas
          default: return 'secondary';
      }
  }


  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Reporte de Ingresos por Cliente</h2>
        <p className="text-muted-foreground">Resume todos los pagos de membresías, compras en la tienda y reservas de instalaciones.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos por Membresías</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(membershipIncome)}</div>
            <p className="text-xs text-muted-foreground">Total de planes de membresía pagados.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos por Tienda</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(storeIncome)}</div>
            <p className="text-xs text-muted-foreground">Total de productos vendidos.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {/* El total ahora refleja todas las fuentes */}
            <div className="text-2xl font-bold text-green-600">{formatCurrency(totalIncome)}</div>
            <p className="text-xs text-muted-foreground">Suma de todos los ingresos, incluyendo reservas.</p>
          </CardContent>
        </Card>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Buscar por cliente o concepto..." 
          value={searchTerm} 
          onChange={(e) => setSearchTerm(e.target.value)} 
          className="pl-10"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historial de Ingresos</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Tipo de Ingreso</TableHead>
                <TableHead>Concepto</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead className="text-right">Monto</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24">Cargando ingresos...</TableCell></TableRow>
              ) : filteredIncomes.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center h-24">No se encontraron ingresos.</TableCell></TableRow>
              ) : (
                filteredIncomes.map((item) => (
                  <TableRow key={`${item.type}-${item.id}`}>
                    <TableCell className="font-medium">{item.userName}</TableCell>
                    <TableCell>
                      {/* 🚨 FIX: Usamos la nueva función para el badge */}
                      <Badge variant={getBadgeVariant(item.type)}>{item.type}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{item.concept}</TableCell>
                    <TableCell>{new Date(item.date).toLocaleDateString()}</TableCell>
                    <TableCell className="text-right font-semibold text-green-600">
                      {formatCurrency(item.amount)}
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