// File: app/api/bookings/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtener todas las reservas
 */
export async function GET() {
  try {
    const bookings = await executeQuery(
      `SELECT 
         b.id, b.booking_date, b.start_time, b.end_time, b.status, b.total_cost, b.notes,
         CONCAT(u.first_name, ' ', u.last_name) as userName,
         f.name as facility
       FROM bookings b
       JOIN users u ON b.user_id = u.id
       JOIN facilities f ON b.facility_id = f.id
       ORDER BY b.booking_date DESC, b.start_time ASC`,
      []
    );
    return NextResponse.json(bookings);
  } catch (error: any) {
    console.error("Error al obtener las reservas:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR POST: Crear una nueva reserva
 */
export async function POST(request: NextRequest) {
  try {
    const { user_id, facility_id, booking_date, start_time, end_time, total_cost, notes } = await request.json();

    // Validaciones básicas
    if (!user_id || !facility_id || !booking_date || !start_time || !end_time) {
      return NextResponse.json({ message: "Faltan campos obligatorios" }, { status: 400 });
    }

    const result = await executeQuery(
      `INSERT INTO bookings (user_id, facility_id, booking_date, start_time, end_time, status, total_cost, notes) 
       VALUES (?, ?, ?, ?, ?, 'confirmed', ?, ?)`,
      [user_id, facility_id, booking_date, start_time, end_time, total_cost, notes]
    );

    return NextResponse.json({ message: "Reserva creada exitosamente", data: result }, { status: 201 });
  } catch (error: any) {
    console.error("Error al crear la reserva:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}