// File: app/api/facilities/route.ts

import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtiene todas las instalaciones activas para que el cliente pueda reservarlas.
 */
export async function GET() {
  try {
    const facilities = await executeQuery(
      `SELECT 
         id, name, description, capacity, hourly_rate 
       FROM facilities 
       WHERE status = 'active'`,
      []
    );
    return NextResponse.json(facilities);
  } catch (error: any) {
    console.error("Error al obtener instalaciones:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}