// File: app/api/reports/summary/route.ts

import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtiene un resumen de las métricas clave del gimnasio.
 * Se activa con una petición a /api/reports/summary
 */
export async function GET() {
  try {
    // Consulta 1: Calcular ingresos totales de pagos completados
    const revenueResult = (await executeQuery(
      "SELECT SUM(amount) as totalRevenue FROM payments WHERE status = 'completed'",
      []
    )) as any[];
    const totalRevenue = revenueResult[0].totalRevenue || 0;

    // Consulta 2: Contar nuevos miembros registrados en el último mes
    const newMembersResult = (await executeQuery(
      "SELECT COUNT(id) as newMembers FROM users WHERE role = 'client' AND created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)",
      []
    )) as any[];
    const newMembers = newMembersResult[0].newMembers || 0;

    // Consulta 3: Contar miembros con membresía activa
    const activeMembersResult = (await executeQuery(
      "SELECT COUNT(id) as activeMembers FROM user_memberships WHERE status = 'active'",
      []
    )) as any[];
    const activeMembers = activeMembersResult[0].activeMembers || 0;

    // Consulta 4: Contar reservas para el día de hoy
    const todayBookingsResult = (await executeQuery(
      "SELECT COUNT(id) as todayBookings FROM bookings WHERE booking_date = CURDATE()",
      []
    )) as any[];
    const todayBookings = todayBookingsResult[0].todayBookings || 0;

    // Devolvemos todos los datos calculados en un solo objeto JSON
    return NextResponse.json({
      totalRevenue,
      newMembers,
      activeMembers,
      todayBookings,
    });

  } catch (error: any) {
    console.error("Error al generar el resumen de reportes:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}