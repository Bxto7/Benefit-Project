// File: app/api/memberships/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtener todos los planes de membresía
 */
export async function GET() {
  try {
    const plans = await executeQuery("SELECT * FROM membership_plans", []);
    return NextResponse.json(plans);
  } catch (error: any) {
    console.error("Error al obtener los planes de membresía:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR POST: Crear un nuevo plan de membresía (con validaciones)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, price, duration_months, features } = body;

    // --- VALIDACIONES (ALARMAS) ---

    // 1. Validar campos obligatorios
    if (!name || !price || !duration_months) {
      return NextResponse.json(
        { message: "Nombre, precio y duración son campos obligatorios." },
        { status: 400 } // Bad Request
      );
    }

    // 2. Validar que los campos numéricos sean positivos
    if (price <= 0 || duration_months <= 0) {
      return NextResponse.json(
        { message: "El precio y la duración deben ser números positivos." },
        { status: 400 }
      );
    }
    
    // Si las validaciones pasan, se procede a guardar.

    // Convertimos el array de 'features' a un string JSON para guardarlo en la base de datos
    const featuresJSON = JSON.stringify(features || []);

    const result = await executeQuery(
      `INSERT INTO membership_plans (name, description, price, duration_months, features, status) 
       VALUES (?, ?, ?, ?, ?, 'active')`,
      [name, description, price, duration_months, featuresJSON]
    );

    return NextResponse.json({ message: "Plan de membresía creado exitosamente", data: result }, { status: 201 });
  } catch (error: any) {
    console.error("Error al crear el plan de membresía:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}