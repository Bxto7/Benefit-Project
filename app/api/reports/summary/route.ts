// File: app/api/reports/summary/route.ts

import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

// 🚨 FUNCIÓN DE AYUDA: Extrae, parsea y asegura un valor numérico (0 si falla)
// Esta es la clave para prevenir NaN y asegurar que los decimales se sumen correctamente.
const safelyParseRevenue = (resultArray: any[], fieldName: string): number => {
    // 1. Chequeo de seguridad: Si el array está vacío o si el valor es nulo, devuelve 0.
    if (!resultArray || resultArray.length === 0 || resultArray[0][fieldName] === null || resultArray[0][fieldName] === undefined) {
        return 0;
    }
    // 2. Usamos parseFloat con un fallback a 0 si la conversión falla (previene NaN)
    const value = parseFloat(resultArray[0][fieldName]);
    return isNaN(value) ? 0 : value;
};


export async function GET() {
  try {
    // 1. Contar TODOS los usuarios
    const totalUsersResult = (await executeQuery(
      "SELECT COUNT(id) as totalUsers FROM users",
      []
    )) as any[];
    const totalUsers = totalUsersResult[0].totalUsers || 0;

    // --- CÁLCULO DE INGRESOS TOTALES (HISTÓRICO) ---

    // 1. Ingresos por membresías activas y pagadas
    const membershipRevenueResult = (await executeQuery(
      `SELECT COALESCE(SUM(mp.price), 0) AS revenue
       FROM user_memberships um
       JOIN membership_plans mp ON um.membership_plan_id = mp.id
       WHERE um.status = 'active' AND um.payment_status = 'paid'`,
      []
    )) as any[];
    const membershipRevenue = safelyParseRevenue(membershipRevenueResult, 'revenue');

    // 2. Ingresos por reservas confirmadas (con costo > 0)
    const bookingRevenueResult = (await executeQuery(
      `SELECT COALESCE(SUM(b.total_cost), 0) AS revenue
       FROM bookings b
       WHERE b.status = 'confirmed' AND b.total_cost > 0`,
      []
    )) as any[];
    const bookingRevenue = safelyParseRevenue(bookingRevenueResult, 'revenue');

    // Suma total final
    const totalRevenue = membershipRevenue + bookingRevenue;


    // --- CÁLCULO DE INGRESOS MENSUALES ---

    // Ingresos mensuales por reservas (último mes)
    const monthlyBookingIncomeResult = (await executeQuery(
      `SELECT COALESCE(SUM(total_cost), 0) as monthlyBookingIncome
       FROM bookings
       WHERE status = 'confirmed' AND created_at >= DATE_SUB(NOW(), INTERVAL 1 MONTH)`,
      []
    )) as any[];
    const monthlyBookingIncome = safelyParseRevenue(monthlyBookingIncomeResult, 'monthlyBookingIncome');
    
    // Ingresos mensuales por pagos (tabla payments)
    const monthlyPaymentsIncomeResult = (await executeQuery(
      `SELECT COALESCE(SUM(amount), 0) as monthlyPaymentsIncome 
       FROM payments 
       WHERE status = 'completed' AND payment_date >= DATE_SUB(NOW(), INTERVAL 1 MONTH)`,
      []
    )) as any[];
    const monthlyPaymentsIncome = safelyParseRevenue(monthlyPaymentsIncomeResult, 'monthlyPaymentsIncome');
    
    // Total Mensual Combinado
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
    // Devolvemos el error de SQL para diagnóstico, si existe.
    return NextResponse.json({ message: `Error en la base de datos: ${error.sqlMessage || error.message}` }, { status: 500 });
  }
}