// File: app/api/reports/membership-distribution/route.ts

import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtiene la distribución de miembros por cada plan de membresía activo.
 * Perfecto para un gráfico de pastel.
 */
export async function GET() {
  try {
    // Esta consulta une la tabla de membresías de usuario con la de planes de membresía:
    // 1. JOIN une las dos tablas por su ID.
    // 2. COUNT(um.id) cuenta cuántos usuarios hay por plan.
    // 3. GROUP BY mp.name agrupa los conteos por el nombre del plan.
    const distributionData = await executeQuery(
      `SELECT 
         mp.name, 
         COUNT(um.id) as value 
       FROM user_memberships um 
       JOIN membership_plans mp ON um.membership_plan_id = mp.id 
       WHERE um.status = 'active' 
       GROUP BY mp.name`,
      []
    );
    return NextResponse.json(distributionData);
  } catch (error: any) {
    console.error("Error al obtener distribución de membresías:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}