// File: app/api/client/subscribe/route.ts
import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { userId, planId, action, membershipId } = body;

        // --- MANEJO DE CANCELACIÓN DE RENOVACIÓN PROGRAMADA ---
        if (action === 'cancelRenewal' && membershipId) {
            await executeQuery(
                "DELETE FROM user_memberships WHERE id = ? AND payment_status = 'pending' AND user_id = ?",
                [membershipId, userId]
            );
            return NextResponse.json({ message: "¡Cambio de plan programado cancelado exitosamente!" });
        }
        
        // --- MANEJO DE NUEVA SUSCRIPCIÓN / PROGRAMACIÓN DE CAMBIO ---

        if (!userId || !planId) {
            return NextResponse.json({ message: "Faltan datos (userId, planId)" }, { status: 400 });
        }

        // 1. Buscar la membresía activa actual (pagada) para determinar la fecha de inicio del nuevo plan.
        const [activeMembershipRows] = (await executeQuery(
            "SELECT end_date FROM user_memberships WHERE user_id = ? AND status = 'active' AND payment_status = 'paid' ORDER BY end_date DESC LIMIT 1",
            [userId]
        )) as any[];
        
        const activeMembership = activeMembershipRows ? (activeMembershipRows as any)[0] : null;

        let startDateQuery = "CURDATE()";
        let message = "¡Suscripción exitosa! Tu membresía ya está activa.";
        let paymentStatus = 'paid'; 
        
        // Si hay una membresía activa y pagada, el nuevo plan se programa para el día después de su fin.
        if (activeMembership && activeMembership.end_date) {
            // DATE_ADD(end_date, INTERVAL 1 DAY) asegura que empiece al día siguiente.
            startDateQuery = `DATE_ADD('${activeMembership.end_date.toISOString().split('T')[0]}', INTERVAL 1 DAY)`;
            paymentStatus = 'pending'; // Marcar como pendiente porque es una renovación futura
            message = "¡Cambio de membresía programado exitosamente! El nuevo plan inicia cuando el actual finalice.";
        } 
        
        // La fecha de fin es un mes después de la fecha de inicio (usando DATE_ADD para MySQL)
        const endDateQuery = `DATE_ADD(${startDateQuery}, INTERVAL 1 MONTH)`;

        // 2. Eliminar cualquier renovación/cambio PENDIENTE anterior para evitar duplicados.
        await executeQuery(
            "DELETE FROM user_memberships WHERE user_id = ? AND payment_status = 'pending'",
            [userId]
        );

        // 3. Insertar la nueva membresía.
        const status = 'active'; 

        await executeQuery(
            `INSERT INTO user_memberships (user_id, membership_plan_id, start_date, end_date, status, payment_status) 
             VALUES (?, ?, ${startDateQuery}, ${endDateQuery}, ?, ?)`,
            [userId, planId, status, paymentStatus]
        );

        return NextResponse.json({ message });

    } catch (error) {
        console.error("Error en la gestión de suscripción:", error);
        return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
    }
}