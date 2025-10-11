// File: app/api/client/dashboard-summary/[userId]/route.ts

import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

export async function GET(request: Request, { params }: { params: { userId: string } }) {
    const { userId } = params;

    if (!userId) {
        return NextResponse.json({ message: "ID de usuario no proporcionado" }, { status: 400 });
    }

    try {
        // 1. Contar rutinas completadas por el usuario
        const workoutsResult = (await executeQuery(
            "SELECT COUNT(id) as workoutsCompleted FROM user_workouts WHERE user_id = ? AND status = 'completed'",
            [userId]
        )) as any[];
        const workoutsCompleted = workoutsResult[0].workoutsCompleted || 0;

        // 2. Encontrar la próxima reserva confirmada del usuario
        const nextBookingResult = (await executeQuery(
            `SELECT booking_date, start_time 
             FROM bookings 
             WHERE user_id = ? AND status = 'confirmed' AND booking_date >= CURDATE()
             ORDER BY booking_date ASC, start_time ASC 
             LIMIT 1`,
            [userId]
        )) as any[];
        const nextBooking = nextBookingResult.length > 0 ? `${new Date(nextBookingResult[0].booking_date).toLocaleDateString()} ${nextBookingResult[0].start_time.substring(0,5)}` : "Ninguna";

        // 3. Calcular días restantes de la membresía activa
        const membershipResult = (await executeQuery(
            "SELECT DATEDIFF(end_date, CURDATE()) as daysLeft FROM user_memberships WHERE user_id = ? AND status = 'active' LIMIT 1",
            [userId]
        )) as any[];
        const membershipDaysLeft = membershipResult.length > 0 ? membershipResult[0].daysLeft : 0;

        return NextResponse.json({
            workoutsCompleted,
            nextBooking,
            membershipDaysLeft,
            // Puedes agregar más estadísticas aquí en el futuro
        });

    } catch (error: any) {
        console.error("Error al obtener el resumen del cliente:", error);
        return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
    }
}