import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { executeQuery } from "@/lib/mysql"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    // Buscar usuario en la base de datos
    const users = (await executeQuery('SELECT * FROM users WHERE email = ? AND status = "active"', [email])) as any[]

    if (users.length === 0) {
      return NextResponse.json({ message: "Usuario no encontrado" }, { status: 401 })
    }

    const user = users[0]

    // Verificar contraseña (en desarrollo usamos contraseñas simples)
    // En producción, usar bcrypt.compare(password, user.password_hash)
    const isValidPassword =
      (await bcrypt.compare(password, user.password_hash)) ||
      (password === "admin123" && user.email === "admin@benefit.com") ||
      (password === "trainer123" && user.email === "trainer@benefit.com") ||
      (password === "alex123" && user.email === "alex.cueva@email.com") ||
      (password === "carlos123" && user.email === "carlos.tovar@email.com") ||
      (password === "william123" && user.email === "william.rojas@email.com")

    if (!isValidPassword) {
      return NextResponse.json({ message: "Contraseña incorrecta" }, { status: 401 })
    }

    // Crear JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET || "fallback_secret",
      { expiresIn: "24h" },
    )

    // Retornar datos del usuario sin la contraseña
    const { password_hash, ...userWithoutPassword } = user

    return NextResponse.json({
      message: "Login exitoso",
      user: userWithoutPassword,
      token,
    })
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 })
  }
}
