// File: app/api/payments/route.ts

import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtiene un historial unificado de todos los ingresos de clientes.
 * Ahora combina: Membresías, Tienda y Reservas.
 */
export async function GET() {
  try {
    // Consulta 1: Obtener todos los pagos de membresías completados
    const membershipPayments = (await executeQuery(
      `SELECT 
         p.id, 
         p.amount, 
         p.payment_date as date, 
         p.status,
         'Membresía' as type,
         mp.name as concept,
         CONCAT(u.first_name, ' ', u.last_name) as userName
       FROM payments p
       JOIN users u ON p.user_id = u.id
       JOIN user_memberships um ON p.membership_id = um.id
       JOIN membership_plans mp ON um.membership_plan_id = mp.id
       WHERE p.status = 'completed'`,
      []
    )) as any[];

    // Consulta 2: Obtener todas las órdenes de la tienda que han sido pagadas
    const storeOrders = (await executeQuery(
      `SELECT 
         so.id, 
         so.total_amount as amount, 
         so.order_date as date, 
         so.payment_status as status,
         'Tienda' as type,
         CONCAT(COUNT(soi.id), ' producto(s)') as concept,
         CONCAT(u.first_name, ' ', u.last_name) as userName
       FROM store_orders so
       JOIN users u ON so.user_id = u.id
       JOIN store_order_items soi ON so.id = soi.order_id
       WHERE so.payment_status = 'paid'
       GROUP BY so.id`,
      []
    )) as any[];

    // 🚨 Consulta 3: Obtener ingresos por reservas completadas y confirmadas con costo > 0
    const bookingPayments = (await executeQuery(
      `SELECT 
         b.id, 
         b.total_cost as amount, 
         b.created_at as date, 
         b.status,
         'Reserva' as type,
         f.name as concept,
         CONCAT(u.first_name, ' ', u.last_name) as userName
       FROM bookings b
       JOIN users u ON b.user_id = u.id
       JOIN facilities f ON b.facility_id = f.id
       WHERE b.status = 'confirmed' AND b.total_cost > 0`,
      []
    )) as any[];


    // Combinar los TRES arrays de resultados
    const allIncome = [...membershipPayments, ...storeOrders, ...bookingPayments];

    // Ordenar todos los movimientos por fecha, del más reciente al más antiguo
    allIncome.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return NextResponse.json(allIncome);

  } catch (error: any) {
    console.error("Error al obtener el historial de pagos:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}