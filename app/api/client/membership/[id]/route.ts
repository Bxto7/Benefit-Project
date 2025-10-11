// File: app/api/client/membership/[id]/route.ts

import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

export async function GET(request: Request, { params }: { params: { id: string } }) {
    // 🚨 FIX: Cambiado de { userId } a { id }
    const { id } = params;
    try {
        // 1. Buscamos la membresía activa actual (status='active') y cualquier plan programado (payment_status='pending')
        const memberships = (await executeQuery(
            `SELECT um.*, mp.name as planName, mp.price, mp.description, mp.features 
             FROM user_memberships um
             JOIN membership_plans mp ON um.membership_plan_id = mp.id
             WHERE um.user_id = ? AND (um.status = 'active' OR um.payment_status = 'pending')
             ORDER BY um.start_date DESC`,
            [id] // 🚨 FIX: Usar [id] en la consulta
        )) as any[];

        let currentMembership = null;
        let pendingRenewal = null;

        for (const m of memberships) {
            // Asegurarse de que las características se parseen si son un string JSON
            if (typeof m.features === 'string') {
                 m.features = JSON.parse(m.features || '[]');
            }
            
            // Si el pago está pendiente, lo consideramos el plan programado
            if (m.payment_status === 'pending') {
                pendingRenewal = m;
            } 
            // Si el estado es activo y el pago está hecho, es el plan actual
            else if (m.status === 'active' && m.payment_status === 'paid') {
                currentMembership = m;
            } 
            // Si no tiene pago, pero está marcado como 'active', asumimos que es el actual si no encontramos el pagado (caso edge)
            else if (m.status === 'active' && !currentMembership) {
                 currentMembership = m;
            }
        }

        // Devolvemos ambos objetos, el frontend decide qué mostrar.
        return NextResponse.json({ currentMembership, pendingRenewal });

    } catch (error) {
        console.error("Error al obtener las membresías del cliente:", error);
        return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
    }
}