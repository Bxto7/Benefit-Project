// File: app/api/client/subscribe/route.ts
import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

export async function POST(request: Request) {
    try {
        const { userId, planId } = await request.json();
        if (!userId || !planId) {
            return NextResponse.json({ message: "Faltan datos (userId, planId)" }, { status: 400 });
        }

        // Primero, cancelamos cualquier otra membresía activa que tenga el usuario para evitar duplicados.
        await executeQuery(
            "UPDATE user_memberships SET status = 'cancelled' WHERE user_id = ? AND status = 'active'",
            [userId]
        );

        // Luego, insertamos la nueva membresía
        await executeQuery(
            `INSERT INTO user_memberships (user_id, membership_plan_id, start_date, end_date, status, payment_status) 
             VALUES (?, ?, CURDATE(), DATE_ADD(CURDATE(), INTERVAL 1 MONTH), 'active', 'paid')`, // Simulamos 'paid' por ahora
            [userId, planId]
        );

        return NextResponse.json({ message: "¡Membresía actualizada exitosamente!" });
    } catch (error) {
        console.error("Error al suscribir al plan:", error);
        return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
    }
}