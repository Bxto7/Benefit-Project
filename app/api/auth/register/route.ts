// File: app/api/auth/register/route.ts

import { type NextRequest, NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const { firstName, lastName, email, password } = await request.json();

    // --- Validaciones ---
    if (!firstName || !lastName || !email || !password || password.length < 8) {
      return NextResponse.json({ message: "Por favor, completa todos los campos correctamente." }, { status: 400 });
    }

    // Encriptar la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // --- 1. Crear el nuevo usuario ---
    const createUserResult = (await executeQuery(
      "INSERT INTO users (first_name, last_name, email, password_hash, role, status) VALUES (?, ?, ?, ?, 'client', 'active')",
      [firstName, lastName, email, hashedPassword]
    )) as any;

    const newUserId = createUserResult.insertId;
    if (!newUserId) {
        throw new Error("No se pudo obtener el ID del nuevo usuario.");
    }

    // --- 2. Buscar el ID del "Plan Básico" ---
    // Asegúrate de que en tu tabla `membership_plans` tengas un plan con `name = 'Plan Básico'`
    const planResult = (await executeQuery(
        "SELECT id FROM membership_plans WHERE name = 'Plan Básico' LIMIT 1", []
    )) as any[];

    if (planResult.length === 0) {
        // Si no se encuentra el plan, solo se crea el usuario pero se advierte en consola.
        console.warn("Advertencia: No se encontró el 'Plan Básico'. El nuevo usuario fue creado sin membresía.");
        return NextResponse.json({ message: "¡Usuario registrado exitosamente!" }, { status: 201 });
    }
    
    const basicPlanId = planResult[0].id;

    // --- 3. Asignar la membresía básica al nuevo usuario ---
    await executeQuery(
        `INSERT INTO user_memberships 
        (user_id, membership_plan_id, start_date, end_date, status, payment_status) 
        VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 MONTH), 'active', 'pending')`,
        [newUserId, basicPlanId]
    );

    return NextResponse.json({ message: "¡Usuario registrado y membresía básica asignada!" }, { status: 201 });

  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ message: "Este correo electrónico ya está en uso." }, { status: 409 });
    }
    console.error("Error en el registro:", error);
    return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
  }
}