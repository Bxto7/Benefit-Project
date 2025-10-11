// File: app/api/reports/summary/route.ts

import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

export async function GET() {
  try {
    // 1. Contar TODOS los usuarios (clientes, admin, entrenadores)
    const totalUsersResult = (await executeQuery(
      "SELECT COUNT(id) as totalUsers FROM users",
      []
    )) as any[];
    const totalUsers = totalUsersResult[0].totalUsers || 0;

    // 2. Sumar SOLO los ingresos por membresías de clientes del último mes
    const monthlyIncomeResult = (await executeQuery(
      `SELECT SUM(amount) as monthlyIncome 
       FROM payments 
       WHERE status = 'completed' AND payment_date >= DATE_SUB(NOW(), INTERVAL 1 MONTH)`,
      []
    )) as any[];
    const monthlyIncome = monthlyIncomeResult[0].monthlyIncome || 0;

    // 3. Contar clientes con membresías pendientes o vencidas
    const pendingPaymentsResult = (await executeQuery(
      `SELECT COUNT(id) as pendingPayments 
       FROM user_memberships 
       WHERE status = 'active' AND (payment_status = 'pending' OR payment_status = 'overdue')`,
      []
    )) as any[];
    const pendingPayments = pendingPaymentsResult[0].pendingPayments || 0;

    // Devolvemos los datos calculados
    return NextResponse.json({
      totalUsers,
      monthlyIncome,
      pendingPayments,
    });

  } catch (error: any) {
    console.error("Error al generar el resumen de reportes:", error);
    return NextResponse.json({ message: `Error en la base de datos: ${error.message}` }, { status: 500 });
  }
}