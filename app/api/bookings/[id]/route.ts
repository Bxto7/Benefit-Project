// File: app/api/bookings/[id]/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtener una reserva específica por su ID.
 * (Generalmente no se usa, pero se mantiene si se requiere)
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  // Simplemente devolvemos la respuesta JSON para el GET si existe.
  try {
      const bookings = await executeQuery("SELECT * FROM bookings WHERE id = ?", [params.id]) as any[];
      if (bookings.length === 0) {
          return NextResponse.json({ message: "Reserva no encontrada" }, { status: 404 });
      }
      return NextResponse.json(bookings[0]);
  } catch (error) {
       return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR DELETE: Eliminar una reserva específica por su ID.
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    
    // Eliminar la reserva de la base de datos
    await executeQuery("DELETE FROM bookings WHERE id = ?", [id]);
    
    return new Response(null, { status: 204 }); // No Content - Eliminación exitosa
  } catch (error: any) {
    console.error(`Error al eliminar reserva ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}