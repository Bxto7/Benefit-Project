// File: app/api/workouts/[id]/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtener una rutina específica por su ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const workouts = (await executeQuery("SELECT * FROM workout_routines WHERE id = ?", [id])) as any[];

    if (workouts.length === 0) {
      return NextResponse.json({ message: "Rutina no encontrada" }, { status: 404 });
    }
    
    const workout = workouts[0];
    // Se convierten los campos JSON de la base de datos a arrays para el frontend
    workout.target_muscle_groups = JSON.parse(workout.target_muscle_groups || '[]');
    workout.equipment_needed = JSON.parse(workout.equipment_needed || '[]');

    return NextResponse.json(workout);
  } catch (error: any) {
    console.error(`Error al obtener la rutina ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR PUT: Actualizar una rutina existente
 */
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { name, description, difficulty_level, duration_minutes, target_muscle_groups, equipment_needed, instructions, status } = body;

    // Aquí también se podrían añadir validaciones similares a las del POST si lo deseas.
    if (!name || !difficulty_level || !duration_minutes) {
      return NextResponse.json({ message: "Nombre, dificultad y duración no pueden estar vacíos." }, { status: 400 });
    }

    const targetMuscleGroupsJSON = JSON.stringify(target_muscle_groups || []);
    const equipmentNeededJSON = JSON.stringify(equipment_needed || []);

    await executeQuery(
      `UPDATE workout_routines SET 
      name = ?, description = ?, difficulty_level = ?, duration_minutes = ?, 
      target_muscle_groups = ?, equipment_needed = ?, instructions = ?, status = ?
      WHERE id = ?`,
      [name, description, difficulty_level, duration_minutes, targetMuscleGroupsJSON, equipmentNeededJSON, instructions, status, id]
    );

    return NextResponse.json({ message: "Rutina actualizada exitosamente" });
  } catch (error: any) {
    console.error(`Error al actualizar la rutina ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR DELETE: Eliminar una rutina
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    
    await executeQuery("DELETE FROM workout_routines WHERE id = ?", [id]);
    
    return new Response(null, { status: 204 });
  } catch (error: any) {
    console.error(`Error al eliminar la rutina ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}