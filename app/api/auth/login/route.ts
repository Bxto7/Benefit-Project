// app/api/auth/login/route.ts
import { type NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { executeQuery } from "@/lib/mysql";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    // 1. Buscar usuario en la base de datos
    const users = (await executeQuery('SELECT * FROM users WHERE email = ? AND status = "active"', [email])) as any[];

    if (users.length === 0) {
      return NextResponse.json({ message: "Credenciales inválidas" }, { status: 401 });
    }

    const user = users[0];

    // 2. Verificar la contraseña de forma segura
    const isValidPassword = await bcrypt.compare(password, user.password_hash);

    if (!isValidPassword) {
      return NextResponse.json({ message: "Credenciales inválidas" }, { status: 401 });
    }

    // 3. Asegúrate de tener un JWT_SECRET en tu archivo .env.local
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("La clave secreta JWT no está configurada.");
    }

    // 4. Crear el token JWT
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      secret,
      { expiresIn: "24h" }
    );

    // 5. Retornar datos del usuario (sin el hash de la contraseña)
    const { password_hash, ...userWithoutPassword } = user;

    return NextResponse.json({
      message: "Login exitoso",
      user: userWithoutPassword,
      token,
    });

  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}