// File: app/api/memberships/[id]/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtener un plan de membresía específico por su ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const plans = (await executeQuery("SELECT * FROM membership_plans WHERE id = ?", [id])) as any[];

    if (plans.length === 0) {
      return NextResponse.json({ message: "Plan de membresía no encontrado" }, { status: 404 });
    }

    const plan = plans[0];
    // Convertimos el campo 'features' de string JSON a un array para el frontend
    plan.features = JSON.parse(plan.features || '[]');

    return NextResponse.json(plan);
  } catch (error: any) {
    console.error(`Error al obtener el plan ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR PUT: Actualizar un plan de membresía existente
 */
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { name, description, price, duration_months, features, status } = body;

    // --- VALIDACIONES (ALARMAS) ---
    if (!name || !price || !duration_months) {
      return NextResponse.json(
        { message: "Nombre, precio y duración no pueden estar vacíos." },
        { status: 400 }
      );
    }
    if (price <= 0 || duration_months <= 0) {
        return NextResponse.json(
          { message: "El precio y la duración deben ser números positivos." },
          { status: 400 }
        );
    }

    const featuresJSON = JSON.stringify(features || []);

    await executeQuery(
      `UPDATE membership_plans SET 
       name = ?, description = ?, price = ?, duration_months = ?, 
       features = ?, status = ?
       WHERE id = ?`,
      [name, description, price, duration_months, featuresJSON, status, id]
    );

    return NextResponse.json({ message: "Plan de membresía actualizado exitosamente" });
  } catch (error: any) {
    console.error(`Error al actualizar el plan ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR DELETE: Eliminar un plan de membresía
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;

    // IMPORTANTE: Antes de eliminar, deberías comprobar si algún usuario tiene este plan activo.
    // Si es así, lo ideal sería no permitir la eliminación o desactivar el plan en su lugar.
    
    await executeQuery("DELETE FROM membership_plans WHERE id = ?", [id]);
    
    return new Response(null, { status: 204 });
  } catch (error: any) {
    console.error(`Error al eliminar el plan ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}