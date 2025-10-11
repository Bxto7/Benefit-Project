// File: app/api/auth/register/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const { firstName, lastName, email, password } = await request.json();

    // Validaciones
    if (!firstName || !lastName || !email || !password || password.length < 8) {
      return NextResponse.json({ message: "Por favor, completa todos los campos correctamente." }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Ahora solo creamos el usuario, sin asignarle membresía
    await executeQuery(
      "INSERT INTO users (first_name, last_name, email, password_hash, role, status) VALUES (?, ?, ?, ?, 'client', 'active')",
      [firstName, lastName, email, hashedPassword]
    );

    return NextResponse.json({ message: "¡Usuario registrado exitosamente!" }, { status: 201 });

  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ message: "Este correo electrónico ya está en uso." }, { status: 409 });
    }
    console.error("Error en el registro:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}