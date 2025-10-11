// File: app/api/bookings/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtener todas las reservas (para Admin)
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
    const { user_id, facility_id, booking_date, start_time, end_time, notes } = await request.json();

    if (!user_id || !facility_id || !booking_date || !start_time || !end_time) {
      return NextResponse.json({ message: "Faltan campos obligatorios" }, { status: 400 });
    }

    // 1. Obtener tarifa horaria de la instalación
    const facilityRows = await executeQuery("SELECT hourly_rate FROM facilities WHERE id = ?", [facility_id]) as any[];
    
    if (facilityRows.length === 0) {
        return NextResponse.json({ message: "La instalación seleccionada no es válida o está inactiva." }, { status: 400 });
    }
    
    const hourlyRate = facilityRows[0].hourly_rate; 
    
    let total_cost = 0;

    // 2. Calcular la duración y el costo total
    const startDateTime = new Date(`${booking_date}T${start_time}:00`); 
    const endDateTime = new Date(`${booking_date}T${end_time}:00`);
    
    let durationMs = endDateTime.getTime() - startDateTime.getTime();

    if (durationMs <= 0) {
        return NextResponse.json({ message: "La hora de fin debe ser posterior a la hora de inicio el mismo día." }, { status: 400 });
    }
    
    const durationHours = durationMs / (1000 * 60 * 60);
    const total_cost_float = hourlyRate * durationHours;
    
    total_cost = parseFloat(total_cost_float.toFixed(2));

    // 3. Insertar la reserva
    const result = await executeQuery(
      `INSERT INTO bookings (user_id, facility_id, booking_date, start_time, end_time, status, total_cost, notes) 
       VALUES (?, ?, ?, ?, ?, 'confirmed', ?, ?)`,
      [user_id, facility_id, booking_date, start_time, end_time, total_cost, notes || null]
    );

    return NextResponse.json({ message: "Reserva creada exitosamente", data: result }, { status: 201 });
  } catch (error: any) {
    console.error("Error al crear la reserva:", error);
    // Devolvemos el mensaje de error SQL para ayudar a diagnosticar
    return NextResponse.json({ message: `Error interno del servidor: ${error.sqlMessage || error.message}` }, { status: 500 });
  }
}