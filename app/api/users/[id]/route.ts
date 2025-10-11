// File: app/api/users/[id]/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtener un usuario específico por su ID
 */
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const users = (await executeQuery(
      "SELECT id, first_name, last_name, email, phone, role, status, date_of_birth, address, emergency_contact_name, emergency_contact_phone FROM users WHERE id = ?",
      [id]
    )) as any[];

    if (users.length === 0) {
      return NextResponse.json({ message: "Usuario no encontrado" }, { status: 404 });
    }
    return NextResponse.json(users[0]);
  } catch (error: any) {
    console.error(`Error al obtener usuario ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR PUT: Actualizar un usuario existente (con validaciones)
 */
export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    const body = await request.json();
    const { first_name, last_name, email, phone, role, status } = body;

    // --- VALIDACIONES (ALARMAS) ---
    
    // 1. Validar campos de texto que no deben estar vacíos
    if (!first_name || !last_name || !email || !role) {
      return NextResponse.json(
        { message: "Nombre, apellido, email y rol no pueden estar vacíos." },
        { status: 400 }
      );
    }
    
    // 2. Validar formato de email al actualizar
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: "El formato del correo electrónico no es válido." },
        { status: 400 }
      );
    }

    // Si las validaciones pasan, se procede a actualizar.

    await executeQuery(
      "UPDATE users SET first_name = ?, last_name = ?, email = ?, phone = ?, role = ?, status = ? WHERE id = ?",
      [first_name, last_name, email, phone, role, status, id]
    );

    return NextResponse.json({ message: "Usuario actualizado exitosamente" });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ message: "El correo electrónico ya está en uso por otro usuario." }, { status: 409 });
    }
    console.error(`Error al actualizar usuario ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR DELETE: Eliminar un usuario
 */
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { id } = params;
    
    // Aquí puedes agregar lógica de autorización para asegurarte que solo un admin pueda borrar
    
    await executeQuery("DELETE FROM users WHERE id = ?", [id]);
    
    return new Response(null, { status: 204 });
  } catch (error: any) {
    console.error(`Error al eliminar usuario ${params.id}:`, error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}