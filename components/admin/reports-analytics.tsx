"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Download,
  TrendingUp,
  Users,
  DollarSign,
  Calendar,
} from "lucide-react";

// ✨ FUNCIÓN PARA FORMATEAR MONEDA A SOLES
const formatCurrency = (value: number | null | undefined) => {
  if (value === null || value === undefined) {
    value = 0;
  }
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value);
};

// Definimos los tipos para los datos que esperamos de la API
type SummaryData = {
  totalRevenue: number;
  newMembers: number;
  activeMembers: number;
  todayBookings: number;
};

type MonthlyRevenue = {
  month: string;
  revenue: number;
};

type MembershipDistribution = {
  name: string;
  value: number;
};

const PIE_CHART_COLORS = ["#8884d8", "#82ca9d", "#ffc658", "#ff8042", "#0088FE"];

// 👇 NUEVA FUNCIÓN PARA RENDERIZAR LAS ETIQUETAS DEL GRÁFICO
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }: any) => {
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize="12">
      {`${name}: ${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export function ReportsAnalytics() {
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue[]>([]);
  const [membershipDistribution, setMembershipDistribution] = useState<
    MembershipDistribution[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  // Cargar todos los datos para los reportes desde la API
  useEffect(() => {
    const fetchAllReports = async () => {
      try {
        setIsLoading(true);
        const [summaryRes, revenueRes, distributionRes] = await Promise.all([
          fetch("/api/reports/summary"),
          fetch("/api/reports/monthly-revenue"),
          fetch("/api/reports/membership-distribution"),
        ]);

        if (!summaryRes.ok || !revenueRes.ok || !distributionRes.ok) {
          throw new Error("Error al cargar los datos de los reportes");
        }

        const summaryData = await summaryRes.json();
        const revenueData = await revenueRes.json();
        const distributionData = await distributionRes.json();

        setSummary(summaryData);
        setMonthlyRevenue(revenueData);
        setMembershipDistribution(distributionData);
      } catch (error) {
        console.error("Error fetching reports:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchAllReports();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">
          Reportes y Análisis
        </h2>
        <p className="text-muted-foreground">
          Análisis detallado del rendimiento del gimnasio
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {/* ... (código de tarjetas de métricas) ... */}
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Ingresos Totales
            </CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? "Cargando..." : formatCurrency(summary?.totalRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">Pagos completados</p>
          </CardContent>
        </Card>
        {/* ... (resto de tarjetas) ... */}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ingresos Mensuales del Año</CardTitle>
            <CardDescription>
              Evolución de ingresos de pagos completados.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                Cargando gráfico...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis
                    tickFormatter={(value) =>
                      formatCurrency(value as number)
                    }
                    fontSize={12}
                  />
                  <Tooltip
                    formatter={(value) =>
                      formatCurrency(value as number)
                    }
                  />
                  <Bar
                    dataKey="revenue"
                    fill="#8884d8"
                    name="Ingresos"
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Distribución de Membresías</CardTitle>
            <CardDescription>
              Miembros activos por tipo de plan.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                Cargando gráfico...
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={membershipDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    // 👇 CORRECCIÓN AQUÍ
                    label={renderCustomizedLabel}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {membershipDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          PIE_CHART_COLORS[
                            index % PIE_CHART_COLORS.length
                          ]
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value} miembros`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}