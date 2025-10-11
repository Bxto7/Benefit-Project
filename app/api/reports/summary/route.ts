// File: app/api/reports/summary/route.ts

import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtiene datos de resumen del dashboard.
 */
export async function GET() {
  try {
    // 1. Contar TODOS los usuarios
    const totalUsersResult = (await executeQuery(
      "SELECT COUNT(id) as totalUsers FROM users",
      []
    )) as any[];
    const totalUsers = totalUsersResult[0].totalUsers || 0;

    // 🚨 FIX CRÍTICO: Cálculo de Ingresos Totales.
    // Quitamos la restricción estricta de payment_status = 'paid' para sumar todas las membresías 'active'.
    const totalRevenueResult = (await executeQuery(
      `
      SELECT SUM(T.amount) AS totalRevenue
      FROM (
          -- Ingresos por membresías activas (quitamos la restricción de payment_status='paid')
          SELECT mp.price AS amount
          FROM user_memberships um
          JOIN membership_plans mp ON um.membership_plan_id = mp.id
          WHERE um.status = 'active'
          
          UNION ALL
          
          -- Ingresos por reservas confirmadas (con costo > 0)
          SELECT b.total_cost AS amount
          FROM bookings b
          WHERE b.status = 'confirmed' AND b.total_cost > 0
      ) AS T
      `,
      []
    )) as any[];
    const totalRevenue = totalRevenueResult[0].totalRevenue || 0;


    // 2. Cálculo de Ingresos Mensuales (Se mantiene igual, requiere datos recientes)
    const monthlyBookingIncomeResult = (await executeQuery(
      `SELECT SUM(total_cost) as monthlyBookingIncome
       FROM bookings
       WHERE status = 'confirmed' AND created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)`,
      []
    )) as any[];
    const monthlyBookingIncome = monthlyBookingIncomeResult[0].monthlyBookingIncome || 0;
    
    const monthlyPaymentsIncomeResult = (await executeQuery(
      `SELECT SUM(amount) as monthlyPaymentsIncome 
       FROM payments 
       WHERE status = 'completed' AND payment_date >= DATE_SUB(NOW(), INTERVAL 1 MONTH)`,
      []
    )) as any[];
    const monthlyPaymentsIncome = monthlyPaymentsIncomeResult[0].monthlyPaymentsIncome || 0;
    
    const monthlyIncome = monthlyBookingIncome + monthlyPaymentsIncome;


    // 3. Contar clientes con membresías pendientes o vencidas
    const pendingPaymentsResult = (await executeQuery(
      `SELECT COUNT(id) as pendingPayments 
       FROM user_memberships 
       WHERE status = 'active' AND (payment_status = 'pending' OR payment_status = 'overdue')`,
      []
    )) as any[];
    const pendingPayments = pendingPaymentsResult[0].pendingPayments || 0;

    return NextResponse.json({
      totalUsers,
      totalRevenue: totalRevenue, 
      monthlyIncome: monthlyIncome, 
      pendingPayments,
    });

  } catch (error: any) {
    console.error("Error al generar el resumen de reportes:", error);
    return NextResponse.json({ message: `Error en la base de datos: ${error.message}` }, { status: 500 });
  }
}