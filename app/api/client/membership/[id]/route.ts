// File: app/api/client/membership/[id]/route.ts

import { NextResponse } from "next/server";
import { executeQuery } from "@/lib/mysql";

/**
 * MANEJADOR GET: Obtener la membresía ACTIVA y PAGADA más reciente del cliente 
 * (la que se usa para desbloquear el dashboard).
 */
export async function GET(request: Request, { params }: { params: { id: string } }) {
    const { id } = params;

    try {
        // Obtenemos la membresía activa y pagada (la que realmente desbloquea el dashboard)
        const memberships = (await executeQuery(
            `SELECT um.*, mp.name as planName, mp.price, mp.description, mp.features 
             FROM user_memberships um
             JOIN membership_plans mp ON um.membership_plan_id = mp.id
             WHERE um.user_id = ? AND um.status = 'active' AND um.payment_status = 'paid'
             ORDER BY um.end_date DESC
             LIMIT 1`,
            [id] 
        )) as any[];

        // 🚨 CORRECCIÓN CLAVE: Usar acceso seguro (?.[0]) para evitar el fallo de compilación.
        const activeMembership = memberships?.[0]; 

        if (!activeMembership) {
            // Esto maneja el caso de array vacío en build time y el caso real de no membresía activa
            return NextResponse.json(null); 
        }

        // Asegurar que el campo features sea un array si está como string JSON
        try {
             activeMembership.features = JSON.parse(activeMembership.features || '[]');
        } catch (e) {
             activeMembership.features = [];
        }


        // Devolvemos SOLAMENTE el objeto de la membresía activa.
        return NextResponse.json(activeMembership); 

    } catch (error) {
        console.error("Error al obtener la membresía del cliente:", error);
        return NextResponse.json({ message: "Error interno del servidor" }, { status: 500 });
    }
}