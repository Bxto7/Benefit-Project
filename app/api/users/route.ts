// File: app/api/users/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";
import bcrypt from "bcryptjs";
import { toNullable } from "@/lib/utils"; // <<< AÑADIDO: Importar la función auxiliar >>>

/**
 * MANEJADOR GET: Obtener todos los usuarios
 */
export async function GET() {
  try {
    const users = await executeQuery(
      "SELECT id, first_name, last_name, email, phone, role, status FROM users",
      []
    );
    return NextResponse.json(users);
  } catch (error: any) {
    console.error("Error al obtener usuarios:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}

/**
 * MANEJADOR POST: Crear un nuevo usuario (con validación robusta)
 */
export async function POST(request: NextRequest) {
  try {
    const { firstName, lastName, email, phone, role, password } = await request.json();

    // --- VALIDACIONES (ALARMAS) ---

    // 1. Validar que los campos obligatorios no estén vacíos
    if (!firstName || !lastName || !email || !password || !role) {
      return NextResponse.json(
        { message: "Todos los campos marcados con * son obligatorios." },
        { status: 400 } // Bad Request
      );
    }

    // 2. Validar formato del correo electrónico
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { message: "El formato del correo electrónico no es válido." },
        { status: 400 }
      );
    }
    
    // 3. Validar longitud de la contraseña
    if (password.length < 8) {
        return NextResponse.json(
            { message: "La contraseña debe tener al menos 8 caracteres." },
            { status: 400 }
        );
    }

    // Si todas las validaciones pasan, se procede a guardar.

    const hashedPassword = await bcrypt.hash(password, 10);
    
    // <<< CORRECCIÓN CLAVE: Usar toNullable para que sea NULL si está vacío o undefined >>>
    const nullablePhone = toNullable(phone);

    const result = await executeQuery(
      "INSERT INTO users (first_name, last_name, email, phone, role, password_hash, status) VALUES (?, ?, ?, ?, ?, ?, 'active')",
      // Usar nullablePhone en la lista de parámetros
      [firstName, lastName, email, nullablePhone, role, hashedPassword]
    );

    return NextResponse.json({ message: "Usuario creado exitosamente", data: result }, { status: 201 });

  } catch (error: any) {
    // Manejo de error específico para email duplicado en la base de datos
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ message: "El correo electrónico ya está en uso." }, { status: 409 }); // Conflict
    }
    console.error("Error al crear usuario:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}