// File: app/api/reports/monthly-revenue/route.ts

import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtiene los ingresos totales agrupados por mes para el año actual.
 * Perfecto para un gráfico de barras.
 */
export async function GET() {
  try {
    // Esta consulta SQL es más avanzada:
    // 1. DATE_FORMAT(payment_date, '%Y-%m') agrupa las fechas por año y mes (ej. '2024-10').
    // 2. SUM(amount) suma todos los pagos dentro de ese mes.
    // 3. GROUP BY month agrupa los resultados.
    const monthlyData = await executeQuery(
      `SELECT 
         DATE_FORMAT(payment_date, '%b') as month,  -- %b da el nombre corto del mes (Ene, Feb, etc.)
         SUM(amount) as revenue 
       FROM payments 
       WHERE status = 'completed' AND YEAR(payment_date) = YEAR(CURDATE()) 
       GROUP BY month 
       ORDER BY MONTH(payment_date) ASC`, // Ordena cronológicamente
      []
    );
    return NextResponse.json(monthlyData);
  } catch (error: any) {
    console.error("Error al obtener ingresos mensuales:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}