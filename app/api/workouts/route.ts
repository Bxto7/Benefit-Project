// File: app/api/workouts/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtener todas las rutinas de entrenamiento
 */
export async function GET() {
  try {
    const workouts = await executeQuery("SELECT * FROM workout_routines", []);
    return NextResponse.json(workouts);
  } catch (error: any) {
    console.error("Error al obtener las rutinas:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR POST: Crear una nueva rutina de entrenamiento (con validación robusta)
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      name, 
      description, 
      difficulty_level, 
      duration_minutes, 
      target_muscle_groups,
      equipment_needed,
      instructions,
      created_by
    } = body;

    // --- VALIDACIONES (ALARMAS) ---

    // 1. Validar campos de texto obligatorios
    if (!name || !difficulty_level) {
      return NextResponse.json(
        { message: "El nombre y el nivel de dificultad son obligatorios." },
        { status: 400 } // Bad Request
      );
    }

    // 2. Validar campos numéricos
    if (typeof duration_minutes !== 'number' || duration_minutes <= 0) {
      return NextResponse.json(
        { message: "La duración debe ser un número positivo." },
        { status: 400 }
      );
    }
    
    // 3. Validar que los arrays no estén vacíos
    if (!Array.isArray(target_muscle_groups) || target_muscle_groups.length === 0) {
        return NextResponse.json(
          { message: "Debes especificar al menos un grupo muscular." },
          { status: 400 }
        );
    }

    // Si todas las validaciones pasan, se procede a guardar en la base de datos.
    
    const targetMuscleGroupsJSON = JSON.stringify(target_muscle_groups);
    const equipmentNeededJSON = JSON.stringify(equipment_needed || []);

    const result = await executeQuery(
      `INSERT INTO workout_routines 
      (name, description, difficulty_level, duration_minutes, target_muscle_groups, equipment_needed, instructions, created_by, status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
      [name, description, difficulty_level, duration_minutes, targetMuscleGroupsJSON, equipmentNeededJSON, instructions, created_by]
    );

    return NextResponse.json({ message: "Rutina creada exitosamente", data: result }, { status: 201 });
  } catch (error: any) {
    console.error("Error al crear la rutina:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}