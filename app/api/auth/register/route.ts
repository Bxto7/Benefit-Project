// File: app/api/auth/register/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const { firstName, lastName, email, password } = await request.json();

    // --- VALIDACIONES (ALARMAS) ---
    if (!firstName || !lastName || !email || !password) {
      return NextResponse.json({ message: "Todos los campos son obligatorios." }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ message: "La contraseña debe tener al menos 8 caracteres." }, { status: 400 });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json({ message: "El formato del correo no es válido." }, { status: 400 });
    }

    // Encriptamos la contraseña antes de guardarla
    const hashedPassword = await bcrypt.hash(password, 10);

    // Guardamos el nuevo usuario en la base de datos con el rol de 'client'
    await executeQuery(
      "INSERT INTO users (first_name, last_name, email, password_hash, role, status) VALUES (?, ?, ?, ?, 'client', 'active')",
      [firstName, lastName, email, hashedPassword]
    );

    return NextResponse.json({ message: "¡Usuario registrado exitosamente!" }, { status: 201 });

  } catch (error: any) {
    // Manejo de error si el email ya existe
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ message: "Este correo electrónico ya está en uso." }, { status: 409 });
    }
    console.error("Error en el registro:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}